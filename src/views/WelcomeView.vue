<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import * as storage from '@/utils/storage';

const router = useRouter();
const bots = useBotsStore();

onMounted(() => storage.set('first-time', false));
</script>

<template>
  <main class="main-container main-container--center">
    <div class="container container--small">
      <h2 class="title">
        {{ t('welcome') }}
      </h2>
      <p class="subtitle">
        {{ t('welcome-message') }}
      </p>

      <div
        v-if="!bots.bots.length"
        class="form-item"
      >
        <p class="subtitle">
          {{ t('welcome-message-todo') }}
        </p>
        <ul class="list">
          <li class="list-item">
            {{ t('welcome-message-bot') }}
          </li>
        </ul>
      </div>

      <div class="form-item">
        <div class="form-item__buttons form-item__buttons--center">
          <button
            class="button button--confirm"
            @click="router.push({ name: 'home' })"
          >
            {{ t('continue') }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.list {
  display: table;
  margin: 0 auto;
  padding-bottom: 20px;
}
</style>
