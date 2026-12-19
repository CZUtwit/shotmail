import { expect, test, type Page } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

const domains = ['mail.example.org', 'account.example.net', 'test.example.org', 'more.example.org', 'extra.example.org'];
const address = 'very-long-mailbox-name-for-the-smallest-viewport@example.org';

async function settings(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/open_api/settings', route => route.fulfill({ json: {
    title: 'ShotMail', enableUserCreateEmail: true, enableAddressExpiry: true, enableSendMail: true, domains,
  } }));
}

test('user addresses align with the header, stack at 900px and confirm unlinking', async ({ page }) => {
  await settings(page);
  await page.addInitScript(() => localStorage.setItem('userJwt', 'test'));
  await page.route('**/user_api/settings', route => route.fulfill({ json: { user_id: 5, user_email: 'test@example.org' } }));
  await page.route('**/user_api/open_settings', route => route.fulfill({ json: { enable: true } }));
  await page.route('**/user_api/bind_address?*', route => route.fulfill({ json: {
    count: 65, results: [{ id: 13, name: address, mail_count: 3, send_count: 1, expires_at: null }],
  } }));
  let unlinks = 0;
  await page.route('**/user_api/unbind_address', route => {
    unlinks++;
    return route.fulfill({ json: { success: true } });
  });
  await page.goto(FRONTEND_URL + '/zh/user');
  for (const width of [1440, 901, 900, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const compact = width <= 900;
    const panel = page.locator(compact ? '.address-management .address-card' : '.address-management .n-data-table');
    await expect(panel).toContainText(address);
    const bounds = await page.locator('.top-nav,.quick-address-row,.address-toolbar,.address-management .address-card,.address-management .n-data-table,.nb-footer')
      .evaluateAll(items => items.map(el => {
        const rect = el.getBoundingClientRect();
        return [Math.round(rect.left), Math.round(rect.right)];
      }));
    expect(bounds).toHaveLength(5);
    bounds.forEach(bound => expect(bound).toEqual(bounds[0]));
    const actions = panel.locator('.address-actions button');
    await expect(actions).toHaveText(['进入邮箱', '更多']);
    const sizes = await actions.evaluateAll(els => els.map(el => [el.clientWidth, el.getBoundingClientRect().height]));
    expect(sizes[0][1]).toBe(44);
    expect(sizes[0]).toEqual(sizes[1]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (compact) {
      const controls = page.locator('.quick-address-row > *, .address-query > *');
      const boxes = await controls.evaluateAll(els => els.map(el => [el.clientWidth, el.getBoundingClientRect().height]));
      expect(boxes).toHaveLength(4);
      boxes.forEach(([w, h]) => { expect(w).toBeGreaterThanOrEqual(width - 40); expect(h).toBe(44); });
    } else {
      expect(await panel.locator('th').evaluateAll(els => els.every(e => e.scrollWidth <= e.clientWidth + 1))).toBe(true);
    }
  }
  await page.getByRole('button', { name: '更多', exact: true }).click();
  await expect(page.getByText('地址凭证', { exact: true })).toBeVisible();
  await expect(page.getByText('转移邮箱', { exact: true })).toBeVisible();
  await page.locator('.address-unbind').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText(address);
  await dialog.getByText('取消', { exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(unlinks).toBe(0);
});

test('home domain list expands in place and the footer shortcut stays clear of FAQ controls', async ({ page }) => {
  await settings(page);
  await page.goto(FRONTEND_URL + '/zh/');
  const chips = page.locator('#home-domains li');
  await expect(chips).toHaveCount(3);
  await page.locator('.domain-toggle').click();
  await expect(chips).toHaveCount(domains.length);
  await page.locator('.domain-toggle').click();
  await expect(chips).toHaveCount(3);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await page.locator('.faq-head').last().click();
    await page.locator('.nb-footer').scrollIntoViewIfNeeded();
    const button = page.locator('.back-top');
    await expect(button).toBeInViewport();
    await expect(button).not.toHaveClass(/floating/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await button.evaluate(el => el.getBoundingClientRect().top >= document.querySelector('.faq-list')!.getBoundingClientRect().bottom)).toBe(true);
    await button.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test('mailbox setup pairs the form with safe guidance and supports keyboard navigation', async ({ page }) => {
  await settings(page);
  await page.addInitScript(() => localStorage.setItem('userJwt', 'test'));
  await page.route('**/user_api/settings', route => route.fulfill({ json: { user_id: 5, user_email: 'test@example.org' } }));
  await page.route('**/user_api/open_settings', route => route.fulfill({ json: { enable: true } }));
  await page.route('**/user_api/bind_address?*', route => route.fulfill({ json: { count: 0, results: [] } }));
  await page.goto(FRONTEND_URL + '/zh/user');
  const list = page.getByRole('tab', { name: '邮箱列表' });
  await list.press('ArrowRight');
  const add = page.getByRole('tab', { name: '添加邮箱' });
  await expect(add).toHaveAttribute('aria-selected', 'true');
  await expect(add).toBeFocused();
  const form = page.locator('.guided .entry-form');
  const guide = page.locator('.mailbox-guide');
  await form.locator('textarea').fill('private-test-credential');
  await expect(guide).not.toContainText('private-test-credential');
  for (const width of [1440, 1024, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const panel = await form.boundingBox();
    const aside = await guide.boundingBox();
    expect(panel).not.toBeNull();
    expect(aside).not.toBeNull();
    if (width >= 1024) {
      expect(panel!.y).toBeCloseTo(aside!.y, 0);
      expect(panel!.x + panel!.width).toBeLessThan(aside!.x);
    } else {
      expect(panel!.x).toBeCloseTo(aside!.x, 0);
      expect(panel!.y + panel!.height).toBeLessThan(aside!.y);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await form.getByRole('tab', { name: '登录并绑定' }).press('ArrowRight');
  await form.locator('.address-compose input').first().fill('hello');
  await expect(guide.locator('.preview-address')).toHaveText('hello@' + domains[0]);
  await expect(add).toHaveAttribute('aria-selected', 'true');
  await page.setViewportSize({ width: 1280, height: 900 });
  const art = guide.locator('.mail-art');
  await art.hover({ position: { x: 32, y: 32 } });
  const transform = () => art.locator('svg').evaluate(svg => getComputedStyle(svg).transform);
  expect(await transform()).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await art.hover({ position: { x: 80, y: 30 } });
  await expect.poll(transform).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(transform).toBe('none');
});
