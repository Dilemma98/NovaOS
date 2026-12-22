
import {
  Globe,
  Camera,
  Settings,
  CalendarDays,
  Images,
  MessageCircle,
  Mail,
  Play,
  AppWindow,
  Mic,
  ShoppingBag,
  Cloud,
  MapPinned,
  Video,
  Calculator,
  ContactRound,
  Clock,
  Tv,
  Clapperboard,
  Radar,
  Folder,
  Palette,
  Sparkles,
  Wheat,
  Grid3X3,
  UsersRound,
  BookOpen,
  Baby,
  Pencil,
  type LucideIcon,
} from "lucide-react";

import WidgetDragHandle from "./widgetDragHandle";
import { useRef } from "react";

import type { InstalledApp } from "../../services/appLauncher";
import type {
  WidgetSize,
  WidgetColor,
} from "../../services/homeWidgetSettings";

import "./homeAppWidget.css";

type HomeAppWidgetProps = {
  app: InstalledApp;
  size: WidgetSize;
  color: WidgetColor;
  onOpen: () => void;
  onEdit: () => void;
};

// Custom icons for apps without an Android icon.
const appIcons: Record<string, LucideIcon> = {
  "com.android.chrome": Globe,
  "com.android.settings": Settings,
  "com.android.soundrecorder": Mic,
  "com.android.vending": ShoppingBag,
  "com.google.android.apps.docs": Cloud,
  "com.google.android.apps.maps": MapPinned,
  "com.google.android.apps.photos": Images,
  "com.google.android.apps.tachyon": Video,
  "com.google.android.calculator": Calculator,
  "com.google.android.calendar": CalendarDays,
  "com.google.android.contacts": ContactRound,
  "com.google.android.deskclock": Clock,
  "com.google.android.gm": Mail,
  "com.google.android.videos": Tv,
  "com.google.android.youtube": Play,
  "com.mediatek.camera": Camera,
  "com.microsoft.office.outlook": Mail,
  "com.wbd.stream": Clapperboard,
  "com.disney.disneyplus": Sparkles,
  "org.mozilla.firefox": Globe,
  "se.svt.android.svtplay": Play,
  "se.tv4.tv4playtab": Play,
  "com.google.android.apps.adm": Radar,
  "com.google.android.apps.nbu.files": Folder,
  "com.adsk.sketchbook": Pencil,
  "com.oakever.zencolor": Palette,
  "com.supercell.hayday": Wheat,
  "in.playsimple.wordsearch": Grid3X3,
  "com.facebook.orca": MessageCircle,
  "org.chromium.webapk.aaea995c70b23c490_v2": UsersRound,
  "org.chromium.webapk.a6a049e197136e99d_v2": Baby,
  "se.wang.polyglutt_sv": BookOpen,
};

function HomeAppWidget({
  app,
  size,
  color,
  onOpen,
  onEdit,
}: HomeAppWidgetProps) {
  const Icon = appIcons[app.packageName] ?? AppWindow;

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPosition = useRef<{ x: number; y: number } | null>(null);
  const didLongPress = useRef(false);
  const pointerMoved = useRef(false);

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    touchStartPosition.current = {
      x: event.clientX,
      y: event.clientY,
    };

    didLongPress.current = false;
    pointerMoved.current = false;

    cancelLongPress();

    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true;
      onEdit();
      longPressTimer.current = null;
    }, 600);
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (!touchStartPosition.current) return;

    const deltaX = Math.abs(
      event.clientX - touchStartPosition.current.x,
    );

    const deltaY = Math.abs(
      event.clientY - touchStartPosition.current.y,
    );

    if (deltaX > 10 || deltaY > 10) {
      pointerMoved.current = true;
      cancelLongPress();
    }
  };

  const handlePointerUp = () => {
    cancelLongPress();

    // Open the app only for a normal tap, not a drag or long press.
    if (!pointerMoved.current && !didLongPress.current) {
      onOpen();
    }

    touchStartPosition.current = null;
    didLongPress.current = false;
    pointerMoved.current = false;
  };

  const handlePointerCancel = () => {
    cancelLongPress();
    touchStartPosition.current = null;
    didLongPress.current = false;
    pointerMoved.current = false;
  };

  return (
    <div className="home-app-widget-wrapper">
      <WidgetDragHandle />

      <button
        type="button"
        className={`home-app-widget widget-${size} widget-color-${color}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onContextMenu={(event) => {
          event.preventDefault();
          onEdit();
        }}
      >
        {app.icon ? (
          <img
            src={`data:image/png;base64,${app.icon}`}
            alt=""
            className="home-widget-icon home-widget-icon-image"
          />
        ) : (
          <Icon
            className="home-widget-icon"
            strokeWidth={1.6}
          />
        )}

        <span className="home-widget-name">{app.name}</span>
      </button>
    </div>
  );
}

export default HomeAppWidget;
