<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

defineProps<{ title: string; value: string | number; icon: IconDefinition }>();
</script>

<template>
  <div class="info-card">
    <div class="info-card__icon">
      <FontAwesomeIcon :icon="icon" />
    </div>
    <div class="info-card__body">
      <p class="info-card__title">
        {{ title }}
      </p>
      <p class="info-card__value">
        {{ value }}
      </p>
    </div>
  </div>
</template>

<style lang="scss">
.info-card {
  background: var(--color-background-light);
  display: grid;
  grid-template-columns: auto 1fr;
}

.info-card__icon {
  align-items: center;
  background: var(--color-theme);
  color: var(--color-text);
  display: flex;
  font-size: 2.1em;
  height: 4rem;
  justify-content: center;
  width: 4rem;
}

.info-card__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  padding: 5px 10px;
}

.info-card__title {
  font-size: 0.9em;
  margin: 0;
  text-transform: uppercase;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.info-card__value {
  font-weight: 600;
  font-size: 1.2em;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
