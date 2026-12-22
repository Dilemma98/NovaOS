import ReactGridLayout from "react-grid-layout";
import { noCompactor } from "react-grid-layout/core";
import { useEffect } from "react";

import type { HomeWidgetPosition } from "../../services/homeWidgetLayout";
import type { InstalledApp } from "../../services/appLauncher";
import type { HomeWidgetSettings } from "../../services/homeWidgetSettings";
import type { HomeWatchCamera } from "../../services/cameraService";

import { getAppGridSize } from "./homeModeHelpers";

import Clock from "../../components/home/clock";
import Weather from "../../components/home/weather";
import Calendar from "../../components/home/calendar";
import HomeAppWidget from "../../components/home/homeAppWidget";
import HomeWatchWidget from "./homeWatchWidget";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

// --------------------------------------------------
// Types
// --------------------------------------------------

type HomeWidgetsProps = {
  width: number;
  layout: HomeWidgetPosition[];
  favoriteApps: InstalledApp[];
  widgetSettings: Record<string, HomeWidgetSettings>;
  homeCameras: HomeWatchCamera[];
  onLayoutChange: (layout: readonly HomeWidgetPosition[]) => void;
  onOpenApp: (packageName: string) => void;
  onEditApp: (app: InstalledApp) => void;
   onOpenCamera: (camera: HomeWatchCamera) => void;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const fixedGridCompactor = {
  ...noCompactor,
  preventCollision: true,
};

const GRID_ROW_HEIGHT = 30;
const GRID_MARGIN_Y = 14;

// --------------------------------------------------
// Component
// --------------------------------------------------

function HomeWidgets({
  width,
  layout,
  favoriteApps,
  widgetSettings,
  homeCameras,
  onLayoutChange,
  onOpenApp,
  onEditApp,
  onOpenCamera,
}: HomeWidgetsProps) {
  useEffect(() => {
  console.log("[NOVAOS GRID DEBUG] Width:", width);
}, [width]);
  const layoutBottom = Math.max(15, ...layout.map((item) => item.y + item.h));

  const favoriteAppsBottom = Math.max(
    15,
    ...favoriteApps.map((app, index) => {
      const settings = widgetSettings[app.packageName] ?? {
        size: "medium" as const,
        color: "purple" as const,
      };

      return 15 + Math.floor(index / 3) * 4 + getAppGridSize(settings.size).h;
    }),
  );

  const cameraStartY = Math.max(layoutBottom, favoriteAppsBottom);

  const gridLayout: HomeWidgetPosition[] = [
    ...layout.map((item) => {
      if (item.i.startsWith("camera-")) {
  return {
    ...item,
    w: 4,
    h: 7,
    isDraggable: true,
    isResizable: false,
  };
}

if (!item.i.startsWith("app-")) return item;

      const packageName = item.i.replace("app-", "");

      const settings = widgetSettings[packageName] ?? {
        size: "medium" as const,
        color: "purple" as const,
      };

      return {
        ...item,
        ...getAppGridSize(settings.size),
      };
    }),

    ...favoriteApps
      .filter(
        (app) => !layout.some((item) => item.i === `app-${app.packageName}`),
      )
      .map((app, index) => {
        const settings = widgetSettings[app.packageName] ?? {
          size: "medium" as const,
          color: "purple" as const,
        };

        return {
          i: `app-${app.packageName}`,
          x: (index % 3) * 4,
          y: 15 + Math.floor(index / 3) * 4,
          ...getAppGridSize(settings.size),
        };
      }),

    ...homeCameras
      .filter(
        (camera) => !layout.some((item) => item.i === `camera-${camera.id}`),
      )
    .map((camera, index) => ({
    i: `camera-${camera.id}`,
    x: (index % 2) * 6,
    y: cameraStartY + Math.floor(index / 2) * 7,
    w: 6,
    h: 7,
    isDraggable: true,
    isResizable: false,
    }))
  ];

  return (
    <ReactGridLayout
      width={width}
      layout={gridLayout}
      onLayoutChange={onLayoutChange}
      compactor={fixedGridCompactor}
      gridConfig={{
        cols: 12,
        rowHeight: GRID_ROW_HEIGHT,
        margin: [14, GRID_MARGIN_Y],
      }}
dragConfig={{
  enabled: true,
  bounded: false,
  threshold: 5,
  handle: ".widget-drag-handle, .home-watch-drag-handle",
  cancel: ".camera-viewer, .react-resizable-handle",
  allowMobileScroll: false,
}}
      resizeConfig={{
        enabled: false,
      }}
    >
      <div key="clock">
        <Clock />
      </div>

      <div key="calendar">
        <Calendar />
      </div>

      <div key="weather">
        <Weather />
      </div>

      {favoriteApps.map((app) => {
        const settings = widgetSettings[app.packageName] ?? {
          size: "medium" as const,
          color: "purple" as const,
        };

        return (
          <div key={`app-${app.packageName}`}>
            <HomeAppWidget
              app={app}
              size={settings.size}
              color={settings.color}
              onOpen={() => onOpenApp(app.packageName)}
              onEdit={() => onEditApp(app)}
            />
          </div>
        );
      })}
{homeCameras.map((camera) => (
  <div key={`camera-${camera.id}`}>
    <HomeWatchWidget
      camera={camera}
      onOpen={() => onOpenCamera(camera)}
    />
  </div>
))}
    </ReactGridLayout>
  );
}

export default HomeWidgets;
