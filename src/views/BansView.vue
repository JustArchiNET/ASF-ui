<script setup lang="ts">
import { faClipboard, faSpinner, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import copy from 'copy-to-clipboard';
import { ref } from 'vue';
import * as api from '@/api/asf';
import LoadingButton from '@/components/LoadingButton.vue';
import LoadingSpinner from '@/components/LoadingSpinner.vue';
import { t } from '@/i18n';
import { notify, notifyError } from '@/utils/notify';

const all = Symbol('all');

const bannedIps = ref<string[]>([]);
const loading = ref(false);
const removing = ref<string | typeof all | null>(null);

async function refresh() {
  if (loading.value) return;
  loading.value = true;

  try {
    bannedIps.value = await api.getBans();
  } catch (error) {
    notifyError(error);
  } finally {
    loading.value = false;
  }
}

async function removeBan(ip: string | typeof all) {
  if (removing.value) return;
  removing.value = ip;

  try {
    if (ip === all) {
      await api.removeAllBans();
      notify.success(t('asf-bans-deleted-all'));
    } else {
      await api.removeBan(ip);
      notify.success(t('asf-bans-deleted', { ip }));
    }

    refresh();
  } catch (error) {
    notifyError(error);
  } finally {
    removing.value = null;
  }
}

async function copyIp(ip: string) {
  await copy(ip);
  notify.info(t('asf-bans-copied'));
}

refresh();
</script>

<template>
  <main class="main-container main-container--fullheight">
    <div class="container">
      <div class="form-item">
        <div class="form-item__buttons">
          <LoadingButton
            class="button--small"
            :loading="loading"
            :disabled="loading"
            @click="refresh"
          >
            {{ t('asf-bans-refresh') }}
          </LoadingButton>
          <LoadingButton
            v-if="bannedIps.length"
            class="button--small pull-right"
            :loading="removing === all"
            @click="removeBan(all)"
          >
            {{ t('asf-bans-remove-all') }}
          </LoadingButton>
        </div>
      </div>

      <LoadingSpinner v-if="loading" />

      <p
        v-else-if="!bannedIps.length"
        class="subtitle"
      >
        {{ t('asf-bans-empty') }}
      </p>

      <div
        v-else
        class="asf-bans"
      >
        <div
          v-for="ip in bannedIps"
          :key="ip"
          class="ban"
        >
          <p class="ban__ip">
            {{ ip }}
          </p>
          <div class="ban__buttons pull-right">
            <span
              v-tooltip="t('asf-bans-copy')"
              class="ban__button"
              @click="copyIp(ip)"
            >
              <FontAwesomeIcon :icon="faClipboard" />
            </span>
            <span
              v-tooltip="t('asf-bans-remove')"
              class="ban__button"
              @click="removeBan(ip)"
            >
              <FontAwesomeIcon
                :icon="removing === ip ? faSpinner : faTrash"
                :spin="removing === ip"
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.asf-bans {
  display: grid;
  grid-gap: 1em;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  min-height: 0;

  @media screen and (max-width: 1366px) {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }

  @media screen and (max-width: 400px) {
    grid-template-columns: 1fr;
  }

  .ban {
    background: var(--color-background-modal);
    border-radius: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0.5em;

    &__ip {
      margin: 0;
      font-size: larger;
    }

    &__buttons {
      display: flex;
    }

    &__button {
      color: var(--color-text-disabled);
      cursor: pointer;
      display: block;
      padding: 0.5em;
      transition: color 0.3s;
    }
  }
}
</style>
