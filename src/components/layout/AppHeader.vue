<script setup lang="ts">
import { faBars, faGears, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import IconButton from '@/components/IconButton.vue';
import NavigationBrand from '@/components/navigation/NavigationBrand.vue';
import NavigationLanguageSwitch from '@/components/navigation/NavigationLanguageSwitch.vue';
import useClickOutside from '@/composables/useClickOutside';
import { t } from '@/i18n';
import { useAuthStore } from '@/stores/auth';
import { useLayoutStore } from '@/stores/layout';

const auth = useAuthStore();
const layout = useLayoutStore();

useClickOutside('.upper-navigation, .side-menu', () => {
  layout.sideMenu = false;
});

async function logout() {
  await auth.setPassword(null);
  window.location.reload();
}
</script>

<template>
  <header class="upper-navigation">
    <NavigationBrand />

    <IconButton
      class="navigation__button"
      :icon="faBars"
      fixed-width
      :label="t('sidenav-toggle')"
      @click="layout.toggleNavigation"
    />

    <div class="navigation__menu">
      <NavigationLanguageSwitch />

      <IconButton
        class="navigation__button"
        :icon="faGears"
        fixed-width
        :label="t('sidebar-toggle')"
        :aria-expanded="layout.sideMenu"
        @click="layout.toggleSideMenu"
      />
      <IconButton
        v-if="auth.authenticated && auth.password"
        class="navigation__button"
        :icon="faRightFromBracket"
        fixed-width
        :label="t('logout-title')"
        @click="logout"
      />
    </div>
  </header>
</template>

<style lang="scss">
.upper-navigation {
  background: var(--color-theme);
  display: flex;
  height: var(--navigation-height);
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 1002;

  .app--boxed-layout & {
    @media screen and (min-width: 1250px) {
      position: absolute;
    }
  }
}

.navigation__button {
  align-items: center;
  color: var(--color-text);
  cursor: pointer;
  display: flex;
  justify-content: center;
  padding: 0 1em;

  &.navigation__button--active, &:hover {
    background: var(--color-theme-dark);
  }
}

.navigation__menu {
  display: flex;
  justify-content: space-between;
  margin-left: auto;
}
</style>
