<script setup lang="ts">
import { isEqual, omit, sortBy } from 'lodash-es';
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import type { Config } from '@/api/types';
import useEventListener from '@/composables/useEventListener';
import type { ConfigCategory } from '@/config/categories';
import type { ConfigField } from '@/config/types';
import { t } from '@/i18n';
import ConfigInput from './ConfigInput.vue';

const { fields, categories = null, omitDefaults = false, idPrefix = '' } = defineProps<{
  fields: ConfigField[];
  /** Groups the fields, they are shown as a plain list without it */
  categories?: ConfigCategory[] | null;
  /** Removes properties from the config once they have their default value */
  omitDefaults?: boolean;
  idPrefix?: string;
}>();
const config = defineModel<Config>({ required: true });

const groups = computed(() => {
  if (!categories) return [{ name: null, fields }];

  const categorized = new Set(categories.flatMap(category => category.fields));
  return [
    ...categories.map(({ name, fields: names }) => ({
      name,
      fields: names.map(name => fields.find(field => field.param === name)).filter(field => !!field),
    })),
    { name: t('other'), fields: fields.filter(field => !categorized.has(field.param)) },
  ].filter(group => group.fields.length);
});

// Long configs can be searched. The other properties are only hidden, so they keep what was entered and the label width stays the same.
const search = ref('');
const isSearchable = computed(() => fields.length > 20);

function isFound(field: ConfigField) {
  return `${field.label ?? ''} ${field.param}`.toLowerCase().includes(search.value.trim().toLowerCase());
}

function isDefault({ type, defaultValue }: ConfigField, value: unknown) {
  // The order does not matter in a set
  if (type === 'hashSet') return isEqual(sortBy(value as unknown[]), sortBy(defaultValue as unknown[]));
  return isEqual(value, defaultValue);
}

function update(field: ConfigField, value: unknown) {
  const isOmitted = value === undefined || (omitDefaults && isDefault(field, value));
  config.value = isOmitted ? omit(config.value, field.paramName) : { ...config.value, [field.paramName]: value };
}

// All labels get the width of the longest one, so the inputs are aligned across the categories
const editor = useTemplateRef('editor');

function updateLabelWidth() {
  if (!editor.value) return;
  editor.value.style.setProperty('--label-width', 'auto');
  const labels = [...editor.value.querySelectorAll('.form-item__label')];
  const width = Math.max(0, ...labels.map(label => Math.ceil(parseFloat(getComputedStyle(label).width) || 0)));
  editor.value.style.setProperty('--label-width', `${width}px`);
}

onMounted(updateLabelWidth);
// The text may get wider or narrower once its font is there
document.fonts.addEventListener('loadingdone', updateLabelWidth);
onUnmounted(() => document.fonts.removeEventListener('loadingdone', updateLabelWidth));
useEventListener('resize', updateLabelWidth);
watch(groups, updateLabelWidth, { flush: 'post' });
</script>

<template>
  <div
    ref="editor"
    class="config-editor"
  >
    <input
      v-if="isSearchable"
      v-model="search"
      class="form-item__input config-editor__search"
      type="search"
      :placeholder="t('mass-editor-search')"
      :aria-label="t('mass-editor-search')"
    >
    <p
      v-if="isSearchable && !fields.some(isFound)"
      class="config-editor__no-result"
    >
      {{ t('mass-editor-search-not-found') }}
    </p>

    <fieldset
      v-for="group in groups"
      v-show="group.fields.some(isFound)"
      :key="group.name ?? ''"
      :class="group.name === null ? 'config-uncategorized' : 'form-group'"
    >
      <legend
        v-if="group.name !== null"
        class="form-group__legend"
      >
        {{ group.name }}
      </legend>
      <ConfigInput
        v-for="field in group.fields"
        v-show="isFound(field)"
        :key="field.paramName"
        :field="field"
        :id-prefix="idPrefix"
        :model-value="config[field.paramName]"
        @update:model-value="update(field, $event)"
      />
    </fieldset>
  </div>
</template>

<style lang="scss">
.config-editor {
  margin-bottom: 1em;

  &:last-child {
    margin-bottom: 0;
  }
}

.config-editor__search {
  margin-bottom: 1.5em;
}

.config-editor__no-result {
  text-align: center;
}

.config-uncategorized {
  border: 0 solid var(--color-border);
  padding: 0 1em 1em;
}
</style>
