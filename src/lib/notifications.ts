const MAX_NOTIFICATIONS = 3;

export interface Notification {
  id: string;
  message: string;
  kind: 'success' | 'error';
}

export type NotificationAction =
  | { type: 'add'; item: Notification }
  | { type: 'dismiss'; id: string };

/** Чистий ред'юсер для керування списком сповіщень. */
export function notificationReducer(
  state: Notification[],
  action: NotificationAction
): Notification[] {
  switch (action.type) {
    case 'add':
      return [...state, action.item].slice(-MAX_NOTIFICATIONS);
    case 'dismiss':
      return state.filter((notification) => notification.id !== action.id);
    default:
      return state;
  }
}
