import type { Context } from 'hono';

import { handleMailListQuery, updateAddressUpdatedAt } from '../common';
import { resolveRawEmail } from '../gzip';
import type { RawMailRow } from '../models';
import { getBooleanValue } from '../utils';
import { commonParseMail } from '../utils/mail_parser';

type InboxContext = Context<HonoCustomType>;
type Scope = 'mailbox' | 'account';

const validIds = (ids: unknown): ids is number[] =>
    Array.isArray(ids) && ids.length > 0 && ids.length <= 100
    && ids.every(id => Number.isSafeInteger(id) && id > 0);

// Check ownership again on every page and write, including IDs from an earlier search.
function ownership(c: InboxContext, scope: Scope) {
    if (scope === 'mailbox') {
        const { address } = c.get('jwtPayload');
        if (!address) return null;
        return { where: 'address = ?', params: [address] };
    }
    const { user_id } = c.get('userPayload');
    if (!user_id) return null;
    const address = c.req.query('address');
    const where = 'address IN (SELECT a.name FROM users_address ua JOIN address a ON a.id = ua.address_id WHERE ua.user_id = ?)';
    return address
        ? { where: where + ' AND address = ?', params: [String(user_id), address] }
        : { where, params: [String(user_id)] };
}

const readDisabled = (c: InboxContext) => !getBooleanValue(c.env.ENABLE_MAIL_READ_STATUS);
const forbidden = (c: InboxContext) => c.json({ error: 'Mail read status is disabled' }, 403);

const list = (scope: Scope) => async (c: InboxContext) => {
    const filter = ownership(c, scope);
    if (!filter) return c.json({ error: 'Invalid inbox' }, 400);
    const { limit, offset, unread, ids } = c.req.query();
    if (unread === '1') {
        if (readDisabled(c)) return forbidden(c);
        filter.where += ' AND is_unread = 1';
    }
    if (ids !== undefined) {
        const values = ids.split(',').map(Number);
        if (!validIds(values)) return c.json({ error: 'Invalid mail IDs' }, 400);
        filter.where += ' AND id IN (SELECT value FROM json_each(?))';
        filter.params.push(JSON.stringify(values));
    }
    if (scope === 'mailbox' && Number.parseInt(offset) <= 0) {
        updateAddressUpdatedAt(c, c.get('jwtPayload').address);
    }
    return handleMailListQuery(c,
        `SELECT * FROM raw_mails WHERE ${filter.where}`,
        `SELECT count(*) as count FROM raw_mails WHERE ${filter.where}`,
        filter.params, limit, offset
    );
};

// Decode a bounded batch in descending ID order. Only matching IDs cross the wire.
// Inserting new mail while searching cannot shift the next batch's offset.
const search = (scope: Scope) => async (c: InboxContext) => {
    const filter = ownership(c, scope);
    if (!filter) return c.json({ error: 'Invalid inbox' }, 400);
    const body = await c.req.json<{ query: string; before?: number }>();
    const query = typeof body?.query === 'string' ? body.query.trim().toLowerCase() : '';
    if (!query || query.length > 100) return c.json({ error: 'Invalid search query' }, 400);
    if (c.req.query('unread') === '1') {
        if (readDisabled(c)) return forbidden(c);
        filter.where += ' AND is_unread = 1';
    }
    if (body.before !== undefined) {
        if (!Number.isSafeInteger(body.before) || body.before <= 0) {
            return c.json({ error: 'Invalid cursor' }, 400);
        }
        filter.where += ' AND id < ?';
        filter.params.push(String(body.before));
    }
    const batchSize = 10;
    const { results } = await c.env.DB.prepare(
        `SELECT * FROM raw_mails WHERE ${filter.where} ORDER BY id DESC LIMIT ?`
    ).bind(...filter.params, batchSize).all<RawMailRow>();
    const ids: number[] = [];
    for (const row of results) {
        const parsed = await commonParseMail({ rawEmail: await resolveRawEmail(row) });
        if ([row.source, parsed?.sender, parsed?.subject, parsed?.text, parsed?.html]
            .some(value => value?.toLowerCase().includes(query))) ids.push(row.id);
    }
    return c.json({ ids, nextBefore: results.length === batchSize ? results[batchSize - 1].id : null });
};

const setRead = (scope: Scope) => async (c: InboxContext) => {
    if (readDisabled(c)) return forbidden(c);
    const filter = ownership(c, scope);
    if (!filter) return c.json({ error: 'Invalid inbox' }, 400);
    const body = await c.req.json<{ ids: number[]; isUnread: boolean }>();
    if (!validIds(body?.ids) || typeof body.isUnread !== 'boolean') {
        return c.json({ error: 'Expected 1–100 mail IDs and a boolean isUnread' }, 400);
    }
    const value = body.isUnread ? 1 : 0;
    const { success, meta } = await c.env.DB.prepare(
        `UPDATE raw_mails SET is_unread = ? WHERE ${filter.where}
         AND id IN (SELECT value FROM json_each(?)) AND COALESCE(is_unread, 0) != ?`
    ).bind(value, ...filter.params, JSON.stringify(body.ids), value).run();
    return c.json({ success, updated: meta.changes });
};

export default { list, search, setRead };
