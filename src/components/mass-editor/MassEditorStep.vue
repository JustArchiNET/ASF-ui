<script setup lang="ts">
import { computed } from 'vue';
import { t } from '@/i18n';
import type { Step } from './StepNavigation.vue';

/** The frame around every step, with the buttons to go to the previous and next one. */
const { steps, locked = false } = defineProps<{
  title: string;
  steps: Step[];
  /** Hides the buttons */
  locked?: boolean;
}>();
const currentStep = defineModel<string>({ required: true });

const index = computed(() => steps.findIndex(({ name }) => name === currentStep.value));
const previous = computed(() => steps[index.value - 1]);
const next = computed(() => steps[index.value + 1]);
</script>

<template>
  <div class="mass-editor">
    <div class="mass-editor__title">
      {{ title }}

      <div
        v-if="!locked"
        class="mass-editor__navigation pull-right"
      >
        <button
          v-if="previous"
          class="button"
          @click="currentStep = previous.name"
        >
          {{ t('back') }}
        </button>
        <!-- A disabled button has no events, so its tooltip is on the element around it -->
        <div
          v-if="next"
          v-tooltip.left="next.blockedBy"
        >
          <button
            class="button"
            :disabled="!!next.blockedBy"
            @click="currentStep = next.name"
          >
            {{ t('next') }}
          </button>
        </div>
      </div>
    </div>

    <div class="mass-editor__content">
      <slot />
    </div>
  </div>
</template>

<style lang="scss">
.mass-editor__title {
  align-items: center;
  background: var(--color-background);
  border-bottom: 1px solid var(--color-text-dark);
  color: var(--color-text-dark);
  display: flex;
  padding: 1em;
}

.mass-editor__navigation {
  display: flex;
  gap: 0.5em;
  padding-left: 0.7em;
}

.mass-editor__content {
  background: var(--color-background-modal);
  display: block;
  padding: 1em;
}
</style>
