<script setup lang="ts">
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
</script>

<template>
  <h3 class="subtitle">
    <FontAwesomeIcon
      :icon="faSpinner"
      size="lg"
      spin
    />
  </h3>
</template>
