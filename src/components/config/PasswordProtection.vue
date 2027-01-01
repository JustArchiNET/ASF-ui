<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter, type RouteLocationRaw } from 'vue-router';
import type { Config } from '@/api/types';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import SecretInput from '@/components/SecretInput.vue';
import useAction from '@/composables/useAction';
import useConfigFields from '@/composables/useConfigFields';
import useModal from '@/composables/useModal';
import { t } from '@/i18n';
import { useConfigDraftStore } from '@/stores/configDraft';
import { notify, notifyError } from '@/utils/notify';
import ConfigEditor from './ConfigEditor.vue';

/** Encrypts or hashes a password and hands the result over to the config it belongs to. */
const { id, kind, config, label, formatName, target, loadConfig, protect } = defineProps<{
  id: string;
  kind: 'encrypt' | 'hash';
  config: 'asf' | 'bot';
  /** Name of the property for the password */
  label: string;
  /** Name of the property for the method */
  formatName: string;
  /** Where the config is edited */
  target: RouteLocationRaw;
  loadConfig: () => Promise<Config>;
  protect: (method: number, password: string) => Promise<string>;
}>();

const router = useRouter();
const draft = useConfigDraftStore();
const { leave } = useModal();
const { fields, load: loadFields } = useConfigFields(config);

const format = ref<Config>({});
const password = ref('');
const loading = ref(true);

const formatFields = computed(() => fields.value.filter(({ param }) => param === formatName));

async function load() {
  try {
    const [currentConfig] = await Promise.all([loadConfig(), loadFields()]);
    format.value = { [formatName]: currentConfig[formatName] };
    loading.value = false;
  } catch (error) {
    notifyError(error);
  }
}

const { running: saving, run: save } = useAction(async () => {
  if (!password.value) return;

  const method = format.value[formatName];
  draft.changes = { [label]: await protect(method as number, password.value), [formatName]: method };
  notify.info(t(`${kind}-success`));
  await router.push(target);
});

load();
</script>

<template>
  <main class="main-container main-container--bot-profile">
    <h2 class="title">
      {{ t(kind) }}
    </h2>

    <LoadingSpinner v-if="loading" />
    <div
      v-else
      class="form-item"
    >
      <ConfigEditor
        v-model="format"
        :fields="formatFields"
        id-prefix="window-"
      />

      <div class="password-protection__input">
        <SecretInput
          :id="id"
          v-model="password"
          :label="label"
          autocomplete="new-password"
          @keydown.enter="save"
        />
      </div>

      <div class="form-item__buttons form-item__buttons--center">
        <LoadingButton
          :loading="saving"
          :disabled="!password"
          @click="save"
        >
          {{ t(kind) }}
        </LoadingButton>
        <button
          class="button"
          @click="leave"
        >
          {{ t('cancel') }}
        </button>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.password-protection__input {
  padding: 0 1em;
}
</style>
