<script setup lang="ts">
import { faChevronLeft, faChevronRight, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { computed } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import useEventListener from '@/composables/useEventListener';
import useModal from '@/composables/useModal';
import { useBotsStore } from '@/stores/bots';

const route = useRoute();
const router = useRouter();
const bots = useBotsStore();
const { close } = useModal();

const isShown = computed(() => !!route.meta.modal);
const showArrows = computed(() => !!route.meta.arrows && bots.bots.length > 1);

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
      <div class="modal__body">
        <FontAwesomeIcon
          :icon="faXmark"
          class="modal__close"
          @click="close"
        />
        <template v-if="showArrows">
          <FontAwesomeIcon
            :icon="faChevronLeft"
            class="modal__arrow left"
            @click="switchBot(-1)"
          />
          <FontAwesomeIcon
            :icon="faChevronRight"
            class="modal__arrow right"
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
    height: 1.25rem;
    padding: 0.875rem;
    top: 0;
    width: 1.25rem;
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
