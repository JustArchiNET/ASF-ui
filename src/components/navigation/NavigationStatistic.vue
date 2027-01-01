<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

defineProps<{
  name: string;
  value: string | number;
  icon: IconDefinition;
}>();
</script>

<template>
  <div
    class="navigation-statistic"
    :title="name"
  >
    <span class="navigation-statistic__left-side">
      <span class="navigation-statistic__icon">
        <FontAwesomeIcon
          v-tooltip="name"
          :icon="icon"
          fixed-width
        />
      </span>
      <span class="navigation-statistic__name">{{ name }}</span>
    </span>
    <span class="navigation-statistic__value">{{ value }}</span>
  </div>
</template>

<style lang="scss">
.navigation-statistic {
  align-items: center;
  box-sizing: border-box;
  color: var(--color-text-disabled);
  display: flex;
  justify-content: space-between;
  padding: 0.75em 0.5em;
  text-transform: uppercase;
  white-space: nowrap;
  width: 100%;

  .app--small-navigation & {
    padding: 0.75em 0;

    .navigation-statistic__icon {
      display: inline-flex;
      width: var(--navigation-width);

      > svg {
        margin: 0 auto;
      }
    }

    .navigation-statistic__name {
      display: none;
    }

    .navigation-statistic__value {
      display: none;
    }

    &:hover {
      background: var(--color-navigation-dark);
      color: var(--color-text);
      position: relative;

      > .navigation-statistic__value {
        align-items: center;
        background: var(--color-navigation-dark);
        border-radius: 0 4px 4px 0;
        display: flex;
        height: 100%;
        left: var(--navigation-width);
        padding: 0 1.25em;
        position: absolute;
        white-space: nowrap;
      }
    }
  }

  svg {
    margin-right: 0.78em;
  }
}

.navigation-statistic__left-side {
  justify-content: space-between;
  margin-right: 0.5em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.navigation-statistic__name {
  font-size: 0.8em;
}
</style>
