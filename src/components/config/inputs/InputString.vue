<script setup lang="ts">
import { faArrowRotateLeft, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed } from 'vue';
import type { ConfigField } from '@/config/types';
import { getErrors } from '@/config/validator';
import { t } from '@/i18n';
import InputErrors from './InputErrors.vue';

const { field } = defineProps<{ id: string; field: ConfigField }>();
const value = defineModel<unknown>();

const errors = computed(() => getErrors(field.type, value.value));

// ASF never sends secrets, so their value is unknown until the user changes it: null removes it, undefined keeps it
const isCleared = computed(() => !!field.clearable && value.value === null);

const placeholder = computed(() => {
  if (isCleared.value) return t('clear-value');
  return String(field.placeholder ?? field.defaultValue ?? '');
});

function onBlur() {
  if (value.value === '') value.value = field.clearable ? undefined : field.defaultValue;
}

function onKeyPress(event: KeyboardEvent) {
  if (field.type === 'uint64' && /^\D$/.test(event.key)) event.preventDefault();
}
</script>

<template>
  <div :class="{ 'input-string__wrapper': field.clearable }">
    <input
      :id="id"
      v-model="value"
      class="form-item__input"
      type="text"
      :name="field.paramName"
      :placeholder="placeholder"
      :disabled="isCleared"
      @blur="onBlur"
      @keypress="onKeyPress"
    >
    <button
      v-if="field.clearable"
      v-tooltip="t(isCleared ? 'keep-unchanged-tooltip' : 'clear-value-tooltip')"
      type="button"
      class="button input-string__clear"
      :class="{ 'button--cancel': isCleared }"
      :aria-label="t(isCleared ? 'keep-unchanged-tooltip' : 'clear-value-tooltip')"
      @click="value = isCleared ? undefined : null"
    >
      <FontAwesomeIcon :icon="isCleared ? faArrowRotateLeft : faTrash" />
    </button>
  </div>
  <InputErrors :errors="errors" />
</template>

<style lang="scss">
.input-string__wrapper {
  display: flex;
  gap: 0.5em;
}

.input-string__clear {
  flex-shrink: 0;
}
</style>
