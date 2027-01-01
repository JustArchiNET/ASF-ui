import type { BotData, GameData } from '@/api/types';
import { locale, t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useSettingsStore } from '@/stores/settings';
import { basePath } from '@/utils/basePath';

export type BotStatus = 'disabled' | 'offline' | 'online' | 'farming';

const timeSpanRegex = /(?:(\d+)\.)?(\d{2}):(\d{2}):(\d{2})/;

/** A bot as the interface shows it. Values that ASF reports are plain properties, everything derived from them is a getter. */
export class Bot {
  name: string;
  nickname: string | null;
  steamid: string;
  avatarHash: string | null;
  bgrCount: number;
  walletBalance: number;
  walletBalanceDelayed: number;
  walletCurrency: number;
  has2FA: boolean;
  requiredInput: number;
  /** Whether ASF keeps the bot running, it may still be connecting */
  active: boolean;
  isConnected: boolean;
  paused: boolean;
  gamesToFarm: GameData[];
  currentGamesFarming: GameData[];
  timeRemaining: string;

  constructor(data: BotData) {
    this.name = data.BotName;
    this.nickname = data.Nickname;
    this.steamid = data.s_SteamID;
    this.avatarHash = data.AvatarHash;
    this.bgrCount = data.GamesToRedeemInBackgroundCount;
    this.walletBalance = data.WalletBalance;
    this.walletBalanceDelayed = data.WalletBalanceDelayed;
    this.walletCurrency = data.WalletCurrency;
    this.has2FA = data.HasMobileAuthenticator;
    this.requiredInput = data.RequiredInput;
    this.active = data.KeepRunning;
    this.isConnected = data.IsConnectedAndLoggedOn;
    this.paused = data.CardsFarmer.Paused;
    this.gamesToFarm = data.CardsFarmer.GamesToFarm;
    this.currentGamesFarming = data.CardsFarmer.CurrentGamesFarming;
    this.timeRemaining = data.CardsFarmer.TimeRemaining;
  }

  get status(): BotStatus {
    if (!this.active) return 'disabled';
    if (!this.isConnected) return 'offline';
    // Without current games the farming module is active, but something prevents the bot from farming
    if (this.paused || this.timeRemaining === '00:00:00' || !this.currentGamesFarming.length) return 'online';
    return 'farming';
  }

  /** Whether the bot can't start until the user enters something, like a password. */
  get needsInput() {
    return this.status === 'disabled' && this.requiredInput !== 0;
  }

  get statusClass() {
    return `status--${this.needsInput ? 'attention' : this.status}`;
  }

  get statusText() {
    if (this.needsInput) return t('bot-status-input');

    const statusText = t(`bot-status-${this.status}`);
    if (this.status !== 'farming') return statusText;
    return `${statusText} - ${this.currentGamesFarming.length === 1 ? this.currentGamesFarming[0]!.GameName : t('multiple-games')}`;
  }

  get viewableName() {
    return (useSettingsStore().nicknames && this.nickname) || this.name;
  }

  get avatarURL() {
    if (!this.avatarHash) return `${basePath}images/defaultAvatar.jpg`;
    return `https://avatars.akamai.steamstatic.com/${this.avatarHash}_full.jpg`;
  }

  get profileURL() {
    return `https://steamcommunity.com/profiles/${this.steamid}`;
  }

  get cardsRemaining() {
    return this.gamesToFarm.reduce((sum, game) => sum + game.CardsRemaining, 0);
  }

  get timeRemainingSeconds() {
    const [, days = 0, hours = 0, minutes = 0, seconds = 0] = timeSpanRegex.exec(this.timeRemaining) ?? [];
    return ((Number(days) * 24 + Number(hours)) * 60 + Number(minutes)) * 60 + Number(seconds);
  }

  /** The games left to farm, those currently being farmed first. */
  get games() {
    const currentGames = new Set(this.currentGamesFarming.map(game => game.AppID));
    return this.gamesToFarm
      .map(game => ({ ...game, farming: currentGames.has(game.AppID) }))
      .sort((a, b) => Number(b.farming) - Number(a.farming));
  }

  get walletInfo() {
    const currency = this.walletCurrency !== 0 && useAsfStore().getCurrencyCode(this.walletCurrency);
    if (!currency) return null;

    const format = (cents: number) => (cents / 100).toLocaleString(locale.value, { style: 'currency', currency, maximumFractionDigits: 2 });
    const balance = format(this.walletBalance);
    return this.walletBalanceDelayed ? `${balance} (${format(this.walletBalanceDelayed)})` : balance;
  }
}
