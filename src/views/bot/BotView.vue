<script setup lang="ts">
import { faClock, faClone, faGamepad, faKey, faLock, faPause, faPlay, faPowerOff, faTrash, faWrench } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed } from 'vue';
import BotGames from '@/components/bot/BotGames.vue';
import IconButton from '@/components/IconButton.vue';
import useBotActions from '@/composables/useBotActions';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import formatDuration from '@/utils/formatDuration';

const { name } = defineProps<{ name: string }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { start, stop, pause, resume } = useBotActions(() => name);

const farmingInfo = computed(() => {
  const isFarming = bot.value?.status === 'farming';
  return [
    { icon: faGamepad, value: isFarming ? bot.value!.gamesToFarm.length : '-' },
    { icon: faClock, value: isFarming ? formatDuration(bot.value!.timeRemainingSeconds, { largest: 2 }) : '-' },
    { icon: faClone, value: isFarming ? bot.value!.cardsRemaining : '-' },
  ];
});
</script>

<template>
  <main
    v-if="bot"
    class="main-container main-container--bot-profile"
  >
    <div
      class="bot-profile"
      :class="bot.statusClass"
    >
      <div class="bot-profile__avatar-wrapper">
        <component
          :is="bot.steamid !== '0' ? 'a' : 'span'"
          target="_blank"
          rel="noreferrer noopener"
          :href="bot.steamid !== '0' ? bot.profileURL : undefined"
        >
          <img
            class="bot-profile__avatar"
            :src="bot.avatarURL"
            :alt="bot.name"
          >
        </component>
      </div>

      <div class="bot-profile__meta">
        <div class="bot-profile__info">
          <div class="bot-profile__name">
            <h3
              v-tooltip.bottom-start="bot.name"
              class="bot-profile__name"
            >
              {{ bot.viewableName }}
            </h3>
          </div>
          <div
            v-if="bot.walletInfo"
            class="bot-profile__wallet pull-right"
          >
            {{ bot.walletInfo }}
          </div>
        </div>
        <p class="bot-profile__status">
          {{ bot.statusText }}
        </p>
      </div>

      <div class="bot-profile__actions">
        <IconButton
          class="bot-action"
          :label="t('bot-fav-buttons-config')"
          :icon="faWrench"
          :to="{ name: 'bot-config', params: { bot: name } }"
        />
        <IconButton
          class="bot-action"
          :label="t('bot-fav-buttons-bgr')"
          :icon="faKey"
          :to="{ name: 'bot-bgr', params: { bot: name } }"
        />
        <IconButton
          class="bot-action"
          :label="t('bot-fav-buttons-2fa')"
          :icon="faLock"
          :to="{ name: 'bot-2fa', params: { bot: name } }"
        />
        <IconButton
          v-if="bot.active"
          class="bot-action"
          :label="t(bot.paused ? 'bot-title-resume' : 'bot-title-pause', { bot: name })"
          :icon="bot.paused ? faPlay : faPause"
          @click="bot.paused ? resume() : pause()"
        />
        <IconButton
          class="bot-action"
          :label="t(bot.active ? 'bot-title-stop' : 'bot-title-start', { bot: name })"
          :icon="faPowerOff"
          @click="bot.active ? stop() : start()"
        />
        <IconButton
          class="bot-action pull-right"
          :label="t('bot-title-delete', { bot: name })"
          :icon="faTrash"
          :to="{ name: 'bot-delete', params: { bot: name } }"
        />
      </div>
    </div>

    <div class="bot-farming-info">
      <div
        v-for="({ icon, value }, index) in farmingInfo"
        :key="index"
        class="farming-info"
      >
        <div class="farming-info__icon">
          <FontAwesomeIcon :icon="icon" />
        </div>
        <p class="farming-info__value">
          {{ value }}
        </p>
      </div>
    </div>

    <BotGames :bot="bot" />
  </main>
</template>

<style lang="scss">
.bot-profile {
  display: grid;
  grid-column-gap: 0.5em;
  grid-template-areas: 'avatar meta' 'avatar actions';
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
}

.bot-profile__avatar-wrapper {
  background: var(--color-status);
  grid-area: avatar;
  height: 75px;
  padding: 2px;
  width: 75px;
}

.bot-profile__avatar {
  height: 100%;
  width: 100%;
}

.bot-profile__meta {
  min-width: 0;
}

.bot-profile__info {
  display: flex;
  align-items: center;
}

.bot-profile__wallet {
  text-align: right;
  white-space: nowrap;
}

.bot-profile__name {
  margin: 0;
}

.bot-profile__status {
  font-style: italic;
  margin: 0;
}

.bot-profile__name,
.bot-profile__status {
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.bot-profile__buttons {
  grid-area: buttons;
}

.bot-profile__actions {
  align-items: center;
  grid-area: actions;
  display: flex;
}

.bot-action {
  color: var(--color-icon);
  margin: 0 0.1em;
  padding: 0.25em;
  transition: color .3s;

  &:hover {
    color: var(--color-text-dark);

    .app--dark-mode & {
      color: var(--color-text);
    }
  }
}

.bot-farming-info {
  display: grid;
  grid-gap: 0.7em;
  // The time needs far more space than the two numbers
  grid-template-columns: auto 1fr auto;
  margin: 1em 0 0;
  width: 100%;
}

.farming-info {
  background: var(--color-background-light);
  display: grid;
  grid-template-columns: auto 1fr;
}

.farming-info__icon {
  align-items: center;
  color: var(--color-text-disabled);
  display: flex;
  font-size: 1.4em;
  justify-content: center;
  padding: 0 0.1em 0 0.5em;
}

.farming-info__value {
  font-size: 1.05em;
  font-weight: 600;
  margin: 0;
  overflow: hidden;
  padding: 0.4em 0.7em 0.4em 0.4em;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
