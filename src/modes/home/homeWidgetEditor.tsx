import type { InstalledApp } from "../../services/appLauncher";

import type {
  WidgetSize,
  WidgetColor,
} from "../../services/homeWidgetSettings";

// --------------------------------------------------
// Types
// --------------------------------------------------

type HomeWidgetEditorProps = {
  app: InstalledApp;
  size: WidgetSize;
  color: WidgetColor;
  colorOptions: { value: WidgetColor; label: string }[];
  onClose: () => void;
  onSave: (size: WidgetSize, color: WidgetColor) => void;
  onSizeChange: (size: WidgetSize) => void;
  onColorChange: (color: WidgetColor) => void;
};

// --------------------------------------------------
// Component
// --------------------------------------------------

function HomeWidgetEditor({
  app,
  size,
  color,
  colorOptions,
  onClose,
  onSave,
  onSizeChange,
  onColorChange,
}: HomeWidgetEditorProps) {
  return (
    <div
      className="widget-editor-backdrop"
      onClick={onClose}
    >
      <div
        className="widget-editor"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="widget-editor-header">
          <div>
            <span className="widget-editor-eyebrow">
              ANPASSA WIDGET
            </span>
            <h2>{app.name}</h2>
          </div>

          <button
            type="button"
            className="widget-editor-close"
            onClick={onClose}
            aria-label="Stäng"
          >
            ×
          </button>
        </div>

        <div className="widget-editor-section">
          <h3>Storlek</h3>

          <div className="widget-size-options">
            {(
              [
                { value: "small", label: "Liten" },
                { value: "medium", label: "Mellan" },
                { value: "large", label: "Stor" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                className={size === option.value ? "selected" : ""}
                onClick={() => onSizeChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="widget-editor-section">
          <h3>Färg</h3>

          <div className="widget-color-options">
            {colorOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`widget-color-choice widget-color-${option.value} ${
                  color === option.value ? "selected" : ""
                }`}
                onClick={() => onColorChange(option.value)}
                aria-label={option.label}
                title={option.label}
              />
            ))}
          </div>

          <p className="widget-color-label">
            {colorOptions.find((option) => option.value === color)?.label}
          </p>
        </div>

        <button
          type="button"
          className="widget-editor-save"
          onClick={() => onSave(size, color)}
        >
          Spara ändringar
        </button>
      </div>
    </div>
  );
}

export default HomeWidgetEditor;