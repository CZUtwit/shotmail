import { expect, test, type Page } from '@playwright/test';
import { FRONTEND_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';

async function expectNoOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

for (const locale of ['en', 'zh']) {
  test(`home, form and menu fit phones and tablets in ${locale}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`${FRONTEND_URL}/${locale}/`);
    await expect(page.locator('.entry-copy h1')).toBeVisible();
    const form = page.locator('.entry-form');
    await expect(form.locator('input[autocomplete="username"]')).toHaveAccessibleName(/.+/);
    await expect(form.locator('input[autocomplete="current-password"]')).toHaveAccessibleName(/.+/);
    await expectNoOverflow(page);

    await form.getByRole('button', { name: locale === 'zh' ? '创建邮箱' : 'Create Email Address' }).click();
    await form.locator('.name-row button').click();
    await expect(form.locator('.address-compose input').first()).toHaveValue(/^[a-z0-9]+$/);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('.top-nav .header-logo')).toBeInViewport({ ratio: 0.95 });
      await expectNoOverflow(page);
      if (width <= 1024) {
        await expect(page.locator('.top-nav').getByRole('button', {
          name: locale === 'zh' ? '菜单' : 'Menu', exact: true,
        })).toBeInViewport();
      }
    }
  });
}

test('mobile selection, filtering, and reading stay separate', async ({ page, request }) => {
  const box = await createTestAddress(request, 'mobile-actions');
  try {
    await seedTestMail(request, box.address, { subject: 'First note', from: 'first@test.example.com' });
    await seedTestMail(request, box.address, { subject: 'Second note', from: 'second@test.example.com' });
    await page.setViewportSize({ width: 320, height: 850 });
    await page.goto(`${FRONTEND_URL}/en/?jwt=${box.jwt}`);
    const rows = page.locator('.mail-list-scroll .n-list-item');
    await expect(rows).toHaveCount(2);
    const firstTab = page.locator('.mail-card .n-tabs-tab').first();
    await expect(firstTab).toBeInViewport({ ratio: 0.95 });
    await expect(page.locator('.home-sections')).toHaveCount(0);
    await expectNoOverflow(page);
    const toggle = page.getByRole('button', { name: 'Filter current page' });
    await toggle.click();
    const filter = page.getByRole('textbox', { name: 'Filter current page' });
    await expect(filter).toBeFocused();
    await filter.fill('no matches');
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await expect(rows).toHaveCount(2);
    await expect(toggle).toBeFocused();
    await toggle.click();
    await filter.fill('FIRST@');
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('First note');
    await filter.press('Escape');
    await expect(rows).toHaveCount(2);

    await page.getByRole('button', { name: 'Multi Action', exact: true }).click();
    await rows.first().click();
    await expect(rows.first().getByRole('checkbox')).toBeChecked();
    await expect(page.locator('.mail-content-renderer')).toHaveCount(0);
    await page.getByRole('button', { name: 'Select page' }).click();
    await expect(page.getByText('2 selected', { exact: true })).toBeVisible();
    await expectNoOverflow(page);
    await page.getByRole('button', { name: 'Download Mail', exact: true }).click();
    const dialog = page.getByRole('dialog');
    const zip = dialog.getByRole('link');
    await expect(zip).toBeVisible();
    await expectNoOverflow(page);
    const download = page.waitForEvent('download');
    await zip.click();
    expect((await download).suggestedFilename()).toMatch(/\.zip$/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: 'Cancel Multi Action' }).click();
    await rows.first().press('Enter');
    await expect(page.locator('.mail-mobile-reader')).toBeVisible();
    await expectNoOverflow(page);
  } finally {
    await deleteAddress(request, box.jwt);
  }
});

test('narrowing the desktop inbox keeps the list visible and preserves saved preferences', async ({ page, request }) => {
  const box = await createTestAddress(request, 'tablet-layout');
  try {
    await seedTestMail(request, box.address, { subject: 'Layout check' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      localStorage.setItem('mailboxSplitSize', '0.25');
      localStorage.setItem('mailListPreviewLineClamp', '1');
    });
    await page.goto(`${FRONTEND_URL}/zh/?jwt=${box.jwt}`);
    await expect(page.locator('.mail-reader-card')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('mailboxSplitSize'))).toBe('0.25');
    await expect(page.locator('.mail-summary-preview .n-ellipsis')).toHaveCSS('-webkit-line-clamp', '1');
    await page.setViewportSize({ width: 375, height: 850 });
    await expect(page.locator('.n-split')).toHaveCount(0);
    await expect(page.locator('.mail-mobile-reader')).toHaveCount(0);
    await expect(page.locator('.mail-summary-subject')).toBeVisible();
    await expectNoOverflow(page);
  } finally {
    await deleteAddress(request, box.jwt);
  }
});

test('mobile delete confirms only the filtered selection', async ({ page, request }) => {
  const box = await createTestAddress(request, 'mobile-delete');
  try {
    await seedTestMail(request, box.address, { subject: 'Keep this message' });
    await seedTestMail(request, box.address, { subject: 'Discard this message' });
    await page.setViewportSize({ width: 375, height: 830 });
    await page.goto(`${FRONTEND_URL}/en/?jwt=${box.jwt}`);
    const rows = page.locator('.mail-list-scroll .n-list-item');
    await expect(rows).toHaveCount(2);
    await page.getByRole('button', { name: 'Filter current page' }).click();
    await page.getByRole('textbox', { name: 'Filter current page' }).fill('discard');
    await expect(rows).toHaveCount(1);
    await page.getByRole('button', { name: 'Multi Action', exact: true }).click();
    await page.getByRole('button', { name: 'Select page' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const confirm = page.locator('.n-popconfirm');
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button').last().click();
    await expect(page.getByRole('dialog')).toContainText('Messages deleted');
    await page.getByRole('button', { name: 'OK', exact: true }).click();
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Keep this message');
  } finally {
    await deleteAddress(request, box.jwt);
  }
});
