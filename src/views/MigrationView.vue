<script setup lang="ts">
import { basePath } from '@/utils/basePath';

const commit = __APP_HASH__;
</script>

<template>
  <main class="migration">
    <img
      :src="`${basePath}images/logo.png`"
      alt="ASF"
    >
    <p>ASF-ui is being moved to Vue 3 ({{ commit }})</p>
  </main>
</template>

<style scoped lang="scss">
.migration {
  display: grid;
  font-family: sans-serif;
  justify-items: center;
  padding: 4rem;
}
</style>
