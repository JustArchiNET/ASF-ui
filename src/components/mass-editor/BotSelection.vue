<script setup lang="ts">
import type { Bot } from '@/models/Bot';

/** Lists bots, they can only be selected if "selected" is given. */
const { selected = null } = defineProps<{ bots: Bot[]; selected?: string[] | null }>();
const emit = defineEmits<{ toggle: [name: string] }>();

function toggle(name: string) {
  if (selected) emit('toggle', name);
}
</script>

<template>
  <div
    class="bots"
    :class="{ selectable: selected }"
  >
    <component
      :is="selected ? 'button' : 'div'"
      v-for="bot in bots"
      :key="bot.name"
      class="bot"
      :class="[bot.statusClass, { selected: selected?.includes(bot.name) }]"
      :aria-pressed="selected?.includes(bot.name)"
      @click="toggle(bot.name)"
    >
      <img
        v-tooltip="bot.name"
        class="bot__avatar"
        :src="bot.avatarURL"
        :alt="bot.name"
      >

      <div class="bot__status">
        <span
          v-tooltip="bot.name"
          class="bot__status-property bot__status-property--name"
        >{{ bot.viewableName }}</span>
        <span class="bot__status-property bot__status-property--text">{{ bot.statusText }}</span>
      </div>
    </component>
  </div>
</template>

<style lang="scss" scoped>
.bots {
  display: grid;
  grid-gap: 1em;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  min-height: 0;

  @media screen and (max-width: 400px) {
    grid-template-columns: 1fr;
  }
}

.bot {
  background: var(--color-background-light);
  border-radius: 0 0 4px 4px;
  border: 2px solid var(--color-background-light);
  border-top: 3px solid var(--color-status);
  display: grid;
  grid-template-areas: 'avatar meta buttons';
  grid-template-columns: min-content 1fr auto;
  padding: 0.5em;
  transition: border .3s ease;
}

.selected {
  color: var(--color-theme);
  border: 2px solid var(--color-theme);
  border-top: 3px solid var(--color-status);
}

.selectable {
  > .bot {
    cursor: pointer;
  }

  > .bot__status {
    cursor: pointer;
  }
}

.bot__avatar {
  display: block;
  height: 2.25em;
  padding-right: 0.5em;
  width: 2.25em;
}

.bot__status {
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
</style>
