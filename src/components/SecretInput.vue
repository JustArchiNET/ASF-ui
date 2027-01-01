<script setup lang="ts">
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { onMounted, ref, useTemplateRef } from 'vue';
import { t } from '@/i18n';

// Everything else, like listeners, is meant for the input itself
defineOptions({ inheritAttrs: false });

const { id, label, autofocus = false } = defineProps<{ id: string; label: string; autofocus?: boolean }>();
const value = defineModel<string>({ required: true });

const input = useTemplateRef('input');
const isVisible = ref(false);

onMounted(() => {
  if (autofocus) input.value?.focus();
});
</script>

<template>
  <div class="form-item__code">
    <div>
      <label
        :for="id"
        class="form-item__label"
      >{{ label }}</label>
      <input
        :id="id"
        ref="input"
        v-model="value"
        class="form-item__input"
        :type="isVisible ? 'text' : 'password'"
        v-bind="$attrs"
      >
    </div>
    <div class="form-item__buttons form-item__buttons--column">
      <button
        v-tooltip="t(isVisible ? 'input-switch-hide' : 'input-switch-show')"
        type="button"
        class="button button--helper"
        :aria-label="t(isVisible ? 'input-switch-hide' : 'input-switch-show')"
        @click="isVisible = !isVisible"
      >
        <FontAwesomeIcon
          :icon="isVisible ? faEyeSlash : faEye"
          size="lg"
        />
      </button>
    </div>
  </div>
</template>
