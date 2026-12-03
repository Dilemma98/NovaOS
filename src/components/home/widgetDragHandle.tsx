import { Grip } from "lucide-react";

import "./widgetDragHandle.css";

function WidgetDragHandle() {
  return (
    <div
      className="widget-drag-handle"
      aria-label="Flytta widget"
    >
      <Grip size={18} strokeWidth={2} />
    </div>
  );
}

export default WidgetDragHandle;