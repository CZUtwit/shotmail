import { expect, test } from '@playwright/test';
import { FRONTEND_URL, TEST_DOMAIN } from '../../../fixtures/test-helpers';

for (const locale of ['zh', 'en']) {
  test(`admin can pause a domain without configuring Telegram (${locale})`, async ({ page }) => {
    const zh = locale === 'zh';
    if (!zh) await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'domainHealth');
    });

    const settings = {
      scheduled: false, autoPause: false, pausedDomains: [] as string[], telegramChatId: '',
      createPerMinute: 0, createPerDay: 0, receivePerMinute: 0, storageMiB: 0,
    };
    const headers = { 'access-control-allow-origin': '*' };
    await page.route('**/admin/domain_health', route => route.fulfill({
      headers, json: {
        settings, telegramConfigured: false,
        overLimit: { createPerMinute: 0, createPerDay: 0, receivePerMinute: 0 },
        domains: [{ domain: TEST_DOMAIN, paused: settings.pausedDomains.includes(TEST_DOMAIN), received: 0, latest: null, check: null }],
      },
    }));
    await page.route('**/admin/domain_health/settings', route => {
      Object.assign(settings, route.request().postDataJSON());
      return route.fulfill({ headers, json: { success: true } });
    });

    await page.goto(`${FRONTEND_URL}/${locale}/admin`);
    const panel = page.getByTestId('domain-health');
    const save = panel.getByRole('button', { name: zh ? '保存设置' : 'Save settings' });
    await expect(panel.getByText(TEST_DOMAIN, { exact: true })).toBeVisible();
    await expect(save).toBeDisabled();
    await panel.getByText(zh ? '手动暂停创建' : 'Pause manually', { exact: true }).click();
    await expect(save).toBeEnabled();
    await save.click();
    await expect(panel.getByText(zh ? '暂停创建' : 'Paused', { exact: true })).toBeVisible();
    await expect(save).toBeDisabled();
    expect(settings.pausedDomains).toEqual([TEST_DOMAIN]);
    expect(settings.telegramChatId).toBe('');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  });
}
