<script setup lang="ts">
import { faCircleCheck, faCircleXmark, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import SvgIcon from '@/components/SvgIcon.vue';

defineProps<{
  name: string;
  icon: IconDefinition;
  checked: boolean;
}>();
</script>

<template>
  <button
    type="button"
    class="side-menu__switch"
    role="switch"
    :aria-checked="checked"
  >
    <span class="side-menu__switch-left-side">
      <SvgIcon
        :icon="icon"
        fixed-width
      />
      <span>{{ name }}</span>
    </span>

    <SvgIcon :icon="checked ? faCircleCheck : faCircleXmark" />
  </button>
</template>

<style lang="scss">
.side-menu__switch {
  align-items: center;
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  padding: 1em 1em 0.5em;
  width: 100%;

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
