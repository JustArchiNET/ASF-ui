import { del, get, post, postForMessage } from './http';
import type {
  ApiResponse,
  AsfData,
  BotData,
  ByBot,
  Config,
  InterfaceSettings,
  LogFile,
  PluginData,
  RedeemedKeys,
  ReleaseData,
} from './types';

const botUrl = (name: string, path = '') => `bot/${encodeURIComponent(name)}${path}`;

// ASF sends 64-bit numbers twice. Only the "s_" copy is precise, so the editor must not send the other one back.
const withoutNumericCopies = (config: Config): Config => Object.fromEntries(Object.entries(config).filter(([name]) => !(`s_${name}` in config)));

// ASF
export const getAsf = () => get<AsfData>('asf');
export const getAsfConfig = async () => withoutNumericCopies((await getAsf()).GlobalConfig);
export const saveAsfConfig = (globalConfig: Config) => post('asf', { globalConfig });
export const updateAsf = () => post('asf/update', {});
export const restartAsf = () => post('asf/restart');
export const exitAsf = () => post('asf/exit');
export const encrypt = (cryptoMethod: number, value: string) => post<string>('asf/encrypt', { CryptoMethod: cryptoMethod, StringToEncrypt: value });
export const hash = (hashingMethod: number, value: string) => post<string>('asf/hash', { HashingMethod: hashingMethod, StringToHash: value });
export const runCommand = (command: string) => post<string>('command', { Command: command });
export const getLogFile = (count: number, lastAt?: number) => get<LogFile>('nlog/file', { count, lastAt });

// Bots
export const getBots = () => get<ByBot<BotData>>('bot/asf');
export const getBotConfig = async (name: string) => withoutNumericCopies((await get<ByBot<BotData | undefined>>(botUrl(name)))[name]?.BotConfig ?? {});
export const saveBotConfig = (name: string, botConfig: Config) => post(botUrl(name), { botConfig });
export const deleteBot = (name: string) => del(botUrl(name));
export const startBot = (name: string) => postForMessage(botUrl(name, '/start'));
export const stopBot = (name: string) => postForMessage(botUrl(name, '/stop'));
export const pauseBot = (name: string) => postForMessage(botUrl(name, '/pause'), { permanent: true, resumeInSeconds: 0 });
export const resumeBot = (name: string) => postForMessage(botUrl(name, '/resume'));
export const sendBotInput = (name: string, type: number, value: string) => post(botUrl(name, '/input'), { type, value });

// Two-factor authentication
type BotAnswer<T = unknown> = ByBot<ApiResponse<T>>;
export const importTwoFactor = (name: string, maFile: unknown) => post<BotAnswer>(botUrl(name, '/twoFactorAuthentication'), maFile);
export const deleteTwoFactor = (name: string) => del<BotAnswer>(botUrl(name, '/twoFactorAuthentication'));
export const getTwoFactorToken = (name: string) => get<BotAnswer<string | null>>(botUrl(name, '/twoFactorAuthentication/token'));
export const answerConfirmations = (name: string, accept: boolean) => post<BotAnswer>(botUrl(name, '/twoFactorAuthentication/confirmations'), { accept });

// Background games redeemer
export const getRedeemedKeys = async (name: string) => (await get<ByBot<RedeemedKeys>>(botUrl(name, '/gamesToRedeemInBackground')))[name];
export const redeemKeys = (name: string, keys: Record<string, string>) => post<ByBot<Record<string, string>>>(botUrl(name, '/gamesToRedeemInBackground'), { gamesToRedeemInBackground: keys });
export const resetRedeemedKeys = (name: string) => del(botUrl(name, '/gamesToRedeemInBackground'));

// Plugins
export const getPlugins = (kind: 'official' | 'custom') => get<PluginData[]>('Plugins', { official: kind === 'official', custom: kind === 'custom' });
export const updatePlugins = (names: string[]) => postForMessage('plugins/update', { Plugins: names });

// IP bans
export const getBans = () => get<string[]>('ipc/bans');
export const removeBan = (ip: string) => del(`ipc/bans/${encodeURIComponent(ip)}`);
export const removeAllBans = () => del('ipc/bans');

// Settings of this interface that are shared between browsers
export const getInterfaceSettings = async () => await get<InterfaceSettings | null>('storage/asfui-settings') ?? {};
export const saveInterfaceSettings = (settings: InterfaceSettings) => post('storage/asfui-settings', settings);

// GitHub content, ASF forwards these requests
export const getRelease = (version: string) => get<ReleaseData | null>(`www/github/release${version && `/${version}`}`);
export const getWikiPage = (page: string, revision?: string) => get<string>(`www/github/wiki/page/${page}`, { revision });
export const getWikiHistory = (page: string) => get<Record<string, string>>(`www/github/wiki/history/${page}`);
