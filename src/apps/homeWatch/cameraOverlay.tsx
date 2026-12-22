
import { memo, useState } from "react";
import type { HomeWatchCamera } from "../../services/cameraService";
import CameraViewer from "./cameraViewer";
import { createPortal } from "react-dom";

import "./cameraOverlay.css";

type CameraOverlayProps = {
  camera: HomeWatchCamera;
  onClose: () => void;
};

function CameraOverlay({ camera, onClose }: CameraOverlayProps) {
  const [isCameraOnline, setIsCameraOnline] = useState<boolean | null>(null);

return createPortal(
  <div
    className="home-watch-live-overlay"
    onClick={onClose}
  >
    <div className="home-watch-live-header">
      <h2>{camera.name}</h2>

      <span
        className={`home-watch-eyebrow home-watch-live-indicator ${
          isCameraOnline === false ? "offline" : ""
        }`}
      >
        <span className="home-watch-live-dot" />

        {isCameraOnline === null
          ? "CONNECTING"
          : isCameraOnline
            ? "LIVE"
            : "OFFLINE"}
      </span>
    </div>

    <div onClick={(event) => event.stopPropagation()}>
      <CameraViewer
        camera={camera}
        onStatusChange={setIsCameraOnline}
      />
    </div>
  </div>,
  document.body,
);
}

export default memo(CameraOverlay);
