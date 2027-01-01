import { test, expect, botCard, openBot } from './fixtures';

const keys = ['AAAAA-AAAAA-AAAAA', 'BBBBB-BBBBB-BBBBB', 'CCCCC-CCCCC-CCCCC', 'DDDDD-DDDDD-DDDDD', 'EEEEE-EEEEE-EEEEE-EEEEE-EEEEE'];

test('finds and redeems keys in every format', async ({ page, asf }) => {
  asf.redeemed = { UsedKeys: { [keys[0]]: 'Old game' }, UnusedKeys: {} };
  await openBot(page, 'alpha', 'bgr');
  await expect(page.locator('.form-item__textarea')).toBeFocused();
  await page.getByRole('button', { name: '1 used' }).click();
  await expect(page.locator('.bgr__table')).toContainText('Old game');
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await page.locator('.modal').getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByRole('button', { name: '1 used' })).toHaveCount(0);

  await page.locator('.form-item__textarea').fill(`${keys[0]}: First\nSecond game\n${keys[1]}\nThird\n${keys[2]}\n\nFourth - ${keys[3]}\n${keys[4]}`);
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.bgr__table tr')).toHaveCount(6);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('.form-item__textarea')).toHaveValue(/Second game/);
  await page.getByRole('button', { name: 'Check' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.locator('.subtitle')).toContainText('5');
  expect(asf.find('POST', 'bot/alpha/gamesToRedeemInBackground').map(({ body }) => body)).toEqual([{
    gamesToRedeemInBackground: { [keys[0]]: 'First', [keys[1]]: 'Second game', [keys[2]]: 'Third', [keys[3]]: 'Fourth', [keys[4]]: keys[4] },
  }]);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL('/bot/alpha');
});

test('handles 2FA', async ({ page, asf }) => {
  asf.bots.alpha.HasMobileAuthenticator = true;
  asf.bots.charlie.HasMobileAuthenticator = true;
  asf.bots.charlie.Nickname = '<b>C</b>';
  await page.addInitScript(() => localStorage.setItem('asf-ui:settings:nicknames', 'true'));
  await page.goto('/bots');
  await page.goto('/bot/alpha/2fa');
  const token = page.locator('.form-item__input-token');
  await expect(token).toHaveValue('TOKA1');
  await page.locator('.button--helper').first().click();
  await expect(token).toHaveValue('TOKA2');
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.locator('.notification--success')).toContainText('3');
  await page.getByRole('button', { name: 'Reject' }).click();
  await expect(page.locator('.notification--info')).toBeVisible();

  // Each bot gets its own token
  await page.locator('.modal__arrow.left').click();
  await expect(token).toHaveValue('TOKC3');

  // Names are shown as text, never as HTML
  await page.locator('.form-item__delete a').click();
  await expect(page).toHaveURL('/bot/charlie/2fa/delete');
  await expect(page.locator('.info')).toContainText('<b>C</b>');
  await page.locator('#input').fill('<b>C</b>');
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL('/bots');
  expect(asf.bots.charlie.HasMobileAuthenticator).toBe(false);

  await page.goto('/bot/charlie/2fa');
  await page.locator('input[type="file"]').setInputFiles({ name: 'charlie.maFile', mimeType: 'application/json', buffer: Buffer.from('{"secret":1}') });
  await expect(page).toHaveURL('/bots');
  expect(asf.find('POST', 'bot/charlie/twoFactorAuthentication')[0].body).toEqual({ secret: 1 });
});

test('asks for the input a bot needs before it starts', async ({ page, asf }) => {
  asf.globalConfig.Headless = true;
  asf.bots.bravo.RequiredInput = 3;
  await page.goto('/bots');
  await expect(botCard(page, 'bravo')).toContainText('input');
  await botCard(page, 'bravo').locator('[data-icon="power-off"]').click();
  await expect(page).toHaveURL('/bot/bravo/input/SteamGuard');
  await expect(page.locator('#input')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.notification--error')).toBeVisible();
  await page.keyboard.type('CODE');
  await expect(page.locator('#input')).toHaveAttribute('type', 'password');
  await page.locator('.button--helper').click();
  await expect(page.locator('#input')).toHaveAttribute('type', 'text');
  await page.locator('#input').press('Enter');
  await expect(page).toHaveURL('/bots');
  expect(asf.find('POST', 'bot/bravo/input').map(({ body }) => body)).toEqual([{ type: 3, value: 'CODE' }]);
  expect(asf.find('POST', 'bot/bravo/start')).toHaveLength(1);

  await page.goto('/bot/bravo/input/Nonsense');
  await expect(page).toHaveURL('/bots');
});

test('filters and sorts bots, and shows the chosen buttons', async ({ page, asf }) => {
  for (const name of ['10', '9']) asf.bots[name] = { ...structuredClone(asf.bots.bravo), BotName: name };
  await page.addInitScript(() => {
    localStorage.setItem('asf-ui:settings:orderBotsNumeric', 'true');
    localStorage.setItem('asf-ui:settings:orderDisabledBotsLast', 'true');
    localStorage.setItem('asf-ui:settings:fav-buttons', '31');
  });
  await page.goto('/bots');
  const names = page.locator('.bot__status-property--name');
  await expect(names).toHaveText(['alpha', 'charlie', '9', '10', 'bravo']);
  await expect(botCard(page, 'alpha').locator('.bot__action')).toHaveCount(5);
  await expect(botCard(page, 'bravo').locator('.bot__action')).toHaveCount(4);

  await page.locator('.bot-card.status--disabled').click();
  await page.locator('.bot-card.status--farming').click();
  await expect(names).toHaveText(['alpha', '9', '10', 'bravo']);
  await expect(page.locator('.bot-filter')).toContainText('4');
  await page.reload();
  await expect(names).toHaveCount(4);
  await page.locator('.bot-filter__reset').click();
  await expect(names).toHaveCount(5);
});

test('highlights bots that need something from the user', async ({ page, asf }) => {
  asf.bots.bravo.RequiredInput = 2;
  await page.goto('/bots');
  await expect(botCard(page, 'bravo')).toHaveClass(/status--attention/);
  await expect(botCard(page, 'alpha')).not.toHaveClass(/status--attention/);
});
