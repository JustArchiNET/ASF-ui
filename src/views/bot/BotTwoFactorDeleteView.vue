<script setup lang="ts">
import { computed, ref } from 'vue';
import { deleteTwoFactor } from '@/api/asf';
import DeleteConfirmation from '@/components/bot/DeleteConfirmation.vue';
import useModal from '@/composables/useModal';
import { t, tHtml } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import delay from '@/utils/delay';
import { notify, notifyError } from '@/utils/notify';

const { name } = defineProps<{ name: string }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { back, close } = useModal();

const deleting = ref(false);

async function remove() {
  deleting.value = true;

  try {
    const response = (await deleteTwoFactor(name))[name];

    if (response?.Success) {
      notify.success(t('2fa-delete-success', { bot: name }));
      await delay(1000);
      close();
    } else {
      notify.error(response?.Message ?? t('error'));
    }
  } catch (error) {
    notifyError(error);
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <DeleteConfirmation
    v-if="bot"
    :key="name"
    :name="bot.viewableName"
    :warning="tHtml('2fa-delete-warning', { name: bot.viewableName })"
    :deleting="deleting"
    @confirm="remove"
    @cancel="back"
  />
</template>
