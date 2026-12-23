
import { useEffect, useState, useRef } from "react";
import type { PluginListenerHandle } from "@capacitor/core";

import {
  getNotifications,
  addNotificationListener,
  addNotificationRemovedListener,
  type NovaNotification,
} from "../../../services/notificationService";

export default function NotificationList() {
    
  const [notifications, setNotifications] = useState<NovaNotification[]>([]);
  const cleanupListeners = useRef<PluginListenerHandle[]>([]);
  
  useEffect(() => {
    let isMounted = true;

    const setup = async () => {
      try {
        const existing = await getNotifications();

        if (!isMounted) return;

        setNotifications(existing);

        const postedListener = await addNotificationListener(
          (notification) => {
            if (!isMounted) return;

            setNotifications((current) => [
              ...current.filter((item) => item.key !== notification.key),
              notification,
            ]);
          },
        );

        if (!isMounted) {
          await postedListener.remove();
          return;
        }

        const removedListener = await addNotificationRemovedListener(
          (notification) => {
            if (!isMounted) return;

            setNotifications((current) =>
              current.filter((item) => item.key !== notification.key),
            );
          },
        );

        if (!isMounted) {
          await postedListener.remove();
          await removedListener.remove();
          return;
        }

        // Keep listener handles available for cleanup.
        cleanupListeners.current = [postedListener, removedListener];
      } catch (error) {
        console.error("Could not load notifications:", error);
      }
    };

    void setup();

    return () => {
      isMounted = false;

      for (const listener of cleanupListeners.current) {
        void listener.remove();
      }

      cleanupListeners.current = [];
    };
  }, []);

  return (
    <section className="notification-list">
      <div className="notification-list-header">
        <h3>Aviseringar</h3>
        <span>{notifications.length}</span>
      </div>

      {notifications.length === 0 ? (
        <div className="notification-empty">
          <p>Du är helt uppdaterad.</p>
          <span>Inga nya aviseringar</span>
        </div>
      ) : (
        <div className="notification-items">
          {notifications
            .slice()
            .reverse()
            .map((notification) => (
              <article
                className="notification-card"
                key={notification.key}
              >
                <div className="notification-card-top">
                  <strong>{notification.title || "Avisering"}</strong>
                  <time>
                    {new Date(notification.postTime).toLocaleTimeString(
                      "sv-SE",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  </time>
                </div>

                <p>{notification.message || "Ingen förhandsvisning"}</p>
              </article>
            ))}
        </div>
      )}
    </section>
  );
}
