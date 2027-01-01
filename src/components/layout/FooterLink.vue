<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

defineProps<{
  name: string;
  to: string;
  icon: IconDefinition;
}>();
</script>

<template>
  <a
    class="footer__link"
    target="_blank"
    rel="noreferrer noopener"
    :href="to"
    :aria-label="name"
  >
    <span class="footer__link-icon">
      <FontAwesomeIcon
        v-tooltip="name"
        :icon="icon"
        size="lg"
        fixed-width
      />
    </span>
    <span class="footer__link-name">{{ name }}</span>
  </a>
</template>

<style lang="scss">
.footer__link {
  align-items: center;
  color: var(--color-theme);
  display: flex;
  font-weight: 700;
  height: 100%;
  margin: 0 0.5em;
  padding: 0 0.5em;
  text-decoration: none;

  @media screen and (max-width: 530px) {
    margin: 0 0.2em;
    padding: 0 0.2em;
  }

  @media screen and (max-width: 460px) {
    margin: 0 0.5em;
    padding: 0 0.5em;
  }

  @media screen and (max-width: 350px) {
    margin: 0 0.2em;
    padding: 0 0.2em;
  }
}

.footer__link-name {
  color: var(--color-text-dark);

  @media screen and (max-width: 460px) {
    display: none;
  }
}

.footer__link-icon {
  margin-right: 0.5em;

  @media screen and (max-width: 530px) {
    margin-right: 0.2em;
  }
}
</style>
