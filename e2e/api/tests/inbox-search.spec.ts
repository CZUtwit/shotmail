import { expect, test } from '@playwright/test';
import { WORKER_URL, WORKER_URL_ENV_OFF, createTestAddress, deleteAddress, seedTestMail } from '../../fixtures/test-helpers';

test('search cursors, unread totals and batch writes stay scoped to the mailbox', async ({ request }) => {
  const box = await createTestAddress(request, 'inbox');
  const other = await createTestAddress(request, 'notmine');
  const url = WORKER_URL + '/api/mails';
  const headers = { Authorization: 'Bearer ' + box.jwt };
  const list = (params = '', jwt = box.jwt) => request.get(url + '?limit=20&offset=0' + params, {
    headers: { Authorization: 'Bearer ' + jwt },
  }).then(res => res.json());
  const search = (query: string, before?: number) => request.post(url + '/search', {
    headers, data: { query, before },
  });
  const mark = (ids: unknown) => request.patch(url + '/read', { headers, data: { ids, isUnread: false } });
  try {
    await seedTestMail(request, other.address, { subject: 'Foreign' });
    const foreignId = (await list('', other.jwt)).results[0].id;
    await seedTestMail(request, box.address, {
      subject: '=?UTF-8?B?' + Buffer.from('报告 100%_').toString('base64') + '?=',
    });
    for (let i = 0; i < 10; i++) await seedTestMail(request, box.address, { subject: 'Note ' + i });
    const first = await (await search('报告 100%_')).json();
    expect(first.ids).toEqual([]);
    expect(first.nextBefore).toBeGreaterThan(0);
    await seedTestMail(request, box.address, { from: 'mine@example.org', text: 'Report body' });
    const oldest = (await list()).results.at(-1).id;
    expect(await (await search('报告 100%_', first.nextBefore)).json()).toEqual({ ids: [oldest], nextBefore: null });
    expect((await (await search('foreign')).json()).ids).toEqual([]);
    const latest = (await list()).results[0].id;
    expect((await (await search('MINE@')).json()).ids).toEqual([latest]);
    expect((await list('&ids=' + [oldest, foreignId].join(','))).count).toBe(1);
    expect(await (await mark([latest, oldest, latest, foreignId])).json()).toEqual({ success: true, updated: 2 });
    expect(await (await mark([latest])).json()).toMatchObject({ updated: 0 });
    expect((await list('&unread=1')).count).toBe(10);
    expect((await list('&unread=1', other.jwt)).count).toBe(1);
    for (const ids of [[], [1.5], [-1], ['2'], Array(101).fill(1)]) {
      expect((await mark(ids)).status()).toBe(400);
    }
    expect((await search(' ')).status()).toBe(400);
    expect((await search('a'.repeat(101))).status()).toBe(400);
    expect((await search('Note', 0)).status()).toBe(400);
    expect((await request.post(url + '/search', { data: { query: 'Note' } })).ok()).toBe(false);
    const offBox = await createTestAddress(request, 'disabled-inbox', 'test.example.com', WORKER_URL_ENV_OFF);
    const offHeaders = { Authorization: 'Bearer ' + offBox.jwt };
    const disabled = WORKER_URL_ENV_OFF + '/api/mails';
    expect((await request.get(disabled + '?limit=20&offset=0&unread=1', { headers: offHeaders })).status()).toBe(403);
    expect((await request.patch(disabled + '/read', { headers: offHeaders, data: { ids: [1], isUnread: false } })).status()).toBe(403);
    await request.delete(WORKER_URL_ENV_OFF + '/admin/delete_address/' + offBox.address_id);
  } finally {
    await deleteAddress(request, box.jwt);
    await deleteAddress(request, other.jwt);
  }
});
