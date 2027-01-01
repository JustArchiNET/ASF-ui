import { test, expect, botCard, openBot } from './fixtures';

const pages = [
  { path: '/releases', title: 'ASF | Releases', text: 'Fixed a lot of things' },
  { path: '/plugins', title: 'ASF | Plugins', text: 'MyPlugin' },
  { path: '/asf-bans', title: 'ASF | IP Bans', text: '10.0.0.1' },
  { path: '/asf-config', title: 'ASF | ASF Config', text: 'UpdateChannel' },
];

for (const { path, title, text } of pages) {
  test(`shows ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main').last()).toContainText(text);
    await expect(page).toHaveTitle(title);
    await expect(page).toHaveURL(path);
  });
}

for (const window of ['bgr', '2fa'] as const) {
  test(`shows the ${window} window of a bot`, async ({ page }) => {
    await openBot(page, 'alpha', window);
    await expect(page.locator('.modal')).toContainText('alpha');
  });
}

test('runs, completes and remembers commands', async ({ page, asf }) => {
  await page.goto('/commands');
  const input = page.locator('.terminal__input').first();
  const messages = page.locator('.terminal-message__content');
  const suggestion = page.locator('.terminal__input--autocomplete');

  await input.fill('sta');
  await expect(suggestion).toHaveValue('   tus');
  await input.press('Tab');
  await expect(input).toHaveValue('status');
  await input.pressSequentially(' al');
  await input.press('Tab');
  await expect(input).toHaveValue('status alpha');
  await input.press('Enter');
  await expect(messages.last()).toHaveText('<ASF> Ran status alpha');
  await expect(input).toHaveValue('');

  await input.fill('help pause');
  await input.press('Enter');
  await expect(messages.last()).toHaveText('Pauses farming of given bots.');

  await input.press('ArrowUp');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('status alpha');
  expect(asf.find('POST', 'command')).toHaveLength(1);

  // Long output keeps the newest line in view
  for (let i = 0; i < 30; i++) {
    await input.fill(`test ${i}`);
    await input.press('Enter');
  }
  await expect(messages.last()).toHaveText('<ASF> Ran test 29');
  await expect.poll(() => page.locator('.terminal').evaluate(el => el.scrollHeight > el.clientHeight && el.scrollHeight - el.scrollTop - el.clientHeight < 40)).toBe(true);
});

test('shows live and previous log lines', async ({ page, asf }) => {
  const line = (text: string) => `2026-12-31 10:00:00|ArchiSteamFarm-1|INFO|ASF|${text}`;
  asf.logLines = ['old one', 'old two'].map(line);
  await page.goto('/log');
  await expect.poll(() => asf.log).not.toBeNull();

  for (let i = 0; i < 80; i++) {
    asf.logLines.push(line(`live ${i}`));
    asf.log!.send(JSON.stringify({ Result: line(`live ${i}`) }));
  }

  const texts = page.locator('.terminal-message__text');
  await expect(texts).toHaveCount(80);
  await expect(texts.last()).toBeInViewport();

  await page.getByRole('button', { name: 'Load 50 previous lines' }).click();
  await expect(texts).toHaveCount(82);
  await expect(texts.first()).toHaveText('old one');
});

test('saves the interface settings', async ({ page }) => {
  await page.goto('/ui-config');
  await page.locator('#defaultView').selectOption({ label: 'Commands' });
  await page.locator('.form-item--config', { hasText: 'nickname' }).getByRole('button', { name: '✔' }).click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Settings saved!')).toBeVisible();

  await page.goto('/');
  await expect(page).toHaveURL('/commands');
  await page.getByRole('link', { name: 'Bots', exact: true }).click();
  await expect(botCard(page, 'Chuck')).toBeVisible();
});

test('switches dark mode, theme and language', async ({ page, asf }) => {
  await page.goto('/bots');
  const app = page.locator('.app');

  await page.locator('.navigation__button:has([data-icon="gears"])').click();
  await page.locator('.side-menu__switch', { hasText: 'Dark mode' }).click();
  await expect(app).toHaveClass(/app--dark-mode/);
  await page.locator('.theme-switcher .theme-teal').click();
  await expect(app).toHaveClass(/theme-teal/);
  await expect.poll(() => asf.settings).toEqual({ theme: 'teal', darkMode: true });
  expect(asf.find('POST', 'storage/asfui-settings')).toHaveLength(2);

  await page.locator('.navigation__button:has([data-icon="language"])').click();
  await page.locator('.navigation__language').nth(6).click(); // German, the list follows the file names
  await page.goto('/ui-config');
  await expect(page.getByRole('button', { name: 'Speichern' })).toBeVisible();
  await expect(app).toHaveClass(/app--dark-mode/);
  await expect(app).toHaveClass(/theme-teal/);
  expect(asf.requests.at(-1)!.headers['accept-language']).toMatch(/^de-DE,/);
});
