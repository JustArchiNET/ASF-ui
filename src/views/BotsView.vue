<script setup lang="ts">
import { faClock, faClone, faGamepad, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import BotCard from '@/components/bot/BotCard.vue';
import InfoCard from '@/components/InfoCard.vue';
import { t } from '@/i18n';
import type { Bot, BotStatus } from '@/models/Bot';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';
import formatDuration from '@/utils/formatDuration';

const router = useRouter();
const bots = useBotsStore();
const settings = useSettingsStore();

const statusOrder: BotStatus[] = ['farming', 'online', 'offline', 'disabled'];
const compareNumeric = (a: Bot, b: Bot) => a.name.localeCompare(b.name, undefined, { numeric: true });
const compareStatus = (a: Bot, b: Bot) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status);

const visibleBots = computed(() => {
  // No selection means that there is no filter
  const visible = bots.bots.filter(({ status }) => !settings.selectedBots.length || settings.selectedBots.includes(status));
  // Sorting keeps the order of bots that are equal, so bots with the same status stay sorted by name
  if (settings.orderBotsNumeric) visible.sort(compareNumeric);
  if (settings.orderDisabledBotsLast) visible.sort(compareStatus);
  return visible;
});

const ifFarming = (value: string | number) => (bots.farmingCount ? value : '-');
</script>

<template>
  <main class="main-container main-container--fullheight bots-overview">
    <div class="info-cards">
      <InfoCard
        :title="t('farming-info-games')"
        :value="ifFarming(bots.gamesRemaining)"
        :icon="faGamepad"
      />
      <InfoCard
        :title="t('farming-info-time')"
        :value="ifFarming(formatDuration(bots.timeRemaining))"
        :icon="faClock"
      />
      <InfoCard
        :title="t('farming-info-cards')"
        :value="ifFarming(bots.cardsRemaining)"
        :icon="faClone"
      />
    </div>

    <div class="bots">
      <BotCard
        v-for="bot in visibleBots"
        :key="bot.name"
        :bot="bot"
      />

      <div
        class="bot-placeholder status--disabled"
        :class="{ 'bot-placeholder--big': settings.favButtons > 3 }"
        @click="router.push({ name: 'bot-create' })"
      >
        <div class="bot-placeholder__button bot-placeholder__button--add">
          <FontAwesomeIcon
            :icon="faPlus"
            class="bot-placeholder__icon"
          />
          <span class="bot-placeholder__name">{{ t('bot-new') }}</span>
        </div>
      </div>
    </div>

    <div
      v-if="settings.selectedBots.length"
      class="bot-filter container"
    >
      {{ t('bot-filter-info', { n: visibleBots.length, total: bots.bots.length }) }}
      <a
        class="bot-filter__reset"
        @click="settings.selectedBots = []"
      >{{ t('bot-filter-reset') }}</a>
    </div>
  </main>
</template>

<style lang="scss">
.bots-overview {
  display: grid;
  grid-gap: 1rem;
  grid-template-columns: 1fr;
  grid-template-rows: min-content min-content;
}

.info-cards {
  display: grid;
  grid-gap: 1em;
  grid-template-columns: repeat(3, 1fr);

  @media screen and (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.bots {
  display: grid;
  grid-gap: 1em;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  min-height: 0;

  @media screen and (max-width: 1366px) {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }

  @media screen and (max-width: 400px) {
    grid-template-columns: 1fr;
  }
}

.bot-placeholder {
  align-items: center;
  background: var(--color-background-light);
  border-radius: 0 0 4px 4px;
  border-top: 3px solid var(--color-status);
  cursor: pointer;
  display: flex;
  height: 2.25em;
  justify-content: center;
  padding: 0.5em;
  transition: border .3s;

  &--big {
    font-size: 1.25rem;
    height: auto;
  }
}

.bot-placeholder__button {
  align-items: center;
  display: flex;
}

.bot-placeholder__name {
  font-size: 0.8em;
  font-weight: 600;
}

.bot-placeholder__icon {
  margin-right: 0.5em;
}

.bot-filter {
  height: fit-content;
  text-align: center;

  &__reset {
    cursor: pointer;
    color: var(--color-theme);
  }
}
</style>
