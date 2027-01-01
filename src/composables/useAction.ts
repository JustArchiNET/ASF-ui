import { ref } from 'vue';
import { notifyError } from '@/utils/notify';

/** Wraps something the user can start: it only runs once at a time, and the user sees what went wrong. */
export default function useAction<Args extends unknown[]>(action: (...args: Args) => Promise<unknown>) {
  const running = ref(false);

  async function run(...args: Args) {
    if (running.value) return;
    running.value = true;

    try {
      await action(...args);
    } catch (error) {
      notifyError(error);
    } finally {
      running.value = false;
    }
  }

  return { running, run };
}
