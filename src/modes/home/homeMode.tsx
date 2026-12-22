import { memo, useEffect, useState } from "react";
import { useContainerWidth } from "react-grid-layout";
import { Baby } from "lucide-react";

import {
  getHomeWidgetLayout,
  saveHomeWidgetLayout,
  type HomeWidgetPosition,
} from "../../services/homeWidgetLayout";

import {
  getInstalledApps,
  openApp,
  type InstalledApp,
} from "../../services/appLauncher";

import { getFavoriteApps } from "../../services/appFavorites";

import {
  getHomeWidgetSettings,
  saveHomeWidgetSettings,
  type HomeWidgetSettings,
  type WidgetSize,
  type WidgetColor,
} from "../../services/homeWidgetSettings";

import HomeWidgetEditor from "./homeWidgetEditor";
import HomeWidgets from "./homeWidgets";
import {
  getCameras,
  getHomeWidgetCameras,
  type HomeWatchCamera,
} from "../../services/cameraService";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./homeMode.css";
import CameraOverlay from "../../apps/homeWatch/cameraOverlay";

// --------------------------------------------------
// Types
// --------------------------------------------------

type HomeModeProps = {
  isActive: boolean;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const colorOptions: { value: WidgetColor; label: string }[] = [
  { value: "purple", label: "Lila" },
  { value: "violet", label: "Violett" },
  { value: "indigo", label: "Indigo" },
  { value: "blue", label: "Blå" },
  { value: "sky", label: "Himmelsblå" },
  { value: "cyan", label: "Turkos" },
  { value: "teal", label: "Blågrön" },
  { value: "emerald", label: "Smaragd" },
  { value: "green", label: "Grön" },
  { value: "lime", label: "Limegrön" },
  { value: "yellow", label: "Gul" },
  { value: "amber", label: "Bärnsten" },
  { value: "orange", label: "Orange" },
  { value: "red", label: "Röd" },
  { value: "rose", label: "Rosé" },
  { value: "pink", label: "Rosa" },
  { value: "fuchsia", label: "Fuchsia" },
  { value: "brown", label: "Brun" },
  { value: "slate", label: "Skiffergrå" },
  { value: "neutral", label: "Neutral" },
];

function HomeMode({ isActive }: HomeModeProps) {
  const { width, containerRef, mounted } = useContainerWidth();
  const [stableWidth, setStableWidth] = useState(0);

  useEffect(() => {
    if (width > 0) {
      setStableWidth(width);
    }
  }, [width]);

  const [layout, setLayout] = useState<HomeWidgetPosition[]>([]);
  const [layoutLoaded, setLayoutLoaded] = useState(false);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);

  const [favoriteApps, setFavoriteApps] = useState<InstalledApp[]>([]);

  const [widgetSettings, setWidgetSettings] = useState<
    Record<string, HomeWidgetSettings>
  >({});
  const [homeCameras, setHomeCameras] = useState<HomeWatchCamera[]>([]);
  const [expandedCamera, setExpandedCamera] = useState<HomeWatchCamera | null>(
    null,
  );
  const [editingApp, setEditingApp] = useState<InstalledApp | null>(null);

  const editingSettings = editingApp
    ? (widgetSettings[editingApp.packageName] ?? {
        size: "medium" as WidgetSize,
        color: "purple" as WidgetColor,
      })
    : null;

  useEffect(() => {
    const loadLayout = async () => {
      const savedLayout = await getHomeWidgetLayout();

      console.log("SAVED HOME LAYOUT:", JSON.stringify(savedLayout));
      console.log("GRID WIDTH:", width);

      if (savedLayout) {
        const repairedLayout = savedLayout.map((item) => {
          switch (item.i) {
            case "clock":
              return { ...item, x: 0, y: 0, w: 5, h: 6 };

            case "calendar":
              return { ...item, x: 0, y: 6, w: 5, h: 9 };

            case "weather":
              return { ...item, x: 5, y: 0, w: 4, h: 7 };

            default:
              return item;
          }
        });

        setLayout(repairedLayout);
        await saveHomeWidgetLayout(repairedLayout);
      }

      setLayoutLoaded(true);
    };

    void loadLayout();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadFavorites = async () => {
      if (!isActive) return;

      try {
        const installedApps = await getInstalledApps();
        const favorites = await getFavoriteApps();
        const settings = await getHomeWidgetSettings();
        const cameras = await getCameras();
        const selectedCameraIds = await getHomeWidgetCameras();

        const selectedCameras = cameras.filter((camera: any) =>
          selectedCameraIds.includes(camera.id),
        );

        const favoriteInstalledApps = installedApps.filter((app) =>
          favorites.includes(app.packageName),
        );

        if (isMounted) {
          setFavoriteApps(favoriteInstalledApps);
          setWidgetSettings(settings);
          setHomeCameras(selectedCameras);
        }
      } catch (error) {
        console.error("Could not load home favorites:", error);
      } finally {
        if (isMounted) {
          setFavoritesLoaded(true);
        }
      }
    };

    void loadFavorites();

    return () => {
      isMounted = false;
    };
  }, [isActive]);

  const handleLayoutChange = (newLayout: readonly HomeWidgetPosition[]) => {
    console.log("");
    console.log("========== HOME LAYOUT DEBUG ==========");
    console.log("Layout loaded:", layoutLoaded);
    console.log("New layout:", JSON.stringify(newLayout, null, 2));

    const cameraLayout = newLayout.filter((item) =>
      item.i.startsWith("camera-"),
    );

    console.log("Camera widget layout:", JSON.stringify(cameraLayout, null, 2));

    if (!layoutLoaded) {
      console.log("Layout not loaded yet. Skipping save.");
      console.log("=======================================");
      return;
    }

    const updatedLayout = [...newLayout];

    setLayout(updatedLayout);

    void saveHomeWidgetLayout(updatedLayout)
      .then(() => {
        console.log("Layout successfully saved.");
      })
      .catch((error: unknown) => {
        console.error("Could not save layout:", error);
      });

    console.log("=======================================");
  };

  const handleOpenApp = async (packageName: string) => {
    try {
      console.log("Home: opening", packageName);

      // Wait for the launch animation before opening the app
      await new Promise<void>((resolve) => setTimeout(resolve, 450));

      await openApp(packageName);
    } catch (error) {
      console.error("Home: could not open app:", error);
    }
  };

  const handleSaveSettings = async (size: WidgetSize, color: WidgetColor) => {
    if (!editingApp) return;

    const settings: HomeWidgetSettings = { size, color };

    try {
      await saveHomeWidgetSettings(editingApp.packageName, settings);

      setWidgetSettings((current) => ({
        ...current,
        [editingApp.packageName]: settings,
      }));

      setEditingApp(null);
    } catch (error) {
      console.error("Could not save widget settings:", error);
    }
  };

  return (
    <section className="home-mode">
      <div className="home-grid-container" ref={containerRef}>
        {mounted && stableWidth > 0 && layoutLoaded && favoritesLoaded && (
          <HomeWidgets
            width={stableWidth}
            layout={layout}
            favoriteApps={favoriteApps}
            homeCameras={homeCameras}
            widgetSettings={widgetSettings}
            onLayoutChange={handleLayoutChange}
            onOpenApp={(packageName) => void handleOpenApp(packageName)}
            onEditApp={setEditingApp}
            onOpenCamera={setExpandedCamera}
          />
        )}
      </div>

      {editingApp && editingSettings && (
        <HomeWidgetEditor
          app={editingApp}
          size={editingSettings.size}
          color={editingSettings.color}
          colorOptions={colorOptions}
          onClose={() => setEditingApp(null)}
          onSave={(size, color) => void handleSaveSettings(size, color)}
          onSizeChange={(size) =>
            setWidgetSettings((current) => ({
              ...current,
              [editingApp.packageName]: {
                ...editingSettings,
                size,
              },
            }))
          }
          onColorChange={(color) =>
            setWidgetSettings((current) => ({
              ...current,
              [editingApp.packageName]: {
                ...editingSettings,
                color,
              },
            }))
          }
        />
      )}
      {expandedCamera && (
        <CameraOverlay
          camera={expandedCamera}
          onClose={() => setExpandedCamera(null)}
        />
      )}
    </section>
  );
}

export default memo(HomeMode);
