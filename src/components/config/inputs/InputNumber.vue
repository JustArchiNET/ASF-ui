<script setup lang="ts">
import { computed } from 'vue';
import type { ConfigField } from '@/config/types';
import { getErrors } from '@/config/validator';
import InputErrors from './InputErrors.vue';

const { field } = defineProps<{ field: ConfigField }>();
// Empty while the user replaces the number
const value = defineModel<unknown>();

const errors = computed(() => getErrors(field.type, value.value));

function onBlur() {
  if (value.value === '') value.value = field.defaultValue;
}
</script>

<template>
  <input
    :id="field.paramName"
    v-model.number="value"
    class="form-item__input"
    type="number"
    :name="field.paramName"
    :placeholder="String(field.placeholder ?? field.defaultValue ?? '')"
    @blur="onBlur"
  >
  <InputErrors :errors="errors" />
</template>
