<script setup lang="ts">
import { faCircleCheck, faKey, faLock, faPause, faPlay, faPowerOff, faSpinner, faWrench } from '@fortawesome/free-solid-svg-icons';
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import IconButton from '@/components/IconButton.vue';
import useBotActions from '@/composables/useBotActions';
import useConfirmations from '@/composables/useConfirmations';
import { t } from '@/i18n';
import type { Bot } from '@/models/Bot';
import { quickActions, useSettingsStore } from '@/stores/settings';

const { bot } = defineProps<{ bot: Bot }>();

const router = useRouter();
const settings = useSettingsStore();
const { start, stop, pause, resume } = useBotActions(() => bot.name);
const { answering, answer } = useConfirmations(() => bot.name);

const isSelected = (action: keyof typeof quickActions) => (settings.favButtons & quickActions[action]) !== 0;

const links = computed(() => ([
  { name: '2fa', icon: faLock },
  { name: 'bgr', icon: faKey },
  { name: 'config', icon: faWrench },
] as const).filter(({ name }) => isSelected(name)));

const page = computed(() => ({ name: 'bot', params: { bot: bot.name } }));
</script>

<template>
  <div
    class="bot"
    :class="bot.statusClass"
  >
    <a
      v-if="bot.steamid !== '0'"
      target="_blank"
      rel="noreferrer noopener"
      :href="bot.profileURL"
    >
      <img
        v-tooltip="bot.name"
        class="bot__avatar"
        :src="bot.avatarURL"
        :alt="bot.name"
      >
    </a>
    <img
      v-else
      v-tooltip="bot.name"
      class="bot__avatar"
      :src="bot.avatarURL"
      :alt="bot.name"
      @click="router.push(page)"
    >

    <RouterLink
      class="bot__status"
      :to="page"
    >
      <span
        v-tooltip.bottom-start="bot.name"
        class="bot__status-property bot__status-property--name"
      >{{ bot.viewableName }}</span>
      <span
        class="bot__status-property bot__status-property--text"
        :class="{ 'bot__status-property--attention': bot.needsInput }"
      >{{ bot.statusText }}</span>
    </RouterLink>

    <div class="bot__actions">
      <IconButton
        v-for="{ name, icon } in links"
        :key="name"
        class="bot__action"
        :icon="icon"
        :label="t(`bot-fav-buttons-${name}`)"
        :to="{ name: `bot-${name}`, params: { bot: bot.name } }"
      />
      <IconButton
        v-if="bot.active && bot.has2FA && isSelected('2faok')"
        class="bot__action"
        :icon="answering ? faSpinner : faCircleCheck"
        :spin="!!answering"
        :label="t('2fa-accept')"
        @click="answer('accept')"
      />
      <IconButton
        v-if="bot.active && isSelected('pause')"
        class="bot__action"
        :icon="bot.paused ? faPlay : faPause"
        :label="t(bot.paused ? 'bot-title-resume' : 'bot-title-pause', { bot: bot.name })"
        @click="bot.paused ? resume() : pause()"
      />
      <IconButton
        class="bot__action"
        :icon="faPowerOff"
        :label="t(bot.active ? 'bot-title-stop' : 'bot-title-start', { bot: bot.name })"
        @click="bot.active ? stop() : start()"
      />
    </div>
  </div>
</template>

<style lang="scss">
.bot {
  background: var(--color-background-light);
  border-radius: 0 0 4px 4px;
  border-top: 3px solid var(--color-status);
  display: grid;
  grid-template-areas: 'avatar meta buttons';
  grid-template-columns: min-content 1fr auto;
  padding: 0.5em;
  transition: border .3s;
}

.bot__avatar {
  cursor: pointer;
  display: block;
  height: 2.25em; // (1em + 0.8em) * 1.25
  padding-right: 0.5em;
  width: 2.25em;
}

.bot__status {
  color: inherit;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.bot__status-property {
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bot__status-property--name {
  font-weight: 600;
}

.bot__status-property--text {
  font-size: 0.8em;
  font-style: italic;
}

.bot__status-property--attention {
  color: var(--color-attention);
  font-style: normal;
  font-weight: 600;
}

.bot__actions {
  align-items: center;
  display: flex;
  grid-area: buttons;
  justify-content: space-around;
}

.bot__action {
  color: var(--color-icon);
  cursor: pointer;
  display: block;
  padding: 0.5em;
  transition: color .3s;

  &:hover {
    color: var(--color-text-dark);

    .app--dark-mode & {
      color: var(--color-text);
    }
  }
}
</style>
