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
    // Read both rectangles in one frame. The textarea can resize while Naive UI
    // settles after a viewport change, making sequential boundingBox calls disagree.
    await expect.poll(() => page.locator('.guided').evaluate(el => {
      const panel = el.querySelector('.entry-form')!.getBoundingClientRect();
      const aside = el.querySelector('.mailbox-guide')!.getBoundingClientRect();
      const stacked = innerWidth < 1024;
      return {
        aligned: Math.abs(stacked ? panel.x - aside.x : panel.y - aside.y) < 0.5,
        spaced: (stacked ? aside.top - panel.bottom : aside.left - panel.right) >= 15.5,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    })).toEqual({ aligned: true, spaced: true, overflow: 0 });
  }
  await form.getByRole('tab', { name: '登录并绑定' }).press('ArrowRight');
  await form.locator('.address-compose input').first().fill('hello');
  await expect(guide.locator('.preview-address')).toHaveText('hello@' + domains[0]);
  await expect(add).toHaveAttribute('aria-selected', 'true');
  await page.setViewportSize({ width: 1280, height: 900 });
  const currentLabel = form.locator('.n-tabs-tab--active .n-tabs-tab__label');
  await expect(currentLabel).toHaveText('创建邮箱');
  await expect.poll(() => currentLabel.evaluate(el => {
    const marker = getComputedStyle(el, '::after');
    return marker.left === '0px' && marker.right === '0px' && new DOMMatrix(marker.transform).a === 1;
  })).toBe(true);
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

test('home motion can be paused by keyboard and follows reduced motion preferences', async ({ page }) => {
  await settings(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(FRONTEND_URL + '/en/');
  const title = page.locator('.entry-copy h1');
  await expect(title).toHaveAccessibleName('Temporary email, on demand');
  await expect(title.locator('.token')).toHaveText(['Temporary', 'email,', 'on', 'demand']);
  const track = page.locator('.nb-marquee-track');
  expect(await track.evaluate(el => el.clientWidth >= 2 * el.parentElement!.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Pause scrolling' }).press('Enter');
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  await page.getByRole('button', { name: 'Resume scrolling' }).press('Space');
  await expect(track).toHaveCSS('animation-play-state', 'running');
  const faq = page.locator('.faq-head').first();
  await faq.press('Enter');
  await expect(faq).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#faq1Q')).toHaveAttribute('aria-hidden', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(track).toBeHidden();
  await expect(title.locator('.token').first()).toHaveCSS('animation-name', 'none');
  // The global reduced-motion rule uses 0.01ms to preserve transition events.
  expect(await page.locator('#faq1Q').evaluate(el => {
    const duration = getComputedStyle(el).transitionDuration;
    return parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
  })).toBeLessThanOrEqual(0.01);
  await faq.press('Enter');
  await expect(page.locator('#faq1Q')).toBeHidden();
});
