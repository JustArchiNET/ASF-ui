import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as storage from '@/utils/storage';
import useStoredRef from '@/composables/useStoredRef';

export const useLayoutStore = defineStore('layout', () => {
  const boxed = useStoredRef('layout:boxed-layout', false);

  // A small screen has no space for the big navigation. Elsewhere the user decides, which is also what we return to.
  const smallScreen = window.matchMedia('(max-width: 700px)');
  const isNavigationSmall = () => smallScreen.matches || storage.get('layout:small-navigation', false);
  const smallNavigation = ref(isNavigationSmall());
  smallScreen.addEventListener('change', () => {
    smallNavigation.value = isNavigationSmall();
  });

  const sideMenu = ref(false);
  const languageMenu = ref(false);

  function toggleNavigation() {
    smallNavigation.value = !smallNavigation.value;
    if (!smallScreen.matches) storage.set('layout:small-navigation', smallNavigation.value);
  }

  // Both menus open in the same corner, so only one of them can be open
  function toggleSideMenu() {
    languageMenu.value = false;
    sideMenu.value = !sideMenu.value;
  }

  function toggleLanguageMenu() {
    sideMenu.value = false;
    languageMenu.value = !languageMenu.value;
  }

  return { boxed, smallNavigation, sideMenu, languageMenu, toggleNavigation, toggleSideMenu, toggleLanguageMenu };
});
