import { test, expect, botCard, field, openBot } from './fixtures';

// Compares screenshots with the Vue 2 version. See playwright.config.ts for where the pictures are kept.
const simple = ['/releases', '/plugins', '/asf-bans', '/welcome'];

for (const dark of [false, true]) {
  for (const path of simple) {
    test(`${path} ${dark ? 'dark' : 'light'}`, async ({ page, asf }) => {
      asf.settings = { theme: dark ? 'red' : 'blue', darkMode: dark };
      await page.addInitScript(dark => localStorage.setItem('asf-ui:layout:dark-mode', String(dark)), dark);
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect.soft(page).toHaveScreenshot();
    });
  }
}

test('/setup', async ({ page, asf }) => {
  asf.password = 'x';
  await page.goto('/setup');
  await expect(page.locator('#password')).toBeVisible();
  await page.waitForTimeout(4000); // Notifications are gone
  await expect.soft(page).toHaveScreenshot();
});

test('small navigation and menus', async ({ page }) => {
  await page.goto('/plugins');
  await page.waitForLoadState('networkidle');
  await page.locator('.navigation__button').first().click();
  await page.locator('.navigation__button:has([data-icon="gears"])').click();
  await page.mouse.move(700, 600);
  await page.waitForTimeout(600);
  await expect.soft(page).toHaveScreenshot('small.png');
  await page.locator('.navigation__button:has([data-icon="language"])').click();
  await page.mouse.move(700, 600);
  await page.waitForTimeout(600);
  await expect.soft(page).toHaveScreenshot('languages.png');
  await page.locator('.brand').click();
  await page.mouse.move(700, 600);
  await page.waitForTimeout(600);
  await expect.soft(page).toHaveScreenshot('brand.png');
});

test('phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/plugins');
  await page.waitForLoadState('networkidle');
  await expect.soft(page).toHaveScreenshot();
});

for (const dark of [false, true]) {
  test(`bots ${dark ? 'dark' : 'light'}`, async ({ page, asf }) => {
    asf.settings = { theme: dark ? 'purple' : 'green', darkMode: dark };
    asf.bots.alpha.HasMobileAuthenticator = true;
    asf.bots.alpha.GamesToRedeemInBackgroundCount = 2;
    asf.redeemed = { UsedKeys: { 'AAAAA-AAAAA-AAAAA': 'Old game' }, UnusedKeys: {} };
    await page.addInitScript(dark => {
      localStorage.setItem('asf-ui:layout:dark-mode', String(dark));
      localStorage.setItem('asf-ui:layout:theme', dark ? '"purple"' : '"green"');
      localStorage.setItem('asf-ui:settings:fav-buttons', dark ? '31' : '0');
      localStorage.setItem('asf-ui:settings:game-name', String(dark));
      localStorage.setItem('asf-ui:settings:selected-bots', dark ? '["farming","online"]' : '[]');
    }, dark);
    const suffix = dark ? '-dark' : '';
    const settle = async () => { await page.mouse.move(700, 895); await page.waitForTimeout(500); };

    await openBot(page, 'alpha');
    await settle();
    await expect.soft(page).toHaveScreenshot(`bot${suffix}.png`);
    for (const window of ['2fa', 'bgr', 'delete'] as const) {
      await openBot(page, 'alpha', window);
      if (window === '2fa') await page.locator('.form-item__input-token').evaluate((input: HTMLInputElement) => { input.style.color = 'transparent'; });
      await settle();
      await expect.soft(page).toHaveScreenshot(`${window}${suffix}.png`);
    }
    await page.goto('/bots');
    await page.waitForLoadState('networkidle');
    await settle();
    await expect.soft(page).toHaveScreenshot(`bots${suffix}.png`);
    await openBot(page, 'charlie', '2fa');
    await settle();
    await expect.soft(page).toHaveScreenshot(`no-2fa${suffix}.png`);
  });
}

test('bots on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/bots');
  await page.waitForLoadState('networkidle');
  await expect.soft(page).toHaveScreenshot('bots-phone.png');
  await openBot(page, 'alpha');
  await page.mouse.move(5, 795);
  await page.waitForTimeout(500);
  await expect.soft(page).toHaveScreenshot('bot-phone.png');
});

for (const dark of [false, true]) {
  test(`config ${dark ? 'dark' : 'light'}`, async ({ page, asf }) => {
    asf.settings = { theme: dark ? 'purple' : 'green', darkMode: dark };
    await page.addInitScript(dark => {
      localStorage.setItem('asf-ui:layout:dark-mode', String(dark));
      localStorage.setItem('asf-ui:layout:theme', dark ? '"purple"' : '"green"');
      localStorage.setItem('asf-ui:settings:display-categories', String(!dark));
    }, dark);
    const shoot = async (name: string) => {
      await page.mouse.move(700, 895);
      await page.waitForTimeout(500);
      await expect.soft(page).toHaveScreenshot(`config-${name}${dark ? '-dark' : ''}.png`);
    };

    await page.goto('/ui-config');
    await expect(page.locator('#defaultView')).toBeVisible();
    await shoot('ui');
    await page.goto('/asf-config');
    await expect(page.locator('#IPCPassword')).toBeVisible();
    await shoot('asf');
    await field(page, 'IPCPassword').locator('.form-item__label [data-icon="key"]').click();
    await expect(page.locator('#hash')).toBeVisible();
    await shoot('hash');

    await openBot(page, 'alpha', 'config');
    await expect(page.getByRole('button', { name: 'Team Fortress 2 (440)' })).toBeVisible();
    await shoot('bot');
    await field(page, 'SteamUserPermissions').scrollIntoViewIfNeeded();
    await field(page, 'SteamUserPermissions').locator('.multiselect').click();
    await shoot('bot-select');
    await page.goto('/bots');
    await page.locator('.bot-placeholder').click();
    await expect(page.locator('#Name')).toBeVisible();
    await shoot('create');

    await page.goto('/mass-editor');
    await botCard(page, 'alpha').click();
    await shoot('mass-bots');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.locator('.multiselect').click();
    for (const name of ['OnlineStatus', 'HoursUntilCardDrops']) await page.locator('.multiselect__option', { hasText: name }).click();
    await shoot('mass-properties');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Next' }).click();
    await shoot('mass-values');
    await page.getByRole('button', { name: 'Next' }).click();
    await shoot('mass-check');
  });
}

test('config on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/asf-config');
  await expect(page.locator('#IPCPassword')).toBeVisible();
  await page.waitForTimeout(500);
  await expect.soft(page).toHaveScreenshot('config-asf-phone.png');
  await openBot(page, 'alpha', 'config');
  await expect(page.getByRole('button', { name: 'Team Fortress 2 (440)' })).toBeVisible();
  await page.mouse.move(5, 795);
  await page.waitForTimeout(500);
  await expect.soft(page).toHaveScreenshot('config-bot-phone.png');
});

for (const phone of [false, true]) {
  test(`terminal ${phone ? 'phone' : 'desktop'}`, async ({ page, asf }) => {
    if (phone) await page.setViewportSize({ width: 390, height: 800 });
    await page.addInitScript(phone => {
      localStorage.setItem('asf-ui:settings:logInformation', phone ? '13' : '15');
      localStorage.setItem('asf-ui:settings:logTimestamp', phone ? '"timeOnlyUs"' : '"timeDateEu"');
    }, phone);
    const suffix = phone ? '-phone' : '';
    await page.goto('/commands');
    const input = page.locator('.terminal__input').first();
    await input.fill('help pause');
    await input.press('Enter');
    await input.fill('pause al');
    await expect(page.locator('.terminal-message')).toHaveCount(3);
    await page.waitForTimeout(300);
    await expect.soft(page).toHaveScreenshot(`commands${suffix}.png`, { caret: 'hide' });
    await input.fill('');
    await page.locator('.sign-input').click();
    await page.mouse.move(200, 790);
    await page.waitForTimeout(300);
    await expect.soft(page).toHaveScreenshot(`commands-list${suffix}.png`);

    await page.goto('/log');
    await expect.poll(() => asf.log).not.toBeNull();
    const lines = [
      'INFO|ASF|InitASF() ArchiSteamFarm V6.1.0.0', 'WARN|alpha|Something is odd', 'ERROR|alpha|Failed | with a separator',
      `DEBUG|ASF|${'long '.repeat(60)}`, 'Trace|ASF|trace',
    ].map(line => `2026-12-31 15:04:05|ArchiSteamFarm-1|${line}`);
    for (const line of [...lines, 'A message of a plugin']) asf.log!.send(JSON.stringify({ Result: line }));
    await expect(page.locator('.terminal-message')).toHaveCount(6);
    await page.mouse.move(200, 790);
    await page.waitForTimeout(300);
    await expect.soft(page).toHaveScreenshot(`log${suffix}.png`);
  });
}
