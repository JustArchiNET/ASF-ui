<script setup lang="ts">
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { sortBy } from 'lodash-es';
import { computed, ref } from 'vue';
import type { FieldOf } from '@/config/types';
import { getErrors } from '@/config/validator';
import { t } from '@/i18n';
import InputErrors from './InputErrors.vue';

const { field } = defineProps<{ field: FieldOf<'hashSet' | 'list'> }>();
const value = defineModel<(number | string)[]>({ default: () => [] });

const text = ref('');
const isFocused = ref(false);

const isText = computed(() => field.values.type === 'string' || field.values.type === 'uint64');
const errors = computed(() => (text.value ? getErrors(field.values.type, text.value) : []));

function add() {
  if (!text.value || errors.value.length) return;

  const tag = isText.value ? text.value : parseInt(text.value, 10);
  if (Number.isNaN(tag) || value.value.includes(tag)) return;

  const tags = [...value.value, tag];
  value.value = field.type === 'hashSet' && !isText.value ? sortBy(tags) : tags;
  text.value = '';
}

function remove(index: number) {
  value.value = value.value.filter((_, other) => other !== index);
}

function onKeyDown(event: KeyboardEvent) {
  if (['Enter', ',', ' '].includes(event.key) || (event.key === 'Tab' && text.value)) {
    event.preventDefault();
    add();
  } else if (event.key === 'Backspace' && !text.value && value.value.length) {
    event.preventDefault();
    remove(value.value.length - 1);
  }
}
</script>

<template>
  <div class="input-option__field">
    <div
      class="form-item__input form-item__input--tag-wrapper"
      :class="{ 'form-item__input--focus': isFocused }"
    >
      <button
        v-for="(tag, index) in value"
        :key="tag"
        type="button"
        class="form-item__tag"
        @click="remove(index)"
      >
        <span class="form-item__tag-value">{{ tag }}</span>
        <FontAwesomeIcon
          class="form-item__tag-remove"
          :icon="faXmark"
        />
      </button>

      <input
        :id="field.paramName"
        v-model="text"
        class="form-item__input form-item__input--tag"
        type="text"
        @keydown="onKeyDown"
        @focus="isFocused = true"
        @blur="isFocused = false"
      >
    </div>

    <button
      type="button"
      class="button"
      @click="add"
    >
      {{ t('add') }}
    </button>
  </div>
  <InputErrors :errors="errors" />
</template>
