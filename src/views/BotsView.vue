<script setup lang="ts">
import { faClock, faClone, faGamepad, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import BotCard from '@/components/bot/BotCard.vue';
import InfoCard from '@/components/InfoCard.vue';
import useSortedBots from '@/composables/useSortedBots';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';
import formatDuration from '@/utils/formatDuration';

const bots = useBotsStore();
const settings = useSettingsStore();

const sortedBots = useSortedBots();
// No selection means that there is no filter
const visibleBots = computed(() => sortedBots.value.filter(({ status }) => !settings.selectedBots.length || settings.selectedBots.includes(status)));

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

      <RouterLink
        class="bot-placeholder status--disabled"
        :class="{ 'bot-placeholder--big': settings.favButtons > 3 }"
        :to="{ name: 'bot-create' }"
      >
        <div class="bot-placeholder__button bot-placeholder__button--add">
          <FontAwesomeIcon
            :icon="faPlus"
            class="bot-placeholder__icon"
          />
          <span class="bot-placeholder__name">{{ t('bot-new') }}</span>
        </div>
      </RouterLink>
    </div>

    <div
      v-if="settings.selectedBots.length"
      class="bot-filter container"
    >
      {{ t('bot-filter-info', { n: visibleBots.length, total: bots.bots.length }) }}
      <button
        type="button"
        class="bot-filter__reset"
        @click="settings.selectedBots = []"
      >
        {{ t('bot-filter-reset') }}
      </button>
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
  color: inherit;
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
