import { AsyncLocalStorage } from 'node:async_hooks';

export const githubFixture = new AsyncLocalStorage<{ id: number; mode: string; calls: string[] }>();

// Only the test entrypoint installs this transport. Reject any unexpected GitHub operation.
export async function githubFetch(input: RequestInfo | URL, init?: RequestInit) {
  const fixture = githubFixture.getStore()!;
  const url = String(input);
  fixture.calls.push(url);
  if (url === 'https://github.com/login/oauth/access_token' && init?.method === 'POST') {
    const body = init.body as URLSearchParams;
    if (body.get('client_secret') !== 'fixture-only' || !body.get('code_verifier') || !body.get('code')) {
      return Response.json({ error: 'missing_fields' });
    }
    return Response.json({ access_token: 'fixture-access-token' });
  }
  if ((init?.method ?? 'GET') !== 'GET'
    || new Headers(init?.headers).get('Authorization') !== 'Bearer fixture-access-token') {
    throw new Error('Expected an authenticated GitHub read');
  }
  if (url === 'https://api.github.com/user') return Response.json({ id: fixture.id });
  if (url === 'https://api.github.com/user/starred/CZUtwit/shotmail') {
    const status = fixture.mode === 'missing' ? 404 : fixture.mode === 'offline' ? 503 : 204;
    return new Response(null, { status });
  }
  throw new Error('Unexpected GitHub endpoint');
}
