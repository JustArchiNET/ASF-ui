import { defineStore } from 'pinia';
import { shallowRef } from 'vue';
import type { Config } from '@/api/types';

/** Hands an encrypted or hashed password over to the config page, without it ever being part of the address. */
export const useConfigDraftStore = defineStore('configDraft', () => {
  const changes = shallowRef<Config | null>(null);

  /** Gets the changes once, so they can't end up in another config later. */
  function take() {
    const taken = changes.value;
    changes.value = null;
    return taken;
  }

  return { changes, take };
});
