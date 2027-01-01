<script setup lang="ts">
import { faBars, faGears, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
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

    <div
      v-tooltip="t('sidenav-toggle')"
      class="navigation__button"
      @click="layout.toggleNavigation"
    >
      <FontAwesomeIcon
        :icon="faBars"
        fixed-width
      />
    </div>

    <div class="navigation__menu">
      <NavigationLanguageSwitch />

      <div
        v-tooltip="t('sidebar-toggle')"
        class="navigation__button"
        @click="layout.toggleSideMenu"
      >
        <FontAwesomeIcon
          :icon="faGears"
          fixed-width
        />
      </div>

      <div
        v-if="auth.authenticated && auth.password"
        v-tooltip="t('logout-title')"
        class="navigation__button"
        @click="logout"
      >
        <FontAwesomeIcon
          :icon="faRightFromBracket"
          fixed-width
        />
      </div>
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
