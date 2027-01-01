<script setup lang="ts">
import { faClipboard, faRotateRight, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import copy from 'copy-to-clipboard';
import { computed, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { getTwoFactorToken, importTwoFactor } from '@/api/asf';
import LoadingButton from '@/components/LoadingButton.vue';
import useConfirmations from '@/composables/useConfirmations';
import useModal from '@/composables/useModal';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import delay from '@/utils/delay';
import { notify, notifyError } from '@/utils/notify';

const { name } = defineProps<{ name: string }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { close } = useModal();
const { answering, answer } = useConfirmations(() => name);

const token = ref<string | null>(null);
const refreshing = ref(false);
let expiration: number | undefined;

function setToken(newToken: string | null) {
  token.value = newToken;
  clearTimeout(expiration);
  // Steam accepts a token for 30 seconds
  if (newToken) expiration = window.setTimeout(setToken, 30_000, null);
}

async function refreshToken() {
  const requestedBot = name;
  refreshing.value = true;
  setToken(null);

  try {
    const response = (await getTwoFactorToken(requestedBot))[requestedBot];
    if (requestedBot !== name) return; // Another bot was opened in the meantime
    if (response?.Success && response.Result) setToken(response.Result);
    else notify.error(response?.Message ?? t('error'));
  } catch (error) {
    notifyError(error);
  } finally {
    if (requestedBot === name) refreshing.value = false;
  }
}

watch(() => [name, bot.value?.has2FA], ([, has2FA]) => {
  setToken(null);
  if (has2FA) refreshToken();
}, { immediate: true });

onUnmounted(() => clearTimeout(expiration));

async function copyToken() {
  if (!token.value) return;
  await copy(token.value);
  notify.info(t('2fa-token-copied'));
}

const fileInput = useTemplateRef('file');
const importing = ref(false);

async function importFile() {
  const file = fileInput.value?.files?.[0];
  if (!file || importing.value) return;
  importing.value = true;

  try {
    const response = (await importTwoFactor(name, JSON.parse(await file.text())))[name];

    if (response?.Success) {
      notify.success(t('2fa-import-success', { bot: name }));
      await delay(1000);
      close();
    } else {
      notify.error(response?.Message ?? t('error'));
    }
  } catch (error) {
    notifyError(error);
  } finally {
    importing.value = false;
    if (fileInput.value) fileInput.value.value = ''; // Otherwise selecting the same file again does nothing
  }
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

    <div v-if="!bot.has2FA">
      <p
        class="info"
        v-html="t('2fa-not-found')"
      />

      <div class="form-item__buttons form-item__buttons--center">
        <input
          ref="file"
          type="file"
          accept=".maFile"
          class="hidden"
          @change="importFile"
        >
        <LoadingButton
          class="button--confirm"
          :loading="importing"
          @click="fileInput?.click()"
        >
          {{ t('2fa-import') }}
        </LoadingButton>
      </div>
    </div>

    <div
      v-else
      class="form-item"
    >
      <div class="form-item__token">
        <input
          class="form-item__input form-item__input-token"
          type="text"
          :value="token ?? '-----'"
          readonly
        >
        <div class="form-item__buttons form-item__buttons--column">
          <button
            v-tooltip.left="t('2fa-token-refresh')"
            class="button button--helper"
            :disabled="refreshing"
            @click="refreshToken"
          >
            <FontAwesomeIcon
              :icon="refreshing ? faSpinner : faRotateRight"
              :spin="refreshing"
              size="lg"
            />
          </button>
          <button
            v-tooltip.left="t('2fa-token-copy')"
            class="button button--helper"
            @click="copyToken"
          >
            <FontAwesomeIcon
              :icon="faClipboard"
              size="lg"
            />
          </button>
        </div>
      </div>
      <div class="form-item__buttons form-item__buttons--center form-item__buttons--column">
        <LoadingButton
          class="button--confirm"
          :loading="answering === 'accept'"
          @click="answer('accept')"
        >
          {{ t('2fa-accept') }}
        </LoadingButton>
        <LoadingButton
          class="button--cancel"
          :loading="answering === 'reject'"
          @click="answer('reject')"
        >
          {{ t('2fa-reject') }}
        </LoadingButton>
      </div>
      <div class="form-item__delete">
        <RouterLink :to="{ name: 'bot-2fa-delete', params: { bot: name } }">
          {{ t('2fa-delete', { name: bot.viewableName }) }}
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.form-item__token {
  display: grid;
  grid-column-gap: 0.75em;
  grid-template-columns: 1fr auto;
  justify-content: center;
  padding-bottom: 1em;

  :focus {
    outline: none;
  }
}

.form-item__delete {
  padding-top: 1em;
  text-align: center;

  a {
    color: var(--color-text-dark);
    cursor: pointer;

    &:hover {
      color: red;
    }
  }
}

.form-item__input-token {
  font-size: 2.4em;
  font-weight: bold;
  height: 2.3em;
  letter-spacing: 0.3em;
  text-align: center;
  text-indent: 0.3em;
  width: 6em;

  .app--dark-mode & {
    border-color: var(--color-text-dark);
  }
}

.info a {
  color: var(--color-theme);
}
</style>
