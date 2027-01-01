<script setup lang="ts" generic="T">
import { t } from '@/i18n';

/** A select that adds what the user chooses to something else, so it always goes back to its placeholder. */
const { options } = defineProps<{ options: { label: string; value: T }[] }>();
const emit = defineEmits<{ add: [value: T] }>();

function onChange({ target }: Event) {
  const select = target as HTMLSelectElement;
  const option = options[select.selectedIndex - 1];
  select.selectedIndex = 0;
  if (option) emit('add', option.value);
}
</script>

<template>
  <select
    class="form-item__input"
    @change="onChange"
  >
    <option
      disabled
      selected
      hidden
    >
      {{ t('input-select-enum-value') }}
    </option>
    <option
      v-for="{ label } in options"
      :key="label"
    >
      {{ label }}
    </option>
  </select>
</template>
