import type { RouteComponent, RouteRecordRaw } from 'vue-router';
import type { MessageKey } from '@/i18n';

declare module 'vue-router' {
  interface RouteMeta {
    title?: MessageKey;
    /** Can be opened before ASF has accepted the IPC password */
    noPasswordRequired?: boolean;
    /** Shows its "modal" view in a window above the page */
    modal?: boolean;
    /** Lets the window switch to the previous and next bot */
    arrows?: boolean;
    /** Where closing the window leads to */
    closeRoute?: string;
  }
}

// Stands in for every view that is still in legacy/views, the comment names the file
const pending = () => import('@/views/MigrationView.vue');

const Bots = () => import('@/views/BotsView.vue');
const AsfConfig = () => import('@/views/AsfConfigView.vue');

const botWindow = (path: string, name: string, modal: () => Promise<RouteComponent>, arrows = false): RouteRecordRaw => ({
  path: `/bot/${path}`,
  name,
  components: { default: Bots, modal },
  // "bot" is only a name, so the views get it as "name"
  props: { modal: ({ params: { bot, ...params } }) => ({ name: bot, ...params }) },
  meta: { title: 'bots', modal: true, arrows, closeRoute: 'bots' },
});

export const routes: RouteRecordRaw[] = [
  { path: '/setup', name: 'setup', component: () => import('@/views/SetupView.vue'), meta: { title: 'setup', noPasswordRequired: true } },
  { path: '/welcome', name: 'welcome', component: () => import('@/views/WelcomeView.vue'), meta: { title: 'welcome', noPasswordRequired: true } },

  { path: '/bots', name: 'bots', component: Bots, meta: { title: 'bots' } },
  { path: '/bot', redirect: { name: 'bots' } },
  botWindow('new', 'bot-create', () => import('@/views/bot/BotCreateView.vue')),
  botWindow(':bot', 'bot', () => import('@/views/bot/BotView.vue'), true),
  botWindow(':bot/config', 'bot-config', () => import('@/views/bot/BotConfigView.vue'), true),
  botWindow(':bot/config/:label/encrypt', 'password-encrypt', () => import('@/views/bot/PasswordEncryptView.vue')),
  botWindow(':bot/bgr', 'bot-bgr', () => import('@/views/bot/BotBgrView.vue'), true),
  botWindow(':bot/2fa', 'bot-2fa', () => import('@/views/bot/BotTwoFactorView.vue'), true),
  botWindow(':bot/2fa/delete', 'bot-2fa-delete', () => import('@/views/bot/BotTwoFactorDeleteView.vue'), true),
  botWindow(':bot/input/:type(Login|Password|SteamGuard|SteamParentalCode|TwoFactorAuthentication)', 'bot-input', () => import('@/views/bot/BotInputView.vue')),
  botWindow(':bot/delete', 'bot-delete', () => import('@/views/bot/BotDeleteView.vue')),
  botWindow(':bot/copy', 'bot-copy', () => import('@/views/bot/BotCopyView.vue')),

  { path: '/commands', name: 'commands', component: pending /* Commands.vue */, meta: { title: 'commands' } },
  { path: '/releases', name: 'releases', component: () => import('@/views/ReleasesView.vue'), meta: { title: 'releases' } },
  { path: '/plugins', name: 'plugins', component: () => import('@/views/PluginsView.vue'), meta: { title: 'plugins' } },
  { path: '/log', name: 'log', component: pending /* Log.vue */, meta: { title: 'log' } },

  { path: '/asf-config', name: 'asf-config', component: AsfConfig, meta: { title: 'asf-config' } },
  {
    path: '/asf-config/:label/hash',
    name: 'password-hash',
    components: { default: AsfConfig, modal: () => import('@/views/PasswordHashView.vue') },
    props: { modal: true },
    meta: { title: 'asf-config', modal: true, closeRoute: 'asf-config' },
  },
  { path: '/asf-bans', name: 'asf-bans', component: () => import('@/views/BansView.vue'), meta: { title: 'asf-bans' } },
  { path: '/ui-config', name: 'ui-config', component: () => import('@/views/UiConfigView.vue'), meta: { title: 'ui-config' } },
  { path: '/mass-editor', name: 'mass-editor', component: () => import('@/views/MassEditorView.vue'), meta: { title: 'mass-editor' } },
];
