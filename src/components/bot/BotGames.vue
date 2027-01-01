<script setup lang="ts">
import { t } from '@/i18n';
import type { Bot } from '@/models/Bot';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';

defineProps<{ bot: Bot }>();

const bots = useBotsStore();
const settings = useSettingsStore();

const getStoreUrl = (appId: number) => `https://store.steampowered.com/app/${appId}/`;
</script>

<template>
  <template v-if="bot.games.length && bots.farmingCount">
    <div
      v-if="settings.gameName"
      class="bot-games-text"
    >
      <div>
        <template
          v-for="(game, index) in bot.games"
          :key="game.AppID"
        >
          {{ index ? ', ' : '' }}<a
            class="bot-games-text__link"
            target="_blank"
            rel="noreferrer noopener"
            :href="getStoreUrl(game.AppID)"
          >{{ game.GameName }}</a>
        </template>
      </div>
    </div>

    <div
      v-else
      class="bot-games"
      :aria-label="t('farming-info-games')"
    >
      <div
        v-for="game in bot.games"
        :key="game.AppID"
        v-tooltip="game.GameName"
        class="bot-game"
        :class="game.farming ? 'status--farming' : 'status--disabled'"
      >
        <a
          target="_blank"
          rel="noreferrer noopener"
          :href="getStoreUrl(game.AppID)"
        >
          <div class="bot-game__info">
            <span class="bot-game__name">{{ game.GameName }}</span>
          </div>
          <div class="bot-game__background">
            <img
              class="bot-game__image"
              :src="`https://steamcdn-a.akamaihd.net/steam/apps/${game.AppID}/header.jpg`"
              alt=""
            >
          </div>
        </a>
      </div>
    </div>
  </template>
</template>

<style lang="scss">
.bot-games {
  display: grid;
  font-size: 0.8em;
  grid-gap: 0.25em;
  grid-template-columns: repeat(3, 1fr);
  margin: 1em 0 0;
  width: 100%;

  @media screen and (max-width: 1200px) {
    font-size: 1em;
    grid-template-columns: repeat(2, 1fr);
  }

  @media screen and (max-width: 530px) {
    font-size: 1.2em;
    grid-template-columns: none;
  }
}

.bot-game {
  min-width: 0;
  position: relative;
  width: 100%;
}

.bot-game__info {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: center;
  left: 0;
  padding: 1em;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 2;
}

.bot-game__name {
  color: var(--color-text);
  font-weight: bold;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.bot-game__background {
  border: 2px solid var(--color-status);
  border-radius: 4px;
  box-sizing: border-box;
  line-height: 0;
  overflow: hidden;
  z-index: 1;
}

.bot-game__image {
  filter: blur(1px) brightness(0.4);
  width: 100%;
}

.bot-games-text__link {
  color: var(--color-text-dark);
}

.bot-games-text {
  display: flex;
  margin: 1em 0 0;
  width: 100%;
}
</style>
