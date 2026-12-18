import { getBooleanValue, hashPassword } from '../utils';

export const repository = 'CZUtwit/shotmail';

export function starConfig(env: Bindings) {
    const clientId = env.STAR_GITHUB_CLIENT_ID?.trim();
    const secret = env.STAR_GITHUB_CLIENT_SECRET?.trim();
    const redirect = env.STAR_GITHUB_REDIRECT_URI?.trim();
    if (!getBooleanValue(env.ENABLE_REDEEM_CODE) || !getBooleanValue(env.ENABLE_STAR_REWARD)
        || getBooleanValue(env.DISABLE_USER_SYSTEM) || !clientId || !secret || !redirect) return;
    if (!URL.canParse(redirect)) return;
    const url = new URL(redirect);
    const local = ['localhost', '127.0.0.1'].includes(url.hostname);
    if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
        || url.pathname !== '/redeem' || url.username || url.password || url.search || url.hash) return;
    return { clientId, secret, redirect };
}

type Config = NonNullable<ReturnType<typeof starConfig>>;

// Derive the PKCE verifier on the server. Only the state digest is kept in D1.
const verifier = (config: Config, state: string) =>
    hashPassword(JSON.stringify(['shotmail-star-v1', config.secret, state]));

export async function authorizationUrl(config: Config, state: string) {
    const bytes = new TextEncoder().encode(await verifier(config, state));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const challenge = btoa(String.fromCharCode(...digest)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const params = new URLSearchParams({
        client_id: config.clientId, redirect_uri: config.redirect,
        state, code_challenge: challenge, code_challenge_method: 'S256',
    });
    return `https://github.com/login/oauth/authorize?${params}`;
}

export async function verifyStar(config: Config, code: string, state: string): Promise<number | null> {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: { Accept: 'application/json' },
        body: new URLSearchParams({
            client_id: config.clientId, client_secret: config.secret, redirect_uri: config.redirect,
            code, code_verifier: await verifier(config, state),
        }),
    });
    if (!tokenResponse.ok) throw new Error('Token exchange failed');
    const { access_token } = await tokenResponse.json<{ access_token?: string }>();
    if (!access_token || typeof access_token !== 'string') throw new Error('Missing access token');

    const read = (path: string) => fetch(`https://api.github.com/${path}`, {
        redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: {
            Authorization: `Bearer ${access_token}`, Accept: 'application/vnd.github+json',
            'User-Agent': 'ShotMail', 'X-GitHub-Api-Version': '2022-11-28',
        },
    });
    const profile = await read('user');
    if (!profile.ok) throw new Error('GitHub user unavailable');
    const { id } = await profile.json<{ id: number }>();
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Invalid GitHub id');
    const check = await read(`user/starred/${repository}`);
    if (check.status === 404) return null;
    if (check.status !== 204) throw new Error('GitHub check unavailable');
    return id;
}
