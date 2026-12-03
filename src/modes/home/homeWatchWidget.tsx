import { memo, type PointerEvent, type TouchEvent } from "react";

import type { HomeWatchCamera } from "../../services/cameraService";
import CameraViewer from "../../apps/homeWatch/cameraViewer";

import "./homeWatchWidget.css";

type HomeWatchWidgetProps = {
  camera: HomeWatchCamera;
  onOpen: () => void;
};

function HomeWatchWidget({ camera, onOpen }: HomeWatchWidgetProps) {
  return (
    <section className="home-watch-widget">
      <header
        className="home-watch-widget-header home-watch-drag-handle"
        onPointerDownCapture={(event: PointerEvent<HTMLElement>) => {
          console.log("HOMEWATCH POINTER CAPTURE:", event.pointerType);
        }}
        onTouchStartCapture={(_event: TouchEvent<HTMLElement>) => {
          console.log("HOMEWATCH TOUCH CAPTURE");
        }}
      >
        <span>{camera.name}</span>
        <span className="home-watch-widget-label">HOMEWATCH</span>
      </header>

      <div
        className="home-watch-widget-viewer"
        role="button"
        tabIndex={0}
        aria-label={`Öppna livebild från ${camera.name}`}
        onClick={(event) => {
          // Ignore clicks on the reconnect button
          if ((event.target as HTMLElement).closest("button")) return;

          onOpen();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen();
          }
        }}
      >
        <CameraViewer camera={camera} />
      </div>
    </section>
  );
}

export default memo(HomeWatchWidget);
