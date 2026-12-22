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
    json: { results: removed ? [] : [row], hasMore: false, serverTime: 1750000010, total: removed ? 0 : 1 },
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

test('filter blocks, expire on the server clock, retry and confirm clearing the saved policy', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'account');
  });
  const guard = { enabled: true, maxRequests: 20, windowMinutes: 10, blockMinutes: 60 };
  let saves = 0;
  await page.route('**/admin/ip_blacklist/settings', route => {
    if (route.request().method() === 'POST') {
      saves++;
      expect(route.request().postDataJSON().creationGuard.enabled).toBe(false);
      return route.fulfill({ json: { success: true } });
    }
    return route.fulfill({ json: { creationGuard: guard } });
  });
  const ip = { id: 'a', label: '192.0.2.21', source: 'ip', attempts: 21, started: 1000, expires: 4600 };
  const bot = { ...ip, id: 'b', label: '12345678', source: 'telegram' };
  let expiring = false;
  let fail = false;
  await page.route('**/admin/ip_blacklist/blocks*', route => {
    const req = route.request();
    const params = new URL(req.url()).searchParams;
    expect(params.has('query')).toBe(false);
    if (fail) return route.fulfill({ status: 503, body: 'Unavailable' });
    if (req.method() === 'POST') {
      expect(req.postDataJSON()).toEqual({ source: 'telegram', offset: 0, query: '5678' });
      const results = expiring ? [] : [bot];
      expiring = true;
      return route.fulfill({ json: { results, total: results.length, hasMore: false, serverTime: 4598 } });
    }
    const results = params.get('source') === 'telegram' ? [bot] : [ip, bot];
    return route.fulfill({ json: { results, total: results.length, hasMore: false, serverTime: 1000 } });
  });
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(FRONTEND_URL + '/zh/admin');
  await page.locator('.section-tabs').getByRole('button', { name: 'IP 黑名单' }).click();
  const panel = page.getByTestId('creation-guard');
  await expect(panel.locator('li')).toHaveCount(2);
  await panel.getByRole('button', { name: 'Telegram' }).click();
  await expect(panel.locator('li')).toHaveCount(1);
  await expect(panel).toContainText(bot.label);
  await panel.getByLabel('搜索 IP 或用户 ID').fill('5678');
  await expect(panel.locator('time')).toHaveText(/^00:00:0[12]$/);
  await expect(panel).toContainText('没有匹配的封禁记录');
  fail = true;
  await panel.getByRole('button', { name: '刷新' }).click();
  await expect(panel.getByRole('alert')).toContainText('加载失败');
  fail = false;
  await panel.getByLabel('搜索 IP 或用户 ID').clear();
  await expect(panel).toContainText(bot.label);
  const toggle = panel.getByRole('switch');
  await toggle.click();
  await expect(panel).toContainText('规则尚未保存');
  await panel.getByRole('button', { name: '撤销修改' }).click();
  await expect(toggle).toBeChecked();
  await toggle.click();
  await page.getByRole('button', { name: '保存', exact: true }).click();
  const confirm = page.locator('.n-popconfirm');
  await expect(confirm).toContainText('清空自动封禁记录');
  expect(saves).toBe(0);
  await confirm.getByRole('button').last().click();
  await expect(panel).toContainText('自动拉黑尚未启用');
  expect(saves).toBe(1);
});
