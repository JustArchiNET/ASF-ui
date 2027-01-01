<script setup lang="ts">
import { computed } from 'vue';
import Multiselect from 'vue-multiselect';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';

/** Selects the Steam ID of a bot, any other one can be typed in. */
defineProps<{ id: string; name: string }>();
const steamId = defineModel<string>({ required: true });

const bots = useBotsStore();

// A bot that was never logged in has no ID yet
const options = computed(() => bots.bots
  .filter(({ steamid }) => steamid !== '0')
  .map(({ name, nickname, steamid }) => ({ label: nickname ? `${name} (${nickname})` : name, key: steamid })));

const selected = computed(() => {
  if (!steamId.value) return null;
  return options.value.find(({ key }) => key === steamId.value) ?? { label: steamId.value, key: steamId.value };
});
</script>

<template>
  <Multiselect
    :id="id"
    :model-value="selected"
    :name="name"
    label="label"
    track-by="key"
    :options="options"
    taggable
    :tag-placeholder="t('tag-placeholder')"
    placeholder=""
    :show-labels="false"
    @update:model-value="steamId = $event?.key ?? ''"
    @tag="steamId = $event"
  />
</template>
