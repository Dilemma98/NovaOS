import {
  Globe,
  Camera,
  Settings,
  CalendarDays,
  Images,
  //   Phone,
  MessageCircle,
  Mail,
  //   Music2,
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
  //   Paintbrush,
  Wheat,
  Grid3X3,
  UsersRound,
  BookOpen,
  Baby,
  Pencil,
  Star,
  type LucideIcon,
} from "lucide-react";

import type { InstalledApp } from "../../services/appLauncher";
import type { NovaApp } from "../../services/appTypes";
import "./appIcon.css";

type AppIconProps = {
  app: InstalledApp | NovaApp;
  onOpen: () => void;
  size?: "small" | "medium" | "large";
  variant?: "default" | "kids";
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
};

// Maps installed Android apps to NovaOS icons
const appIcons: Record<string, LucideIcon> = {
  // Google and Android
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

  // Camera
  "com.mediatek.camera": Camera,

  // Microsoft
  "com.microsoft.office.outlook": Mail,

  // Entertainment
  "com.wbd.stream": Clapperboard,
  "com.disney.disneyplus": Sparkles,
  "org.mozilla.firefox": Globe,
  "se.svt.android.svtplay": Play,
  "se.tv4.tv4playtab": Play,

  // Google utilities
  "com.google.android.apps.adm": Radar,
  "com.google.android.apps.nbu.files": Folder,

  // Creativity
  "com.adsk.sketchbook": Pencil,
  "com.oakever.zencolor": Palette,

  // Games
  "com.supercell.hayday": Wheat,
  "in.playsimple.wordsearch": Grid3X3,

  // Social
  "com.facebook.orca": MessageCircle,

  // NovaOS web apps
  "org.chromium.webapk.aaea995c70b23c490_v2": UsersRound,
  "org.chromium.webapk.a6a049e197136e99d_v2": Baby,

  // Children's reading app
  "se.wang.polyglutt_sv": BookOpen,
};


function AppIcon({
  app,
  onOpen,
  size = "medium",
  variant = "default",
  isFavorite = false,
  onToggleFavorite,
}: AppIconProps) {
  const packageName = "packageName" in app ? app.packageName : undefined;

  const nativeIcon = "icon" in app ? app.icon : undefined;

  const isImage = typeof nativeIcon === "string";

  const Icon = !isImage
    ? nativeIcon ?? appIcons[packageName ?? ""] ?? AppWindow
    : null;

  return (
    <div className={`app-icon-wrapper app-icon-${size} app-icon-${variant}`}>
      <button className="app-icon-card" onClick={onOpen} type="button">
        <div className="app-icon-surface">
          {isImage ? (
            <img
              className="app-icon-image"
              src={nativeIcon}
              alt={`${app.name} ikon`}
            />
          ) : Icon ? (
            <Icon className="app-icon-symbol" size={38} strokeWidth={1.6} />
          ) : null}
        </div>

        <span className="app-icon-name">{app.name}</span>
      </button>

      {onToggleFavorite && (
        <button
          className={`app-favorite-button ${isFavorite ? "active" : ""}`}
          onClick={onToggleFavorite}
          type="button"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star size={19} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      )}
    </div>
  );
}


export default AppIcon;
