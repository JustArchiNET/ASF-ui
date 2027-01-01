// A small but realistic ASF: every field type the config editor supports appears at least once.

const enumSchema = (values: Record<string, number>, rest = {}) => ({ type: 'integer', 'x-definition': values, ...rest });
const secret = { type: ['string', 'null'], 'x-security-critical': true };

const passwordFormats = { PlainText: 0, AES: 1, ProtectedDataForCurrentUser: 2 };
const assetTypes = { Unknown: 0, BoosterPack: 1, Emoticon: 2, FoilTradingCard: 3, TradingCard: 5 };
const farmingOrders = { Unordered: 0, AppIDsAscending: 1, AppIDsDescending: 2, CardDropsAscending: 3 };
const access = { None: 0, FamilySharing: 1, Operator: 2, Master: 3 };

const botConfigSchema = {
  properties: {
    Enabled: { type: 'boolean', default: false },
    SteamLogin: secret,
    SteamPassword: secret,
    PasswordFormat: enumSchema(passwordFormats, { default: 0 }),
    OnlineStatus: enumSchema({ Offline: 0, Online: 1, Busy: 2, Away: 3, Max: 4 }, { default: 1 }),
    BotBehaviour: enumSchema({ None: 0, RejectInvalidFriendInvites: 1, RejectInvalidTrades: 2, DismissInventoryNotifications: 8 }, { format: 'flags', default: 0 }),
    HoursUntilCardDrops: { type: 'integer', format: 'uint8', default: 3 },
    CustomGamePlayedWhileFarming: { type: ['string', 'null'], default: null },
    GamesPlayedWhileIdle: { type: 'array', items: { type: 'integer', format: 'uint32' }, default: [] },
    LootableTypes: { type: 'array', uniqueItems: true, items: enumSchema(assetTypes), default: [1, 3, 5] },
    FarmingOrders: { type: 'array', items: enumSchema(farmingOrders), default: [] },
    SteamMasterClanID: { type: 'integer', format: 'uint64', default: 0 },
    s_SteamMasterClanID: { type: 'string', default: '0' },
    SteamUserPermissions: {
      type: 'object', 'x-key-type': 'System.UInt64', additionalProperties: enumSchema(access), default: {},
    },
  },
};

const globalConfigSchema = {
  properties: {
    AutoRestart: { type: 'boolean', default: true },
    Blacklist: { type: 'array', uniqueItems: true, items: { type: 'integer', format: 'uint32' }, default: [] },
    CurrentCulture: { type: ['string', 'null'], default: null },
    Headless: { type: 'boolean', default: false },
    IPCPassword: secret,
    LicenseID: { 'format': 'uuid', 'default': null, 'writeOnly': true, 'x-security-critical': true },
    IPCPasswordFormat: enumSchema({ PlainText: 0, SCrypt: 1, Pbkdf2: 2 }, { default: 0 }),
    SteamOwnerID: { type: 'integer', format: 'uint64', default: 0 },
    s_SteamOwnerID: { type: 'string', default: '0' },
    UpdateChannel: enumSchema({ None: 0, Stable: 1, PreRelease: 2 }, { default: 1 }),
  },
};

const json = (schema: object) => ({ content: { 'application/json': { schema } } });

export const swagger = {
  paths: {
    '/Api/ASF': { post: { requestBody: json({ properties: { GlobalConfig: globalConfigSchema } }) } },
    '/Api/Bot/{botNames}': {
      get: {
        responses: {
          200: json({ properties: { Result: { additionalProperties: { properties: { WalletCurrency: enumSchema({ Invalid: 0, USD: 1, EUR: 3 }) } } } } }),
        },
      },
      post: { requestBody: json({ properties: { BotConfig: botConfigSchema } }) },
    },
  },
};

export const version = '6.1.0.0';

export const createGlobalConfig = () => ({
  AutoRestart: true,
  Blacklist: [730],
  CurrentCulture: null,
  Headless: false,
  IPCPasswordFormat: 0,
  SteamOwnerID: 76561198000000001,
  s_SteamOwnerID: '76561198000000001',
  UpdateChannel: 1,
});

const createBotConfig = () => ({
  Enabled: false,
  PasswordFormat: 0,
  OnlineStatus: 1,
  BotBehaviour: 1,
  HoursUntilCardDrops: 3,
  CustomGamePlayedWhileFarming: null,
  GamesPlayedWhileIdle: [440],
  LootableTypes: [1, 3, 5],
  FarmingOrders: [2],
  SteamMasterClanID: 103582791400000001,
  s_SteamMasterClanID: '103582791400000001',
  SteamUserPermissions: { '76561198000000001': 3 },
});

export const createBot = (name: string, changes: Record<string, any> = {}): Record<string, any> => ({
  BotName: name,
  Nickname: null,
  s_SteamID: '0',
  AvatarHash: null,
  GamesToRedeemInBackgroundCount: 0,
  WalletBalance: 0,
  WalletBalanceDelayed: 0,
  WalletCurrency: 0,
  HasMobileAuthenticator: false,
  RequiredInput: 0,
  KeepRunning: false,
  IsConnectedAndLoggedOn: false,
  BotConfig: createBotConfig(),
  CardsFarmer: {
    Paused: false, GamesToFarm: [], TimeRemaining: '00:00:00', CurrentGamesFarming: [],
  },
  ...changes,
});

export const createBots = () => {
  const game = { AppID: 570, GameName: 'Dota 2', CardsRemaining: 4, HoursPlayed: 1 };

  return {
    alpha: createBot('alpha', {
      KeepRunning: true,
      IsConnectedAndLoggedOn: true,
      s_SteamID: '76561198000000011',
      WalletBalance: 1234,
      WalletCurrency: 1,
      CardsFarmer: { Paused: false, GamesToFarm: [game], TimeRemaining: '02:00:00', CurrentGamesFarming: [game] },
    }),
    bravo: createBot('bravo'),
    charlie: createBot('charlie', { KeepRunning: true, IsConnectedAndLoggedOn: true, Nickname: 'Chuck' }),
  } as Record<string, ReturnType<typeof createBot>>;
};

const heading = (title: string, level = 2) => `<div class="markdown-heading"><h${level}>${title}</h${level}><a class="anchor" href="#x"></a></div>`;

export const wiki: Record<string, string> = {
  Commands: `${heading('Commands')}<table><tbody>
<tr>
<td><code>status [Bots]</code></td>
<td><code>FamilySharing</code></td>
<td>Prints status of given bots.</td>
</tr>
<tr>
<td><code>pause [Bots]</code></td>
<td><code>Operator</code></td>
<td>Pauses farming of given bots.</td>
</tr>
</tbody></table>`,
  Configuration: `${heading('<code>Enabled</code>', 3)}<p>Whether the bot is enabled.</p><hr>`,
};

export const release = {
  ChangelogHTML: '<p>Fixed a lot of things</p>', ReleasedAt: '2026-12-01T12:00:00Z', Stable: true, Version: version,
};
