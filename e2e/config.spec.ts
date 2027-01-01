import { test, expect, botCard, field, openBot } from './fixtures';
import { swagger } from './data';

// What the editor sends back when nothing was changed: uint64 values only as string
function editable(config: Record<string, any>) {
  const { SteamMasterClanID, SteamOwnerID, ...rest } = JSON.parse(JSON.stringify(config));
  return rest;
}

test('saves every kind of bot setting and leaves the rest untouched', async ({ page, asf }) => {
  const original = editable(asf.bots.alpha.BotConfig);
  await openBot(page, 'alpha', 'config');

  await field(page, 'Enabled').getByRole('switch').click();
  await page.locator('#OnlineStatus').selectOption({ label: 'Busy' });
  await expect(page.locator('#OnlineStatus option', { hasText: 'Max' })).toHaveCount(0);
  await page.locator('#BotBehaviour').selectOption({ label: 'DismissInventoryNotifications' });
  await field(page, 'BotBehaviour').getByRole('button', { name: 'RejectInvalidFriendInvites' }).click();
  await page.locator('#HoursUntilCardDrops').fill('5');
  await page.locator('#CustomGamePlayedWhileFarming').fill('Testing');
  await page.locator('#LootableTypes').selectOption({ label: 'Emoticon' });
  await field(page, 'LootableTypes').getByRole('button', { name: 'BoosterPack' }).click();
  await page.locator('#FarmingOrders').selectOption({ label: 'AppIDsAscending' });
  await page.locator('#s_SteamMasterClanID').fill('103582791400000002');

  const permissions = field(page, 'SteamUserPermissions');
  await permissions.locator('.multiselect').click();
  await permissions.locator('.multiselect__input').fill('76561198000000099');
  await permissions.locator('.multiselect__input').press('Enter');
  await permissions.locator('select').selectOption({ label: 'Operator' });
  await permissions.getByRole('button', { name: 'Add' }).click();
  await permissions.getByRole('button', { name: '76561198000000001' }).click();

  const games = field(page, 'GamesPlayedWhileIdle');
  await expect(games.getByRole('button', { name: 'Team Fortress 2 (440)' })).toBeVisible();
  await games.locator('.multiselect').click();
  await games.locator('.multiselect__input').fill('portal');
  await expect(games.locator('.multiselect__option', { hasText: 'Portal 2 (620)' })).toBeVisible();
  await games.locator('.multiselect__input').press('Enter');
  await expect(games.getByRole('button', { name: 'Portal 2 (620)' })).toBeVisible();

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL('/bot/alpha');

  expect(asf.find('POST', 'bot/alpha').map(({ body }) => body)).toEqual([{
    botConfig: {
      ...original,
      Enabled: true,
      OnlineStatus: 2,
      BotBehaviour: 8,
      HoursUntilCardDrops: 5,
      CustomGamePlayedWhileFarming: 'Testing',
      LootableTypes: [2, 3, 5],
      FarmingOrders: [2, 1],
      s_SteamMasterClanID: '103582791400000002',
      SteamUserPermissions: { '76561198000000099': 2 },
      GamesPlayedWhileIdle: [440, 620],
    },
  }]);
});

test('does not save a bot config without changes', async ({ page, asf }) => {
  await openBot(page, 'alpha', 'config');
  await page.locator('#HoursUntilCardDrops').fill('5');
  await page.locator('#HoursUntilCardDrops').fill('3');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('You did not make any changes!')).toBeVisible();
  expect(asf.find('POST', 'bot/alpha')).toHaveLength(0);
});

test('only clears a secret value on request', async ({ page, asf }) => {
  const original = editable(asf.bots.alpha.BotConfig);
  await openBot(page, 'alpha', 'config');
  await field(page, 'SteamLogin').locator('.input-string__clear').click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL('/bot/alpha');
  expect(asf.find('POST', 'bot/alpha').map(({ body }) => body)).toEqual([{ botConfig: { ...original, SteamLogin: null } }]);
});

test('carries an encrypted password over to the bot config, but not in the address', async ({ page, asf }) => {
  await openBot(page, 'alpha', 'config');
  await field(page, 'SteamPassword').locator('.form-item__label [data-icon="key"]').click();
  await expect(page).toHaveURL('/bot/alpha/config/SteamPassword/encrypt');

  await page.locator('#window-PasswordFormat').selectOption({ label: 'AES' });
  await page.locator('#password').fill('hunter2');
  await page.getByRole('button', { name: 'Encrypt' }).click();

  await expect(page).toHaveURL('/bot/alpha/config');
  await expect(page.locator('#SteamPassword')).toHaveValue('protected(hunter2)');
  expect(asf.find('POST', 'asf/encrypt').map(({ body }) => body)).toEqual([{ CryptoMethod: 1, StringToEncrypt: 'hunter2' }]);

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL('/bot/alpha');
  expect(asf.find('POST', 'bot/alpha')[0].body.botConfig).toMatchObject({ PasswordFormat: 1, SteamPassword: 'protected(hunter2)' });
});

test('saves the ASF config with a hashed password and waits for the restart', async ({ page, asf }) => {
  const original = editable(asf.globalConfig);
  await page.goto('/asf-config');
  await field(page, 'IPCPassword').locator('.form-item__label [data-icon="key"]').click();
  await page.locator('#window-IPCPasswordFormat').selectOption({ label: 'SCrypt' });
  await page.locator('#hash').fill('hunter2');
  await page.locator('#hash').press('Enter');
  await expect(page).toHaveURL('/asf-config');
  await expect(page.locator('#IPCPassword')).toHaveValue('protected(hunter2)');

  const blacklist = field(page, 'Blacklist');
  await blacklist.locator('input').fill('440');
  await blacklist.locator('input').press('Enter');

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Restart in progress, please wait...')).toBeVisible();
  await expect(page.getByText('Restarted!')).toBeVisible();
  await expect(page).toHaveURL('/bots');
  expect(asf.find('POST', 'asf').map(({ body }) => body)).toEqual([{
    globalConfig: { ...original, Blacklist: [440, 730], IPCPassword: 'protected(hunter2)', IPCPasswordFormat: 1 },
  }]);
});

test('changes selected settings of several bots at once', async ({ page, asf }) => {
  // The Vue 2 version also sent the rounded SteamMasterClanID
  const original = editable(asf.bots.alpha.BotConfig);
  await page.goto('/mass-editor');
  await botCard(page, 'alpha').click();
  await botCard(page, 'charlie').click();
  await page.getByRole('button', { name: 'Next' }).click();

  await page.locator('.multiselect').click();
  for (const name of ['OnlineStatus', 'HoursUntilCardDrops', 'FarmingOrders']) await page.locator('.multiselect__option', { hasText: name }).click();
  await page.locator('.multiselect__option', { hasText: 'FarmingOrders' }).click(); // Deselects it again
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Next' }).click();

  await page.locator('#OnlineStatus').selectOption({ label: 'Away' });
  await page.locator('#HoursUntilCardDrops').fill('7');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Configs for selected bots have been saved!')).toBeVisible();

  const expected = [{ botConfig: { ...original, OnlineStatus: 3, HoursUntilCardDrops: 7 } }];
  for (const name of ['alpha', 'charlie']) expect(asf.find('POST', `bot/${name}`).map(({ body }) => body), name).toEqual(expected);
  expect(asf.find('POST', 'bot/bravo')).toHaveLength(0);
});

// Not part of the Vue 2 version or broken there
test('creates a copy of a bot', async ({ page, asf }) => {
  const original = editable(asf.bots.alpha.BotConfig);
  await openBot(page, 'alpha', 'config');
  await page.getByRole('button', { name: 'Copy bot' }).click();
  await page.locator('#Name').fill('bravo');
  await page.locator('#SteamLogin').fill('new-login');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText("There's already a bot named bravo")).toBeVisible();

  await page.locator('#Name').fill('delta');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page).toHaveURL('/bots');
  await expect(botCard(page, 'delta')).toBeVisible();
  expect(asf.find('POST', 'bot/delta').map(({ body }) => body)).toEqual([{ botConfig: { ...original, SteamLogin: 'new-login' } }]);
});

test('keeps other changes of the ASF config while a password is hashed', async ({ page, asf }) => {
  await page.goto('/asf-config');
  await page.locator('#CurrentCulture').fill('da-DK');
  await field(page, 'IPCPassword').locator('.form-item__label [data-icon="key"]').click();
  await page.locator('#hash').fill('hunter2');
  await page.locator('#hash').press('Enter');
  await expect(page.locator('#IPCPassword')).toHaveValue('protected(hunter2)');
  await expect(page.locator('#CurrentCulture')).toHaveValue('da-DK');

  // The hash is only used once
  await page.goto('/asf-config');
  await expect(page.locator('#IPCPassword')).toHaveValue('');
  expect(asf.find('POST', 'asf')).toHaveLength(0);
});

test('switches between the configs of bots', async ({ page, asf }) => {
  asf.bots.bravo.BotConfig.HoursUntilCardDrops = 9;
  await openBot(page, 'alpha', 'config');
  await page.locator('#HoursUntilCardDrops').fill('5');
  await page.locator('.modal__arrow.right').click();
  await expect(page).toHaveURL('/bot/bravo/config');
  await expect(page.locator('#HoursUntilCardDrops')).toHaveValue('9');

  // Empty numbers go back to the default, invalid ones show an error
  await page.locator('#HoursUntilCardDrops').fill('');
  await page.locator('#HoursUntilCardDrops').blur();
  await expect(page.locator('#HoursUntilCardDrops')).toHaveValue('3');
  await page.locator('#HoursUntilCardDrops').fill('300');
  await expect(page.getByText('Value is greater than allowed (255)!')).toBeVisible();
});

test('closes a search with Escape, but not the window around it', async ({ page }) => {
  await openBot(page, 'alpha', 'config');
  const games = field(page, 'GamesPlayedWhileIdle');
  await games.locator('.multiselect').click();
  await games.locator('.multiselect__input').press('Escape');
  await expect(games.locator('.multiselect__content-wrapper')).toBeHidden();
  await expect(page).toHaveURL('/bot/alpha/config');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/bots');
});

test('opens and closes the description of a property', async ({ page }) => {
  await page.goto('/ui-config');
  const setting = page.locator('.form-item--config').first();
  const description = setting.locator('.form-item__description');
  await expect(description).toBeHidden();
  await setting.locator('[data-icon="question"]').click();
  await expect(description).toBeVisible();
  await expect.poll(async () => (await description.boundingBox())!.height).toBeGreaterThan(30);
  await setting.locator('[data-icon="question"]').click();
  await expect(description).toBeHidden();
});

test('applies the interface settings without a reload', async ({ page }) => {
  await page.goto('/ui-config');
  await page.evaluate(() => { (window as any).stillHere = true; });
  await page.locator('#favButtons').selectOption({ label: 'All' });
  await page.locator('.form-item--config', { hasText: 'categories' }).getByRole('switch').click();
  await expect(page.locator('.form-group')).not.toHaveCount(0);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.form-group')).toHaveCount(0);
  await page.getByRole('link', { name: 'Bots', exact: true }).click();
  await expect(botCard(page, 'alpha').locator('.bot__action')).toHaveCount(5);
  expect(await page.evaluate(() => (window as any).stillHere)).toBe(true);
});

test('checks and saves the license', async ({ page, asf }) => {
  await page.goto('/asf-config');
  await page.locator('#LicenseID').fill('nonsense');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('LicenseID is not valid!')).toBeVisible();
  expect(asf.find('POST', 'asf')).toHaveLength(0);

  const license = '0123abcd-0123-0123-0123-0123456789ab';
  await page.locator('#LicenseID').fill(license);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => asf.find('POST', 'asf').map(({ body }) => body.globalConfig.LicenseID)).toEqual([license]);
});

test('searches long configs and keeps what was entered', async ({ page, asf }) => {
  const description = structuredClone(swagger) as any;
  const { properties } = description.paths['/Api/ASF'].post.requestBody.content['application/json'].schema.properties.GlobalConfig;
  for (let i = 0; i < 15; i++) properties[`Extra${i}`] = { type: 'integer', format: 'uint8', default: 0 };
  await page.route('**/swagger/ASF/swagger.json', route => route.fulfill({ json: description }));
  await page.goto('/asf-config');

  await page.locator('#CurrentCulture').fill('de-DE');
  const settings = page.locator('.form-item--config:visible');
  await page.getByRole('searchbox').fill('autorest');
  await expect(settings).toHaveCount(1);
  await field(page, 'AutoRestart').getByRole('switch').click();
  await page.getByRole('searchbox').fill('nothing like this');
  await expect(settings).toHaveCount(0);
  await expect(page.locator('.config-editor__no-result')).toBeVisible();

  await page.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => asf.find('POST', 'asf')[0]?.body.globalConfig).toMatchObject({ AutoRestart: false, CurrentCulture: 'de-DE' });
});

test('keeps the save button visible in long configs', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 400 });
  await page.goto('/asf-config');
  await expect(page.getByRole('button', { name: 'Save' })).toBeInViewport({ ratio: 1 });
});
