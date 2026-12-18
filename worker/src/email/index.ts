import { Context } from "hono";

import { allowDelivery } from "../abuse_limits";
import { getHealthSettings } from "../domain_health";
import { getJsonSetting, normalizeAddressDomain } from "../utils";
import { isAddressExpired, isAddressExpiryEnabled } from "../utils/address_expiry";
import { sendMailToTelegram } from "../telegram_api";
import { auto_reply } from "./auto_reply";
import { isBlocked } from "./black_list";
import { triggerWebhook, triggerAnotherWorker } from "../common";
import { commonParseMail } from "../utils/mail_parser";
import { check_if_junk_mail } from "./check_junk";
import { remove_attachment_if_need } from "./check_attachment";
import { extractEmailInfo } from "./ai_extract";
import { forwardEmail } from "./forward";
import { EmailRuleSettings } from "../models";
import { CONSTANTS } from "../constants";
import { deleteRawMail, storeRawMail } from "./storage";


async function receiveEmail(
    message: ForwardableEmailMessage, env: Bindings, ctx: ExecutionContext,
    allowForward: boolean = true, onStored?: () => void
): Promise<void> {
    const toAddress = normalizeAddressDomain(message.to);
    if (await isBlocked(message, env)) {
        message.setReject("Reject from address");
        console.log(`Reject message from ${message.from} to ${toAddress}`);
        return;
    }
    const rawEmail = await new Response(message.raw).text();
    const parsedEmailContext: ParsedEmailContext = {
        rawEmail: rawEmail
    };

    // check if junk mail
    try {
        const is_junk = await check_if_junk_mail(env, toAddress, parsedEmailContext, message.headers.get("Message-ID"));
        if (is_junk) {
            message.setReject("Junk mail");
            console.log(`Junk mail from ${message.from} to ${toAddress}`);
            return;
        }
    } catch (error) {
        console.error("check junk mail error", error);
    }

    const context = { env } as Context<HonoCustomType>;
    const rules = await getJsonSetting<EmailRuleSettings>(context, CONSTANTS.EMAIL_RULE_SETTINGS_KEY);
    const checkExpiry = isAddressExpiryEnabled(context);
    if (checkExpiry || rules?.blockReceiveUnknowAddressEmail) {
        // Deployments with expiry disabled may not have the expires_at column yet.
        const query = checkExpiry
            ? "SELECT id, expires_at FROM address WHERE name = ?"
            : "SELECT id FROM address WHERE name = ?";
        let recipient;
        try {
            recipient = await env.DB.prepare(query).bind(toAddress).first<{ expires_at?: string | null }>();
        } catch (error) {
            console.error("Inbound recipient lookup failed", error);
            message.setReject("Recipient lookup failed");
            return;
        }
        if (!recipient && rules?.blockReceiveUnknowAddressEmail) {
            message.setReject("Unknown address");
            return;
        }
        if (isAddressExpired(context, recipient?.expires_at)) {
            message.setReject("Expired address");
            return;
        }
    }

    const limits = await getHealthSettings(context);
    try {
        if (!await allowDelivery(context, toAddress, limits.receivePerMinute)) {
            message.setReject("Mailbox delivery rate exceeded");
            return;
        }
    } catch (error) {
        console.error("Mailbox limit check failed", error);
        message.setReject("Mailbox limit check failed");
        return;
    }

    // remove attachment if configured or size > 2MB
    try {
        await remove_attachment_if_need(env, parsedEmailContext, message.from, toAddress, message.rawSize);
    } catch (error) {
        console.error("remove attachment error", error);
    }

    // Only a confirmed insert may trigger forwarding, notifications or replies.
    let storedMailId: number;
    try {
        const result = await storeRawMail(
            env, message.from, toAddress, message.headers.get("Message-ID"), parsedEmailContext.rawEmail,
            limits.storageMiB
        );
        if (limits.storageMiB && result.success && result.meta?.changes === 0) {
            message.setReject("Mailbox storage limit exceeded");
            return;
        }
        if (!result.success || !result.meta?.last_row_id) {
            throw new Error("D1 did not confirm the mail insert");
        }
        storedMailId = result.meta.last_row_id;
    } catch (error) {
        console.error("Inbound mail storage failed", error);
        message.setReject("Mail storage failed");
        return;
    }
    onStored?.();

    // forward email
    const { deleteOriginal: deleteAfterForward } = allowForward
        ? await forwardEmail(message, env, rawEmail,
            (targetMessage, onTargetStored) => receiveEmail(targetMessage, env, ctx, false, onTargetStored))
        : { deleteOriginal: false };

    // AI email content extraction
    const aiExtractResult = await extractEmailInfo(parsedEmailContext, env, storedMailId, toAddress);

    // send email to telegram
    try {
        await sendMailToTelegram(
            context,
            toAddress, parsedEmailContext, storedMailId, aiExtractResult);
    } catch (error) {
        console.error("send mail to telegram error", error);
    }

    // send webhook
    try {
        await triggerWebhook(
            context,
            toAddress, parsedEmailContext, storedMailId, aiExtractResult
        );
    } catch (error) {
        console.error("send webhook error", error);
    }

    // trigger another worker
    try {
        const parsedEmail = (await commonParseMail(parsedEmailContext));
        const parsedText = parsedEmail?.text ?? ""
        const rpcEmail: RPCEmailMessage = {
            from: message.from,
            to: toAddress,
            rawEmail: rawEmail,
            headers: message.headers
        }
        await triggerAnotherWorker(context, rpcEmail, parsedText);
    } catch (error) {
        console.error("trigger another worker error", error);
    }

    // auto reply email
    if (allowForward) await auto_reply(message, env, toAddress);

    const shouldDeleteMail = deleteAfterForward;
    if (shouldDeleteMail) await deleteRawMail(env, storedMailId, toAddress);
}

async function email(message: ForwardableEmailMessage, env: Bindings, ctx: ExecutionContext): Promise<void> {
    await receiveEmail(message, env, ctx);
}

export { email }
