import { shallowReactive } from 'vue';

export type NotificationType = 'error' | 'info' | 'success';

export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
  onClick?: () => void;
}

/** The notifications on the screen, newest first. AppNotifications shows them. */
export const notifications = shallowReactive<Notification[]>([]);

let lastId = 0;

const add = (type: NotificationType) => (message: string, onClick?: () => void) => {
  notifications.unshift({ id: ++lastId, type, message, onClick });
};

/** Shows a message in a corner of the screen for a few seconds. */
export const notify = {
  error: add('error'),
  info: add('info'),
  success: add('success'),
};

export function dismiss(notification: Notification) {
  const index = notifications.indexOf(notification);
  if (index !== -1) notifications.splice(index, 1);
}

/** Shows what went wrong, for errors that are caught. */
export const notifyError = (error: unknown) => notify.error(error instanceof Error ? error.message : String(error));
