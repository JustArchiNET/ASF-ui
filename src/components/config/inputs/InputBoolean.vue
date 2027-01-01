<script setup lang="ts">
import type { ConfigField } from '@/config/types';

defineProps<{ field: ConfigField }>();
const value = defineModel<boolean>();
</script>

<template>
  <button
    class="switch"
    type="button"
    role="switch"
    :aria-checked="!!value"
    :aria-label="field.label ?? field.param"
    @click="value = !value"
  />
</template>

<style lang="scss">
.switch {
  background: var(--color-switch);
  border: 0;
  border-radius: 1em;
  cursor: pointer;
  display: block;
  font-size: 1em;
  height: 1.5em;
  margin: 0.5em 0;
  padding: 0;
  position: relative;
  transition: background .2s;
  width: 2.75em;

  &::before {
    background: #fff;
    border-radius: 50%;
    box-shadow: 0 1px 2px rgb(0 0 0 / 30%);
    content: '';
    height: 1.125em;
    left: 0.1875em;
    position: absolute;
    top: 0.1875em;
    transition: transform .2s;
    width: 1.125em;
  }

  &[aria-checked='true'] {
    background: var(--color-theme);

    &::before {
      transform: translateX(1.25em);
    }
  }

  &:focus-visible {
    outline: 2px solid var(--color-theme);
    outline-offset: 2px;
  }
}
</style>
