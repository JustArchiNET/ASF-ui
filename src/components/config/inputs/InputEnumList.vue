<script setup lang="ts">
import { sortBy } from 'lodash-es';
import { computed } from 'vue';
import getEnumName from '@/config/getEnumName';
import type { FieldOf } from '@/config/types';
import { t } from '@/i18n';
import AddSelect from './AddSelect.vue';
import SelectedItems from './SelectedItems.vue';

const { field } = defineProps<{ field: FieldOf<'hashSet' | 'list'> }>();
const model = defineModel<number[]>({ default: () => [] });

// Only a list keeps the order in which the values were added
const value = computed({
  get: () => (field.type === 'hashSet' ? sortBy(model.value) : model.value),
  set: (values) => { model.value = field.type === 'hashSet' ? sortBy(values) : values; },
});

const names = computed(() => (field.values.type === 'enum' ? field.values.values : {}));
const items = computed(() => value.value.map(value => ({ label: getEnumName(names.value, value), value })));

const options = computed(() => {
  const available = Object.entries(names.value)
    .map(([label, value]) => ({ label, value: Number(value) }))
    .filter(option => !value.value.includes(option.value) && (field.validValues?.includes(option.value) ?? true));

  return [
    ...(value.value.length ? [{ label: t('none'), value: [] }] : []),
    ...available.map(({ label, value: added }) => ({ label, value: [...value.value, added] })),
    ...(available.length ? [{ label: t('all'), value: [...value.value, ...available.map(option => option.value)] }] : []),
  ];
});
</script>

<template>
  <AddSelect
    :id="field.paramName"
    :name="field.paramName"
    :options="options"
    @add="value = $event"
  />
  <SelectedItems
    :items="items"
    @remove="(_, index) => value = value.filter((_, other) => other !== index)"
  />
</template>
