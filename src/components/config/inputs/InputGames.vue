<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import Multiselect from 'vue-multiselect';
import { runCommand } from '@/api/asf';
import type { ConfigField } from '@/config/types';
import { getErrors } from '@/config/validator';
import { t } from '@/i18n';
import parseOwnedGames, { type OwnedGame } from '@/utils/parseOwnedGames';
import SelectedItems from './SelectedItems.vue';

/** Adds games by searching the library of a bot. */
const { field } = defineProps<{ id: string; field: ConfigField }>();
const value = defineModel<number[]>({ default: () => [] });

const games = shallowRef<OwnedGame[]>([]);
const search = ref('');
const loading = ref(false);
const isUnavailable = ref(false);

const names = computed(() => new Map(games.value.map(({ appid, name }) => [appid, name])));
const items = computed(() => value.value.map(appid => ({ label: getLabel({ appid, name: names.value.get(appid) }), value: appid })));

const options = computed<Partial<OwnedGame>[]>(() => {
  const query = search.value.trim().toLowerCase();
  const available = games.value.filter(game => !value.value.includes(game.appid));
  if (!query) return available;

  const matches = available.filter(game => game.name.toLowerCase().includes(query) || String(game.appid).includes(query));

  // Any valid appID can be added, even if it is not part of the library
  if (!/^\d+$/.test(query) || getErrors('uint32', query).length) return matches;
  const appid = Number(query);
  if (value.value.includes(appid)) return matches;
  return [matches.find(game => game.appid === appid) ?? { appid }, ...matches.filter(game => game.appid !== appid)];
});

function getLabel({ appid, name }: Partial<OwnedGame>) {
  return name ? `${name} (${appid})` : String(appid);
}

function getBotIdentifier(name: string) {
  if (!/[\s,]/.test(name)) return name;
  // Whitespaces and commas would split the command, such bots can only be targeted with a regex
  return `r!^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s,]/g, '.')}$`;
}

async function loadGames() {
  const { botName } = field;
  if (!botName || loading.value || games.value.length) return;
  loading.value = true;

  try {
    const response = await runCommand(`owns ${getBotIdentifier(botName)} regex/.`);
    games.value = parseOwnedGames(response, botName).sort((a, b) => a.name.localeCompare(b.name));
    isUnavailable.value = !games.value.length;
  } catch {
    // The bot is most likely offline, adding games by appID still works
    isUnavailable.value = true;
  } finally {
    loading.value = false;
  }
}

function add({ appid }: OwnedGame) {
  if (!value.value.includes(appid)) value.value = [...value.value, appid];
}

// Shows the names of the selected games right away, otherwise the library is loaded once the search is opened
if (value.value.length) loadGames();
</script>

<template>
  <Multiselect
    :id="id"
    :model-value="null"
    :name="field.paramName"
    track-by="appid"
    :custom-label="getLabel"
    :options="options"
    :options-limit="100"
    :internal-search="false"
    :loading="loading"
    :placeholder="t('input-games-placeholder')"
    :show-labels="false"
    @open="loadGames"
    @search-change="search = $event"
    @select="add"
  >
    <template #noResult>
      {{ t('input-games-no-result') }}
    </template>
    <template #noOptions>
      {{ t('input-games-no-result') }}
    </template>
  </Multiselect>

  <span
    v-if="isUnavailable"
    class="form-item__hint"
  >{{ t('input-games-unavailable') }}</span>

  <SelectedItems
    :items="items"
    @remove="(_, index) => value = value.filter((_, other) => other !== index)"
  />
</template>

<style lang="scss">
.form-item__hint {
  color: var(--color-text-dark);
  display: block;
  font-size: 0.85em;
  margin-top: 0.25em;
}
</style>
