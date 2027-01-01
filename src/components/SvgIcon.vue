<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { computed } from 'vue';

/** An icon of Font Awesome, as big as the text around it. */
const { icon } = defineProps<{
  icon: IconDefinition;
  large?: boolean;
  spin?: boolean;
  /** Takes the same space as every other icon, so the text behind them is aligned */
  fixedWidth?: boolean;
}>();

const shape = computed(() => {
  const [width, height, , , path] = icon.icon;
  return { viewBox: `0 0 ${width} ${height}`, path: String(path) };
});
</script>

<template>
  <svg
    class="svg-icon"
    :class="{ 'svg-icon--large': large, 'svg-icon--spin': spin, 'svg-icon--fixed-width': fixedWidth }"
    :viewBox="shape.viewBox"
    :data-icon="icon.iconName"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      :d="shape.path"
    />
  </svg>
</template>

<style lang="scss">
// Without any specificity, so the class of the place where it is used always wins
:where(.svg-icon) {
  box-sizing: content-box;
  display: inline-block;
  height: 1em;
  overflow: visible;
  vertical-align: -0.125em;
}

:where(.svg-icon--large) {
  font-size: 1.25em;
  vertical-align: -0.2em;
}

:where(.svg-icon--fixed-width) {
  width: 1.25em;
}

:where(.svg-icon--spin) {
  animation: svg-icon-spin 2s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
}

@keyframes svg-icon-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
