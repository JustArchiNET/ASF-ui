import { watch } from 'vue';
import { useAsfStore } from './asf';
import { useAuthStore } from './auth';
import { useBotsStore } from './bots';
import { useThemeStore } from './theme';

/** Connects to ASF and keeps the stores up to date from then on. */
export function startUpdates() {
  const auth = useAuthStore();
  const asf = useAsfStore();
  const bots = useBotsStore();
  const theme = useThemeStore();

  watch(() => auth.authenticated, (authenticated) => {
    if (!authenticated) return;
    asf.update();
    bots.update();
    theme.load();
  });

  auth.initialize();
  asf.loadCurrencyCodes();

  setInterval(asf.updateClock, 1000);
  setInterval(bots.update, 2500);
  setInterval(asf.update, 60_000);
}
