import { test as base, expect, type Page, type Route, type WebSocketRoute } from '@playwright/test';
import {
  createBot, createBots, createGlobalConfig, release, swagger, version, wiki,
} from './data';

type ApiRequest = { method: string; path: string; pathname: string; search: URLSearchParams; headers: Record<string, string>; body: any };

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

/** An in-memory ASF. Tests change its state directly and check the requests it received. */
export class Asf {
  bots = createBots();
  globalConfig: Record<string, any> = createGlobalConfig();
  settings: Record<string, any> = {};
  bans = ['10.0.0.1'];
  logLines: string[] = [];
  password: string | null = null;
  /** Requests fail as if ASF was not running */
  down = false;
  startTime = Date.now() - 3_600_000;
  requests: ApiRequest[] = [];
  redeemed: Record<'UsedKeys' | 'UnusedKeys', Record<string, string>> = { UsedKeys: {}, UnusedKeys: {} };
  private tokens = 0;
  log: WebSocketRoute | null = null;

  async install(page: Page) {
    // Nothing may leave the machine: fonts, avatars and links outside the app get an empty answer
    await page.route(url => url.hostname !== '127.0.0.1', route => (route.request().url().endsWith('.jpg') ? route.fulfill({ path: 'public/images/defaultAvatar.jpg' }) : route.fulfill({ status: 200, body: '' })));
    await page.route('**/swagger/ASF/swagger.json', route => route.fulfill({ json: swagger }));
    await page.route(url => /^(\/ASF)?\/api\//.test(url.pathname), route => this.handle(route));
    await page.routeWebSocket(/\/api\/nlog/, socket => { this.log = socket; });
  }

  find(method: string, path: string) {
    return this.requests.filter(request => request.method === method && request.path === path);
  }

  restart() {
    // Long enough for the "restart in progress" page to be visible
    setTimeout(() => { this.startTime = Date.now(); }, 1_500);
  }

  private async handle(route: Route) {
    const request = route.request();
    const url = new URL(request.url());
    const path = decodeURIComponent(url.pathname.replace(/^.*?\/api\/+/i, ''));
    const entry = {
      method: request.method(), path, pathname: url.pathname, search: url.searchParams, headers: request.headers(), body: request.postDataJSON(),
    };
    this.requests.push(entry);

    if (this.down) return route.abort();

    const given = entry.headers.authentication ?? url.searchParams.get('password');
    if (this.password && given !== this.password) return route.fulfill({ status: 401, json: { Success: false, Message: 'Unauthorized' } });

    const result = this.respond(entry);
    if (result === undefined) return route.fulfill({ status: 404, json: { Success: false, Message: `Not mocked: ${entry.method} ${path}` } });
    return route.fulfill({ json: { Success: true, Message: 'OK', Result: result } });
  }

  private respond({ method, path, search, body }: ApiRequest): unknown {
    const [root, name, action, detail] = path.split('/');

    if (root === 'bot') return this.respondBot(method, name, [action, detail].filter(Boolean).join('/'), body);

    switch (`${method} ${path}`) {
      case 'GET asf':
        return {
          BuildVariant: 'generic', CanUpdate: false, GlobalConfig: this.globalConfig, MemoryUsage: 51_200, ProcessStartTime: new Date(this.startTime).toISOString(), Service: false, Version: version,
        };
      case 'POST asf':
        this.globalConfig = { ...this.globalConfig, ...body.globalConfig };
        this.restart();
        return null;
      case 'POST asf/restart':
        this.restart();
        return null;
      case 'POST asf/encrypt':
      case 'POST asf/hash':
        return `protected(${body.StringToEncrypt ?? body.StringToHash})`;
      case 'GET storage/asfui-settings':
        return this.settings;
      case 'POST storage/asfui-settings':
        this.settings = body;
        return null;
      case 'GET ipc/bans':
        return this.bans;
      case 'DELETE ipc/bans':
        this.bans = [];
        return null;
      case 'POST asf/exit':
      case 'POST plugins/update':
        return null;
      case 'GET Plugins':
        return search.get('official') === 'true' ? [{ Name: 'ItemsMatcher', Version: version }] : [{ Name: 'MyPlugin', Version: '1.2.3', AssemblyName: 'MyPlugin', SupportsUpdates: true }];
      case 'POST command':
        if (body.Command.startsWith('owns')) return '<alpha> Owned already: app/440 | Team Fortress 2\n<alpha> Owned already: app/620 | Portal 2';
        return `<ASF> Ran ${body.Command}`;
      case 'GET nlog/file': {
        const end = search.has('lastAt') ? Number(search.get('lastAt')) : this.logLines.length;
        return { TotalLines: this.logLines.length, Content: this.logLines.slice(Math.max(0, end - Number(search.get('count'))), end) };
      }
    }

    if (root === 'ipc' && action && method === 'DELETE') {
      this.bans = this.bans.filter(ip => ip !== action);
      return null;
    }

    if (path.startsWith('www/github/release')) return release;
    if (path.startsWith('www/github/wiki/page/')) return wiki[path.split('/').pop()!];
    return undefined;
  }

  private respondBot(method: string, name: string, action: string, body: any): unknown {
    const answer = (Result: unknown, Message = 'OK') => ({ [name]: { Success: true, Message, Result } });

    if (method === 'GET' && !action) return clone(name === 'asf' ? this.bots : { [name]: this.bots[name] });

    if (method === 'DELETE' && !action) {
      delete this.bots[name];
      return null;
    }

    if (method === 'POST' && !action) {
      this.bots[name] ??= createBot(name);
      Object.assign(this.bots[name].BotConfig, body.botConfig);
      return null;
    }

    switch (action) {
      case 'start': this.bots[name].KeepRunning = true; return null;
      case 'stop': this.bots[name].KeepRunning = false; return null;
      case 'pause': this.bots[name].CardsFarmer.Paused = true; return null;
      case 'resume': this.bots[name].CardsFarmer.Paused = false; return null;
      case 'input':
        this.bots[name].RequiredInput = 0;
        return null;
      case 'twoFactorAuthentication':
        this.bots[name].HasMobileAuthenticator = method === 'POST';
        return answer(null);
      case 'twoFactorAuthentication/token': return answer(`TOK${name[0].toUpperCase()}${++this.tokens}`);
      case 'twoFactorAuthentication/confirmations': return answer(null, body.accept ? 'Handled 3 confirmations' : 'Handled 0 confirmations');
      case 'gamesToRedeemInBackground':
        if (method === 'DELETE') this.redeemed = { UsedKeys: {}, UnusedKeys: {} };
        if (method === 'POST') return { [name]: body.gamesToRedeemInBackground };
        return { [name]: this.redeemed };
      default: return undefined;
    }
  }
}

export const test = base.extend<{ firstVisit: boolean; asf: Asf }>({
  firstVisit: [false, { option: true }],
  asf: [async ({ page, firstVisit }, use) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.stack ?? error.message));

    if (!firstVisit) {
      await page.addInitScript(() => {
        // Runs again on every reload, so it must not overwrite what the app stored
        if (localStorage.getItem('asf-ui:first-time') === null) localStorage.setItem('asf-ui:first-time', 'false');
      });
    }

    const asf = new Asf();
    await asf.install(page);
    await use(asf);

    expect(errors, 'uncaught errors in the page').toEqual([]);
    expect(asf.requests.filter(({ path }) => path.includes('undefined')), 'requests with missing values').toEqual([]);
  }, { auto: true }],
});

/** A row of the config editor, found by its label. */
export const field = (page: Page, label: string) => page.locator('.form-item--config')
  .filter({ has: page.locator('label', { hasText: new RegExp(`^\\s*${label}\\s*$`) }) });

export const botCard = (page: Page, name: string) => page.locator('.bot').filter({ has: page.locator('.bot__status-property--name', { hasText: name }) });

const windows = { config: 'wrench', bgr: 'key', '2fa': 'lock', delete: 'trash' };

/** Opens a bot the way a user does. The app redirects to the bot list when a bot page is opened directly, as the bots are not loaded yet. */
export async function openBot(page: Page, name: string, window?: keyof typeof windows) {
  await page.goto('/bots');
  await botCard(page, name).locator('.bot__status').click();
  await expect(page).toHaveURL(`/bot/${name}`);
  if (!window) return;

  await page.locator(`.bot-profile__actions .bot-action:has([data-icon="${windows[window]}"])`).click();
  await expect(page).toHaveURL(`/bot/${name}/${window}`);
}

export { expect };
