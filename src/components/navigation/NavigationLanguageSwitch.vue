<script setup lang="ts">
import { faLanguage } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { shallowRef } from 'vue';
import useClickOutside from '@/composables/useClickOutside';
import { availableLocales, locale, setLocale, t, translationPercent } from '@/i18n';
import { useLayoutStore } from '@/stores/layout';
import isAprilFoolsDay from '@/utils/isAprilFoolsDay';
import { notify, notifyError } from '@/utils/notify';
import * as storage from '@/utils/storage';

const layout = useLayoutStore();

const getFlag = shallowRef<(locale: string) => string | undefined>();

useClickOutside('.navigation__language-switch', () => {
  layout.languageMenu = false;
});

async function toggle() {
  layout.toggleLanguageMenu();
  getFlag.value ??= (await import('./flags')).getFlag;
}

function showTranslationStatus() {
  const percent = translationPercent.value;
  if (percent === 100) return;

  const quality = percent > 80 ? 'good' : percent > 40 ? 'medium' : 'bad';
  notify.info(t(`language-translation-${quality}`, { percent: percent.toFixed(2), locale: locale.value }));
}

async function changeLocale(name: string) {
  if (isAprilFoolsDay()) storage.set(`fooled-${new Date().getFullYear()}`, true);

  try {
    await setLocale(name);
    storage.set('locale', name);
    showTranslationStatus();
  } catch (error) {
    notifyError(error);
  }

  layout.languageMenu = false;
}
</script>

<template>
  <div class="navigation__language-switch">
    <div
      v-tooltip="t('language-title')"
      class="navigation__button"
      @click="toggle"
    >
      <FontAwesomeIcon
        class="navigation__language-icon"
        :icon="faLanguage"
        fixed-width
      />
    </div>

    <Transition name="navigation__language-picker">
      <div
        v-if="layout.languageMenu"
        class="navigation__language-picker"
      >
        <div
          v-for="name in availableLocales"
          :key="name"
          class="navigation__language"
          :class="{ 'navigation__language--active': name === locale }"
          @click="changeLocale(name)"
        >
          <img
            v-tooltip="name"
            class="navigation__language-flag"
            :src="getFlag?.(name)"
            :alt="name"
          >
        </div>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss">
.navigation__language-switch {
  display: flex;
  justify-content: center;
  position: relative;
}

.navigation__language-icon {
  pointer-events: none;
}

.navigation__language-picker {
  background: var(--color-theme);
  display: grid;
  grid-gap: 0.25em;
  grid-template-columns: repeat(6, auto);
  padding: 0.5em;
  position: absolute;
  right: 0;
  top: var(--navigation-height);
  transform-origin: top;
  transition: transform .3s;

  @media screen and (max-width: 600px) {
    grid-template-columns: repeat(5, auto);
  }
}

.navigation__language {
  border-radius: 4px;
  cursor: pointer;
  padding: 0.5em;

  &:hover {
    background: var(--color-theme-dark);
  }
}

.navigation__language--active {
  background: var(--color-theme-dark);
  box-shadow: inset 0 0 1px 0 var(--color-navigation);
}

.navigation__language-picker-enter-from, .navigation__language-picker-leave-to {
  transform: scaleY(0);
}

.navigation__language-flag {
  aspect-ratio: auto 5 / 3; // Keeps the space until the image is loaded
  box-shadow: 1px 1px 1px 0 var(--color-navigation-dark);
  width: 20px;
}
</style>
