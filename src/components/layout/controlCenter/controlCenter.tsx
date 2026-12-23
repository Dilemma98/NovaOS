import QuickSettings from "./quickSettings";
import NotificationList from "./notificationList";
import SystemStatus from "../systemStatus";

import "./controlCenter.css";

type ControlCenterProps = {
  onClose: () => void;
};

export default function ControlCenter({ onClose }: ControlCenterProps) {
  const now = new Date();

  const time = now.toLocaleTimeString("sv-SE", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const date = now.toLocaleDateString("sv-SE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="control-center-backdrop" onClick={onClose}>
      <section
        className="control-center"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="control-center-handle" />

        <header className="control-center-header">
          <div className="control-center-time">
            <span className="control-center-brand">
              <span className="brand-dot" />
              NOVAOS
            </span>

            <h2>{time}</h2>

            <p>{date}</p>
          </div>

          <div className="control-center-header-actions">
            <SystemStatus />
          </div>
        </header>

        <QuickSettings />

        <div className="control-center-divider" />

        <NotificationList />
      </section>
    </div>
  );
}
