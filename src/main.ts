import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import { setupI18n } from './i18n';
import router from './router';
import { startUpdates } from './stores';

await setupI18n();

// The router needs the stores, so they have to come first
const app = createApp(App).use(createPinia());
startUpdates();
app.use(router).mount('#app');
