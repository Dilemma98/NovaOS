
import { useEffect, useState } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { goBack, type Mode } from "./services/navigation";

import ModeMenu from "./components/layout/modeMenu";
import HomeMode from "./modes/home/homeMode";
import TabletMode from "./modes/tablet/tabletMode";
import SystemStatus from "./components/layout/systemStatus";
import { getInstalledApps } from "./services/appLauncher";
import HomeWatch from "./apps/homeWatch/homeWatch";
import type { NativeApp } from "./services/nativeApps";
import { nativeApps } from "./services/nativeApps";

import "./App.css";

function App() {
  const [activeMode, setActiveMode] = useState<Mode>("home");
  const [visitedModes, setVisitedModes] = useState<Mode[]>(["home"]);
  const [activeNativeApp, setActiveNativeApp] = useState<NativeApp | null>(
    null,
  );

  // Opens a native NovaOS app
  const openNativeApp = (appId: string) => {
    const app = nativeApps.find((item) => item.id === appId);

    if (!app) {
      console.error("Native app not found:", appId);
      return;
    }

    setActiveNativeApp(app);
  };

  // Handles Android's physical back button
  useEffect(() => {
    let isActive = true;
    let removeListener: (() => void) | undefined;

    void CapacitorApp.addListener("backButton", () => {
      // Close an open native app first
      if (activeNativeApp) {
        setActiveNativeApp(null);
        return;
      }

      const previousPage = goBack(activeMode);

      if (previousPage) {
        console.log("NovaOS navigated back to:", previousPage);
      }

      // No previous page means NovaOS stays on its current screen
    }).then((handle) => {
      if (isActive) {
        removeListener = () => {
          void handle.remove();
        };
      } else {
        void handle.remove();
      }
    });

    return () => {
      isActive = false;
      removeListener?.();
    };
  }, [activeMode, activeNativeApp]);

  // Preloads installed apps while NovaOS starts
  useEffect(() => {
    void getInstalledApps().catch((error: unknown) => {
      console.error("Could not preload installed apps:", error);
    });
  }, []);

  return (
    <main className="novaos">
      <div className="app-status">
        <SystemStatus />
      </div>

      <div className="app-content">
        {activeNativeApp ? (
          <section className="native-app-screen">
            {activeNativeApp.id === "native:homeWatch" && (
              <HomeWatch onClose={() => setActiveNativeApp(null)} />
            )}
          </section>
        ) : (
          <>
            <ModeMenu
              activeMode={activeMode}
              onModeChange={(mode) => {
                setActiveMode(mode);
                setVisitedModes((current) =>
                  current.includes(mode) ? current : [...current, mode],
                );
              }}
            />

            <section className="mode-content">
              {visitedModes.includes("home") && (
                <div
                  style={{ display: activeMode === "home" ? "block" : "none" }}
                >
                  <HomeMode isActive={activeMode === "home"} />
                </div>
              )}

              {visitedModes.includes("tablet") && (
                <div
                  style={{
                    display: activeMode === "tablet" ? "block" : "none",
                  }}
                >
                  <TabletMode onOpenNativeApp={openNativeApp} />
                </div>
              )}

              {visitedModes.includes("kids") && (
                <div
                  style={{ display: activeMode === "kids" ? "block" : "none" }}
                >
                  <h2>KidsOS</h2>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default App;
