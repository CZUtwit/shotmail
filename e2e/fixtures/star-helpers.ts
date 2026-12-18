import { randomInt } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { WORKER_URL, hashPassword } from './test-helpers';

export async function starAccount(request: APIRequestContext, githubId = randomInt(1, 2 ** 31)) {
  const email = `reward-${crypto.randomUUID()}@test.example.com`;
  const credentials = { email, password: hashPassword('reward-user-password') };
  const response = await request.post(`${WORKER_URL}/admin/users`, { data: credentials });
  expect(response.ok(), await response.text()).toBeTruthy();
  const login = await request.post(`${WORKER_URL}/user_api/login`, { data: credentials });
  const { jwt } = await login.json();
  const id = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString()).user_id;
  const headers = { 'x-user-token': jwt, 'x-test-star-id': String(githubId) };
  const post = (path: string, data = {}, mode = 'starred') => request.post(
    `${WORKER_URL}/user_api/star_reward/${path}`, { headers: { ...headers, 'x-test-star-mode': mode }, data },
  );
  const start = async () => {
    const response = await post('start');
    expect(response.status(), await response.text()).toBe(200);
    const url = new URL((await response.json()).url);
    expect(url.origin).toBe('https://github.com');
    expect(url.searchParams.get('scope')).toBeNull();
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('code_challenge')).toHaveLength(43);
    return url.searchParams.get('state');
  };
  const advance = (seconds: number) => request.post(`${WORKER_URL}/__test/star_clock`, { data: { userId: id, seconds } });
  const remove = () => request.delete(`${WORKER_URL}/admin/users/${id}`);
  return { id, email, jwt, githubId, headers, start, post, advance, remove };
}

export async function configureStarSender(request: APIRequestContext) {
  const url = `${WORKER_URL}/admin/user_settings`;
  const original = await (await request.get(url)).json();
  const res = await request.post(url, {
    data: { ...original, verifyMailSender: `rewards-${randomInt(2 ** 31)}@test.example.com`, maxAddressCount: 1 },
  });
  expect(res.ok()).toBeTruthy();
  return () => request.post(url, { data: original });
}
