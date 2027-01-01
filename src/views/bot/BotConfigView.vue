<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { getBotConfig, saveBotConfig } from '@/api/asf';
import type { Config } from '@/api/types';
import ConfigEditor from '@/components/config/ConfigEditor.vue';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import useConfigFields from '@/composables/useConfigFields';
import useModal from '@/composables/useModal';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import { useConfigDraftStore } from '@/stores/configDraft';
import { downloadConfig } from '@/utils/download';
import isSameConfig from '@/utils/isSameConfig';
import { notify, notifyError } from '@/utils/notify';

const { name } = defineProps<{ name: string }>();

const router = useRouter();
const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const draft = useConfigDraftStore();
const { back } = useModal();

const { fields, categories, load: loadFields } = useConfigFields('bot', {
  isExisting: true,
  extras: () => ({
    GamesPlayedWhileIdle: { botName: name },
    SteamPassword: { protectRoute: { name: 'password-encrypt', params: { bot: name, label: 'SteamPassword' } } },
  }),
});

const config = ref<Config>({});
const loading = ref(true);
const saving = ref(false);

async function load() {
  const requestedName = name;
  const changes = draft.take();
  loading.value = true;

  try {
    const [currentConfig] = await Promise.all([getBotConfig(name), loadFields()]);
    // The user may have switched to another bot in the meantime
    if (requestedName !== name) return;
    config.value = { ...currentConfig, ...changes };
    loading.value = false;
  } catch (error) {
    notifyError(error);
  }
}

async function save() {
  if (saving.value) return;
  saving.value = true;

  try {
    if (isSameConfig(config.value, await getBotConfig(name))) {
      notify.info(t('config-no-changes'));
      return;
    }

    await saveBotConfig(name, config.value);
    back();
  } catch (error) {
    notifyError(error);
  } finally {
    saving.value = false;
  }
}

watch(() => name, load, { immediate: true });
</script>

<template>
  <main
    v-if="bot"
    class="main-container main-container--config"
  >
    <h2
      v-tooltip="bot.name"
      class="title"
    >
      {{ bot.viewableName }}
    </h2>

    <LoadingSpinner v-if="loading" />
    <div
      v-else
      class="container"
    >
      <ConfigEditor
        v-model="config"
        :fields="fields"
        :categories="categories"
      />

      <div class="form-item form-item--actions">
        <div class="form-item__buttons">
          <LoadingButton
            class="button--confirm"
            :loading="saving"
            @click="save"
          >
            {{ t('save') }}
          </LoadingButton>
          <button
            class="button button--confirm"
            @click="router.push({ name: 'bot-copy', params: { bot: name } })"
          >
            {{ t('bot-copy') }}
          </button>
          <button
            class="button button--link pull-right"
            @click="downloadConfig(config, name)"
          >
            {{ t('download-raw-config') }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
