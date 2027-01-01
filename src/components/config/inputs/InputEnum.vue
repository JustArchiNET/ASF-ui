<script setup lang="ts">
import { computed } from 'vue';
import type { FieldOf } from '@/config/types';

const { field } = defineProps<{ field: FieldOf<'enum'> }>();
const value = defineModel<number | string>();

const options = computed(() => {
  const options = Object.entries(field.values);
  const highest = Math.max(...options.map(([, value]) => Number(value)));
  // Some enums of Steam end with "Max", which only marks the end
  return options.filter(([name, value]) => !(name === 'Max' && value === highest));
});
</script>

<template>
  <select
    :id="field.paramName"
    v-model="value"
    class="form-item__input"
    :name="field.paramName"
  >
    <option
      v-for="[name, option] in options"
      :key="name"
      :value="option"
    >
      {{ name }}
    </option>
  </select>
</template>
