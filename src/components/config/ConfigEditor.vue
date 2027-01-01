<script setup lang="ts">
import { isEqual, omit, sortBy } from 'lodash-es';
import { computed, onMounted, useTemplateRef, watch } from 'vue';
import type { Config } from '@/api/types';
import useEventListener from '@/composables/useEventListener';
import type { ConfigCategory } from '@/config/categories';
import type { ConfigField } from '@/config/types';
import { t } from '@/i18n';
import ConfigInput from './ConfigInput.vue';

const { fields, categories = null, omitDefaults = false } = defineProps<{
  fields: ConfigField[];
  /** Groups the fields, they are shown as a plain list without it */
  categories?: ConfigCategory[] | null;
  /** Removes properties from the config once they have their default value */
  omitDefaults?: boolean;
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
  const width = Math.max(0, ...labels.map(label => Math.ceil(parseFloat(getComputedStyle(label).width))));
  editor.value.style.setProperty('--label-width', `${width}px`);
}

onMounted(updateLabelWidth);
useEventListener('resize', updateLabelWidth);
watch(groups, updateLabelWidth, { flush: 'post' });
</script>

<template>
  <div
    ref="editor"
    class="config-editor"
  >
    <fieldset
      v-for="group in groups"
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
        :key="field.paramName"
        :field="field"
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

.config-uncategorized {
  border: 0 solid var(--color-border);
  padding: 0 1em 1em;
}
</style>
