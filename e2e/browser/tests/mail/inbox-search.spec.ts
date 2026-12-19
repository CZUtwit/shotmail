import { expect, test } from '@playwright/test';
import { FRONTEND_URL, WORKER_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';

test('searches beyond the current page and marks only selected unread results', async ({ page, request }) => {
  test.setTimeout(100_000);
  const mailbox = await createTestAddress(request, 'inbox-search');
  try {
    for (let i = 0; i < 22; i++) {
      await seedTestMail(request, mailbox.address, { subject: 'Report ' + i, text: i < 2 ? 'Needle' : 'Other' });
    }
    await page.goto(FRONTEND_URL + '/en/?jwt=' + mailbox.jwt);
    const rows = page.locator('.mail-list-scroll .n-list-item');
    await expect(rows).toHaveCount(20);
    const search = page.getByRole('textbox', { name: 'Filter current page' });
    await search.fill('report');
    await page.getByRole('button', { name: 'Search all mail' }).click();
    await expect(page.locator('.mail-count')).toContainText('Matches 22');
    await page.locator('.mail-toolbar .n-pagination-item').filter({ hasText: /^2$/ }).click();
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('Report 1');
    await search.fill('');
    await expect(rows).toHaveCount(20);
    await search.fill('needle');
    await expect(rows).toHaveCount(0);
    await search.press('Enter');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('Report 1');
    const unread = page.getByRole('button', { name: 'Unread', exact: true });
    await unread.click();
    await expect(unread).toHaveAttribute('aria-pressed', 'true');
    await page.setViewportSize({ width: 375, height: 820 });
    await page.getByRole('button', { name: 'Multi Action' }).click();
    await rows.first().click();
    const mark = page.getByRole('button', { name: 'Mark as read' });
    await mark.click();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Report 0');
    await page.getByRole('button', { name: 'Multi Action' }).click();
    await page.getByRole('button', { name: 'Select page' }).click();
    await mark.click();
    await expect(page.getByText('No matching messages')).toBeVisible();
    const headers = { Authorization: 'Bearer ' + mailbox.jwt };
    const response = await request.get(WORKER_URL + '/api/mails?limit=20&offset=0&unread=1', { headers });
    expect((await response.json()).count).toBe(20);
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await expect(rows).toHaveCount(20);
    await expect(unread).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});
