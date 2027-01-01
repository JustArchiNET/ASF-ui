import { ref, toValue, type MaybeRefOrGetter } from 'vue';
import { answerConfirmations } from '@/api/asf';
import { t } from '@/i18n';
import { notify, notifyError } from '@/utils/notify';

/** Accepts or rejects all pending 2FA confirmations of a bot. */
export default function useConfirmations(botName: MaybeRefOrGetter<string>) {
  /** The answer that is being sent right now */
  const answering = ref<'accept' | 'reject' | null>(null);

  async function answer(type: 'accept' | 'reject') {
    if (answering.value) return;
    answering.value = type;

    try {
      const bot = toValue(botName);
      const response = (await answerConfirmations(bot, type === 'accept'))[bot];

      if (!response?.Success) {
        notify.error(response?.Message ?? t('error'));
        return;
      }

      // ASF only tells the number of confirmations as part of a sentence
      const count = Number(/\d+/.exec(response.Message)?.[0] ?? 0);
      if (count) notify.success(t(`2fa-${type}-success`, { bot, n: count }));
      else notify.info(t(`2fa-${type}-not-found`));
    } catch (error) {
      notifyError(error);
    } finally {
      answering.value = null;
    }
  }

  return { answering, answer };
}
