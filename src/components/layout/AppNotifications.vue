<script setup lang="ts">
import { faCircleCheck, faCircleInfo, faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { t } from '@/i18n';
import { useSettingsStore } from '@/stores/settings';
import { dismiss, notifications, type Notification } from '@/utils/notify';

const settings = useSettingsStore();
const icons = { error: faCircleXmark, info: faCircleInfo, success: faCircleCheck };

function onClick(notification: Notification) {
  notification.onClick?.();
  dismiss(notification);
}
</script>

<template>
  <TransitionGroup
    name="notification"
    tag="div"
    class="notifications"
    :class="`notifications--${settings.notificationPosition}`"
  >
    <div
      v-for="notification in notifications"
      :key="notification.id"
      class="notification"
      :class="`notification--${notification.type}`"
      :role="notification.type === 'error' ? 'alert' : 'status'"
      @click="onClick(notification)"
    >
      <!-- The progress bar is also the timer, so pausing its animation keeps the notification -->
      <div
        class="notification__progress"
        @animationend="dismiss(notification)"
      />
      <div class="notification__content">
        <div>
          <div class="notification__title">
            {{ t(notification.type) }}
          </div>
          <div class="notification__message">
            {{ notification.message }}
          </div>
        </div>
        <FontAwesomeIcon
          class="notification__icon"
          :icon="icons[notification.type]"
        />
      </div>
    </div>
  </TransitionGroup>
</template>

<style lang="scss">
.notifications {
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
  position: fixed;
  width: 300px;
  z-index: 9999;

  @media screen and (max-width: 600px) {
    width: auto;
  }
}

.notifications--leftTop, .notifications--centerTop, .notifications--rightTop {
  top: 15px;
}

.notifications--leftBottom, .notifications--centerBottom, .notifications--rightBottom {
  bottom: 15px;
}

.notifications--leftTop, .notifications--leftBottom {
  left: 15px;
}

.notifications--rightTop, .notifications--rightBottom {
  right: 15px;
}

.notifications--centerTop, .notifications--centerBottom {
  left: calc(50% - 150px);
}

.notifications[class] {
  @media screen and (max-width: 600px) {
    left: 10px;
    right: 10px;
  }
}

.notification {
  --color-notification: #1e88e5;

  background: var(--color-navigation);
  border-left: 4px solid var(--color-notification);
  color: var(--color-text);
  cursor: pointer;
  flex-shrink: 0;
  overflow: hidden;
  pointer-events: auto;

  &:hover .notification__progress {
    animation-play-state: paused;
  }
}

.notification--success {
  --color-notification: #4caf50;
}

.notification--error {
  --color-notification: #f44336;
}

.notification__progress {
  animation: notification-progress 3.5s linear forwards;
  background: var(--color-text-secondary);
  height: 5px;
  transform-origin: left;
}

@keyframes notification-progress {
  from {
    transform: scaleX(0);
  }
}

.notification__content {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  font-size: 16px;
  gap: 15px;
  justify-content: space-between;
  min-height: 78px;
  overflow-wrap: anywhere;
  padding: 5px 15px;
}

.notification__title {
  font-size: 1.8em;
  line-height: 1.2;
  margin-bottom: 5px;
}

.notification__icon {
  color: var(--color-notification);
  flex-shrink: 0;
  font-size: 2em;
}

.notification-enter-active, .notification-leave-active {
  transition: opacity .3s, transform .3s;
}

.notification-enter-from, .notification-leave-to {
  opacity: 0;
  transform: translateY(50%);
}
</style>
