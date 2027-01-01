<script setup lang="ts">
import { watchEffect } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { t } from './i18n';

const route = useRoute();

watchEffect(() => {
  document.title = `ASF | ${route.meta.title ? t(route.meta.title) : 'ArchiSteamFarm'}`;
});
</script>

<template>
  <RouterView />
</template>
