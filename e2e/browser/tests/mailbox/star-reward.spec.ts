import { expect, test } from '@playwright/test';
import { configureStarSender, starAccount } from '../../../fixtures/star-helpers';
import { FRONTEND_URL, WORKER_URL } from '../../../fixtures/test-helpers';

test('admin can configure a reward sender independently of registration mail verification',
  { lock: 'user-settings' }, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'user');
    });
    await page.route('**/open_api/settings', route => route.continue({
      headers: { ...route.request().headers(), 'x-test-star-id': '42' },
    }));
    await page.route('**/admin/user_settings', route => route.fulfill({
      json: { enableMailVerify: false, verifyMailSender: 'rewards@test.example.com' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }));
    await page.goto(`${FRONTEND_URL}/en/admin`);
    await page.getByText('User Settings', { exact: true }).first().click();
    await expect(page.getByTestId('reward-sender').locator('input')).toHaveValue('rewards@test.example.com');
  });

test('Star verification returns to the same locale and unlocks only after email redemption',
  { lock: 'user-settings' }, async ({ page, request }) => {
    const account = await starAccount(request);
    const restore = await configureStarSender(request);
    const origin = new URL(FRONTEND_URL).origin;
    let mode = 'cancelled';
    let verificationRequests = 0;
    try {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin === 'https://github.com' && url.pathname === '/login/oauth/authorize') {
          const redirect = new URL(url.searchParams.get('redirect_uri')!);
          expect(redirect.href).toBe(`${origin}/redeem`);
          redirect.searchParams.set('state', url.searchParams.get('state')!);
          if (mode === 'cancelled') redirect.searchParams.set('error', 'access_denied');
          else redirect.searchParams.set('code', 'mock-authorization');
          return route.fulfill({
            contentType: 'text/html',
            body: `<script>location.replace(${JSON.stringify(redirect.href)})</script>`,
          });
        }
        if (![origin, new URL(WORKER_URL).origin].includes(url.origin)) return route.abort();
        if (url.pathname.endsWith('/star_reward/verify') && route.request().method() === 'POST') {
          verificationRequests++;
        }
        return route.continue({ headers: {
          ...route.request().headers(), 'x-test-star-id': String(account.githubId),
          'x-test-star-origin': origin, 'x-test-star-mode': mode,
        } });
      });
      await page.goto(`${origin}/redeem?code=unexpected&state=invalid`);
      await expect(page).toHaveURL(`${origin}/redeem`);
      await expect(page.locator('.reward [role=alert]')).toContainText('授权链接已失效');
      await expect(page.getByRole('button', { name: '登录后领取' })).toBeVisible();
      await page.evaluate(jwt => localStorage.setItem('userJwt', jwt), account.jwt);
      await page.goto(`${origin}/en/user`);
      await page.getByRole('link', { name: 'Get an address unlock code' }).click();
      await expect(page.locator('.recipient')).toContainText(account.email);
      await expect(page.locator('.reward a')).toHaveAttribute('href', 'https://github.com/CZUtwit/shotmail');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      await page.getByTestId('star-verify').click();
      await expect(page.locator('.reward [role=alert]')).toContainText('authorization cancelled');
      expect(verificationRequests).toBe(0);
      mode = 'missing';
      await page.getByTestId('star-verify').click();
      await expect(page.locator('.reward [role=alert]')).toContainText('No Star found');
      await expect(page).toHaveURL(`${origin}/en/redeem`);
      mode = 'starred';
      const verifying = page.waitForResponse(res => res.url().endsWith('/star_reward/verify') && res.request().method() === 'POST');
      await page.getByTestId('star-verify').click();
      const sent = await verifying;
      expect(sent.status()).toBe(200);
      expect(verificationRequests).toBe(2);
      const code = await sent.headerValue('x-test-inbox-code');
      expect(code).toBeTruthy();
      await expect(page.locator('.recipient')).toContainText('Code sent to');
      await expect(page.getByTestId('star-verify')).toBeDisabled();
      await expect(page).toHaveURL(`${origin}/en/redeem`);
      await page.getByTestId('redeem-code-input').locator('input').fill(code!);
      await page.getByRole('button', { name: 'Activate unlimited addresses' }).click();
      await expect(page.getByRole('heading', { name: 'Unlimited addresses activated' })).toBeVisible();
      await page.getByRole('link', { name: 'Manage my addresses' }).click();
      await page.reload();
      await expect(page.getByTestId('unlimited-addresses')).toBeVisible();
    } finally {
      await account.remove();
      await restore();
    }
  });
