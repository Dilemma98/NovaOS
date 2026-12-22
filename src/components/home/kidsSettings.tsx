import { useEffect, useState } from "react";
import {
  getInstalledApps,
  type InstalledApp,
} from "../../services/appLauncher";
import { nativeApps } from "../../services/nativeApps";
import { getKidsApps, saveKidsApps } from "../../services/kidsSettings";
import "./kidsSettings.css";

type KidsSettingsProps = {
  onClose: () => void;
};

export default function KidsSettings({ onClose }: KidsSettingsProps) {
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([]);
  const [selectedApps, setSelectedApps] = useState<string[]>([]);

  useEffect(() => {
    const loadApps = async () => {
      try {
        const [apps, savedApps] = await Promise.all([
          getInstalledApps(),
          getKidsApps(),
        ]);

        setInstalledApps(apps);
        setSelectedApps(savedApps);
      } catch (error) {
        console.error("Could not load Kids Mode settings:", error);
      }
    };

    void loadApps();
  }, []);

  const handleAppChange = async (appId: string, checked: boolean) => {
    const updatedApps = checked
      ? [...selectedApps, appId]
      : selectedApps.filter((id) => id !== appId);

    setSelectedApps(updatedApps);

    try {
      await saveKidsApps(updatedApps);
    } catch (error) {
      console.error("Could not save Kids Mode apps:", error);
    }
  };
  return (
    <div className="kids-settings-overlay">
      <section className="kids-settings">
        <header className="kids-settings-header">
          <h2>Kids-inställningar</h2>
          <button type="button" onClick={onClose}>
            ✕
          </button>
        </header>

        <p>Välj vilka appar som ska visas i Kids Mode.</p>

        <div className="kids-settings-apps">
          {installedApps.map((app) => (
            <label key={app.packageName}>
              <input
                type="checkbox"
                checked={selectedApps.includes(app.packageName)}
                onChange={(event) =>
                  void handleAppChange(app.packageName, event.target.checked)
                }
              />
              {app.name}
            </label>
          ))}

          {nativeApps.map((app) => (
            <label key={app.id}>
              <input
                type="checkbox"
                checked={selectedApps.includes(app.id)}
                onChange={(event) =>
                  void handleAppChange(app.id, event.target.checked)
                }
              />
              {app.name}
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
