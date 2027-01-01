<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import SvgIcon from './SvgIcon.vue';

/** A button that shows a spinner instead of its text while its action is running. */
defineProps<{ loading: boolean }>();
</script>

<template>
  <button class="button">
    <SvgIcon
      v-if="loading"
      :icon="faSpinner"
      spin
    />
    <span v-else><slot /></span>
  </button>
</template>
