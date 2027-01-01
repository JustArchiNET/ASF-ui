<script setup lang="ts">
import { computed, ref } from 'vue';
import { sendBotInput, startBot } from '@/api/asf';
import LoadingButton from '@/components/LoadingButton.vue';
import SecretInput from '@/components/SecretInput.vue';
import useModal from '@/composables/useModal';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';
import getUserInputType, { type RequestedInputType } from '@/utils/getUserInputType';
import { notify, notifyError } from '@/utils/notify';

const { name, type } = defineProps<{ name: string; type: RequestedInputType }>();

const bots = useBotsStore();
const bot = computed(() => bots.getBot(name));
const { leave } = useModal();

const messageType = computed(() => type.toLowerCase() as Lowercase<RequestedInputType>);
const value = ref('');
const submitting = ref(false);

async function submit() {
  if (submitting.value || !bot.value) return;

  if (!value.value) {
    notify.error(t(`input-no-code-${messageType.value}`));
    return;
  }

  submitting.value = true;

  try {
    // ASF may not need it anymore
    const { requiredInput } = bot.value;
    if (getUserInputType(requiredInput) === type) await sendBotInput(name, requiredInput, value.value);
    await startBot(name);
    bots.patchBot(name, { active: true });
    leave();
  } catch (error) {
    notifyError(error);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main
    v-if="bot"
    class="main-container"
  >
    <h2
      v-tooltip="bot.name"
      class="title"
    >
      {{ bot.viewableName }}
    </h2>

    <div class="form-item">
      <div class="form-item__info">
        {{ t(`input-info-${messageType}`) }}
      </div>
      <SecretInput
        id="input"
        v-model="value"
        :label="t(`input-label-${messageType}`)"
        autocomplete="new-password"
        autofocus
        @keydown.enter="submit"
      />
      <div class="form-item__buttons form-item__buttons--center">
        <LoadingButton
          class="button--confirm"
          :loading="submitting"
          @click="submit"
        >
          {{ t('input-submit') }}
        </LoadingButton>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.form-item__info {
  padding-bottom: 1em;
}
</style>
