<script setup lang="ts">
import { omit } from 'lodash-es';
import { computed, ref } from 'vue';
import getEnumName from '@/config/getEnumName';
import type { FieldOf } from '@/config/types';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import SelectedItems from './SelectedItems.vue';
import SteamIdSelect from './SteamIdSelect.vue';

const { field } = defineProps<{ id: string; field: FieldOf<'dictionary'> }>();
const value = defineModel<Record<string, number | string>>({ default: () => ({}) });

const bots = useBotsStore();
const hasSteamIds = computed(() => field.param === 'SteamUserPermissions');
const names = computed(() => (field.value.type === 'enum' ? field.value.values : {}));

const newKey = ref('');
const newValue = ref(Object.values(names.value)[0]);

const items = computed(() => Object.entries(value.value).map(([key, value]) => {
  const bot = hasSteamIds.value && bots.bots.find(bot => bot.steamid === key);
  return { label: `${bot ? `${key} (${bot.name})` : key} => ${getEnumName(names.value, value)}`, value: key };
}));

function add() {
  if (!newKey.value || newValue.value === undefined) return;
  value.value = { ...value.value, [newKey.value]: newValue.value };
  newKey.value = '';
  newValue.value = Object.values(names.value)[0];
}
</script>

<template>
  <div class="input-option__field input-option__field--three">
    <SteamIdSelect
      v-if="hasSteamIds"
      :id="id"
      v-model="newKey"
      :name="field.paramName"
    />
    <input
      v-else
      :id="id"
      v-model="newKey"
      class="form-item__input"
      type="text"
      @keydown.enter="add"
    >

    <select
      :id="`${id}-value`"
      v-model="newValue"
      class="form-item__input"
      :aria-label="field.label ?? field.param"
    >
      <option
        v-for="(option, name) in names"
        :key="name"
        :value="option"
      >
        {{ name }}
      </option>
    </select>

    <button
      type="button"
      class="button"
      @click="add"
    >
      {{ t('add') }}
    </button>
  </div>

  <SelectedItems
    :items="items"
    @remove="key => value = omit(value, key)"
  />
</template>
