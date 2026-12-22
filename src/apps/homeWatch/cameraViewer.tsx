
import { memo, useEffect, useRef, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";
import type { HomeWatchCamera } from "../../services/cameraService";
import "./cameraViewer.css";

type CameraViewerProps = {
  camera: HomeWatchCamera
  onStatusChange?: (isOnline: boolean) => void
}

function CameraViewer({ camera, onStatusChange }: CameraViewerProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // Remembers the previous camera status.
  const lastCameraStatus = useRef<boolean | null>(null);

  const baseAddress = camera.address.replace(/\/+$/, "");

  const streamUrl = baseAddress.endsWith("/video")
    ? baseAddress
    : `${baseAddress}/video`;

  // Check whether the camera is responding.
  useEffect(() => {
    let isMounted = true;

    const checkCamera = () => {
      const checkImage = new Image();

      checkImage.onload = () => {
        if (!isMounted) return;

        const wasOffline = lastCameraStatus.current === false;

        lastCameraStatus.current = true;

        setHasError(false);
        onStatusChange?.(true);

        // Restart the video stream when the camera comes back online.
        if (wasOffline) {
          setIsLoading(true);
          setReloadKey((current) => current + 1);
        }
      };

      checkImage.onerror = () => {
        if (!isMounted) return;

        lastCameraStatus.current = false;

        setHasError(true);
        setIsLoading(false);
        onStatusChange?.(false);
      };

      checkImage.src = `${baseAddress}/shot.jpg?t=${Date.now()}`;
    };

    checkCamera();

    const intervalId = window.setInterval(checkCamera, 3000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [baseAddress, onStatusChange]);

  const handleReconnect = () => {
    lastCameraStatus.current = false;
    setHasError(false);
    setIsLoading(true);
    setReloadKey((current) => current + 1);
  };

  return (
    <div className="camera-viewer">
      {!hasError && (
        <img
          key={reloadKey}
          src={`${streamUrl}?reconnect=${reloadKey}`}
          alt={`Livebild från ${camera.name}`}
          onLoad={() => {
            setIsLoading(false);
          }}
          onError={() => {
            lastCameraStatus.current = false;
            setHasError(true);
            setIsLoading(false);
            onStatusChange?.(false);
          }}
        />
      )}

      {isLoading && !hasError && (
        <div className="camera-viewer-overlay">
          Ansluter till kameran...
        </div>
      )}

      {hasError && (
        <div className="camera-viewer-overlay camera-viewer-offline">
          <Camera size={32} strokeWidth={1.5} />
          <span>OFFLINE</span>

          <button
            type="button"
            className="camera-viewer-reconnect"
            onClick={handleReconnect}
          >
            <RefreshCw size={16} />
            Försök igen
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(CameraViewer);
