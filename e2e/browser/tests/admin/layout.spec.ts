import { expect, test, type Locator, type Page } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

const address = 'team+reports@example.org';
const headers = { 'access-control-allow-origin': '*' };

async function openAdmin(page: Page, width: number, locale = 'zh') {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'account');
  });
  await page.route('**/admin/address?*', route => route.fulfill({
    headers, json: {
      count: 54,
      results: [address, 'a-very-long-mailbox-name-for-the-narrow-layout@example.org'].map((name, id) => ({
        id: id + 1, name, mail_count: 3, send_count: 2, expires_at: null,
        created_at: '2026-01-02 10:12:24', updated_at: '2026-02-03 12:03:00',
        source_meta: '2001:db8:abcd:1234:1234:1234:1234:abcd',
      })),
    },
  }));
  await page.goto(`${FRONTEND_URL}/${locale}/admin`);
  await expect(page.getByText(address, { exact: true }).first()).toBeVisible();
}

async function expectAligned(page: Page) {
  const edges = await page.locator('.top-nav, .admin-layout, .nb-footer').evaluateAll(items => items.map(el => {
    const { left, right } = el.getBoundingClientRect();
    return [Math.round(left), Math.round(right)];
  }));
  expect(edges).toHaveLength(3);
  expect(edges[1]).toEqual(edges[0]);
  expect(edges[2]).toEqual(edges[0]);
  expect(edges[0][0]).toBeGreaterThan(0);
  expect(edges[0][1]).toBeLessThan(page.viewportSize()!.width);
  expect(await page.locator('.admin-workspace').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(page.locator('.nb-footer li, .nb-footer img')).toHaveCount(0);
}

async function expectEqualButtons(group: Locator) {
  const boxes = await group.evaluateAll(items => items.map(item => {
    const { width, height } = item.getBoundingClientRect();
    return { width, height };
  }));
  expect(boxes.length).toBeGreaterThan(1);
  for (const box of boxes) {
    expect(box.height).toBe(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(1);
  }
}

test('desktop tools, account rows and health panels follow the same grid', async ({ page }) => {
  await openAdmin(page, 1440);
  await expectAligned(page);
  await expectEqualButtons(page.locator('.header-nav .nav-link'));
  await expectEqualButtons(page.locator('#admin-sections button'));
  await expectEqualButtons(page.locator('.section-tabs button'));
  await expectEqualButtons(page.locator('.n-data-table .row-action'));
  const tools = await page.locator('.account-tools .query-bar > *, .account-paging .n-pagination-item, .account-paging .n-base-selection')
    .evaluateAll(els => els.map(e => [Math.round(e.getBoundingClientRect().top), e.getBoundingClientRect().height]));
  expect(tools.length).toBeGreaterThan(4);
  tools.forEach(box => expect(box).toEqual([tools[0][0], 44]));
  const table = await page.locator('.n-data-table').boundingBox();
  await page.getByTestId('admin-nav-domainHealth').click();
  await expect(page.locator('.panels')).toBeVisible();
  const panels = await page.locator('.panels').boundingBox();
  expect(panels!.x).toBeCloseTo(table!.x);
  expect(panels!.width).toBeCloseTo(table!.width);
  await expectEqualButtons(page.locator('.health .paired-actions button'));
  await expectAligned(page);
});

test('narrow screens preserve sorting, selection and access to all admin sections', async ({ page }) => {
  await openAdmin(page, 320);
  await expect(page.locator('.account-card')).toHaveCount(2);
  await expectAligned(page);
  await expectEqualButtons(page.locator('.section-tabs button'));
  await expectEqualButtons(page.locator('.account-card').first().locator('.row-action'));
  await page.locator('.card-paging .n-select').click();
  const resized = page.waitForRequest(r => r.url().includes('/admin/address?limit=50&offset=0'));
  await page.locator('.n-base-select-option').filter({ hasText: '50' }).click();
  await resized;
  await page.locator('.card-tools .n-select').click();
  const sorted = page.waitForRequest(r => r.url().includes('/admin/address?') && r.url().includes('sort_by=id'));
  await page.locator('.n-base-select-option').getByText('ID', { exact: true }).click();
  expect(new URL((await sorted).url()).searchParams.get('sort_order')).toBe('descend');
  const reversed = page.waitForRequest(r => r.url().includes('sort_order=ascend'));
  await page.locator('.card-tools button').click();
  await reversed;
  await page.locator('.card-tools .n-checkbox').click();
  await expect(page.locator('.account-card .n-checkbox--checked')).toHaveCount(2);
  await expectAligned(page);
  await page.locator('.section-tabs .more-panes').click();
  await page.locator('.n-dropdown-option').filter({ hasText: 'IP 黑名单' }).click();
  await expect(page.locator('.section-tabs [aria-current]')).toHaveText('IP 黑名单');
  await page.locator('.section-toggle').click();
  await page.getByTestId('admin-nav-domainHealth').click();
  await expect(page.locator('.panels')).toBeVisible();
  await expect(page.locator('#admin-sections')).toBeHidden();
  await expectAligned(page);
});

test('the message list and reader align with a long body and an open menu', async ({ page }) => {
  await openAdmin(page, 1360);
  await page.route('**/admin/mails?*', route => route.fulfill({
    headers, json: { count: 1, results: [{
      id: 42, address, source: 'team@example.org', created_at: '2026-01-01 12:00:00',
      raw: 'From: team@example.org\r\nSubject: Weekly summary\r\n\r\n' + 'Lorem ipsum\r\n'.repeat(90),
    }] },
  }));
  await page.locator('.received').first().click();
  const reader = page.locator('.mail-reader-card');
  await expect(reader).toBeVisible();
  const listBox = await page.locator('.mail-list-scroll').boundingBox();
  const readerBox = await reader.boundingBox();
  expect(readerBox!.y).toBeCloseTo(listBox!.y);
  expect(readerBox!.height).toBeCloseTo(listBox!.height);
  await expectEqualButtons(reader.locator('.mail-head-actions button'));
  const actions = await reader.locator('.mail-actions-bottom').boundingBox();
  expect(actions!.y + actions!.height).toBeLessThanOrEqual(readerBox!.y + readerBox!.height);
  const more = reader.getByRole('button', { name: '更多操作', exact: true });
  const actionsInMenu = page.locator('.mail-more-actions .n-button');
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    await page.emulateMedia({ reducedMotion });
    await more.click();
    await expect(actionsInMenu.first()).toBeFocused();
    await expectEqualButtons(actionsInMenu);
    await expectAligned(page);
    await page.keyboard.press('Escape');
    await expect(actionsInMenu).toHaveCount(0);
    await expect(more).toBeFocused();
  }
});

test('mobile Sent opens the selected address and submits a new query with pagination', async ({ page }) => {
  await openAdmin(page, 390, 'en');
  const sent = '**/admin/sendbox?*';
  await page.route(sent, route => route.fulfill({ headers, json: { results: [], count: 0 } }));
  const first = page.waitForRequest(sent);
  await page.locator('.account-card .sent').first().click();
  expect(new URL((await first).url()).searchParams.get('address')).toBe(address);
  await expect(page.locator('.section-tabs [aria-current]')).toHaveText('Sent');
  const input = page.locator('.mail-query input');
  await expect(input).toHaveValue(address);
  await input.fill('  sales+asia@example.org  ');
  const second = page.waitForRequest(sent);
  await input.press('Enter');
  const query = new URL((await second).url()).searchParams;
  expect(query.get('address')).toBe('sales+asia@example.org');
  expect(query.get('limit')).toBe('20');
  expect(query.get('offset')).toBe('0');
  await expectAligned(page);
});
