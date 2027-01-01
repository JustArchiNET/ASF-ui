import humanizeDuration from 'humanize-duration';
import { defineStore } from 'pinia';
import { computed, ref, shallowRef } from 'vue';
import { getAsf } from '@/api/asf';
import { getResponseBody } from '@/api/openApi';
import type { AsfData } from '@/api/types';
import { t } from '@/i18n';
import { useAuthStore } from './auth';

export const updateChannels = { none: 0, stable: 1, preRelease: 2 };

const formatUptime = humanizeDuration.humanizer({
  language: 'short',
  languages: { short: { d: () => 'd', h: () => 'h', m: () => 'm', s: () => 's' } },
  units: ['d', 'h', 'm', 's'],
  round: true,
  delimiter: ' ',
});

/** Information about the running ASF. */
export const useAsfStore = defineStore('asf', () => {
  const auth = useAuthStore();

  const data = shallowRef<AsfData | null>(null);
  const currencyCodes = shallowRef<Record<string, number>>({});
  const now = ref(Date.now());
  /** Set while ASF is about to restart, the setup page waits for it. */
  const pendingRestart = shallowRef<{ reason: 'restart' | 'update'; previousStartTime?: string } | null>(null);

  const version = computed(() => data.value?.Version ?? null);
  const buildVariant = computed(() => data.value?.BuildVariant ?? null);
  const startTime = computed(() => (data.value ? new Date(data.value.ProcessStartTime) : null));
  const memory = computed(() => `${((data.value?.MemoryUsage ?? 0) / 1024).toFixed(2)} MB`);
  const updateChannel = computed(() => data.value?.GlobalConfig.UpdateChannel ?? updateChannels.stable);
  const updatesEnabled = computed(() => updateChannel.value !== updateChannels.none);
  const canUpdate = computed(() => data.value?.CanUpdate ?? false);
  /** Whether nobody can type into the ASF window, the interface has to ask for input instead */
  const isRunningHeadless = computed(() => !!data.value && (data.value.GlobalConfig.Headless || data.value.Service));

  const uptime = computed(() => {
    if (!startTime.value) return '0s';
    const duration = now.value - startTime.value.getTime();
    return duration > 0 ? formatUptime(duration) : t('error');
  });

  function updateClock() {
    now.value = Date.now();
  }

  async function update() {
    if (!auth.authenticated) return;

    try {
      data.value = await getAsf();
      updateClock();
    } catch {
      await auth.updateStatus();
    }
  }

  /** Sends a request that makes ASF restart. */
  async function expectRestart(reason: 'restart' | 'update', request: () => Promise<unknown>) {
    const previousStartTime = data.value?.ProcessStartTime;
    await request();
    pendingRestart.value = { reason, previousStartTime };
  }

  async function loadCurrencyCodes() {
    try {
      // The codes are only listed in the schema of a bot
      const schema = await getResponseBody('/Api/Bot/{botNames}');
      currencyCodes.value = schema?.properties?.Result?.additionalProperties?.properties?.WalletCurrency?.['x-definition'] ?? {};
    } catch (error) {
      console.warn(error);
    }
  }

  function getCurrencyCode(currency: number) {
    return Object.keys(currencyCodes.value).find(code => currencyCodes.value[code] === currency);
  }

  return {
    data,
    currencyCodes,
    now,
    pendingRestart,
    version,
    buildVariant,
    startTime,
    memory,
    uptime,
    updateChannel,
    updatesEnabled,
    canUpdate,
    isRunningHeadless,
    update,
    updateClock,
    expectRestart,
    loadCurrencyCodes,
    getCurrencyCode,
  };
});
