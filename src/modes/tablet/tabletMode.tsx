import { memo, useEffect, useState } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import type { PluginListenerHandle } from "@capacitor/core";
import {
  getInstalledApps,
  openApp,
  refreshInstalledApps,
  addInstalledAppsChangedListener,
} from "../../services/appLauncher";
import {
  getFavoriteApps,
  addFavoriteApp,
  removeFavoriteApp,
} from "../../services/appFavorites";
import { nativeApps } from "../../services/nativeApps";
import { mapAndroidApp, mapNativeApp } from "../../services/appTypes";
import type { NovaApp } from "../../services/appTypes";
import AppIcon from "../../components/apps/appIcon";

import "./tabletMode.css";

type TabletModeProps = {
  onOpenNativeApp: (appId: string) => void;
};

function TabletMode({ onOpenNativeApp }: TabletModeProps) {
  const [launchingApp, setLaunchingApp] = useState<string | null>(null);
  const [apps, setApps] = useState<NovaApp[]>([]);
  const [favoriteApps, setFavoriteApps] = useState<string[]>([]);

  // Loads Android apps, native NovaOS apps and favorites
  useEffect(() => {
    let isMounted = true;

    const loadApps = async () => {
      try {
        const installedApps = await getInstalledApps();

        if (isMounted) {
          setApps([
            ...installedApps.map(mapAndroidApp),
            ...nativeApps.map(mapNativeApp),
          ]);
        }
      } catch (error) {
        console.error("App library error:", error);
      }

      try {
        const favorites = await getFavoriteApps();

        if (isMounted) {
          setFavoriteApps(favorites);
        }
      } catch (error) {
        console.error("Favorite loading error:", error);
      }
    };

    void loadApps();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refreshes the app library when Android apps change
  useEffect(() => {
    let isMounted = true;
    let listenerHandle: PluginListenerHandle | undefined;

    const setupListener = async () => {
      listenerHandle = await addInstalledAppsChangedListener(async () => {
        console.log("NOVAOS_APPS: JavaScript received installedAppsChanged");
        refreshInstalledApps();

        try {
          const installedApps = await getInstalledApps();

          if (isMounted) {
            setApps([
              ...installedApps.map(mapAndroidApp),
              ...nativeApps.map(mapNativeApp),
            ]);
          }
        } catch (error) {
          console.error("Could not refresh app library:", error);
        }
      });

      if (!isMounted) {
        await listenerHandle.remove();
      }
    };

    void setupListener();

    return () => {
      isMounted = false;
      void listenerHandle?.remove();
    };
  }, []);

  // Resets the launch animation when NovaOS becomes active again
  useEffect(() => {
    let isMounted = true;

    const setupListener = async () => {
      const listener = await CapacitorApp.addListener(
        "appStateChange",
        ({ isActive }) => {
          if (isActive) {
            setLaunchingApp(null);
          }
        },
      );

      if (!isMounted) {
        await listener.remove();
      }
    };

    void setupListener();

    return () => {
      isMounted = false;
    };
  }, []);

  // Opens an Android app or a native NovaOS app
  const handleOpenApp = async (app: NovaApp) => {
    setLaunchingApp(app.id);

    await new Promise((resolve) => setTimeout(resolve, 450));

    try {
      if (app.type === "android" && app.packageName) {
        await openApp(app.packageName);
      } else if (app.type === "native") {
        onOpenNativeApp(app.id);
        setLaunchingApp(null);
      }
    } catch (error) {
      console.error("Could not open app:", error);
      setLaunchingApp(null);
    }
  };

  // Adds or removes an app from favorites
  const handleToggleFavorite = async (appId: string) => {
    const isFavorite = favoriteApps.includes(appId);

    try {
      if (isFavorite) {
        await removeFavoriteApp(appId);

        setFavoriteApps((current) =>
          current.filter((favorite) => favorite !== appId),
        );
      } else {
        await addFavoriteApp(appId);

        setFavoriteApps((current) => [...current, appId]);
      }
    } catch (error) {
      console.error("Could not update favorites:", error);
    }
  };

  return (
    <section className="tablet-mode">
      <div className={`app-library ${launchingApp ? "launching" : ""}`}>
        {apps
  .filter((app) => app.name !== "novaos")
  .sort((a, b) => a.name.localeCompare(b.name, "sv"))
  .map((app) => (
    <AppIcon
      key={app.id}
      app={app}
      size="medium"
      onOpen={() => handleOpenApp(app)}
      isFavorite={favoriteApps.includes(app.id)}
      onToggleFavorite={() => handleToggleFavorite(app.id)}
    />
  ))}
      </div>
    </section>
  );
}

export default memo(TabletMode);
