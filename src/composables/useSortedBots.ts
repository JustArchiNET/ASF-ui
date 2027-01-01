import { computed } from 'vue';
import type { Bot, BotStatus } from '@/models/Bot';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';

const statusOrder: BotStatus[] = ['farming', 'online', 'offline', 'disabled'];
const compareNumeric = (a: Bot, b: Bot) => a.name.localeCompare(b.name, undefined, { numeric: true });
const compareStatus = (a: Bot, b: Bot) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status);

/** All bots in the order the user selected in the settings. */
export default function useSortedBots() {
  const bots = useBotsStore();
  const settings = useSettingsStore();

  return computed(() => {
    const sorted = [...bots.bots];
    // Sorting keeps the order of bots that are equal, so bots with the same status stay sorted by name
    if (settings.orderBotsNumeric) sorted.sort(compareNumeric);
    if (settings.orderDisabledBotsLast) sorted.sort(compareStatus);
    return sorted;
  });
}
