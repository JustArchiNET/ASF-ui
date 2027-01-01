import { test, expect, botCard } from './fixtures';

test('windows can be used with the keyboard', async ({ page }) => {
  await page.goto('/bots');
  const config = botCard(page, 'alpha').locator('.bot__status');
  await config.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(config).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/bot/alpha');
  await expect(page.getByRole('dialog', { name: 'alpha' })).toBeFocused();

  // Everything below the window is out of reach
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement!.closest('.modal'))).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/bots');
  await expect(config).toBeFocused();
});

for (const path of ['bots', 'bot/alpha', 'bot/alpha/config', 'asf-config', 'ui-config', 'asf-bans', 'commands', 'log', 'releases', 'plugins', 'mass-editor']) test(`every control has a name and labels belong to their input: ${path}`, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('asf-ui:settings:fav-buttons', '31'));
  const unnamed = () => page.evaluate(() => [...document.querySelectorAll('button, a[href]')]
    .filter(element => !element.getAttribute('aria-label') && !element.textContent!.trim() && !element.querySelector('img[alt]:not([alt=""])') && !(element as HTMLButtonElement).labels?.length)
    .map(element => element.outerHTML.slice(0, 200)));

  await page.goto(`/${path}`);
  await page.waitForLoadState('networkidle');
  expect(await unnamed()).toEqual([]);
  expect(await page.evaluate(() => [...document.querySelectorAll('label')].filter(label => !label.control).map(label => label.textContent))).toEqual([]);
});

test('a label activates its input', async ({ page }) => {
  await page.goto('/asf-config');
  await page.getByLabel('CurrentCulture', { exact: true }).fill('da-DK');
  await page.getByText('Headless', { exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Headless' })).toBeChecked();
});
