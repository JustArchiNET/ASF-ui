import { createServer, type ViteDevServer } from 'vite';
import { test, expect } from './fixtures';

// Checks stores, router and translations directly in the running app. The dev server lets a test import the same modules the app uses.
// One worker, because several dev servers would overwrite the cache of each other
test.describe.configure({ mode: 'default', timeout: 60_000 });

let server: ViteDevServer;
let address: string;

test.beforeAll(async ({ browser }) => {
  test.setTimeout(60_000);
  server = await createServer({ cacheDir: 'node_modules/.vite-e2e', server: { port: 0, host: '127.0.0.1', open: false, hmr: false, watch: null }, logLevel: 'error' });
  await server.listen();
  address = server.resolvedUrls!.local[0]!.replace(/\/$/, '');

  // The first visit compiles everything, which takes long while other tests are running
  const page = await browser.newPage();
  // Nothing may reach a real ASF through the proxy
  await page.route(/\/(api|swagger)\//i, route => route.abort());
  await page.goto(address);
  await expect(page).toHaveTitle(/^ASF/, { timeout: 50_000 });
  await page.close();
});
test.afterAll(() => server.close());

const stores = async () => {
  const load = (path: string) => import(path);
  const [{ useAsfStore }, { useAuthStore }, { useBotsStore }, { useThemeStore }, { useSettingsStore }] = await Promise.all(['asf', 'auth', 'bots', 'theme', 'settings'].map(name => load(`/src/stores/${name}.ts`)));
  return { asf: useAsfStore(), auth: useAuthStore(), bots: useBotsStore(), theme: useThemeStore(), settings: useSettingsStore() };
};

test('loads ASF and its bots', async ({ page }) => {
  test.setTimeout(50_000); // The first visit of this page compiles it
  await page.goto(`${address}/bots`);
  await expect(page).toHaveTitle('ASF | Bots', { timeout: 30_000 });
  const read = () => page.evaluate(`(${stores})().then(({ asf, bots }) => ({
    version: asf.version, memory: asf.memory, uptime: asf.uptime, headless: asf.isRunningHeadless,
    bots: bots.bots.map(bot => [bot.name, bot.status, bot.statusText, bot.walletInfo, bot.timeRemainingSeconds]),
    farming: bots.farmingCount, games: bots.gamesRemaining, cards: bots.cardsRemaining, time: bots.timeRemaining,
  }))`);
  await expect.poll(read).toEqual({
    version: '6.1.0.0', memory: '50.00 MB', uptime: expect.stringMatching(/^1 h( \d+ s)?$/), headless: false,
    bots: [['alpha', 'farming', 'Farming - Dota 2', '$12.34', 7200], ['bravo', 'disabled', 'Disabled', null, 0], ['charlie', 'online', 'Online', null, 0]],
    farming: 1, games: 1, cards: 4, time: 7200,
  });
});

test('opens a bot directly, but not one that does not exist', async ({ page }) => {
  await page.goto(`${address}/bot/alpha/config`);
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(`${address}/bot/alpha/config`);
  await page.goto(`${address}/bot/unknown/config`);
  await expect(page).toHaveURL(`${address}/bots`);
});

test('requires the IPC password and remembers it', async ({ page, asf }) => {
  asf.password = 'pässword';
  await page.goto(`${address}/log`);
  await expect(page).toHaveURL(`${address}/setup`);
  await page.reload();
  await expect(page).toHaveTitle('ASF | Setup');
  // ASF bans addresses after too many failed attempts, so only the very first request may be made without a password
  expect(asf.find('GET', 'asf')).toHaveLength(1);

  await page.evaluate(`(${stores})().then(({ auth }) => auth.setPassword('pässword'))`);
  await page.goto(`${address}/log`);
  await expect(page).toHaveTitle('ASF | Log');
  await expect(page).toHaveURL(`${address}/log`);
});

test('starts with the chosen page', async ({ page }) => {
  await page.goto(`${address}/`);
  await expect(page).toHaveURL(`${address}/bots`);
  await page.evaluate(`(${stores})().then(({ settings }) => { settings.defaultView = '_last-visited-page'; })`);
  await page.goto(`${address}/asf-config/IPCPassword/hash`);
  await expect(page).toHaveTitle('ASF | ASF Config');
  await page.goto(`${address}/does/not/exist`);
  await expect(page).toHaveURL(`${address}/asf-config`);
});

test.describe('dark system', () => {
  test.use({ colorScheme: 'dark' });

  test('keeps light mode when it was chosen', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('asf-ui:layout:dark-mode', 'false'));
    await page.goto(`${address}/bots`);
    await expect(page).toHaveTitle('ASF | Bots');
    expect(await page.evaluate(`(${stores})().then(({ theme }) => theme.darkMode)`)).toBe(false);
  });
});
