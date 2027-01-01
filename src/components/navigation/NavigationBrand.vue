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

function toggle() {
  layout.sideMenu = false;
  isOpen.value = !isOpen.value;
}

useClickOutside('.brand', () => {
  isOpen.value = false;
});

function choose(action: () => unknown) {
  isOpen.value = false;
  action();
}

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
  <div class="brand">
    <button
      type="button"
      class="brand__toggle"
      :disabled="!auth.authenticated"
      :aria-expanded="isOpen"
      @click="toggle"
    >
      <span class="brand__name brand__name--small"><b>A</b>SF</span>
      <span class="brand__name brand__name--big"><b>Archi</b>SteamFarm</span>
      <span
        v-if="auth.authenticated"
        class="brand__icon"
      >
        <FontAwesomeIcon :icon="isOpen ? faXmark : faAngleDown" />
      </span>
    </button>

    <Transition name="brand__menu">
      <div
        v-if="isOpen && auth.authenticated"
        class="brand__menu"
      >
        <button
          v-if="asf.updatesEnabled && asf.canUpdate"
          type="button"
          class="brand__menu-item"
          :aria-label="t('update')"
          @click="choose(checkAndUpdate)"
        >
          <FontAwesomeIcon
            class="brand__menu-icon"
            :icon="faCloudArrowDown"
            fixed-width
          />
          <span>{{ t('update') }}</span>
        </button>

        <button
          type="button"
          class="brand__menu-item"
          :aria-label="t('restart')"
          @click="choose(restart)"
        >
          <FontAwesomeIcon
            class="brand__menu-icon"
            :icon="faRotateLeft"
            fixed-width
          />
          <span>{{ t('restart') }}</span>
        </button>

        <button
          type="button"
          class="brand__menu-item"
          :aria-label="t('shutdown')"
          @click="choose(shutdown)"
        >
          <FontAwesomeIcon
            class="brand__menu-icon"
            :icon="faPowerOff"
            fixed-width
          />
          <span>{{ t('shutdown') }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss">
.brand {
  background: var(--color-theme-dark);
  color: var(--color-text);
  height: var(--navigation-height);
  position: relative;
  transition: ease-in-out width .3s;
  width: var(--navigation-width);
}

.brand__toggle {
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: space-between;
  padding: 0 1em;
  width: 100%;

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
  width: 100%;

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
