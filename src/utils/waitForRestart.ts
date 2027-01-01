import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import delay from './delay';

/** Waits until ASF was started within the last 10 seconds. */
export default async function waitForRestart(timeout = 120_000) {
  const asf = useAsfStore();
  const waitingSince = Date.now();

  while (Date.now() - waitingSince < timeout) {
    await asf.update();
    if (asf.startTime && Date.now() - asf.startTime.getTime() < 10_000) return;
    await delay(1000);
  }

  throw new Error(t('restart-failure'));
}
