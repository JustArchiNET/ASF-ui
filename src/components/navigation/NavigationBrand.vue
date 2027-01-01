<script setup lang="ts">
import { faAngleDown, faCloudArrowDown, faPowerOff, faRotateLeft, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { exitAsf, restartAsf } from '@/api/asf';
import useAsfUpdate from '@/composables/useAsfUpdate';
import useClickOutside from '@/composables/useClickOutside';
import { t } from '@/i18n';
import { useAsfStore } from '@/stores/asf';
import { useAuthStore } from '@/stores/auth';
import { useLayoutStore } from '@/stores/layout';
import isReleaseAvailable from '@/utils/isReleaseAvailable';
import { notify, notifyError } from '@/utils/notify';

const router = useRouter();
const asf = useAsfStore();
const auth = useAuthStore();
const layout = useLayoutStore();
const { update } = useAsfUpdate();

const isOpen = ref(false);
const restarting = ref(false);

// Also called for clicks on the items, so choosing one closes the menu
function toggle() {
  layout.sideMenu = false;
  isOpen.value = !isOpen.value;
}

useClickOutside('.brand', () => {
  isOpen.value = false;
});

function checkAndUpdate() {
  notify.info(t('update-check'));
  update(isReleaseAvailable);
}

async function restart() {
  if (restarting.value) return;
  restarting.value = true;

  try {
    await asf.expectRestart('restart', restartAsf);
    notify.info(t('restart-initiated'));
    await router.push({ name: 'setup' });
  } catch (error) {
    notifyError(error);
  } finally {
    restarting.value = false;
  }
}

async function shutdown() {
  try {
    await exitAsf();
    notify.info(t('shutdown-message'));
  } catch (error) {
    notifyError(error);
  }
}
</script>

<template>
  <div
    class="brand"
    @click="toggle"
  >
    <span class="brand__name brand__name--small"><b>A</b>SF</span>
    <span class="brand__name brand__name--big"><b>Archi</b>SteamFarm</span>
    <div
      v-if="auth.authenticated"
      class="brand__icon"
    >
      <FontAwesomeIcon :icon="isOpen ? faXmark : faAngleDown" />
    </div>

    <Transition name="brand__menu">
      <div
        v-if="isOpen && auth.authenticated"
        class="brand__menu"
      >
        <div
          v-if="asf.updatesEnabled && asf.canUpdate"
          class="brand__menu-item"
          @click="checkAndUpdate"
        >
          <FontAwesomeIcon
            class="brand__menu-icon"
            :icon="faCloudArrowDown"
            fixed-width
          />
          <span>{{ t('update') }}</span>
        </div>

        <div
          class="brand__menu-item"
          @click="restart"
        >
          <FontAwesomeIcon
            class="brand__menu-icon"
            :icon="faRotateLeft"
            fixed-width
          />
          <span>{{ t('restart') }}</span>
        </div>

        <div
          class="brand__menu-item"
          @click="shutdown"
        >
          <FontAwesomeIcon
            class="brand__menu-icon"
            :icon="faPowerOff"
            fixed-width
          />
          <span>{{ t('shutdown') }}</span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss">
.brand {
  align-items: center;
  background: var(--color-theme-dark);
  box-sizing: border-box;
  color: var(--color-text);
  cursor: pointer;
  display: flex;
  height: var(--navigation-height);
  justify-content: space-between;
  padding: 0 1em;
  position: relative;
  transition: ease-in-out width .3s;
  width: var(--navigation-width);

  .app--not-authorized & {
    cursor: initial;
    justify-content: center;
  }

  .app--small-navigation & {
    flex-direction: column;
    justify-content: center;
    padding: 0;

    .brand__name--big {
      display: none;
    }

    .brand__icon {
      line-height: 0.5;
    }

    .brand__name--small {
      display: block;
    }
  }
}

.brand__name {
  font-size: 1.25em;
  overflow: hidden;
}

.brand__name--small {
  display: none;
}

.brand__menu {
  left: 0;
  position: absolute;
  top: var(--navigation-height);
  transform-origin: top;
  transition: transform .3s;
  width: 100%;
}

.brand__menu-item {
  align-items: center;
  background: var(--color-theme);
  color: var(--color-text);
  cursor: pointer;
  display: flex;
  height: var(--navigation-height);
  padding: 0 1.5em;

  .app--small-navigation & {
    justify-content: center;
    padding: 0;
  }

  &:hover {
    background: var(--color-theme-dark);
  }
}

.brand__menu-icon {
  margin-right: 0.5em;

  .app--small-navigation & {
    margin-right: 0;

    + span {
      display: none;
    }
  }
}

.brand__menu-enter-from, .brand__menu-leave-to {
  transform: scaleY(0);
}
</style>
