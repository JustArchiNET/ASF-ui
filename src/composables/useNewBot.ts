import { computed, ref } from 'vue';
import { saveBotConfig } from '@/api/asf';
import type { Config } from '@/api/types';
import type { ConfigField } from '@/config/types';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import delay from '@/utils/delay';
import { notify, notifyError } from '@/utils/notify';
import useModal from './useModal';

/** Creates a bot. While it is edited, its name is part of the config like any other property. */
export default function useNewBot() {
  const bots = useBotsStore();
  const { close } = useModal();

  const config = ref<Config>({});
  const creating = ref(false);

  const nameField = computed<ConfigField>(() => ({
    type: 'string',
    param: 'Name',
    paramName: 'Name',
    defaultValue: '',
    description: t('name-description'),
  }));

  async function create() {
    if (creating.value) return;
    const { Name: name, ...botConfig } = config.value as Config & { Name?: string };

    if (!name) return notify.error(t('bot-create-name'));
    if (name === 'ASF') return notify.error(t('bot-create-name-asf'));
    if (bots.getBot(name)) return notify.error(t('bot-create-name-exist', { name }));

    creating.value = true;

    try {
      await saveBotConfig(name, botConfig);
      // ASF notices the new config file after a moment
      await delay(1000);
      await bots.update();
      close();
    } catch (error) {
      notifyError(error);
    } finally {
      creating.value = false;
    }
  }

  return { config, nameField, creating, create };
}
