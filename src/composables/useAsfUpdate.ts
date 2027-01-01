import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { updateAsf } from '@/api/asf';
import { ApiError } from '@/api/http';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { notify, notifyError } from '@/utils/notify';

/** ASF refuses an update with the version it found, older versions of ASF only have it in the text "<local> ≥ <remote>". */
function getVersions(error: unknown, currentVersion: string | null) {
  if (!(error instanceof ApiError)) return;
  if (typeof error.result === 'string' && error.result) return { local: currentVersion, remote: error.result };
  if (!error.message.includes('≥')) return;
  const [local, remote] = error.message.split(' ≥ ');
  return { local, remote };
}

export default function useAsfUpdate() {
  const router = useRouter();
  const asf = useAsfStore();
  const updating = ref(false);

  /** Updates ASF and waits for its restart on the setup page. The check decides whether it is worth announcing. */
  async function update(check?: () => Promise<boolean>) {
    if (updating.value) return;
    updating.value = true;

    try {
      if (!check || await check()) notify.info(t('update-trying'), () => router.push({ name: 'log' }));
      await asf.expectRestart('update', updateAsf);
      await router.push({ name: 'setup' });
    } catch (error) {
      const versions = getVersions(error, asf.version);
      if (!versions) notifyError(error);
      else notify.info(t(versions.local === versions.remote ? 'update-is-up-to-date' : 'update-is-newest'));
    } finally {
      updating.value = false;
    }
  }

  return { updating, update };
}
