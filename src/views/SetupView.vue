<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import LoadingButton from '@/components/LoadingButton.vue';
import SecretInput from '@/components/SecretInput.vue';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useAuthStore } from '@/stores/auth';
import { notify, notifyError } from '@/utils/notify';
import waitForRestart from '@/utils/waitForRestart';

const router = useRouter();
const asf = useAsfStore();
const auth = useAuthStore();

const password = ref('');
const processing = ref(false);

// Problems that can go away by themselves, so we keep trying
const retryInterval = 5;
const retries = computed(() => ['GATEWAY_TIMEOUT', 'NETWORK_ERROR', 'NOT_CONNECTED'].includes(auth.status));
const countdown = ref(retryInterval);

const statusText = computed(() => {
  if (asf.pendingRestart) return t(asf.pendingRestart.reason === 'update' ? 'setup-update' : 'setup-restart');

  switch (auth.status) {
    case 'AUTHENTICATED': return t('setup-authenticated');
    case 'UNAUTHORIZED': return t('setup-description');
    case 'NOT_CONNECTED': return t('setup-not-connected');
    case 'GATEWAY_TIMEOUT': return t('setup-gateway-timeout', { n: countdown.value });
    case 'NETWORK_ERROR': return t('setup-network-error', { n: countdown.value });
    case 'NO_IPC_PASSWORD': return t('setup-no-ipc-password');
    case 'RATE_LIMITED': return t('setup-rate-limited');
    default: return '';
  }
});

async function process(action: () => Promise<unknown>) {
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

const refresh = () => process(async () => {
  await auth.updateStatus();
  countdown.value = retryInterval;
});

const submitPassword = () => process(async () => {
  if (!password.value) return;
  await auth.setPassword(password.value);
  if (auth.status !== 'UNAUTHORIZED') return;
  password.value = '';
  notify.error(t('password-invalid'));
});

const finishRestart = () => process(async () => {
  const { reason } = asf.pendingRestart!;

  try {
    await waitForRestart();
    if (auth.authenticated) notify.success(t(reason === 'update' ? 'update-complete' : 'restart-complete'));
  } finally {
    asf.pendingRestart = null;
  }
});

const timer = window.setInterval(() => {
  if (!retries.value || processing.value) return;
  countdown.value--;
  if (countdown.value <= 0) refresh();
}, 1000);
onUnmounted(() => clearInterval(timer));

const ready = ref(false);

onMounted(async () => {
  if (asf.pendingRestart) await finishRestart();
  else await process(auth.initialize);
  ready.value = true;
});

// Nothing left to do here once ASF accepts our requests
watch(() => ready.value && auth.authenticated, (done) => {
  if (done) router.replace(window.history.state?.returnTo ?? { name: 'home' });
});
</script>

<template>
  <main class="main-container main-container--center">
    <div class="container container--small">
      <h2 class="title">
        {{ t('setup') }}
      </h2>

      <p
        class="status-text"
        v-html="statusText"
      />

      <template v-if="!auth.authenticated && !asf.pendingRestart">
        <div
          v-if="auth.status === 'UNAUTHORIZED'"
          class="form-item"
        >
          <SecretInput
            id="password"
            v-model="password"
            :label="t('password')"
            @keydown.enter="submitPassword"
          />
        </div>

        <div class="form-item">
          <div class="form-item__buttons form-item__buttons--center">
            <LoadingButton
              class="button--confirm"
              :loading="processing"
              @click="auth.status === 'UNAUTHORIZED' ? submitPassword() : refresh()"
            >
              {{ t(auth.status === 'UNAUTHORIZED' ? 'continue' : 'refresh') }}
            </LoadingButton>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>

<style lang="scss">
.status-text {
  text-align: center;

  a {
    color: var(--color-theme);
  }
}
</style>
