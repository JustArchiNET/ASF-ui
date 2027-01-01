// The parts of the ASF API this interface uses. Names match the JSON exactly.

export interface ApiResponse<T> {
  Success: boolean;
  Message: string;
  Result: T;
}

/** A config as ASF sends it. Its properties depend on the ASF version, the editor learns about them from the schema. */
export type Config = Record<string, unknown>;

export interface GlobalConfig extends Config {
  Headless: boolean;
  UpdateChannel: number;
}

export interface AsfData {
  BuildVariant: string;
  CanUpdate: boolean;
  GlobalConfig: GlobalConfig;
  MemoryUsage: number;
  ProcessStartTime: string;
  Service: boolean;
  Version: string;
}

export interface GameData {
  AppID: number;
  CardsRemaining: number;
  GameName: string;
  HoursPlayed: number;
}

export interface BotData {
  AvatarHash: string | null;
  BotConfig: Config;
  BotName: string;
  CardsFarmer: {
    CurrentGamesFarming: GameData[];
    GamesToFarm: GameData[];
    Paused: boolean;
    TimeRemaining: string;
  };
  GamesToRedeemInBackgroundCount: number;
  HasMobileAuthenticator: boolean;
  IsConnectedAndLoggedOn: boolean;
  KeepRunning: boolean;
  Nickname: string | null;
  RequiredInput: number;
  WalletBalance: number;
  WalletBalanceDelayed: number;
  WalletCurrency: number;
  s_SteamID: string;
}

export interface RedeemedKeys {
  UnusedKeys: Record<string, string>;
  UsedKeys: Record<string, string>;
}

export interface PluginData {
  AssemblyName?: string;
  Name?: string;
  SupportsUpdates?: boolean;
  Version?: string;
  WebPath?: string;
}

export interface ReleaseData {
  ChangelogHTML: string;
  ReleasedAt: string;
  Stable: boolean;
  Version: string;
}

export interface LogFile {
  Content: string[];
  TotalLines: number;
}

export interface InterfaceSettings {
  darkMode?: boolean;
  theme?: string;
}

/** Answers for several bots at once are grouped by bot name. */
export type ByBot<T> = Record<string, T>;
