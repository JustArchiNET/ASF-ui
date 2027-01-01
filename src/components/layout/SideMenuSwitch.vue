<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCircleCheck, faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

defineProps<{
  name: string;
  icon: IconDefinition;
  checked: boolean;
}>();
</script>

<template>
  <div class="side-menu__switch">
    <span class="side-menu__switch-left-side">
      <FontAwesomeIcon
        :icon="icon"
        fixed-width
      />
      <span>{{ name }}</span>
    </span>

    <FontAwesomeIcon :icon="checked ? faCircleCheck : faCircleXmark" />
  </div>
</template>

<style lang="scss">
.side-menu__switch {
  align-items: center;
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  padding: 1em 1em 0.5em;

  > svg[data-icon="circle-xmark"] {
    color: var(--color-text-disabled);
  }
}

.side-menu__switch-left-side {
  margin-right: 0.5em;

  > svg {
    margin-right: 0.28em;
  }
}
</style>
