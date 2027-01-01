<script setup lang="ts">
import { computed } from 'vue';
import { deleteBot } from '@/api/asf';
import DeleteConfirmation from '@/components/bot/DeleteConfirmation.vue';
import useAction from '@/composables/useAction';
import useModal from '@/composables/useModal';
import { tHtml } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import delay from '@/utils/delay';

const { name } = defineProps<{ name: string }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { back, close } = useModal();

const { running: deleting, run: remove } = useAction(async () => {
  await deleteBot(name);
  await delay(1000); // ASF needs a moment until the bot is gone
  await bots.update();
  close();
});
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
