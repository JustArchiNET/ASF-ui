<script setup lang="ts">
import { computed, ref } from 'vue';
import LoadingButton from '@/components/LoadingButton.vue';
import { t, tHtml } from '@/i18n';

const { name } = defineProps<{
  /** Has to be typed before anything is deleted */
  name: string;
  warning: string;
  deleting: boolean;
}>();

const emit = defineEmits<{ confirm: []; cancel: [] }>();

const typedName = ref('');
const isConfirmed = computed(() => typedName.value === name);
</script>

<template>
  <main class="main-container main-container--bot-profile">
    <h2
      v-tooltip="name"
      class="title"
    >
      {{ t('confirmation-title') }}
    </h2>

    <p
      class="info"
      v-html="warning"
    />

    <div class="form-item">
      <div class="form-item__confirmation">
        <label
          for="input"
          class="delete-confirmation__label"
          v-html="tHtml('confirmation', { name })"
        />
        <input
          id="input"
          v-model="typedName"
          class="form-item__input"
          type="text"
          autocomplete="off"
        >
      </div>

      <div class="form-item__buttons form-item__buttons--center">
        <LoadingButton
          class="button--cancel"
          :loading="deleting"
          :disabled="!isConfirmed || deleting"
          @click="emit('confirm')"
        >
          {{ t('delete') }}
        </LoadingButton>

        <button
          class="button button--confirm"
          @click="emit('cancel')"
        >
          {{ t('cancel') }}
        </button>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.delete-confirmation__label {
  display: block;
  margin-bottom: 4px;

  strong {
    color: var(--color-theme);
  }
}
</style>
