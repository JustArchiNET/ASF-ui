<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getBotConfig } from '@/api/asf';
import ConfigEditor from '@/components/config/ConfigEditor.vue';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import useConfigFields from '@/composables/useConfigFields';
import useNewBot from '@/composables/useNewBot';
import { t } from '@/i18n';
import { notifyError } from '@/utils/notify';

const { name } = defineProps<{ name: string }>();

const router = useRouter();
const { fields: configFields, categories, load: loadFields } = useConfigFields('bot');
const { config, nameField, creating, create } = useNewBot();

// Only what has to be different, everything else is copied
const fields = computed(() => [nameField.value, ...configFields.value.filter(({ param }) => ['SteamLogin', 'SteamPassword'].includes(param))]);
const loading = ref(true);

async function load() {
  try {
    [config.value] = await Promise.all([getBotConfig(name), loadFields()]);
    loading.value = false;
  } catch (error) {
    notifyError(error);
  }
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
      <p class="container-description">
        {{ t('bot-new-copy', { name }) }}
      </p>

      <ConfigEditor
        v-model="config"
        :fields="fields"
        :categories="categories"
        omit-defaults
      />

      <div class="form-item">
        <div class="form-item__buttons">
          <LoadingButton
            class="button--confirm"
            :loading="creating"
            @click="create"
          >
            {{ t('create') }}
          </LoadingButton>
          <button
            class="button button--cancel pull-right"
            @click="router.push({ name: 'bot-config', params: { bot: name } })"
          >
            {{ t('cancel') }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.container-description {
  margin-bottom: 2em;
  text-align: center;
}
</style>
