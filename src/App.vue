<script setup lang="ts">
import { watch, watchEffect } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import AppFooter from './components/layout/AppFooter.vue';
import AppHeader from './components/layout/AppHeader.vue';
import AppModal from './components/layout/AppModal.vue';
import AppNavigation from './components/layout/AppNavigation.vue';
import AppNotifications from './components/layout/AppNotifications.vue';
import AppSideMenu from './components/layout/AppSideMenu.vue';
import useEventListener from './composables/useEventListener';
import { t } from './i18n';
import { useAuthStore } from './stores/auth';
import { useLayoutStore } from './stores/layout';
import { useThemeStore } from './stores/theme';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const layout = useLayoutStore();
const theme = useThemeStore();

watchEffect(() => {
  document.title = `ASF | ${route.meta.title ? t(route.meta.title) : 'ArchiSteamFarm'}`;
});

// Everything outside of .app, where our own classes do not reach
watchEffect(() => {
  document.documentElement.style.setProperty('--color-background-dark', theme.darkMode ? '#0c0c0c' : '#a7a7a7');
  document.body.style.overflowY = route.meta.modal ? 'hidden' : 'auto';
});

// The setup page explains what is wrong, and returns to the current page once it is solved
watch(() => auth.status, (status) => {
  if (!['GATEWAY_TIMEOUT', 'NETWORK_ERROR', 'RATE_LIMITED', 'UNAUTHORIZED'].includes(status)) return;
  if (route.name && route.name !== 'setup') router.replace({ name: 'setup', state: { returnTo: route.fullPath } });
}, { immediate: true });

useEventListener('resize', () => {
  const isSmall = document.body.clientWidth <= 700;
  if (isSmall !== layout.smallNavigation) layout.toggleNavigation();
});
</script>

<template>
  <div
    class="app"
    :class="[`theme-${theme.theme}`, {
      'app--not-authorized': !auth.authenticated,
      'app--small-navigation': layout.smallNavigation,
      'app--boxed-layout': layout.boxed,
      'app--dark-mode': theme.darkMode,
    }]"
  >
    <!-- The keyboard must not reach what is hidden or below a window -->
    <AppHeader :inert="!!route.meta.modal" />
    <AppNavigation :inert="!!route.meta.modal" />
    <AppSideMenu :inert="!!route.meta.modal || !layout.sideMenu" />

    <section
      class="content"
      :inert="!!route.meta.modal"
    >
      <RouterView />
      <AppFooter />
    </section>

    <AppModal />
    <AppNotifications />
  </div>
</template>

<style lang="scss">
@use '@/style/settings' as *;

.app {
  background: var(--color-background);
  color: var(--color-text-dark);
  width: 100%;
  -webkit-overflow-scrolling: touch;
}

.app--boxed-layout {
  @media screen and (min-width: 1250px) {
    box-shadow: 0 0 25px 0 var(--color-navigation-dark);
    max-width: 1250px;
    margin: 0 auto;
    overflow-x: hidden;
    position: relative;
  }
}

.content {
  box-sizing: border-box;
  display: grid;
  grid-template-rows: 1fr auto;
  grid-template-areas: 'main' 'footer';
  min-height: 100vh;
  padding-left: var(--navigation-width);
  padding-top: var(--navigation-height);
  position: relative;
  transition: ease-in-out padding .3s;

  > main {
    box-sizing: border-box;
    grid-area: main;
    min-width: 0;

    &.main-container--fullheight {
      height: calc(100vh - 2 * var(--navigation-height));
    }
  }

  @media screen and (max-width: 700px) {
    padding-left: $size-navigation-small;
  }
}
</style>
