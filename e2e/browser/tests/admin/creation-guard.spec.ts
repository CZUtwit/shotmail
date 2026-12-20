import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test('admins can opt into creation blocking and confirm an early release on mobile', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'account');
  });
  let creationGuard = { enabled: false, maxRequests: 20, windowMinutes: 10, blockMinutes: 60 };
  const row = { id: 'a'.repeat(64), label: '2001:db8::35', source: 'ip', attempts: 11, started: 1750000000, expires: 1750003600 };
  let removed = false;
  await page.route('**/admin/ip_blacklist/settings', route => {
    if (route.request().method() === 'POST') {
      const saved = route.request().postDataJSON();
      expect(saved.blacklist).toEqual(['192.0.2.1']);
      creationGuard = saved.creationGuard;
      return route.fulfill({ json: { success: true } });
    }
    return route.fulfill({ json: { creationGuard, enabled: true, blacklist: ['192.0.2.1'] } });
  });
  await page.route('**/admin/ip_blacklist/blocks?*', route => route.fulfill({
    json: { results: removed ? [] : [row], hasMore: false },
  }));
  await page.route('**/admin/ip_blacklist/unblock', route => {
    expect(route.request().postDataJSON()).toEqual({ id: row.id, started: row.started });
    removed = true;
    return route.fulfill({ json: { removed } });
  });
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(FRONTEND_URL + '/zh/admin');
  await page.locator('.section-tabs').getByRole('button', { name: 'IP 黑名单' }).click();
  const panel = page.getByTestId('creation-guard');
  const toggle = panel.getByRole('switch');
  await expect(toggle).not.toBeChecked();
  const limit = panel.getByLabel('允许申请次数');
  await expect(limit).toBeDisabled();
  await toggle.click();
  await limit.fill('10');
  await limit.blur();
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(panel).toContainText(row.label);
  expect(creationGuard).toEqual({ enabled: true, maxRequests: 10, windowMinutes: 10, blockMinutes: 60 });
  for (const width of [1440, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await panel.getByRole('button', { name: '解封' }).click();
  const confirm = page.locator('.n-popconfirm');
  await expect(confirm).toContainText(row.label);
  expect(removed).toBe(false);
  await confirm.getByRole('button').last().click();
  await expect(panel).toContainText('暂无自动封禁记录');
  expect(removed).toBe(true);
});
