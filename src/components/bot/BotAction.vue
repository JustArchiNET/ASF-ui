<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { RouterLink, type RouteLocationRaw } from 'vue-router';

/** An icon that opens a page if there is one, otherwise it can be used like a button. */
defineProps<{ icon: IconDefinition; to?: RouteLocationRaw }>();
</script>

<template>
  <RouterLink
    v-if="to"
    class="bot-action"
    :to="to"
  >
    <FontAwesomeIcon :icon="icon" />
  </RouterLink>
  <div
    v-else
    class="bot-action"
  >
    <FontAwesomeIcon :icon="icon" />
  </div>
</template>

<style lang="scss">
.bot-action {
  color: var(--color-text-disabled);
  cursor: pointer;
  margin: 0 0.1em;
  padding: 0.25em;
  transition: color .3s;

  &:hover {
    color: var(--color-text-dark);

    .app--dark-mode & {
      color: var(--color-text);
    }
  }
}
</style>
