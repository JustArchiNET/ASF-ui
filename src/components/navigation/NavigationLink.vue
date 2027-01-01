<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { RouterLink, type RouteLocationRaw } from 'vue-router';

defineProps<{
  name: string;
  to: RouteLocationRaw;
  icon: IconDefinition;
}>();
</script>

<template>
  <RouterLink
    :to="to"
    class="navigation-link"
    active-class="navigation-link--active"
    :aria-label="name"
  >
    <span class="navigation-link__icon">
      <FontAwesomeIcon
        :icon="icon"
        fixed-width
      />
    </span>
    <span class="navigation-link__name">{{ name }}</span>
  </RouterLink>
</template>

<style lang="scss">
.navigation-link {
  align-items: center;
  border-left: 3px solid transparent;
  box-sizing: border-box;
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  padding: 0.95em 1.25em;
  text-decoration: none;
  transition: background .2s;
  white-space: nowrap;
  width: 100%;

  &.navigation-link--active, &:hover {
    background: var(--color-navigation-dark);
    color: var(--color-text);
  }

  &.navigation-link--active {
    border-color: var(--color-theme);
  }

  // Zoomed in far, where the links would not fit on the screen anymore
  @media (min-resolution: 2.62dppx) {
    padding: 0.8em 1.25em;
  }

  @media (min-resolution: 3.22dppx) {
    padding: 0.7em 1.25em;
  }

  .app--small-navigation & {
    padding: 0.95em 0;

    .navigation-link__icon {
      display: inline-flex;
      width: var(--navigation-width);

      > svg {
        margin: 0 auto;
      }
    }

    .navigation-link__name {
      display: none;
    }

    &:hover {
      position: relative;

      > .navigation-link__name {
        align-items: center;
        background: var(--color-navigation-dark);
        border-radius: 0 4px 4px 0;
        display: flex;
        height: 100%;
        left: calc(var(--navigation-width) - 3px);
        padding: 0 1.25em;
        position: absolute;
      }
    }
  }

  svg {
    margin-right: 0.5em;
  }
}

.navigation-link__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
