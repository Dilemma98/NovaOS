
import {
  registerPlugin,
  type PluginListenerHandle,
} from "@capacitor/core";

// Describes one notification received from Android
export type NovaNotification = {
  key: string;
  packageName: string;
  id: number;
  title: string;
  message: string;
  postTime: number;
};

// Describes the native Kotlin plugin
type NotificationBridgePlugin = {
  getNotifications(): Promise<{
    notifications: NovaNotification[];
  }>;

  addListener(
    eventName: "notificationPosted",
    listenerFunc: (notification: NovaNotification) => void
  ): Promise<PluginListenerHandle>;

  addListener(
    eventName: "notificationRemoved",
    listenerFunc: (notification: NovaNotification) => void
  ): Promise<PluginListenerHandle>;
};

// Connects TypeScript to NotificationPlugin.kt
const notificationBridge =
  registerPlugin<NotificationBridgePlugin>("NotificationBridge");

// Fetches notifications currently stored in Kotlin
export async function getNotifications(): Promise<NovaNotification[]> {
  const result = await notificationBridge.getNotifications();

  return result.notifications;
}

// Listens for new or updated notifications
export function addNotificationListener(
  callback: (notification: NovaNotification) => void
): Promise<PluginListenerHandle> {
  return notificationBridge.addListener("notificationPosted", callback);
}

// Listens for removed notifications
export function addNotificationRemovedListener(
  callback: (notification: NovaNotification) => void
): Promise<PluginListenerHandle> {
  return notificationBridge.addListener("notificationRemoved", callback);
}
