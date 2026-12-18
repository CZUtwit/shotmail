import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { WORKER_URL } from '../../fixtures/test-helpers';

const settings = `${WORKER_URL}/admin/telegram/settings`;
const announce = `${WORKER_URL}/admin/telegram/news/announce`;
const headers = { 'x-test-news-mock': 'record' };
const webhookHeaders = {
  ...headers,
  'x-telegram-bot-api-secret-token': createHash('sha256')
    .update('shotmail-telegram-webhook:news:e2e-news-mock').digest('hex').slice(0, 32),
};

test('only admin settings select the announcement group, even after membership changes', async ({ request }) => {
  const original = await (await request.get(settings)).json();
  const group = '-100123';
  const save = (newsGroupChatId: string) => request.post(settings, {
    data: { ...original, newsGroupChatId, newsPinAnnouncement: true },
  });
  try {
    expect((await save('')).ok()).toBe(true);
    for (const [id, status, expected] of [
      [-222, 'member', ''], [-222, 'administrator', group], [Number(group), 'kicked', group],
    ] as const) {
      if (status === 'administrator') expect((await save(group)).ok()).toBe(true);
      const result = await request.post(`${WORKER_URL}/telegram/news/webhook`, {
        headers: webhookHeaders,
        data: { update_id: Date.now(), my_chat_member: {
          chat: { id, type: 'supergroup' }, old_chat_member: { status: 'member' }, new_chat_member: { status },
        } },
      });
      expect(result.ok()).toBe(true);
      expect((await (await request.get(settings)).json()).newsGroupChatId).toBe(expected);
    }
    for (const id of ['123', '-9007199254740993', 'abc']) expect((await save(id)).status()).toBe(400);

    const data = { text: 'Test', expectedGroupChatId: group, toSubscribers: false };
    const stale = await request.post(announce, { headers, data: { ...data, expectedGroupChatId: '-222' } });
    expect(stale.status()).toBe(409);
    expect(stale.headers()['x-test-news-calls']).toBe('[]');

    const sent = await request.post(announce, { headers, data });
    expect(await sent.json()).toMatchObject({ groupSent: true, groupPinned: true });
    expect(JSON.parse(sent.headers()['x-test-news-calls'])).toEqual([
      ['sendMessage', Number(group)], ['pinChatMessage', Number(group)],
    ]);
    for (const method of ['sendMessage', 'pinChatMessage']) {
      const failed = await request.post(announce, { headers: { 'x-test-news-mock': method }, data });
      expect(await failed.json()).toMatchObject({
        groupSent: method === 'pinChatMessage', groupPinned: false, groupError: expect.any(String),
      });
    }
  } finally {
    expect((await request.post(settings, { data: original })).ok()).toBe(true);
  }
});

test('announcement rejects empty destinations and invalid flags without sending', async ({ request }) => {
  for (const toSubscribers of [false, 'false']) {
    const result = await request.post(announce, { headers, data: { text: 'Test', toSubscribers, toGroup: false } });
    expect(result.status()).toBe(400);
    expect(result.headers()['x-test-news-calls']).toBe('[]');
  }
});

test('subscriber-only announcements report delivery failures and empty lists', async ({ request }) => {
  const send = (mode: string) => request.post(announce, {
    headers: { 'x-test-news-mock': mode }, data: { text: 'Private update', toGroup: false },
  });
  const command = (text: string) => request.post(`${WORKER_URL}/telegram/news/webhook`, {
    headers: webhookHeaders,
    data: { update_id: Date.now(), message: {
      chat: { type: 'private', id: 10001 }, from: { id: 10001, first_name: 'Test' },
      text, entities: [{ type: 'bot_command', offset: 0, length: text.length }],
    } },
  });
  try {
    expect((await command('/start')).ok()).toBe(true);
    expect(await (await send('sendMessage')).json()).toMatchObject({
      subscriberFailed: 1, subscriberSuccess: 0, subscriberRemoved: 0, groupSent: false,
    });
    expect(await (await send('record')).json()).toMatchObject({ subscriberSuccess: 1, subscriberFailed: 0 });
  } finally {
    expect((await command('/stop')).ok()).toBe(true);
  }
  expect(await (await send('record')).json()).toMatchObject({ subscriberTotal: 0, groupSent: false });
});
