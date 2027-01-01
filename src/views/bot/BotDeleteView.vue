<script setup lang="ts">
import { computed, ref } from 'vue';
import { deleteBot } from '@/api/asf';
import DeleteConfirmation from '@/components/bot/DeleteConfirmation.vue';
import useModal from '@/composables/useModal';
import { tHtml } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import delay from '@/utils/delay';
import { notifyError } from '@/utils/notify';

const { name } = defineProps<{ name: string }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { back, close } = useModal();

const deleting = ref(false);

async function remove() {
  deleting.value = true;

  try {
    await deleteBot(name);
    await delay(1000); // ASF needs a moment until the bot is gone
    await bots.update();
    close();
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
    :name="bot.viewableName"
    :warning="tHtml('bot-delete-warning', { name: bot.viewableName })"
    :deleting="deleting"
    @confirm="remove"
    @cancel="back"
  />
</template>
