import { test, expect, botCard, openBot } from './fixtures';

test('lists the bots with their status', async ({ page }) => {
  await page.goto('/bots');
  await expect(botCard(page, 'alpha')).toContainText('Farming - Dota 2');
  await expect(botCard(page, 'bravo')).toContainText('Disabled');
  await expect(botCard(page, 'charlie')).toContainText('Online');
});

test('opens, switches and closes the bot window', async ({ page }) => {
  await page.goto('/bots');
  await botCard(page, 'alpha').locator('.bot__status').click();
  await expect(page).toHaveURL('/bot/alpha');
  await expect(page.locator('.modal')).toContainText('$12.34');

  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL('/bot/bravo');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL('/bot/charlie');

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/bots');
  await expect(page.locator('.modal')).toHaveCount(0);
});

test('sends each bot action exactly once', async ({ page, asf }) => {
  await openBot(page, 'alpha');
  const button = (icon: string) => page.locator('.modal .bot-action').filter({ has: page.locator(`[data-icon="${icon}"]`) });

  await button('pause').click();
  await expect(button('play')).toBeVisible();
  await button('play').click();
  await expect(button('pause')).toBeVisible();
  await button('power-off').click();
  await expect(page.locator('.bot-profile__status')).toHaveText('Disabled');
  await button('power-off').click();
  await expect(page.locator('.bot-profile__status')).toContainText('Farming');

  for (const action of ['pause', 'resume', 'stop', 'start']) expect(asf.find('POST', `bot/alpha/${action}`), action).toHaveLength(1);
});

test('deletes a bot only after confirmation', async ({ page, asf }) => {
  await openBot(page, 'bravo', 'delete');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page).toHaveURL('/bot/bravo');

  await openBot(page, 'bravo', 'delete');
  const confirm = page.getByRole('button', { name: 'Delete' });
  await expect(confirm).toBeDisabled();
  await page.locator('#input').fill('bravo');
  await confirm.click();

  await expect(page).toHaveURL('/bots');
  await expect(botCard(page, 'bravo')).toHaveCount(0);
  await expect(botCard(page, 'alpha')).toBeVisible();
  expect(asf.find('DELETE', 'bot/bravo')).toHaveLength(1);
});
