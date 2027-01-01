<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

/** A button that shows a spinner instead of its text while its action is running. */
defineProps<{ loading: boolean }>();
</script>

<template>
  <button class="button">
    <FontAwesomeIcon
      v-if="loading"
      :icon="faSpinner"
      spin
    />
    <span v-else><slot /></span>
  </button>
</template>
