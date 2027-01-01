<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { RouterLink, type RouteLocationRaw } from 'vue-router';

/** An icon that opens a page if there is one, otherwise it is a button. */
const { to = undefined, tooltip = true } = defineProps<{
  icon: IconDefinition;
  /** Describes the icon, for the tooltip and for screen readers */
  label: string;
  to?: RouteLocationRaw;
  tooltip?: boolean;
  spin?: boolean;
  fixedWidth?: boolean;
}>();
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    v-tooltip="tooltip ? label : undefined"
    class="icon-button"
    :type="to ? undefined : 'button'"
    :to="to"
    :aria-label="label"
  >
    <FontAwesomeIcon
      :icon="icon"
      :spin="spin"
      :fixed-width="fixedWidth"
    />
  </component>
</template>

<style lang="scss">
// Without any specificity, so the class of the place where it is used always wins
:where(.icon-button) {
  align-items: center;
  display: inline-flex;
  justify-content: center;
}
</style>
