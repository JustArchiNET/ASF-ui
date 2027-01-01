<script lang="ts">
export interface Step {
  name: string;
  title: string;
  /** What is missing before this step can be opened */
  blockedBy?: string;
}
</script>

<script setup lang="ts">
defineProps<{ steps: Step[] }>();
const currentStep = defineModel<string>({ required: true });

function open({ name, blockedBy }: Step) {
  if (!blockedBy) currentStep.value = name;
}
</script>

<template>
  <ul class="wizard">
    <li
      v-for="(step, index) in steps"
      :key="step.name"
      class="wizard__step"
      :class="{ active: step.name === currentStep }"
    >
      <!-- Not really disabled, because then there would be no tooltip with the reason -->
      <button
        v-tooltip.bottom="step.blockedBy"
        type="button"
        :aria-disabled="!!step.blockedBy"
        :aria-current="step.name === currentStep ? 'step' : undefined"
        class="wizard__step-wrapper"
        :class="{ disabled: step.blockedBy }"
        @click="open(step)"
      >
        <div class="wizard__step-number">
          {{ index + 1 }}
        </div>
        <span class="wizard__step-name">{{ step.title }}</span>
      </button>
      <div
        v-if="index !== 0"
        class="wizard__step-line"
      />
    </li>
  </ul>
</template>

<style lang="scss">
.wizard {
  display: flex;
  padding: 0;
  margin: 1em;
  margin-top: 0.5em;

  @media screen and (max-width: 460px) {
    margin: 0.5em 0 1em 0;
  }
}

.wizard__step {
  flex: 1;
  list-style: none;
  position: relative;
  text-align: center;
  z-index: 10;

  &.active {
    color: var(--color-theme);
  }
}

.wizard__step-wrapper {
  width: 50%;
  margin: 0 auto;
  align-items: center;
  display: flex;
  justify-content: center;
  flex-direction: column;
  cursor: pointer;

  &.disabled {
    cursor: not-allowed !important;
  }

  &:hover {
    color: var(--color-theme);
  }
}

.wizard__step-number {
  background: var(--color-background-modal);
  border-radius: 50%;
  width: 32px;
  height: 32px;
  line-height: 32px;
  border: 2px solid var(--color-background-modal);
  display: block;
  text-align: center;
  margin: 0 auto 0.75em auto;
  font-size: 18px;

  @media screen and (max-width: 460px) {
    width: 24px;
    height: 24px;
    line-height: 24px;
    font-size: 16px;
  }
}

.wizard__step-name {
  text-transform: uppercase;
}

.wizard__step-line {
  width: 100%;
  height: 2px;
  content: "";
  position: absolute;
  background-color: var(--color-background-modal);
  top: 18px;
  left: -45%;
  z-index: -1;

  @media screen and (max-width: 460px) {
    top: 14px;
  }
}
</style>
