<script setup lang="ts">
import { pick } from 'lodash-es';
import { computed, ref } from 'vue';
import type { Config } from '@/api/types';
import ConfigEditor from '@/components/config/ConfigEditor.vue';
import { getUiCategories } from '@/config/categories';
import type { ConfigField, ValueType } from '@/config/types';
import { t } from '@/i18n';
import { logParts, quickActions, useSettingsStore } from '@/stores/settings';
import { notify } from '@/utils/notify';

const settings = useSettingsStore();

const createField = (name: keyof typeof settings, label: string, description: string, type: ValueType): ConfigField => ({
  ...type,
  param: name,
  paramName: name,
  label,
  description,
});

const fields = computed(() => [
  createField('defaultView', t('default-page'), t('default-page-description'), {
    type: 'enum',
    values: {
      [t('bots')]: 'bots',
      [t('commands')]: 'commands',
      [t('releases')]: 'releases',
      [t('plugins')]: 'plugins',
      [t('log')]: 'log',
      [t('asf-config')]: 'asf-config',
      [t('ui-config')]: 'ui-config',
      [t('mass-editor')]: 'mass-editor',
      [t('last-visited-page')]: '_last-visited-page',
    },
  }),
  createField('notificationPosition', t('notification-position'), t('notification-position-description'), {
    type: 'enum',
    values: {
      [t('notification-position-left-top')]: 'leftTop',
      [t('notification-position-left-bottom')]: 'leftBottom',
      [t('notification-position-right-top')]: 'rightTop',
      [t('notification-position-right-bottom')]: 'rightBottom',
      [t('notification-position-center-top')]: 'centerTop',
      [t('notification-position-center-bottom')]: 'centerBottom',
    },
  }),
  createField('notifyRelease', t('notify-release'), t('notify-release-description'), { type: 'boolean' }),
  createField('displayCategories', t('display-categories'), t('display-categories-description'), { type: 'boolean' }),
  createField('timestamps', t('timestamps'), t('timestamps-description'), { type: 'boolean' }),
  createField('nicknames', t('bot-nicknames'), t('bot-nicknames-description'), { type: 'boolean' }),
  createField('gameName', t('bot-game-name'), t('bot-game-name-description'), { type: 'boolean' }),
  createField('orderBotsNumeric', t('bot-order-numeric'), t('bot-order-numeric-description'), { type: 'boolean' }),
  createField('orderDisabledBotsLast', t('bot-order-disabled'), t('bot-order-disabled-description'), { type: 'boolean' }),
  createField('favButtons', t('bot-fav-buttons'), t('bot-fav-buttons-description'), {
    type: 'flag',
    values: {
      [t('none')]: 0,
      [t('bot-fav-buttons-2fa')]: quickActions['2fa'],
      [t('bot-fav-buttons-bgr')]: quickActions.bgr,
      [t('bot-fav-buttons-config')]: quickActions.config,
      [t('bot-fav-buttons-pause')]: quickActions.pause,
      [t('bot-fav-buttons-2faok')]: quickActions['2faok'],
      [t('all')]: 31,
    },
  }),
  createField('tooltipDelay', t('tooltip-delay'), t('tooltip-delay-description'), {
    type: 'enum',
    values: {
      [t('tooltip-instant')]: 0,
      [t('tooltip-delayed')]: 800,
      [t('tooltip-hide')]: 600_000,
    },
  }),
  createField('previousAmount', t('log-previous-amount'), t('log-previous-amount-description'), {
    type: 'enum',
    values: { 25: 25, 50: 50, 75: 75, 100: 100 },
  }),
  createField('logInformation', t('log-information'), t('log-information-description'), {
    type: 'flag',
    values: {
      [t('none')]: 0,
      [t('log-information-time')]: logParts.time,
      [t('log-information-process')]: logParts.process,
      [t('log-information-level')]: logParts.level,
      [t('log-information-logger')]: logParts.logger,
      [t('all')]: 15,
    },
  }),
  createField('logTimestamp', t('log-timestamp'), t('log-timestamp-description'), {
    type: 'enum',
    values: {
      [t('log-timestamp-time-only-eu')]: 'timeOnlyEu',
      [t('log-timestamp-time-only-locale')]: 'timeOnlyLocale',
      [t('log-timestamp-time-only-us')]: 'timeOnlyUs',
      [t('log-timestamp-time-date-eu')]: 'timeDateEu',
      [t('log-timestamp-time-date-locale')]: 'timeDateLocale',
      [t('log-timestamp-time-date-us')]: 'timeDateUs',
    },
  }),
]);

const categories = computed(() => (settings.displayCategories ? getUiCategories() : null));

// A copy, so nothing changes before it is saved
const config = ref<Config>(pick(settings, fields.value.map(field => field.paramName)));

function save() {
  settings.$patch(config.value);
  notify.success(t('settings-saved'));
}
</script>

<template>
  <main class="main-container main-container--fullheight">
    <div class="container">
      <ConfigEditor
        v-model="config"
        :fields="fields"
        :categories="categories"
      />

      <div class="form-item form-item--actions">
        <button
          class="button button--confirm"
          @click="save"
        >
          {{ t('save') }}
        </button>
      </div>
    </div>
  </main>
</template>
