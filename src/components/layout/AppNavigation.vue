<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faBan, faCodeBranch, faFileLines, faLaptop, faPaste, faPenToSquare, faPuzzlePiece, faUsers, faWrench } from '@fortawesome/free-solid-svg-icons';
import NavigationBots from '@/components/navigation/NavigationBots.vue';
import NavigationLink from '@/components/navigation/NavigationLink.vue';
import NavigationStatistics from '@/components/navigation/NavigationStatistics.vue';
import { t, type MessageKey } from '@/i18n';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

// Every route is named like its title
const categories: { title: MessageKey; links: { name: MessageKey; icon: IconDefinition }[] }[] = [
  {
    title: 'control',
    links: [
      { name: 'bots', icon: faUsers },
      { name: 'commands', icon: faLaptop },
      { name: 'releases', icon: faCodeBranch },
      { name: 'plugins', icon: faPuzzlePiece },
      { name: 'log', icon: faFileLines },
    ],
  },
  {
    title: 'config',
    links: [
      { name: 'asf-config', icon: faPenToSquare },
      { name: 'asf-bans', icon: faBan },
      { name: 'ui-config', icon: faWrench },
      { name: 'mass-editor', icon: faPaste },
    ],
  },
];
</script>

<template>
  <nav class="side-navigation">
    <template v-if="auth.authenticated">
      <div
        v-for="{ title, links } in categories"
        :key="title"
        class="navigation-category"
      >
        <div class="navigation-category__title">
          {{ t(title) }}
        </div>
        <NavigationLink
          v-for="{ name, icon } in links"
          :key="name"
          :name="t(name)"
          :icon="icon"
          :to="{ name }"
        />
      </div>

      <div class="navigation-category navigation-category--pull-bottom">
        <div class="navigation-category__title">
          {{ t('statistics') }}
        </div>
        <NavigationBots />
        <NavigationStatistics />
      </div>
    </template>

    <div
      v-else
      class="navigation-category"
    >
      <div class="navigation-category__title">
        {{ t('config') }}
      </div>
      <NavigationLink
        :name="t('setup')"
        :icon="faWrench"
        :to="{ name: 'setup' }"
      />
    </div>
  </nav>
</template>

<style lang="scss">
.side-navigation {
  background: var(--color-navigation);
  bottom: 0;
  display: flex;
  flex-direction: column;
  left: 0;
  overflow: hidden;
  padding-top: var(--navigation-height);
  position: fixed;
  top: 0;
  transition: ease-in-out width .3s;
  width: var(--navigation-width);
  z-index: 1001;

  .app--small-navigation & {
    overflow: initial;
  }

  .app--boxed-layout & {
    @media screen and (min-width: 1250px) {
      position: absolute;
    }
  }
}

.navigation-category--pull-bottom {
  margin-top: auto;
}

.navigation-category__title {
  align-items: center;
  background: rgba(black, 0.4);
  color: var(--color-text-disabled);
  display: flex;
  font-size: 0.9em;
  padding: 0.75em 1em;
  text-transform: uppercase;
  width: var(--navigation-width);

  .app--small-navigation & {
    display: none;
  }
}
</style>
