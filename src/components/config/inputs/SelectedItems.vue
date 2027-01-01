<script setup lang="ts" generic="T">
/** The values that were added to an input, a click removes them again. */
defineProps<{ items: { label: string; value: T }[] }>();
defineEmits<{ remove: [value: T, index: number] }>();
</script>

<template>
  <div class="input-option__items">
    <button
      v-for="({ label, value }, index) in items"
      :key="index"
      type="button"
      class="button input-option__item"
      @click="$emit('remove', value, index)"
    >
      {{ label }}
    </button>
  </div>
</template>
