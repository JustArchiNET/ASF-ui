<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed, ref } from 'vue';
import { getBotConfig, saveBotConfig } from '@/api/asf';
import type { Config } from '@/api/types';
import { t } from '@/i18n';
import type { Bot } from '@/models/Bot';
import isSameConfig from '@/utils/isSameConfig';
import { notify, notifyError } from '@/utils/notify';
import BotSelection from './BotSelection.vue';
import MassEditorStep from './MassEditorStep.vue';
import type { Step } from './StepNavigation.vue';

/** Shows what is going to change and saves it. */
const { bots, config, propertyCount } = defineProps<{ steps: Step[]; bots: Bot[]; config: Config; propertyCount: number }>();
const step = defineModel<string>({ required: true });

const saving = ref(false);
const savingCount = ref(0);

const counts = computed(() => ({ n: bots.length, m: propertyCount }));

/** Returns whether the config of the bot was changed. */
async function saveBot(name: string) {
  const currentConfig = await getBotConfig(name);
  if (isSameConfig(config, currentConfig)) return false;
  await saveBotConfig(name, { ...currentConfig, ...config });
  return true;
}

async function save() {
  if (saving.value) return;
  saving.value = true;
  savingCount.value = 0;

  let hasSaved = false;
  let hasFailed = false;

  // The list may change meanwhile, the names do not
  for (const name of bots.map(bot => bot.name)) {
    savingCount.value++;

    try {
      if (await saveBot(name)) hasSaved = true;
    } catch (error) {
      hasFailed = true;
      notifyError(error);
    }
  }

  if (hasSaved) notify.success(t('mass-editor-check-saved', { n: bots.length }));
  else if (!hasFailed) notify.info(t('mass-editor-check-not-saved', { n: propertyCount, m: bots.length }));
  saving.value = false;
}
</script>

<template>
  <MassEditorStep
    v-model="step"
    :title="t('mass-editor-check', counts)"
    :steps="steps"
    :locked="saving"
  >
    <p class="mass-editor__bots">
      {{ t('mass-editor-check-bots', { n: bots.length }) }}
    </p>
    <BotSelection :bots="bots" />

    <p>{{ t('mass-editor-check-values', { n: propertyCount }) }}</p>
    <pre><code>{{ JSON.stringify(config, null, 2) }}</code></pre>

    <div class="form-item">
      <button
        class="button button--confirm"
        @click="save"
      >
        <template v-if="saving">
          <FontAwesomeIcon
            :icon="faSpinner"
            spin
          />
          <span class="mass-editor__progress">{{ t('mass-editor-check-saving', { current: savingCount, all: bots.length }) }}</span>
        </template>
        <template v-else>
          {{ t('save') }}
        </template>
      </button>
    </div>
  </MassEditorStep>
</template>

<style lang="scss">
.mass-editor__bots {
  margin-top: 0;
}

.mass-editor__progress {
  margin-left: 0.28em;
}
</style>
