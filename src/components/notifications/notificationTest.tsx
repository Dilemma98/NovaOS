import { useEffect, useState } from "react";
import {
  getNotifications,
  addNotificationListener,
  addNotificationRemovedListener,
  type NovaNotification,
} from "../../services/notificationService";

export default function NotificationTest() {
  const [notifications, setNotifications] = useState<NovaNotification[]>([]);

  useEffect(() => {
    let isMounted = true;

    const setup = async () => {
      try {
        const existing = await getNotifications();

        if (isMounted) {
          setNotifications(existing);
        }

        const postedListener = await addNotificationListener((notification) => {
          setNotifications((current) => {
            const filtered = current.filter(
              (item) => item.key !== notification.key
            );

            return [...filtered, notification];
          });
        });

        const removedListener = await addNotificationRemovedListener((notification) => {
          setNotifications((current) =>
            current.filter((item) => item.key !== notification.key)
          );
        });

        if (!isMounted) {
          await postedListener.remove();
          await removedListener.remove();
        }
      } catch (error) {
        console.error("Could not load notifications:", error);
      }
    };

    void setup();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section style={{ padding: "20px", color: "white" }}>
      <h2>NovaOS Notifications</h2>

      {notifications.length === 0 && (
        <p>Inga aviseringar ännu.</p>
      )}

      {notifications.map((notification) => (
        <article
          key={notification.key}
          style={{
            padding: "12px",
            marginBottom: "10px",
            background: "#302b38",
            borderRadius: "10px",
          }}
        >
          <strong>{notification.title}</strong>
          <p>{notification.message}</p>
          <small>{notification.packageName}</small>
        </article>
      ))}
    </section>
  );
}