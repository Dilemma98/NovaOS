import { memo, useEffect, useState } from "react";
import {
  Camera,
  Plus,
  X,
  Save,
  Pencil,
  Check,
  House,
  Trash2,
} from "lucide-react";
import {
  getCameras,
  saveCamera,
  deleteCamera,
  getHomeWidgetCameras,
  saveHomeWidgetCameras,
  type HomeWatchCamera,
} from "../../services/cameraService";
import CameraViewer from "./cameraViewer";
import CameraOverlay from "./cameraOverlay";

import "./homeWatch.css";

const ADDRESS_PREFIX = "http://";

function HomeWatch() {
  const [cameras, setCameras] = useState<HomeWatchCamera[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isAddingCamera, setIsAddingCamera] = useState(false);
  const [cameraName, setCameraName] = useState("");
  const [cameraAddress, setCameraAddress] = useState(ADDRESS_PREFIX);
  const [isSaving, setIsSaving] = useState(false);
  const [editingCameraId, setEditingCameraId] = useState<string | null>(null);
  const [editedCameraName, setEditedCameraName] = useState("");
  const [selectedCamera, setSelectedCamera] = useState<HomeWatchCamera | null>(
    null,
  );
  const [homeWidgetCameras, setHomeWidgetCameras] = useState<string[]>([]);
  const [cameraToDelete, setCameraToDelete] = useState<HomeWatchCamera | null>(
    null,
  );

  useEffect(() => {
    const loadCameras = async () => {
      try {
        const savedCameras = await getCameras();
        setCameras(savedCameras);

        const selectedCameras = await getHomeWidgetCameras();
        setHomeWidgetCameras(selectedCameras);
      } catch (error) {
        console.error("Could not load HomeWatch cameras:", error);
      } finally {
        setIsLoading(false);
      }
    };

    void loadCameras();
  }, []);

  const handleSaveCamera = async () => {
    const name = cameraName.trim();
    const address = cameraAddress.trim();

    if (!name || !address || address === ADDRESS_PREFIX) {
      return;
    }

    setIsSaving(true);

    try {
      const newCamera: HomeWatchCamera = {
        id: Date.now().toString(),
        name,
        address,
      };

      await saveCamera(newCamera);

      setCameras((current) => [...current, newCamera]);
      setCameraName("");
      setCameraAddress("");
      setIsAddingCamera(false);
    } catch (error) {
      console.error("Could not save camera:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRenameCamera = async (camera: HomeWatchCamera) => {
    const name = editedCameraName.trim();

    if (!name) return;

    setIsSaving(true);

    try {
      const updatedCamera: HomeWatchCamera = {
        ...camera,
        name,
      };

      await saveCamera(updatedCamera);

      setCameras((current) =>
        current.map((item) => (item.id === camera.id ? updatedCamera : item)),
      );

      if (selectedCamera?.id === camera.id) {
        setSelectedCamera(updatedCamera);
      }

      setEditingCameraId(null);
      setEditedCameraName("");
    } catch (error) {
      console.error("Could not rename camera:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCamera = async (camera: HomeWatchCamera) => {
    setCameraToDelete(camera);

    try {
      await deleteCamera(camera.id);

      const updatedWidgets = homeWidgetCameras.filter((id) => id !== camera.id);
      await saveHomeWidgetCameras(updatedWidgets);

      setHomeWidgetCameras(updatedWidgets);
      setCameras((current) => current.filter((item) => item.id !== camera.id));
    } catch (error) {
      console.error("Could not delete camera:", error);
    }
  };

  const confirmDeleteCamera = async () => {
    if (!cameraToDelete) return;

    await handleDeleteCamera(cameraToDelete);
    setCameraToDelete(null);
  };

  const handleToggleHomeWidget = async (cameraId: string) => {
    const isSelected = homeWidgetCameras.includes(cameraId);

    const updatedCameras = isSelected
      ? homeWidgetCameras.filter((id) => id !== cameraId)
      : [...homeWidgetCameras, cameraId];

    try {
      await saveHomeWidgetCameras(updatedCameras);
      setHomeWidgetCameras(updatedCameras);
    } catch (error) {
      console.error("Could not update HomeWatch widget cameras:", error);
    }
  };

  return (
    <section className="home-watch">
      <header className="home-watch-header">
        <div>
          <span className="home-watch-eyebrow">NOVAOS SECURITY</span>
          <h1>HomeWatch</h1>
          <p>Övervakning av ditt hem</p>
        </div>

        {/* <div className="home-watch-header-actions">
          <button
            className="home-watch-settings"
            type="button"
            aria-label="Settings"
          >
            <Settings size={22} />
          </button>

          <button
            className="home-watch-settings"
            type="button"
            aria-label="Close HomeWatch"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div> */}
      </header>

      <div className="home-watch-overview">
        <div className="home-watch-section-title">
          <div>
            <h2>Kameror</h2>
            <p>Övervaka dina anslutna kameror</p>
          </div>

          <div className="home-watch-section-actions">
            <span className="home-watch-camera-count">
              {cameras.length} {cameras.length === 1 ? "kamera" : "kameror"}
            </span>

            <button
              type="button"
              className="home-watch-add-button"
              onClick={() => setIsAddingCamera(true)}
            >
              <Plus size={18} />
              Lägg till kamera
            </button>
          </div>
        </div>

        {isAddingCamera && (
          <div className="home-watch-modal-backdrop">
            <div
              className="home-watch-form-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-camera-title"
            >
              <div className="home-watch-form-icon">
                <Camera size={24} />
              </div>

              <h2 id="add-camera-title">Lägg till kamera</h2>
              <p className="home-watch-form-description">
                Anslut en kamera till ditt HomeWatch.
              </p>

              <div className="home-watch-form">
                <label htmlFor="camera-name">Kamerans namn</label>
                <input
                  id="camera-name"
                  type="text"
                  placeholder="Exempelvis Vardagsrum"
                  value={cameraName}
                  onChange={(event) => setCameraName(event.target.value)}
                />

                <label htmlFor="camera-address">Kamerans adress</label>
                <input
                  id="camera-address"
                  type="url"
                  placeholder="http://192.168.1.71:8080"
                  value={cameraAddress}
                  onChange={(event) => setCameraAddress(event.target.value)}
                />
              </div>

              <div className="home-watch-form-actions">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setIsAddingCamera(false)}
                >
                  Avbryt
                </button>

                <button
                  type="button"
                  onClick={() => void handleSaveCamera()}
                  disabled={
                    isSaving ||
                    !cameraName.trim() ||
                    !cameraAddress.trim() ||
                    cameraAddress.trim() === ADDRESS_PREFIX
                  }
                >
                  <Save size={17} />
                  {isSaving ? "Sparar..." : "Spara kamera"}
                </button>
              </div>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="home-watch-empty">
            <p>Hämtar kameror...</p>
          </div>
        ) : cameras.length === 0 ? (
          <div className="home-watch-empty">
            <button
              className="home-watch-empty-icon"
              onClick={() => setIsAddingCamera(true)}
            >
              <Camera size={34} strokeWidth={1.5} />
            </button>
            <h3>Inga kameror anslutna</h3>
            <p>Lägg till din första kamera för att börja övervaka ditt hem.</p>
          </div>
        ) : (
          <div className="home-watch-camera-list">
            {cameras.map((camera) => (
              <div
                className="home-watch-camera-card"
                key={camera.id}
                onClick={() => setSelectedCamera(camera)}
              >
                <div className="home-watch-camera-info">
                  {editingCameraId === camera.id ? (
                    <div className="home-watch-rename">
                      <input
                        type="text"
                        value={editedCameraName}
                        onChange={(event) =>
                          setEditedCameraName(event.target.value)
                        }
                        onClick={(event) => event.stopPropagation()}
                        autoFocus
                      />

                      <button
                        type="button"
                        disabled={isSaving || !editedCameraName.trim()}
                        onClick={(event) => {
                          event.stopPropagation();
                          void handleRenameCamera(camera);
                        }}
                        aria-label="Spara namn"
                      >
                        <Check size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setEditingCameraId(null);
                          setEditedCameraName("");
                        }}
                        aria-label="Avbryt"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="home-watch-camera-header">
                      <div className="home-watch-camera-name">
                        <h3>{camera.name}</h3>
                      </div>
                      <div className="home-watch-camera-actions">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setEditingCameraId(camera.id);
                            setEditedCameraName(camera.name);
                          }}
                          aria-label="Ändra kamerans namn"
                          className="home-watch-widget-toggle"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="home-watch-widget-toggle"
                          onClick={(event) => {
                            event.stopPropagation();
                            void handleDeleteCamera(camera);
                          }}
                          aria-label={`Ta bort ${camera.name}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  )}

                  <p>{camera.address}</p>
                </div>

                <button
                  type="button"
                  className={`home-watch-widget-toggle ${
                    homeWidgetCameras.includes(camera.id) ? "active" : ""
                  }`}
                  onClick={(event) => {
                    event.stopPropagation();
                    void handleToggleHomeWidget(camera.id);
                  }}
                  aria-label={
                    homeWidgetCameras.includes(camera.id)
                      ? "Ta bort från Home Mode"
                      : "Visa på Home Mode"
                  }
                  title={
                    homeWidgetCameras.includes(camera.id)
                      ? "Visas på Home Mode"
                      : "Visa på Home Mode"
                  }
                >
                  <House size={18} />
                </button>

                <CameraViewer camera={camera} />
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCamera && (
        <CameraOverlay
          camera={selectedCamera}
          onClose={() => setSelectedCamera(null)}
        />
      )}

      {cameraToDelete && (
        <div className="home-watch-modal-backdrop">
          <div
            className="home-watch-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-camera-title"
            aria-describedby="delete-camera-description"
          >
            <div className="home-watch-delete-icon">
              <Trash2 size={24} />
            </div>

            <h2 id="delete-camera-title">Ta bort kamera?</h2>

            <p id="delete-camera-description">
              Är du säker på att du vill ta bort{" "}
              <strong>{cameraToDelete.name}</strong>? Den här åtgärden går inte
              att ångra.
            </p>

            <div className="home-watch-delete-actions">
              <button type="button" onClick={() => setCameraToDelete(null)}>
                Avbryt
              </button>

              <button
                type="button"
                className="danger"
                onClick={() => void confirmDeleteCamera()}
              >
                <Trash2 size={15} />
                Ta bort
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default memo(HomeWatch);
