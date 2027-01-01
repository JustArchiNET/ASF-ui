import { ref, watch, type Ref } from 'vue';
import * as storage from '@/utils/storage';

/** A ref that is kept in the local storage of the browser. Objects have to be replaced, changes inside of them are not stored. */
export default function useStoredRef<T>(key: string, defaultValue: T) {
  const value = ref(storage.get(key, defaultValue)) as Ref<T>;
  watch(value, newValue => storage.set(key, newValue), { flush: 'sync' });
  return value;
}
