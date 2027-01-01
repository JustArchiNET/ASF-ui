<script setup lang="ts">
defineProps<{ errors: string[] }>();
</script>

<template>
  <span
    v-if="errors.length"
    class="form-item__error"
  >{{ errors.map(error => `Value is ${error}!`).join(' ') }}</span>
</template>
