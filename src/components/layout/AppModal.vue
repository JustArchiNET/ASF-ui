<script setup lang="ts">
import { faChevronLeft, faChevronRight, faXmark } from '@fortawesome/free-solid-svg-icons';
import { computed, nextTick, useTemplateRef, watch } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import IconButton from '@/components/IconButton.vue';
import useEventListener from '@/composables/useEventListener';
import useModal from '@/composables/useModal';
import { t } from '@/i18n';
import { useBotsStore } from '@/stores/bots';

const route = useRoute();
const router = useRouter();
const bots = useBotsStore();
const { close } = useModal();

const isShown = computed(() => !!route.meta.modal);
const showArrows = computed(() => !!route.meta.arrows && bots.bots.length > 1);

const title = computed(() => String(route.params.bot ?? (route.meta.title ? t(route.meta.title) : '')));

// Moves the keyboard into the window, and back to where it was once the window is closed
const body = useTemplateRef('body');
let opener: HTMLElement | null = null;

watch(isShown, async (shown) => {
  if (shown) {
    const { activeElement } = document;
    // After a click, focusing it again would only show its tooltip
    opener = activeElement instanceof HTMLElement && activeElement.matches(':focus-visible') ? activeElement : null;
    await nextTick();
    if (!body.value?.contains(document.activeElement)) body.value?.focus();
  } else {
    await nextTick();
    opener?.focus();
    opener = null;
  }
}, { immediate: true });

/** Shows the same window for the previous (-1) or next (1) bot, starting over at the end. */
function switchBot(offset: number) {
  const { length } = bots.bots;
  const index = bots.bots.findIndex(bot => bot.name === route.params.bot);
  router.push({ name: route.name, params: { bot: bots.bots[(index + offset + length) % length]!.name } });
}

useEventListener('keyup', ({ key, target }) => {
  // The keys have another meaning while typing
  if (!isShown.value || (target instanceof Element && target.matches('input, textarea, select'))) return;

  if (key === 'Escape') close();
  else if (key === 'ArrowLeft' && showArrows.value) switchBot(-1);
  else if (key === 'ArrowRight' && showArrows.value) switchBot(1);
});
</script>

<template>
  <Transition
    name="modal"
    :duration="200"
    appear
  >
    <div
      v-if="isShown"
      class="modal"
    >
      <div
        class="modal__background"
        @click="close"
      />
      <div
        ref="body"
        class="modal__body"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        tabindex="-1"
      >
        <IconButton
          :icon="faXmark"
          class="modal__close"
          :label="t('close')"
          :tooltip="false"
          @click="close"
        />
        <template v-if="showArrows">
          <IconButton
            :icon="faChevronLeft"
            class="modal__arrow left"
            :label="t('bot-previous')"
            :tooltip="false"
            @click="switchBot(-1)"
          />
          <IconButton
            :icon="faChevronRight"
            class="modal__arrow right"
            :label="t('bot-next')"
            :tooltip="false"
            @click="switchBot(1)"
          />
        </template>
        <div class="modal__main">
          <RouterView name="modal" />
        </div>
      </div>
    </div>
  </Transition>
</template>

<style lang="scss">
.modal {
  align-items: center;
  bottom: 0;
  display: flex;
  justify-content: center;
  left: 0;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 1020;
}

.modal__background {
  background: rgba(0, 0, 0, 0.8);
  bottom: 0;
  left: 0;
  position: fixed;
  right: 0;
  top: 0;
  transition: background .2s linear;
}

.modal__body {
  outline: none;
  position: relative;
  transition: opacity .3s ease-out, transform .3s ease-out;
}

.modal__main {
  background: var(--color-background-modal);
  border-radius: 4px;
  box-shadow: 0 0 5px 0 var(--color-border);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  max-height: 80vh;
  max-width: 80vw;
  position: relative;
  z-index: 21;

  > div {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
  }
}

.modal__close {
  color: var(--color-text-disabled);
  cursor: pointer;
  font-size: 1.2em;
  position: absolute;
  right: -1.5em;
  top: 0.25em;
}

.modal-enter-from, .modal-leave-to {
  .modal__background {
    background: rgba(#000000, 0);
  }

  .modal__body {
    opacity: 0;
    transform: scale(0.75);
  }
}

.modal__arrow {
  color: var(--color-text-disabled);
  cursor: pointer;
  font-size: 1.5em;
  position: absolute;
  top: 50%;

  &.left {
    left: -1em;
  }

  &.right {
    right: -1em;
  }
}

// Uses the whole width, the controls are in a bar above the window
@media screen and (max-width: 600px) {
  .modal {
    align-items: flex-start;
  }

  .modal__body {
    padding-top: 3rem;
    width: 100%;
  }

  .modal__main {
    border-radius: 0;
    max-height: calc(100dvh - 3rem);
    max-width: none;
  }

  .modal__close, .modal__arrow {
    color: #ddd;
    font-size: 1.25rem;
    height: 3rem;
    top: 0;
    width: 3rem;
  }

  .modal__close {
    right: 0;
  }

  .modal__arrow.left {
    left: 0;
  }

  .modal__arrow.right {
    left: 3rem;
    right: auto;
  }
}
</style>
