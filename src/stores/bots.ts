import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { getBots } from '@/api/asf';
import { Bot, type BotStatus } from '@/models/Bot';
import { useAuthStore } from './auth';

export const useBotsStore = defineStore('bots', () => {
  const auth = useAuthStore();

  const botsByName = ref<Record<string, Bot>>({});
  /** Whether the bots were loaded at least once, an empty list means something else before that */
  const loaded = ref(false);

  const bots = computed(() => Object.values(botsByName.value).sort((a, b) => (a.name > b.name ? 1 : -1)));
  const farmingCount = computed(() => countByStatus('farming'));
  const gamesRemaining = computed(() => bots.value.reduce((sum, bot) => sum + bot.gamesToFarm.length, 0));
  const cardsRemaining = computed(() => bots.value.reduce((sum, bot) => sum + bot.cardsRemaining, 0));
  const timeRemaining = computed(() => Math.max(0, ...bots.value.map(bot => bot.timeRemainingSeconds)));

  function getBot(name: string): Bot | undefined {
    return botsByName.value[name];
  }

  function countByStatus(status: BotStatus) {
    return bots.value.filter(bot => bot.status === status).length;
  }

  async function update() {
    if (!auth.authenticated) return;

    try {
      const data = await getBots();
      botsByName.value = Object.fromEntries(Object.values(data).map(bot => [bot.BotName, new Bot(bot)]));
      loaded.value = true;
    } catch {
      await auth.updateStatus();
    }
  }

  /** Shows the outcome of an action right away, the next update replaces it with what ASF reports. */
  function patchBot(name: string, changes: Partial<Pick<Bot, 'active' | 'paused'>>) {
    const bot = botsByName.value[name];
    if (bot) Object.assign(bot, changes);
  }

  return { botsByName, bots, loaded, farmingCount, gamesRemaining, cardsRemaining, timeRemaining, getBot, countByStatus, update, patchBot };
});
