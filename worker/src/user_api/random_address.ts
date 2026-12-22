import { Context } from 'hono';

import { checkWebCreation } from '../creation_guard';
import { checkCreationLimits } from '../abuse_limits';
import i18n from '../i18n';
import { CONSTANTS } from '../constants';
import { UserSettings } from '../models';
import {
    checkCfTurnstile, getBooleanValue, getJsonSetting, getMaxAddressCount, isAddressCountLimitReached,
} from '../utils';
import { commonGetUserRole, getAddressPrefix, newAddress } from '../common';
import { generateRandomName } from '../utils/address_creation';

const MAX_NAME_ATTEMPTS = 5;

// newAddress errors that a different random name can solve
const isNameRejected = (message: string, takenMessage: string): boolean => {
    return message === takenMessage || /^Name(\[| not match)/.test(message);
}

// Never removes an address that is bound to a user.
const removeUnboundAddress = async (c: Context<HonoCustomType>, addressId: number): Promise<void> => {
    try {
        await c.env.DB.prepare(
            `DELETE FROM address WHERE id = ?`
            + ` AND NOT EXISTS (SELECT 1 FROM users_address WHERE address_id = ?)`
        ).bind(addressId, addressId).run();
    } catch (e) {
        console.error("Failed to remove unbound random address", e);
    }
}

export default {
    // Create a random address for the logged-in user and bind it in one request.
    create: async (c: Context<HonoCustomType>) => {
        const msgs = i18n.getMessagesbyContext(c);
        const { user_id } = c.get("userPayload");
        if (!getBooleanValue(c.env.ENABLE_USER_CREATE_EMAIL)) {
            return c.text(msgs.NewAddressDisabledMsg, 403)
        }
        const { domain, cf_token } = await c.req.json<{ domain?: string, cf_token?: string }>();
        try {
            await checkCfTurnstile(c, cf_token);
        } catch (error) {
            return c.text(msgs.TurnstileCheckFailedMsg, 400)
        }
        const dbUserId = await c.env.DB.prepare(
            `SELECT id FROM users where id = ?`
        ).bind(user_id).first("id");
        if (!dbUserId) {
            return c.text(msgs.UserNotFoundMsg, 400)
        }
        // the role stored in the database also decides the allowed domains and prefix
        const role = (await commonGetUserRole(c, user_id))?.role;
        const settings = new UserSettings(await getJsonSetting(c, CONSTANTS.USER_SETTINGS_KEY));
        const maxCount = await getMaxAddressCount(c, role, settings, user_id);
        if (await isAddressCountLimitReached(c, user_id, role, maxCount)) {
            return c.text(msgs.MaxAddressCountReachedMsg, 400)
        }
        const limited = await checkWebCreation(c) ?? await checkCreationLimits(c);
        if (limited) return limited;

        const addressPrefix = await getAddressPrefix(c);
        const sourceMeta = c.req.header('CF-Connecting-IP')
            || c.req.header('X-Forwarded-For')?.split(',')[0]?.trim()
            || c.req.header('X-Real-IP')
            || 'web:unknown';
        let created: Awaited<ReturnType<typeof newAddress>> | undefined;
        let failure = '';
        for (let attempt = 0; attempt < MAX_NAME_ATTEMPTS && !created; attempt++) {
            try {
                created = await newAddress(c, {
                    name: generateRandomName(c), domain,
                    enablePrefix: true, addressPrefix, sourceMeta,
                });
            } catch (e) {
                failure = (e as Error).message;
                if (!isNameRejected(failure, msgs.AddressAlreadyExistsMsg)) break;
            }
        }
        if (!created) {
            return c.text(`${msgs.FailedCreateAddressMsg}: ${failure}`, 400)
        }

        let bound = false;
        try {
            // The limit is checked inside the INSERT, so parallel requests cannot exceed it.
            const { meta } = await c.env.DB.prepare(
                `INSERT INTO users_address (user_id, address_id)`
                + ` SELECT ?, ? WHERE ? <= 0`
                + ` OR (SELECT COUNT(*) FROM users_address WHERE user_id = ?) < ?`
            ).bind(user_id, created.address_id, maxCount, user_id, maxCount).run();
            bound = meta.changes > 0;
        } catch (e) {
            console.error("Failed to bind random address", e);
            await removeUnboundAddress(c, created.address_id);
            return c.text(msgs.OperationFailedMsg, 500)
        }
        if (!bound) {
            await removeUnboundAddress(c, created.address_id);
            return c.text(msgs.MaxAddressCountReachedMsg, 400)
        }
        return c.json({
            address: created.address,
            address_id: created.address_id,
            password: created.password,
        })
    },
}
