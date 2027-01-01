<script setup lang="ts">
import { useRouter } from 'vue-router';
import FitText from '@/components/FitText.vue';
import { t } from '@/i18n';
import type { BotStatus } from '@/models/Bot';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';

const router = useRouter();
const bots = useBotsStore();
const settings = useSettingsStore();

const statuses: BotStatus[] = ['farming', 'online', 'offline', 'disabled'];

/** Adds the status to the filter of the bot list, or removes it again. */
function toggleStatus(status: BotStatus) {
  const selected = settings.selectedBots.includes(status)
    ? settings.selectedBots.filter(selectedStatus => selectedStatus !== status)
    : [...settings.selectedBots, status];

  // Selecting everything is the same as no filter
  settings.selectedBots = selected.length === statuses.length ? [] : selected;
  router.push({ name: 'bots' });
}
</script>

<template>
  <div class="bot-cards">
    <button
      v-for="status in statuses"
      :key="status"
      type="button"
      class="bot-card"
      :class="[`status--${status}`, { 'bot-card--selected': settings.selectedBots.includes(status) }]"
      :aria-pressed="settings.selectedBots.includes(status)"
      :aria-label="`${t(`bot-status-${status}`)}: ${bots.countByStatus(status)}`"
      @click="toggleStatus(status)"
    >
      <FitText
        :max="1.2"
        class="bot-card__value"
      >
        {{ bots.countByStatus(status) }}
      </FitText>
      <span class="bot-card__name">{{ t(`bot-status-${status}`) }}</span>
    </button>
  </div>
</template>

<style lang="scss">
.bot-cards {
  display: grid;
  grid-gap: 0.5em;
  grid-template-columns: 1fr 1fr;
  padding: 0.5em;

  .app--small-navigation & {
    grid-template-columns: 1fr;

    .bot-card__name {
      display: none;
    }
  }
}

.bot-card {
  align-items: center;
  background: var(--color-status);
  border: 1px solid var(--color-navigation);
  border-radius: 2px;
  color: var(--color-text);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  padding: 0.25em 0.1em;
  text-shadow: 0 0 1px var(--color-text-dark);

  // White text would be hard to read on the bright colors
  .app:not(.app--dark-mode) & {
    background: color-mix(in srgb, var(--color-status), black 40%);
  }
}

.bot-card__value {
  font-size: 1.2em;
  font-weight: 600;
  word-break: break-all;
}

.bot-card__name {
  font-size: 0.9em;
  text-transform: capitalize;
}

.bot-card--selected {
  border: 1px solid #fff;
  box-shadow: 0 0 0.5em #0dc10a;
}
</style>
