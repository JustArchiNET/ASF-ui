import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { updateAsf } from '@/api/asf';
import { ApiError } from '@/api/http';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { notify, notifyError } from '@/utils/notify';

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
      // ASF refuses to update to the version it found, as it is not newer
      const foundVersion = error instanceof ApiError && error.result;
      if (!foundVersion) notifyError(error);
      else notify.info(t(foundVersion === asf.version ? 'update-is-up-to-date' : 'update-is-newest'));
    } finally {
      updating.value = false;
    }
  }

  return { updating, update };
}
