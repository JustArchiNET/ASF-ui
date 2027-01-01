import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { getAsf } from '@/api/asf';
import { ApiError, authenticate, networkError } from '@/api/http';
import * as storage from '@/utils/storage';

export type ConnectionStatus =
  | 'AUTHENTICATED' | 'GATEWAY_TIMEOUT' | 'NETWORK_ERROR' | 'NO_IPC_PASSWORD' | 'NOT_CONNECTED' | 'RATE_LIMITED' | 'UNAUTHORIZED';

async function requestStatus(): Promise<ConnectionStatus> {
  // ASF bans addresses that fail to authenticate too often, so we do not ask again until there is a new password
  if (storage.get('cache:authentication-required')) return 'UNAUTHORIZED';

  try {
    await getAsf();
    return 'AUTHENTICATED';
  } catch (error) {
    if (!(error instanceof ApiError)) return 'NOT_CONNECTED';
    if (error.message === networkError) return 'NETWORK_ERROR';

    switch (error.status) {
      case 401:
        storage.set('cache:authentication-required', true);
        return 'UNAUTHORIZED';
      case 403:
        // A permanent ban means that there is no IPC password and ASF refuses everyone but the local machine
        return (error.result as { Permanent?: boolean } | null)?.Permanent ? 'NO_IPC_PASSWORD' : 'RATE_LIMITED';
      case 504:
        return 'GATEWAY_TIMEOUT';
      default:
        return 'NOT_CONNECTED';
    }
  }
}

export const useAuthStore = defineStore('auth', () => {
  const password = ref<string | null>(null);
  const status = ref<ConnectionStatus>('NOT_CONNECTED');
  const authenticated = computed(() => status.value === 'AUTHENTICATED');

  let initialization: Promise<void> | undefined;

  function applyPassword(newPassword: string | null) {
    password.value = newPassword;
    authenticate(newPassword);
    if (newPassword) storage.set('ipc-password', newPassword);
    else storage.remove('ipc-password');
  }

  async function updateStatus() {
    status.value = await requestStatus();
    // The password is wrong or ASF does not have one
    if (status.value === 'UNAUTHORIZED' || status.value === 'NO_IPC_PASSWORD') applyPassword(null);
  }

  function initialize() {
    initialization ??= (async () => {
      const savedPassword = storage.get<string>('ipc-password');
      if (savedPassword) applyPassword(String(savedPassword));
      await updateStatus();
    })();

    return initialization;
  }

  async function setPassword(newPassword: string | null) {
    if (newPassword) storage.remove('cache:authentication-required');
    applyPassword(newPassword);
    await updateStatus();
  }

  /** Whether requests are possible. Waits for the first answer of ASF. */
  async function validate() {
    await initialize();
    return authenticated.value;
  }

  return { password, status, authenticated, initialize, setPassword, updateStatus, validate };
});
