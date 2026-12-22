import { useEffect, useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";

import { getInstalledApps, openApp } from "../../services/appLauncher";
import { getKidsApps } from "../../services/kidsSettings";
import { nativeApps } from "../../services/nativeApps";
import {
  mapAndroidApp,
  mapNativeApp,
  type NovaApp,
} from "../../services/appTypes";

import AnalogClock from "./components/analogClock";
import SeasonWindow from "./components/seasonWindow";
import KidsIcon from "../../components/apps/kidsIcon";
import "./kidsMode.css";

type KidsModeProps = {
  onRequestParentAccess: () => void;
  onOpenNativeApp: (appId: string) => void;
};

export default function KidsMode({
  onRequestParentAccess,
  onOpenNativeApp,
}: KidsModeProps) {
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [kidsApps, setKidsApps] = useState<NovaApp[]>([]);
  useEffect(() => {
    const loadKidsApps = async () => {
      try {
        const [installedApps, selectedIds] = await Promise.all([
          getInstalledApps(),
          getKidsApps(),
        ]);

        const allApps = [
          ...installedApps.map(mapAndroidApp),
          ...nativeApps.map(mapNativeApp),
        ];

        const selectedApps = allApps.filter((app) =>
          selectedIds.includes(app.id),
        );

        setKidsApps(selectedApps);
      } catch (error) {
        console.error("Could not load Kids Mode apps:", error);
      }
    };

    void loadKidsApps();
  }, []);

  const handleOpenApp = async (app: NovaApp) => {
    try {
      if (app.type === "android" && app.packageName) {
        await openApp(app.packageName);
      } else if (app.type === "native") {
        onOpenNativeApp(app.id);
      }
    } catch (error) {
      console.error("Could not open Kids Mode app:", error);
    }
  };
  const startHold = () => {
    holdTimer.current = setTimeout(() => {
      onRequestParentAccess();
    }, 3000);
  };

  const cancelHold = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  return (
    <div className="kids-mode">
      <header className="kids-header">
        <AnalogClock />
        <SeasonWindow />
      </header>

      <main className="kids-content">
        {kidsApps.map((app) => (
          <KidsIcon
            key={app.id}
            app={app}
            onOpen={() => void handleOpenApp(app)}
          />
        ))}
      </main>

      <button
        className="kids-parent-button"
        onPointerDown={startHold}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        aria-label="Föräldrakontroll"
      >
        <LockKeyhole size={20} />
      </button>
    </div>
  );
}
