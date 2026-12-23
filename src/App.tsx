import { useEffect, useState, useRef } from "react";
import type { TouchEvent } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { goBack, type Mode } from "./services/navigation";

import ControlCenter from "./components/layout/controlCenter/controlCenter";

import ModeMenu from "./components/layout/modeMenu";
import HomeMode from "./modes/home/homeMode";
import TabletMode from "./modes/tablet/tabletMode";
import KidsMode from "./modes/kids/kidsMode";

import KidsParentGate from "./modes/kids/components/kidsParentGate/kidsParentGate";
import KidsSettings from "./components/home/kidsSettings";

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
  const [showParentGate, setShowParentGate] = useState(false);
  const [showKidsSettings, setShowKidsSettings] = useState(false);
  const [showControlCenter, setShowControlCenter] = useState(false);
  const panelTouchStart = useRef<number | null>(null);

  const handlePanelTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];

    if (touch) {
      panelTouchStart.current = touch.clientY;
    }
  };

  const handlePanelTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (panelTouchStart.current === null) return;

    const touch = event.changedTouches[0];

    if (!touch) return;

    const distance = touch.clientY - panelTouchStart.current;
    panelTouchStart.current = null;

    if (distance > 60) {
      setShowControlCenter(true);
    }
  };

  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Records where the swipe starts
  // Records where the swipe starts
  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (activeMode !== "home" && activeMode !== "tablet") {
      touchStart.current = null;
      return;
    }

    const target = event.target;

    // Ignore interactive elements and widget drag handles
    if (
      target instanceof Element &&
      target.closest(
        "button, input, textarea, select, a, [data-no-mode-swipe], .widget-drag-handle, .home-watch-drag-handle, .react-resizable-handle, .camera-viewer",
      )
    ) {
      touchStart.current = null;
      return;
    }

    const touch = event.changedTouches[0];

    if (!touch) return;

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
    };
  };

  // Switches between Home and Tablet when swiping vertically
  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (!touchStart.current) return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - touchStart.current.x;
    const deltaY = touch.clientY - touchStart.current.y;

    touchStart.current = null;

    // Require a clear vertical swipe
    if (Math.abs(deltaY) < 70 || Math.abs(deltaY) < Math.abs(deltaX) * 1.3) {
      return;
    }

    // Switch to the opposite mode regardless of swipe direction
    const nextMode: Mode = activeMode === "home" ? "tablet" : "home";

    setActiveMode(nextMode);

    setVisitedModes((current) =>
      current.includes(nextMode) ? current : [...current, nextMode],
    );
  };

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

      // Prevent leaving KidsMode with Android's back button
      if (activeMode === "kids") {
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
            {activeNativeApp.id === "native:homeWatch" && <HomeWatch />}
          </section>
        ) : (
          <>
            {activeMode !== "kids" && (
              <ModeMenu
                activeMode={activeMode}
                onModeChange={(mode) => {
                  setActiveMode(mode);
                  setVisitedModes((current) =>
                    current.includes(mode) ? current : [...current, mode],
                  );
                }}
                onSettingsClick={() => setShowKidsSettings(true)}
              />
            )}

            <section
              className="mode-content"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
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
                  <KidsMode
                    onRequestParentAccess={() => setShowParentGate(true)}
                    onOpenNativeApp={openNativeApp}
                  />
                </div>
              )}
            </section>
          </>
        )}
      </div>
      {activeMode === "kids" && showParentGate && (
        <KidsParentGate
          onSuccess={() => {
            setShowParentGate(false);
            setActiveMode("home");
          }}
          onClose={() => setShowParentGate(false)}
        />
      )}
      {showKidsSettings && (
        <KidsSettings onClose={() => setShowKidsSettings(false)} />
      )}
      <div
  className="notification-swipe-area"
  onTouchStart={handlePanelTouchStart}
  onTouchEnd={handlePanelTouchEnd}
/>

{showControlCenter && (
  <ControlCenter
    onClose={() => setShowControlCenter(false)}
  />
)}
    </main>
  );
}

export default App;
