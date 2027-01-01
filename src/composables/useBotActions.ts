import { toValue, type MaybeRefOrGetter } from 'vue';
import { useRouter } from 'vue-router';
import * as api from '@/api/asf';
import { useAsfStore } from '@/stores/asf';
import { useBotsStore } from '@/stores/bots';
import getUserInputType from '@/utils/getUserInputType';
import { notifyError } from '@/utils/notify';

/** Starts, stops, pauses and resumes a bot. */
export default function useBotActions(botName: MaybeRefOrGetter<string>) {
  const router = useRouter();
  const asf = useAsfStore();
  const bots = useBotsStore();

  async function run(action: (name: string) => Promise<unknown>, outcome: { active?: boolean; paused?: boolean }) {
    const name = toValue(botName);

    try {
      await action(name);
      bots.patchBot(name, outcome);
    } catch (error) {
      notifyError(error);
    }
  }

  async function start() {
    const name = toValue(botName);
    const type = getUserInputType(bots.getBot(name)?.requiredInput ?? 0);

    // Nobody can answer in the ASF window, so we have to ask for what Steam wants to know first
    if (asf.isRunningHeadless && type && type !== 'None') await router.push({ name: 'bot-input', params: { bot: name, type } });
    else await run(api.startBot, { active: true });
  }

  return {
    start,
    stop: () => run(api.stopBot, { active: false }),
    pause: () => run(api.pauseBot, { paused: true }),
    resume: () => run(api.resumeBot, { paused: false }),
  };
}
