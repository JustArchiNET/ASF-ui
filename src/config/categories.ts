import { t } from '@/i18n';

export interface ConfigCategory {
  name: string;
  fields: string[];
}

// Functions, so the names follow the selected language
export const getAsfCategories = (): ConfigCategory[] => [
  { name: t('basic'), fields: ['SteamOwnerID'] },
  { name: t('trade'), fields: ['MaxTradeHoldDuration', 'FilterBadBots', 'LicenseID'] },
  { name: t('customization'), fields: ['AutoRestart', 'Blacklist', 'CommandPrefix', 'CurrentCulture', 'SteamMessagePrefix'] },
  { name: t('remote-access'), fields: ['Headless', 'IPC', 'IPCPassword', 'IPCPasswordFormat'] },
  { name: t('connection'), fields: ['ConnectionTimeout', 'SteamProtocols', 'SteamAllowedPorts', 'WebProxy', 'WebProxyPassword', 'WebProxyUsername'] },
  { name: t('farming'), fields: ['FarmingDelay', 'IdleFarmingPeriod', 'MaxFarmingTime', 'MinFarmingDelayAfterBlock', 'ShutdownIfPossible'] },
  { name: t('performance'), fields: ['OptimizationMode', 'ConfirmationsLimiterDelay', 'GiftsLimiterDelay', 'InventoryLimiterDelay', 'LoginLimiterDelay', 'WebLimiterDelay'] },
  { name: t('updates'), fields: ['UpdateChannel', 'UpdatePeriod'] },
  { name: t('plugins'), fields: ['PluginsUpdateMode', 'PluginsUpdateList'] },
  { name: t('advanced'), fields: ['Debug', 'DefaultBot'] },
];

export const getBotCategories = (): ConfigCategory[] => [
  { name: t('basic'), fields: ['Name', 'SteamLogin', 'SteamPassword', 'Enabled', 'OnlineStatus', 'BotBehaviour'] },
  { name: t('security'), fields: ['PasswordFormat', 'UseLoginKeys'] },
  { name: t('access'), fields: ['SteamUserPermissions', 'SteamParentalCode'] },
  { name: t('connection'), fields: ['WebProxy', 'WebProxyUsername', 'WebProxyPassword'] },
  { name: t('trade'), fields: ['SteamTradeToken', 'AcceptGifts', 'TradeCheckPeriod', 'SendTradePeriod', 'CompleteTypesToSend', 'TradingPreferences', 'LootableTypes', 'TransferableTypes', 'MatchableTypes'] },
  { name: t('farming'), fields: ['FarmingPreferences', 'FarmingOrders'] },
  { name: t('customization'), fields: ['RemoteCommunication', 'SteamMasterClanID', 'UserInterfaceMode', 'GamingDeviceType', 'MachineName', 'OnlinePreferences', 'OnlineFlags', 'RedeemingPreferences', 'GamesPlayedWhileIdle', 'CustomGamePlayedWhileFarming', 'CustomGamePlayedWhileIdle'] },
  { name: t('performance'), fields: ['HoursUntilCardDrops'] },
];

export const getUiCategories = (): ConfigCategory[] => [
  { name: t('general'), fields: ['defaultView', 'notificationPosition', 'notifyRelease', 'displayCategories', 'tooltipDelay'] },
  { name: t('bots'), fields: ['nicknames', 'gameName', 'orderBotsNumeric', 'orderDisabledBotsLast', 'favButtons'] },
  { name: t('commands'), fields: ['timestamps'] },
  { name: t('log'), fields: ['previousAmount', 'logInformation', 'logTimestamp'] },
];
