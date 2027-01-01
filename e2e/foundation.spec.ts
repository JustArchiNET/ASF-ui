import { test, expect } from '@playwright/test';

// Checks the build itself: path prefix, lazy scripts, styles and integrity
const prefixed = 'http://127.0.0.1:4174/ASF';

test.beforeEach(({ page }) => page.route(url => url.hostname !== '127.0.0.1', route => route.fulfill({ status: 200, body: '' })));

for (const address of ['/', '/bot/alpha/config', `${prefixed}`, `${prefixed}/`, `${prefixed}/bot/alpha/config`]) {
  test(`starts from ${address}`, async ({ page }) => {
    const base = address.startsWith(prefixed) ? '/ASF/' : '/';
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto(address);
    const view = page.locator('.migration');
    await expect(view).toBeVisible();
    await expect(view).toHaveCSS('display', 'grid');
    expect(await view.locator('img').evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', `${base}images/logo.png`);
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', `${base}manifest.json`);
    expect(errors).toEqual([]);
  });
}

for (const { name, pattern } of [{ name: 'main', pattern: /scripts\/(main|index)-.*\.js/ }, { name: 'lazy', pattern: /scripts\/MigrationView-.*\.js/ }]) {
  test(`refuses a changed ${name} script`, async ({ page }) => {
    let changed = 0;
    await page.route(pattern, async route => {
      const response = await route.fetch();
      changed++;
      await route.fulfill({ response, body: `${await response.text()}\n/* changed */` });
    });

    await page.goto('/');
    await expect.poll(() => changed).toBeGreaterThan(0);
    await page.waitForTimeout(500);
    await expect(page.locator('.migration')).toHaveCount(0);
  });
}
