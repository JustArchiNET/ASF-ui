<script setup lang="ts">
import { faClock, faClone, faGaugeHigh } from '@fortawesome/free-solid-svg-icons';
import NavigationStatistic from './NavigationStatistic.vue';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useBotsStore } from '@/stores/bots';

const asf = useAsfStore();
const bots = useBotsStore();
</script>

<template>
  <div class="navigation-statistics">
    <NavigationStatistic
      v-if="bots.farmingCount"
      :name="t('farming-info-cards')"
      :icon="faClone"
      :value="bots.cardsRemaining"
    />
    <NavigationStatistic
      :name="t('statistics-memory-usage')"
      :icon="faGaugeHigh"
      :value="asf.memory"
    />
    <NavigationStatistic
      :name="t('statistics-uptime')"
      :icon="faClock"
      :value="asf.uptime"
    />
  </div>
</template>

<style lang="scss">
.navigation-statistics {
  display: flex;
  flex-direction: column;
}
</style>
