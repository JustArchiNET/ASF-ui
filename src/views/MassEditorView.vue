<script setup lang="ts">
import { omit } from 'lodash-es';
import { computed, ref, shallowRef } from 'vue';
import Multiselect from 'vue-multiselect';
import { RouterLink } from 'vue-router';
import type { Config } from '@/api/types';
import ConfigEditor from '@/components/config/ConfigEditor.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import BotSelection from '@/components/mass-editor/BotSelection.vue';
import MassEditorCheck from '@/components/mass-editor/MassEditorCheck.vue';
import MassEditorStep from '@/components/mass-editor/MassEditorStep.vue';
import StepNavigation from '@/components/mass-editor/StepNavigation.vue';
import useConfigFields from '@/composables/useConfigFields';
import useSortedBots from '@/composables/useSortedBots';
import type { ConfigField } from '@/config/types';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import { notifyError } from '@/utils/notify';

const bots = useBotsStore();
const sortedBots = useSortedBots();
const { fields, categories, load: loadFields } = useConfigFields('bot', { isExisting: true });

const loading = ref(true);
const step = ref('bots');

// Only the names, because the bots are replaced by every update
const selectedNames = ref<string[]>([]);
const selectedBots = computed(() => sortedBots.value.filter(({ name }) => selectedNames.value.includes(name)));
const areAllSelected = computed(() => selectedBots.value.length === sortedBots.value.length);

const selectedParams = ref<string[]>([]);
const selectedFields = computed(() => selectedParams.value.map(param => fields.value.find(field => field.param === param)).filter(field => !!field));
const isSearching = ref(false);

/** The new values, every selected property starts with its default */
const config = shallowRef<Config>({});

const steps = computed(() => {
  const missingBots = selectedBots.value.length ? undefined : t('mass-editor-bots-disabled');
  const missing = missingBots ?? (selectedParams.value.length ? undefined : t('mass-editor-properties-disabled'));

  return [
    { name: 'bots', title: t('bots') },
    { name: 'properties', title: t('mass-editor-step-properties'), blockedBy: missingBots },
    { name: 'values', title: t('mass-editor-step-values'), blockedBy: missing },
    { name: 'check', title: t('mass-editor-step-check'), blockedBy: missing },
  ];
});

function toggleBot(name: string) {
  const isSelected = selectedNames.value.includes(name);
  selectedNames.value = isSelected ? selectedNames.value.filter(selected => selected !== name) : [...selectedNames.value, name];
}

function toggleAllBots() {
  selectedNames.value = areAllSelected.value ? [] : sortedBots.value.map(({ name }) => name);
}

function addField({ param, paramName, defaultValue }: ConfigField) {
  selectedParams.value = [...selectedParams.value, param];
  if (defaultValue !== undefined) config.value = { ...config.value, [paramName]: defaultValue };
}

function removeField({ param, paramName }: ConfigField) {
  selectedParams.value = selectedParams.value.filter(selected => selected !== param);
  config.value = omit(config.value, paramName);
}

async function load() {
  try {
    await loadFields();
    loading.value = false;
  } catch (error) {
    notifyError(error);
  }
}

load();
</script>

<template>
  <main class="main-container main-container--fullheight">
    <div class="container">
      <LoadingSpinner v-if="loading || !bots.loaded" />

      <template v-else-if="!sortedBots.length">
        <h3 class="subtitle">
          {{ t('mass-editor-no-bots') }}
        </h3>
        <RouterLink
          class="mass-editor__info"
          :to="{ name: 'bot-create' }"
        >
          {{ t('mass-editor-create-bot') }}
        </RouterLink>
      </template>

      <template v-else>
        <StepNavigation
          v-model="step"
          :steps="steps"
        />

        <MassEditorStep
          v-if="step === 'bots'"
          v-model="step"
          :title="t('mass-editor-bots')"
          :steps="steps"
        >
          <div class="mass-editor__content-controls">
            <button
              class="button button--small pull-right"
              @click="toggleAllBots"
            >
              {{ t(areAllSelected ? 'mass-editor-bots-deselect' : 'mass-editor-bots-select') }}
            </button>
          </div>
          <BotSelection
            :bots="sortedBots"
            :selected="selectedNames"
            @toggle="toggleBot"
          />
        </MassEditorStep>

        <MassEditorStep
          v-else-if="step === 'properties'"
          v-model="step"
          :title="t('mass-editor-properties')"
          :steps="steps"
        >
          <Multiselect
            :model-value="selectedFields"
            name="properties"
            label="param"
            track-by="param"
            multiple
            :options="fields"
            :close-on-select="false"
            :placeholder="isSearching ? t('mass-editor-search') : ''"
            :show-labels="false"
            @select="addField"
            @remove="removeField"
            @open="isSearching = true"
            @close="isSearching = false"
          >
            <template #noResult>
              {{ t('mass-editor-search-not-found') }}
            </template>
          </Multiselect>
        </MassEditorStep>

        <MassEditorStep
          v-else-if="step === 'values'"
          v-model="step"
          :title="t('mass-editor-values', { n: selectedFields.length })"
          :steps="steps"
        >
          <ConfigEditor
            v-model="config"
            :fields="selectedFields"
            :categories="categories"
          />
        </MassEditorStep>

        <MassEditorCheck
          v-else
          v-model="step"
          :steps="steps"
          :bots="selectedBots"
          :config="config"
          :property-count="selectedFields.length"
        />
      </template>
    </div>
  </main>
</template>

<style lang="scss">
.mass-editor__info {
  color: var(--color-theme);
  display: block;
  text-align: center;
}

.mass-editor__content-controls {
  display: flex;

  .button {
    margin-bottom: 1em;
  }
}
</style>
