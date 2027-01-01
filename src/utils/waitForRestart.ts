import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useAuthStore } from '@/stores/auth';
import delay from './delay';

/** Waits until the pending restart of ASF is done, or until it asks for a password it did not need before. */
export default async function waitForRestart(timeout = 120_000) {
  const asf = useAsfStore();
  const auth = useAuthStore();
  const waitingSince = Date.now();

  while (Date.now() - waitingSince < timeout) {
    // While ASF is down we are not authenticated, and asf.update() does nothing until we are again
    if (!auth.authenticated) await auth.updateStatus();
    if (auth.status === 'UNAUTHORIZED') return;

    await asf.update();
    if (asf.data && asf.data.ProcessStartTime !== asf.pendingRestart?.previousStartTime) return;
    await delay(1000);
  }

  throw new Error(t('restart-failure'));
}
