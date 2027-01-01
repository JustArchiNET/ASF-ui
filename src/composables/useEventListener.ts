import { onScopeDispose } from 'vue';

/** Listens as long as the component exists. */
export default function useEventListener<K extends keyof WindowEventMap>(name: K, listener: (event: WindowEventMap[K]) => void) {
  window.addEventListener(name, listener);
  onScopeDispose(() => window.removeEventListener(name, listener));
}
