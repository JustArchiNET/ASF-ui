<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import ConfigEditor from '@/components/config/ConfigEditor.vue';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import useConfigFields from '@/composables/useConfigFields';
import useNewBot from '@/composables/useNewBot';
import { t } from '@/i18n';
import { downloadConfig } from '@/utils/download';
import { notifyError } from '@/utils/notify';

const { fields: configFields, categories, load: loadFields } = useConfigFields('bot');
const { config, nameField, creating, create } = useNewBot();

const fields = computed(() => [nameField.value, ...configFields.value]);
const loading = ref(true);

async function load() {
  try {
    await loadFields();
    loading.value = false;
    await nextTick();
    document.getElementById('Name')?.focus();
  } catch (error) {
    notifyError(error);
  }
}

function download() {
  const { Name: name, ...botConfig } = config.value;
  downloadConfig(botConfig, name ? String(name) : 'bot');
}

load();
</script>

<template>
  <main class="main-container main-container--config">
    <h2 class="title">
      {{ t('bot-new') }}
    </h2>

    <LoadingSpinner v-if="loading" />
    <div
      v-else
      class="container"
    >
      <ConfigEditor
        v-model="config"
        :fields="fields"
        :categories="categories"
        omit-defaults
      />

      <div class="form-item form-item--actions">
        <div class="form-item__buttons">
          <LoadingButton
            class="button--confirm"
            :loading="creating"
            @click="create"
          >
            {{ t('create') }}
          </LoadingButton>
          <button
            class="button button--link pull-right"
            @click="download"
          >
            {{ t('download-raw-config') }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
