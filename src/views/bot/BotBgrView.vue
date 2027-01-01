<script setup lang="ts">
import { faHourglassEnd, faHourglassHalf, faHourglassStart } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon, FontAwesomeLayers } from '@fortawesome/vue-fontawesome';
import copy from 'copy-to-clipboard';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { getRedeemedKeys, redeemKeys, resetRedeemedKeys } from '@/api/asf';
import GameKeys from '@/components/bot/GameKeys.vue';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import useModal from '@/composables/useModal';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import { notify, notifyError } from '@/utils/notify';
import parseGameKeys from '@/utils/parseGameKeys';

type Keys = Record<string, string>;
type Step = 'input' | 'check' | 'reset' | 'summary' | 'used' | 'unused';

const { name } = defineProps<{ name: string }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { back } = useModal();

const step = ref<Step>('input');
const loading = ref(false);
const processing = ref(false);
const text = ref('');
const usedKeys = ref<Keys>({});
const unusedKeys = ref<Keys>({});
const addedKeys = ref<Keys>({});

const textarea = useTemplateRef('textarea');
const keys = computed(() => parseGameKeys(text.value));
const count = (object: Keys) => Object.keys(object).length;

const queueText = computed(() => {
  const message = t('bgr-background-queue', { n: bot.value?.bgrCount ?? 0 });
  return bot.value?.isConnected ? `${message}..` : message;
});

/** The steps that only show a list of keys. */
const list = computed(() => {
  switch (step.value) {
    case 'summary': return { title: t('bgr-summary-success', { n: count(addedKeys.value) }), keys: addedKeys.value };
    case 'used': return { title: t('bgr-used-keys'), keys: usedKeys.value };
    case 'unused': return { title: t('bgr-unused-keys'), keys: unusedKeys.value };
    default: return null;
  }
});

watch(() => name, async (requestedBot) => {
  loading.value = true;
  usedKeys.value = {};
  unusedKeys.value = {};

  try {
    const result = await getRedeemedKeys(requestedBot);
    if (requestedBot !== name) return; // Another bot was opened in the meantime
    usedKeys.value = result?.UsedKeys ?? {};
    unusedKeys.value = result?.UnusedKeys ?? {};
  } catch (error) {
    notifyError(error);
  } finally {
    if (requestedBot === name) loading.value = false;
  }
}, { immediate: true });

watch(step, async (newStep) => {
  if (newStep !== 'input') return;
  await nextTick();
  textarea.value?.focus();
}, { immediate: true });

async function process(action: () => Promise<void>) {
  if (processing.value) return;
  processing.value = true;

  try {
    await action();
  } catch (error) {
    notifyError(error);
  } finally {
    processing.value = false;
  }
}

const redeem = () => process(async () => {
  addedKeys.value = (await redeemKeys(name, keys.value))[name] ?? {};
  step.value = 'summary';
});

const reset = () => process(async () => {
  await resetRedeemedKeys(name);
  usedKeys.value = {};
  unusedKeys.value = {};
  step.value = 'input';
});

async function copyKeys(copiedKeys: Keys) {
  await copy(Object.entries(copiedKeys).map(([key, game]) => `${game}\t${key}\n`).join(''));
  notify.info(t('keys-copied'));
}
</script>

<template>
  <main
    v-if="bot"
    class="main-container"
  >
    <h2
      v-tooltip="bot.name"
      class="title"
    >
      {{ bot.viewableName }}
    </h2>

    <template v-if="step === 'input'">
      <LoadingSpinner v-if="loading" />

      <div
        v-if="count(usedKeys) || count(unusedKeys)"
        class="bgr__status form-item"
      >
        <div class="form-item__buttons form-item__buttons--center">
          <button
            class="button"
            @click="step = 'used'"
          >
            {{ t('bgr-used-keys-count', { n: count(usedKeys) }) }}
          </button>
          <button
            class="button"
            @click="step = 'unused'"
          >
            {{ t('bgr-unused-keys-count', { n: count(unusedKeys) }) }}
          </button>
          <button
            class="button"
            @click="step = 'reset'"
          >
            {{ t('reset') }}
          </button>
        </div>
      </div>

      <div
        v-if="!loading && bot.bgrCount"
        class="bgr__info"
      >
        <div
          v-if="bot.isConnected"
          class="bgr__info-icon"
        >
          <FontAwesomeLayers class="hourglass-spin">
            <FontAwesomeIcon :icon="faHourglassStart" />
            <FontAwesomeIcon :icon="faHourglassHalf" />
            <FontAwesomeIcon :icon="faHourglassEnd" />
            <FontAwesomeIcon
              :icon="faHourglassEnd"
              spin
            />
          </FontAwesomeLayers>
        </div>
        <p class="subtitle">
          {{ queueText }}
        </p>
      </div>

      <div class="form-item">
        <textarea
          ref="textarea"
          v-model="text"
          class="form-item__textarea"
          cols="70"
          rows="15"
          :placeholder="`${t('bgr-keys-insert')}\n\n${t('bgr-keys-insert-example')}`"
          spellcheck="false"
        />
      </div>

      <div class="form-item__buttons form-item__buttons--center">
        <button
          class="button button--confirm"
          @click="step = 'check'"
        >
          {{ t('check') }}
        </button>
      </div>
    </template>

    <template v-else-if="step === 'check'">
      <h3
        v-if="count(keys)"
        class="subtitle bgr__title"
      >
        {{ t('bgr-check', { n: count(keys) }) }}
      </h3>

      <div class="form-item">
        <GameKeys
          v-if="count(keys)"
          :keys="keys"
        />
        <span
          v-else
          class="bgr__no-keys"
        >{{ t('bgr-no-keys-detected') }}</span>
      </div>

      <div class="form-item__buttons form-item__buttons--center">
        <LoadingButton
          v-if="count(keys)"
          class="button--confirm"
          :loading="processing"
          @click="redeem"
        >
          {{ t('confirm') }}
        </LoadingButton>
        <button
          class="button button--cancel"
          @click="step = 'input'"
        >
          {{ t('cancel') }}
        </button>
      </div>
    </template>

    <template v-else-if="step === 'reset'">
      <h3 class="subtitle">
        {{ t('bgr-reset') }}
      </h3>

      <div class="form-item__buttons form-item__buttons--center">
        <LoadingButton
          class="button--cancel"
          :loading="processing"
          @click="reset"
        >
          {{ t('reset') }}
        </LoadingButton>
        <button
          class="button button--confirm"
          @click="step = 'input'"
        >
          {{ t('cancel') }}
        </button>
      </div>
    </template>

    <template v-else-if="list">
      <h3 class="subtitle bgr__title">
        {{ list.title }}
      </h3>

      <div class="form-item">
        <GameKeys
          v-if="count(list.keys)"
          :keys="list.keys"
        />
        <span
          v-else
          class="bgr__no-keys"
        >{{ t('bgr-no-keys-detected') }}</span>
      </div>

      <div class="form-item__buttons form-item__buttons--center">
        <button
          v-if="count(list.keys)"
          class="button button--confirm"
          @click="copyKeys(list.keys)"
        >
          {{ t('keys-copy') }}
        </button>
        <button
          class="button button--confirm"
          @click="step === 'summary' ? back() : step = 'input'"
        >
          {{ t('back') }}
        </button>
      </div>
    </template>
  </main>
</template>

<style lang="scss">
.bgr__info {
  align-items: center;
  display: flex;
  justify-content: center;
}

.bgr__info-icon {
  padding-right: 0.5em;
}

.hourglass-spin {
  [class*="fa-hourglass"] {
    animation: showHide 4s steps(1) infinite;
    opacity: 0;
  }

  .fa-hourglass-half {
    animation-delay: 1s;
  }
  .fa-hourglass-start {
    animation-delay: 0s;
  }
  .fa-hourglass-end {
    animation-delay: 2s;
  }

  .fa-hourglass-end.fa-spin {
    animation: showHideSpin 4s linear infinite;
  }
}

@keyframes showHide {
  0% { opacity: 1 }
  25% { opacity: 0 }
}

@keyframes showHideSpin {
  0% { opacity: 0 }
  74.99% { opacity: 0 }
  75% { opacity: 1; transform: rotate(0deg); }
  100% { opacity: 1; transform: rotate(180deg); }
}

.bgr__status {
  color: var(--color-text-disabled);
  margin: 0.5em 0 1em;
}

.bgr__title {
  margin-bottom: 0.5em;
}

.bgr__no-keys {
  font-weight: bold;
  text-align: center;
}
</style>
