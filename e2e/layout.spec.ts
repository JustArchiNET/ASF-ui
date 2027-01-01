import { test, expect } from './fixtures';

const icon = (name: string) => `.navigation__button:has([data-icon="${name}"])`;

test('waits for a restart, also while ASF cannot be reached', async ({ page, asf }) => {
  await page.goto('/plugins');
  await page.locator('.brand').click();
  await page.locator('.brand__menu-item', { hasText: 'Restart' }).click();
  await expect(page).toHaveURL('/setup');
  asf.down = true;
  await expect(page.locator('.brand__menu')).toHaveCount(0);
  await expect(page.locator('.status-text')).toContainText('Restart in progress');
  await page.waitForTimeout(2500);
  await expect(page).toHaveURL('/setup');
  asf.startTime = Date.now();
  asf.down = false;
  await expect(page.locator('.notification--success')).toBeVisible();
  await expect(page).toHaveURL('/bots');
});

test('shows the setup page while ASF is down and continues by itself', async ({ page, asf }) => {
  await page.goto('/plugins');
  await expect(page.locator('.plugin')).toHaveCount(2);
  asf.down = true;
  await expect(page).toHaveURL('/setup');
  await expect(page.locator('.status-text')).toContainText('4');
  asf.down = false;
  await expect(page).toHaveURL('/plugins');
  // The setup page is gone, so it must not react to this connection loss anymore
  await page.getByRole('link', { name: 'Bots', exact: true }).click();
  await expect(page).toHaveURL('/bots');
});

test('notifications can be clicked, held and disappear', async ({ page }) => {
  await page.goto('/plugins');
  await page.getByRole('button', { name: 'Update' }).click();
  const notifications = page.locator('.notification');
  await expect(notifications).toHaveCount(2); // The attempt and the answer of ASF
  const box = (await notifications.last().boundingBox())!;
  expect(Math.round(box.x + box.width / 2)).toBe(700);

  await notifications.first().hover();
  await page.waitForTimeout(4200);
  await expect(notifications).toHaveCount(1);
  await page.mouse.move(5, 5);
  await expect(notifications).toHaveCount(0);

  await page.getByRole('button', { name: 'Update' }).click();
  await notifications.filter({ hasText: 'MyPlugin' }).click();
  await expect(page).toHaveURL('/log');
});

test('removes bans', async ({ page, asf }) => {
  asf.bans = ['10.0.0.1', '::1', '10.0.0.3'];
  await page.goto('/asf-bans');
  await page.locator('.ban', { hasText: '::1' }).locator('[data-icon="trash"]').click();
  await expect(page.locator('.ban')).toHaveCount(2);
  expect(asf.bans).toEqual(['10.0.0.1', '10.0.0.3']);
  await page.getByRole('button', { name: 'Remove all' }).click();
  await expect(page.locator('.ban')).toHaveCount(0);
  expect(asf.bans).toEqual([]);
});

test('closes menus with a click outside', async ({ page }) => {
  await page.goto('/plugins');
  const sideMenu = page.locator('.side-menu');
  const languages = page.locator('.navigation__language-picker');
  const brand = page.locator('.brand__menu');

  await page.locator(icon('gears')).click();
  await expect(sideMenu).not.toHaveClass(/hidden/);
  await page.locator(icon('language')).click();
  await expect(sideMenu).toHaveClass(/hidden/);
  await expect(languages.locator('img')).toHaveCount(40);
  expect(await languages.locator('img').evaluateAll(images => images.filter(image => !(image as HTMLImageElement).naturalWidth).map(image => (image as HTMLImageElement).alt))).toEqual([]);
  await page.locator('.brand').click();
  await expect(languages).toHaveCount(0);
  await expect(brand).toBeVisible();
  await page.locator('.content').click({ position: { x: 500, y: 600 } });
  await expect(brand).toHaveCount(0);
});

test('shows tooltips after the chosen delay', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('asf-ui:settings:tooltip-delay', '800'));
  await page.goto('/plugins');
  await page.locator(icon('gears')).hover();
  await page.waitForTimeout(400);
  await expect(page.locator('.v-popper__popper--shown')).toHaveCount(0);
  await expect(page.locator('.v-popper__popper--shown')).toBeVisible();
  await expect(page.locator('.v-popper__popper--shown .v-popper__inner')).toHaveCSS('background-color', 'rgb(34, 45, 50)');
});

test('logs out', async ({ page, asf }) => {
  asf.password = 'secret';
  await page.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('asf-ui:ipc-password', '"secret"'); } });
  await page.goto('/plugins');
  await page.locator(icon('right-from-bracket')).click();
  await expect(page).toHaveURL('/setup');
  await expect(page.locator('#password')).toBeVisible();
  await expect(page.locator('#password')).toHaveValue('');
});
