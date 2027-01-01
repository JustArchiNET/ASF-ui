import { createRouter, createWebHistory, type RouteLocationRaw } from 'vue-router';
import { routes } from './routes';
import { useAuthStore } from '@/stores/auth';
import { useBotsStore } from '@/stores/bots';
import { useSettingsStore } from '@/stores/settings';
import { basePath } from '@/utils/basePath';
import * as storage from '@/utils/storage';

export const lastVisitedPage = '_last-visited-page';

// The pages that can be chosen to start with
const pages = new Set(routes.filter(({ name, meta }) => name && !meta?.modal && !meta?.noPasswordRequired).map(route => route.name));

/** The page to start with, as chosen in the settings. */
function getDefaultView(): RouteLocationRaw {
  const { defaultView } = useSettingsStore();
  const name = defaultView === lastVisitedPage ? storage.get('last-visited-page', 'bots') : defaultView;
  return { name: pages.has(name) ? name : 'bots' };
}

const router = createRouter({
  history: createWebHistory(basePath),
  routes: [
    ...routes,
    { path: '/', redirect: getDefaultView },
    {
      // Never shown, only decides where to go
      path: '/home',
      name: 'home',
      component: () => null,
      async beforeEnter(to, from) {
        const bots = useBotsStore();
        await bots.update();

        if (bots.bots.length) {
          storage.set('setup-complete', true);
          return getDefaultView();
        }

        if (from.name === 'welcome') return { name: 'bot-create' };
        return { name: storage.get('setup-complete', false) ? 'bots' : 'welcome' };
      },
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
});

router.beforeEach(async (to) => {
  if (storage.get('first-time', true) && to.name !== 'welcome') return { name: 'welcome' };
  if (!to.meta.noPasswordRequired && !await useAuthStore().validate()) return { name: 'setup' };

  if (typeof to.params.bot === 'string') {
    // Views of a bot can rely on it being there, also when they are opened directly
    const bots = useBotsStore();
    if (!bots.loaded) await bots.update();
    if (!bots.getBot(to.params.bot)) return { name: 'bots' };
  }
});

const reloadKey = 'asf-ui:reloaded-for';

router.afterEach((to, from, failure) => {
  if (failure) return;
  sessionStorage.removeItem(reloadKey);
  // Windows may belong to a bot that is gone later, so only the page below them is remembered
  const page = to.meta.closeRoute ?? to.name;
  if (pages.has(page)) storage.set('last-visited-page', page);
});

router.onError((error, to) => {
  // The files of a page are gone after an ASF update, reloading gets the new ones. Only once, in case that does not help.
  if (sessionStorage.getItem(reloadKey) === to.fullPath) return console.error(error);
  sessionStorage.setItem(reloadKey, to.fullPath);
  window.location.assign(router.resolve(to.fullPath).href);
});

export default router;
