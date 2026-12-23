import { useEffect, useState } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import type { PluginListenerHandle } from "@capacitor/core";
import "./controlCenter.css";

// Import icons
import { Wifi, Bluetooth, Volume2, VolumeX, RotateCw, Sun } from "lucide-react";

// Import brightness services
import {
  hasBrightnessPermission,
  openBrightnessPermissionSettings,
  getScreenBrightness,
  setScreenBrightness,
} from "../../../services/brightnessService";

// Import volume services
import {
  getMediaVolume,
  setMediaVolume,
} from "../../../services/volumeService";

export default function QuickSettings() {
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const [volume, setVolume] = useState(50);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState(50);

  const sound = volume > 0;
  const [autoRotate, setAutoRotate] = useState(true);

  const [brightness, setBrightness] = useState(70);
  const [brightnessPermission, setBrightnessPermission] = useState(false);
  const [brightnessError, setBrightnessError] = useState("");

  // Loads current Android brightness and volume
  const refreshSettings = async () => {
    try {
      const granted = await hasBrightnessPermission();
      setBrightnessPermission(granted);

      const currentBrightness = await getScreenBrightness();
      setBrightness(currentBrightness);

      const currentVolume = await getMediaVolume();
      setVolume(currentVolume);

      if (currentVolume > 0) {
        setLastNonZeroVolume(currentVolume);
      }

      setBrightnessError("");
    } catch (error) {
      console.error("Could not load system settings:", error);
    }
  };

  // Refreshes settings when the component mounts or NovaOS becomes active
  useEffect(() => {
    let isMounted = true;
    let appStateListener: PluginListenerHandle | undefined;

    const refresh = async () => {
      if (!isMounted) return;

      await refreshSettings();
    };

    void refresh();

    void CapacitorApp.addListener("appStateChange", ({ isActive }) => {
      if (isActive) {
        void refresh();
      }
    }).then((listener) => {
      if (isMounted) {
        appStateListener = listener;
      } else {
        void listener.remove();
      }
    });

    return () => {
      isMounted = false;

      if (appStateListener) {
        void appStateListener.remove();
      }
    };
  }, []);

  // Updates the actual Android screen brightness
  const handleBrightnessChange = async (value: number) => {
    setBrightness(value);
    setBrightnessError("");

    try {
      await setScreenBrightness(value);
    } catch (error) {
      console.error("Could not change brightness:", error);
      setBrightnessError("Kunde inte ändra ljusstyrkan.");
    }
  };

  // Opens Android's special permission settings
  const handlePermissionRequest = async () => {
    try {
      await openBrightnessPermissionSettings();
    } catch (error) {
      console.error("Could not open brightness settings:", error);
      setBrightnessError("Kunde inte öppna Android-inställningarna.");
    }
  };

  // Updates the actual Android media volume
  const handleVolumeChange = async (value: number) => {
    setVolume(value);

    if (value > 0) {
      setLastNonZeroVolume(value);
    }

    try {
      await setMediaVolume(value);
    } catch (error) {
      console.error("Could not change volume:", error);
    }
  };

  // Toggles media volume between muted and the previous level
  const toggleSound = () => {
    if (sound) {
      void handleVolumeChange(0);
    } else {
      void handleVolumeChange(lastNonZeroVolume || 50);
    }
  };

  return (
    <section className="quick-settings">
      <div className="quick-settings-header">
        <h3>Snabbinställningar</h3>
      </div>

      <div className="quick-settings-grid">
        <button
          className={`quick-setting ${wifi ? "active" : ""}`}
          onClick={() => setWifi((current) => !current)}
        >
          <Wifi size={21} />
          <span>Wi-Fi</span>
          <small>{wifi ? "På" : "Av"}</small>
        </button>

        <button
          className={`quick-setting ${bluetooth ? "active" : ""}`}
          onClick={() => setBluetooth((current) => !current)}
        >
          <Bluetooth size={21} />
          <span>Bluetooth</span>
          <small>{bluetooth ? "På" : "Av"}</small>
        </button>

        <button
          className={`quick-setting ${sound ? "active" : ""}`}
          onClick={toggleSound}
        >
          {sound ? <Volume2 size={21} /> : <VolumeX size={21} />}
          <span>Ljud</span>
          <small>{sound ? "På" : "Tyst"}</small>
        </button>

        <button
          className={`quick-setting ${autoRotate ? "active" : ""}`}
          onClick={() => setAutoRotate((current) => !current)}
        >
          <RotateCw size={21} />
          <span>Rotation</span>
          <small>{autoRotate ? "Auto" : "Låst"}</small>
        </button>
      </div>

      <div className="brightness-control">
        <div className="brightness-header">
          <div>
            <Sun size={20} />
            <span>Ljusstyrka</span>
          </div>

          <span>{brightness}%</span>
        </div>

        <input
          type="range"
          min="1"
          max="100"
          value={brightness}
          disabled={!brightnessPermission}
          onChange={(event) =>
            void handleBrightnessChange(Number(event.target.value))
          }
          style={{
            background: `linear-gradient(to right, #c59be9 ${brightness}%, #51465a ${brightness}%)`,
          }}
        />

        {!brightnessPermission && (
          <button
            className="brightness-permission-button"
            onClick={() => void handlePermissionRequest()}
          >
            Tillåt ljusstyrning
          </button>
        )}

        {brightnessError && (
          <small className="brightness-error">{brightnessError}</small>
        )}
      </div>
    </section>
  );
}
