import { defineStore } from 'pinia';
import type { BotStatus } from '@/models/Bot';
import useStoredRef from '@/composables/useStoredRef';

export type NotificationPosition = `${'left' | 'center' | 'right'}${'Top' | 'Bottom'}`;
export type LogTimestamp = `time${'Only' | 'Date'}${'Eu' | 'Locale' | 'Us'}`;

/** Buttons of the bot cards, favButtons has the sum of those that are shown. */
export const quickActions = { '2fa': 1, 'bgr': 2, 'config': 4, 'pause': 8, '2faok': 16 };

/** Parts of a log line, logInformation has the sum of those that are shown. */
export const logParts = { time: 1, process: 2, level: 4, logger: 8 };

/** The settings of the "UI Config" page. They are saved in the browser as soon as they change. */
export const useSettingsStore = defineStore('settings', () => ({
  /** Name of a route, or "_last-visited-page" */
  defaultView: useStoredRef('settings:default-view', 'bots'),
  notificationPosition: useStoredRef<NotificationPosition>('settings:notification-position', 'centerTop'),
  notifyRelease: useStoredRef('settings:notify-release', true),
  nicknames: useStoredRef('settings:nicknames', false),
  gameName: useStoredRef('settings:game-name', false),
  /** Bit field, see quickActions */
  favButtons: useStoredRef('settings:fav-buttons', 0),
  displayCategories: useStoredRef('settings:display-categories', true),
  /** Statuses to show in the bot list, all of them if empty */
  selectedBots: useStoredRef<BotStatus[]>('settings:selected-bots', []),
  timestamps: useStoredRef('settings:timestamps', false),
  tooltipDelay: useStoredRef('settings:tooltip-delay', 0),
  orderDisabledBotsLast: useStoredRef('settings:orderDisabledBotsLast', false),
  orderBotsNumeric: useStoredRef('settings:orderBotsNumeric', false),
  previousAmount: useStoredRef('settings:previousAmount', 50),
  /** Bit field, see logParts */
  logInformation: useStoredRef('settings:logInformation', 13),
  logTimestamp: useStoredRef<LogTimestamp>('settings:logTimestamp', 'timeOnlyEu'),
}));
