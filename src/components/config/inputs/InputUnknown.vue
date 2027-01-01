<script setup lang="ts">
import { t } from '@/i18n';
</script>

<template>
  <span class="input-unknown">{{ t('input-unknown-type') }}</span>
</template>

<style lang="scss">
.input-unknown {
  color: var(--color-theme);
  font-weight: 600;
}
</style>
