import { test, expect } from './fixtures';

// Compares screenshots with the Vue 2 version. See playwright.config.ts for where the pictures are kept.
const simple = ['/releases', '/plugins', '/asf-bans', '/welcome'];

for (const dark of [false, true]) {
  for (const path of simple) {
    test(`${path} ${dark ? 'dark' : 'light'}`, async ({ page, asf }) => {
      asf.settings = { theme: dark ? 'red' : 'blue', darkMode: dark };
      await page.addInitScript(dark => localStorage.setItem('asf-ui:layout:dark-mode', String(dark)), dark);
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot();
    });
  }
}

test('/setup', async ({ page, asf }) => {
  asf.password = 'x';
  await page.goto('/setup');
  await expect(page.locator('#password')).toBeVisible();
  await page.waitForTimeout(4000); // Notifications are gone
  await expect(page).toHaveScreenshot();
});

test('small navigation and menus', async ({ page }) => {
  await page.goto('/plugins');
  await page.waitForLoadState('networkidle');
  await page.locator('.navigation__button').first().click();
  await page.locator('.navigation__button:has([data-icon="gears"])').click();
  await page.mouse.move(700, 600);
  await page.waitForTimeout(600);
  await expect(page).toHaveScreenshot('small.png');
  await page.locator('.navigation__button:has([data-icon="language"])').click();
  await page.mouse.move(700, 600);
  await page.waitForTimeout(600);
  await expect(page).toHaveScreenshot('languages.png');
  await page.locator('.brand').click();
  await page.mouse.move(700, 600);
  await page.waitForTimeout(600);
  await expect(page).toHaveScreenshot('brand.png');
});

test('phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/plugins');
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveScreenshot();
});
