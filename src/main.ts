import '@fontsource/source-sans-pro/400.css';
import '@fontsource/source-sans-pro/600.css';
import 'floating-vue/style.css';
import 'vue-multiselect/dist/vue-multiselect.css';
import './style/main.scss';
import FloatingVue, { options as tooltipOptions } from 'floating-vue';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { ApiError } from './api/http';
import App from './App.vue';
import { setupI18n } from './i18n';
import router from './router';
import { startUpdates } from './stores';
import { useSettingsStore } from './stores/settings';
import { notifyError } from './utils/notify';

await setupI18n();

// The router needs the stores, so they have to come first
const app = createApp(App).use(createPinia());
startUpdates();

// A getter, so the setting also applies to tooltips that already exist
const settings = useSettingsStore();
tooltipOptions.themes.tooltip.delay = {
  get show() { return settings.tooltipDelay; },
  hide: 0,
};

// Failed requests nobody took care of. Vue catches errors of components and their event handlers, the browser reports the others.
app.config.errorHandler = (error) => {
  if (error instanceof ApiError) notifyError(error);
  else reportError(error);
};
window.addEventListener('unhandledrejection', (event) => {
  if (!(event.reason instanceof ApiError)) return;
  notifyError(event.reason);
  event.preventDefault();
});

app.use(FloatingVue).use(router).mount('#app');
