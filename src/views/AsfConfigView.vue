<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { getAsfConfig, saveAsfConfig } from '@/api/asf';
import type { Config } from '@/api/types';
import ConfigEditor from '@/components/config/ConfigEditor.vue';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import useConfigFields from '@/composables/useConfigFields';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useConfigDraftStore } from '@/stores/configDraft';
import { downloadConfig } from '@/utils/download';
import isSameConfig from '@/utils/isSameConfig';
import { notify, notifyError } from '@/utils/notify';

const guidRegex = /^[\da-f]{8}(?:-?[\da-f]{4}){3}-?[\da-f]{12}$/i;

const router = useRouter();
const asf = useAsfStore();
const draft = useConfigDraftStore();

const { fields, categories, load: loadFields } = useConfigFields('asf', {
  isExisting: true,
  extras: () => ({ IPCPassword: { protectRoute: { name: 'password-hash', params: { label: 'IPCPassword' } } } }),
});

const config = ref<Config>({});
const loading = ref(true);
const saving = ref(false);

async function load() {
  try {
    [config.value] = await Promise.all([getAsfConfig(), loadFields()]);
    loading.value = false;
  } catch (error) {
    notifyError(error);
  }
}

// This page stays open below the window that hashes the password, so other changes are not lost
watch([() => draft.changes, loading], () => {
  if (draft.changes && !loading.value) config.value = { ...config.value, ...draft.take() };
});

async function save() {
  if (saving.value) return;
  saving.value = true;

  try {
    if (isSameConfig(config.value, await getAsfConfig())) {
      notify.info(t('config-no-changes'));
      notify.info(t('config-not-saved'));
      return;
    }

    const { LicenseID: license } = config.value;
    if (license && !guidRegex.test(String(license))) {
      notify.error(t('config-invalid-license'));
      notify.info(t('config-not-saved'));
      return;
    }

    await asf.expectRestart('restart', () => saveAsfConfig(config.value));
    notify.info(t('restart-initiated'));
    await router.push({ name: 'setup' });
  } catch (error) {
    notifyError(error);
  } finally {
    saving.value = false;
  }
}

load();
</script>

<template>
  <main class="main-container main-container--fullheight">
    <div class="container">
      <LoadingSpinner v-if="loading" />
      <template v-else>
        <ConfigEditor
          v-model="config"
          :fields="fields"
          :categories="categories"
        />

        <div class="form-item form-item--actions">
          <div class="form-item__buttons">
            <LoadingButton
              class="button--confirm"
              :loading="saving"
              @click="save"
            >
              {{ t('save') }}
            </LoadingButton>
            <button
              class="button button--link pull-right"
              @click="downloadConfig(config, 'ASF')"
            >
              {{ t('download-raw-config') }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
