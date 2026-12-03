import { useEffect, useState } from "react";
import { Network } from "@capacitor/network";
import type { ConnectionStatus } from "@capacitor/network";
import {
  Wifi,
  WifiOff,
  WifiLow,
  WifiHigh,
  Lock,
  RefreshCw,
  X,
} from "lucide-react";

import {
  scanWifiNetworks,
  connectToWifiNetwork,
} from "../../services/wifiScanner";

import type { WifiNetwork } from "../../services/wifiScanner";

import "./wifiStatus.css";

type NetworkInfo = {
  connected: boolean;
  connectionType: string;
};

function WifiStatus() {
  const [network, setNetwork] = useState<NetworkInfo>({
    connected: false,
    connectionType: "unknown",
  });

  const [showWifiPanel, setShowWifiPanel] = useState(false);
  const [wifiNetworks, setWifiNetworks] = useState<WifiNetwork[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [wifiError, setWifiError] = useState<string | null>(null);

  const [selectedNetwork, setSelectedNetwork] = useState<WifiNetwork | null>(
    null,
  );

  const [wifiPassword, setWifiPassword] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState<string | null>(
    null,
  );

  // Opens Android's Wi-Fi settings
  const handleNetworkSelect = (wifi: WifiNetwork) => {
    setWifiError(null);
    setConnectionMessage(null);

    if (wifi.connected) {
      setConnectionMessage("Already connected to this network.");
      return;
    }

    if (wifi.security === "WEP" || wifi.security === "ENTERPRISE") {
      setWifiError("This network security type is not supported yet.");
      return;
    }

    if (wifi.security === "OPEN") {
      void handleConnect(wifi);
      return;
    }

    setSelectedNetwork(wifi);
    setWifiPassword("");
  };

  const handleConnect = async (wifi: WifiNetwork) => {
    if (wifi.security !== "OPEN" && wifiPassword.length < 8) {
      setWifiError("Password must contain at least 8 characters.");
      return;
    }

    setIsConnecting(true);
    setWifiError(null);
    setConnectionMessage(null);

    try {
      const result = await connectToWifiNetwork({
        ssid: wifi.ssid,
        password: wifi.security === "OPEN" ? undefined : wifiPassword,
        security: wifi.security,
      });

      if (result.saved) {
        setConnectionMessage(
          "Network saved. Android will connect when available.",
        );

        setSelectedNetwork(null);
        setWifiPassword("");
        void handleWifiScan();
      } else {
        setConnectionMessage("Network setup was cancelled.");
      }
    } catch (error) {
      console.error("Wi-Fi connection failed:", error);

      setWifiError(
        error instanceof Error
          ? error.message
          : "Could not connect to network.",
      );
    } finally {
      setIsConnecting(false);
    }
  };

  // Automatically hides connection messages
useEffect(() => {
  if (!connectionMessage) return

  const timeout = window.setTimeout(() => {
    setConnectionMessage(null)
  }, 2000)

  return () => window.clearTimeout(timeout)
}, [connectionMessage])

  // Monitors network connection changes
  useEffect(() => {
    let isMounted = true;

    const loadNetwork = async () => {
      try {
        const status = await Network.getStatus();

        if (isMounted) {
          setNetwork({
            connected: status.connected,
            connectionType: status.connectionType,
          });
        }
      } catch (error) {
        console.error("Could not load network status:", error);
      }
    };

    void loadNetwork();

    let removeListener: (() => void) | undefined;

    void Network.addListener(
      "networkStatusChange",
      (status: ConnectionStatus) => {
        if (isMounted) {
          setNetwork({
            connected: status.connected,
            connectionType: status.connectionType,
          });
        }
      },
    ).then((listener) => {
      if (isMounted) {
        removeListener = () => {
          void listener.remove();
        };
      } else {
        void listener.remove();
      }
    });

    return () => {
      isMounted = false;
      removeListener?.();
    };
  }, []);

  // Scans for nearby Wi-Fi networks
  const handleWifiScan = async () => {
    setIsScanning(true);
    setWifiError(null);

    try {
      const networks = await scanWifiNetworks();
      setWifiNetworks(networks);
    } catch (error) {
      console.error("Wi-Fi scan failed:", error);

      setWifiError(
        error instanceof Error ? error.message : "Could not scan for networks.",
      );
    } finally {
      setIsScanning(false);
    }
  };

  // Opens the Wi-Fi panel and starts a scan
  const openWifiPanel = () => {
    setShowWifiPanel(true);
    void handleWifiScan();
  };

  // Selects a Wi-Fi icon based on signal strength
  const getSignalIcon = (signal: number) => {
    if (signal >= -55) {
      return WifiHigh;
    }

    if (signal >= -70) {
      return Wifi;
    }

    return WifiLow;
  };

  return (
    <>
      <button
        className="wifi-status-trigger"
        onClick={openWifiPanel}
        type="button"
      >
        {network.connected ? <Wifi size={20} /> : <WifiOff size={20} />}

        <span>{network.connected ? "Ansluten" : "Offline"}</span>
      </button>

      {showWifiPanel && (
        <div className="wifi-overlay" onClick={() => setShowWifiPanel(false)}>
          <div
            className="wifi-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="wifi-panel-header">
              <div>
                <Wifi size={20} />
                <span>Wi-Fi</span>
              </div>

              <button
                type="button"
                onClick={() => setShowWifiPanel(false)}
                aria-label="Close Wi-Fi panel"
              >
                <X size={20} />
              </button>
            </div>

            <button
              className="wifi-scan-button"
              type="button"
              onClick={() => void handleWifiScan()}
              disabled={isScanning}
            >
              <RefreshCw
                size={16}
                className={isScanning ? "wifi-spinning" : ""}
              />
              {isScanning ? "Searching..." : "Scan again"}
            </button>

            {wifiError && <p className="wifi-error">{wifiError}</p>}
            {connectionMessage && (
  <p className="wifi-connection-message">
    {connectionMessage}
  </p>
)}

            {!isScanning && !wifiError && wifiNetworks.length === 0 && (
              <p className="wifi-empty">No networks found.</p>
            )}

            <div className="wifi-network-list">
              {wifiNetworks
                .filter((wifi, index, networks) => {
                  if (!wifi.connected) return true;

                  // Behåll bara den första förekomsten av det anslutna nätverket
                  return networks.findIndex((item) => item.connected) === index;
                })
                .map((wifi) => {
                  const SignalIcon = getSignalIcon(wifi.signal);

                  return (
                    <button
                      className={`wifi-network-item ${
                        wifi.connected ? "wifi-network-connected" : ""
                      }`}
                      key={`${wifi.ssid}-${wifi.frequency}`}
                      type="button"
                      onClick={() => handleNetworkSelect(wifi)}
                    >
                      <SignalIcon size={20} />

                      <div className="wifi-network-info">
                        <span>{wifi.ssid}</span>
                        {wifi.connected && (
                          <small className="wifi-connected-label">
                            Ansluten
                          </small>
                        )}
                      </div>

                      {wifi.secure && (
                        <Lock size={15} className="wifi-lock-icon" />
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
          {selectedNetwork && (
            <div
              className="wifi-password-overlay"
              onClick={() => setSelectedNetwork(null)}
            >
              <div
                className="wifi-password-modal"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="wifi-password-header">
                  <div>
                    <Wifi size={20} />
                    <span>Anslut till {selectedNetwork.ssid}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedNetwork(null)}
                    aria-label="Close password dialog"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void handleConnect(selectedNetwork);
                  }}
                >
                  <label htmlFor="wifi-password">Lösenord</label>

                  <input
                    id="wifi-password"
                    type="password"
                    value={wifiPassword}
                    onChange={(event) => setWifiPassword(event.target.value)}
                    placeholder="Enter Wi-Fi password"
                    autoComplete="current-password"
                    autoFocus
                  />

                  {wifiError && <p className="wifi-error">{wifiError}</p>}

                  <div className="wifi-password-actions">
                    <button
                      type="button"
                      onClick={() => setSelectedNetwork(null)}
                      disabled={isConnecting}
                    >
                        Avbryt
                    </button>

                    <button
                      type="submit"
                      disabled={isConnecting || wifiPassword.length < 8}
                    >
                      {isConnecting ? "Ansluter..." : "Anslut"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default WifiStatus;
