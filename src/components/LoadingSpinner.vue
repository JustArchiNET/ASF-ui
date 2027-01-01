<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import SvgIcon from './SvgIcon.vue';
</script>

<template>
  <h3 class="subtitle">
    <SvgIcon
      :icon="faSpinner"
      large
      spin
    />
  </h3>
</template>
