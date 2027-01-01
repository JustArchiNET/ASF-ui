<script setup lang="ts">
import { computed } from 'vue';
import getEnumName from '@/config/getEnumName';
import type { FieldOf } from '@/config/types';
import { t } from '@/i18n';
import AddSelect from './AddSelect.vue';
import SelectedItems from './SelectedItems.vue';

const { field } = defineProps<{ field: FieldOf<'flag'> }>();
const value = defineModel<number>({ default: 0 });

const isIncluded = (flag: number) => (value.value & flag) === flag;

const options = computed(() => {
  const flags = Object.entries(field.values).map(([label, value]) => ({ label, value }));
  const all = flags.reduce((sum, flag) => sum | flag.value, 0);
  const hasFlag = (value: number) => flags.some(flag => flag.value === value);

  return [
    ...(!hasFlag(0) && value.value !== 0 ? [{ label: t('none'), value: 0 }] : []),
    ...flags.filter(flag => flag.value === 0 || !isIncluded(flag.value)),
    ...(!hasFlag(all) && !isIncluded(all) ? [{ label: t('all'), value: all }] : []),
  ];
});

const selected = computed(() => Array.from({ length: 32 }, (_, bit) => 1 << bit)
  .filter(flag => value.value & flag)
  .map(flag => ({ label: getEnumName(field.values, flag), value: flag })));

function add(flag: number) {
  value.value = flag === 0 ? 0 : value.value | flag;
}

function remove(flag: number) {
  value.value &= ~flag;
}
</script>

<template>
  <AddSelect
    :id="field.paramName"
    :name="field.paramName"
    :options="options"
    @add="add"
  />
  <SelectedItems
    :items="selected"
    @remove="remove"
  />
</template>
