import {
  Globe,
  Camera,
  Settings,
  Images,
  Play,
  AppWindow,
  Palette,
  Wheat,
  BookOpen,
  Baby,
  Sparkles,
  Video,
  type LucideIcon,
} from "lucide-react";

import type { InstalledApp } from "../../services/appLauncher";
import type { NovaApp } from "../../services/appTypes";

import "./kidsIcon.css";

type KidsIconProps = {
  app: InstalledApp | NovaApp;
  onOpen: () => void;
};

const kidsAppIcons: Record<string, LucideIcon> = {
  "com.android.chrome": Globe,
  "com.android.settings": Settings,
  "com.google.android.apps.photos": Images,
  "se.svt.android.svtplay": Play,
  "com.mediatek.camera": Camera,
  "com.disney.disneyplus": Sparkles,
  "com.adsk.sketchbook": Palette,
  "com.supercell.hayday": Wheat,
  "se.wang.polyglutt_sv": BookOpen,
  "org.chromium.webapk.a6a049e197136e99d_v2": Baby,
  "se.tv4.tv4playtab": Video,
};

export default function KidsIcon({ app, onOpen }: KidsIconProps) {
  const isInstalledApp = "packageName" in app;

  const Icon = isInstalledApp
    ? (kidsAppIcons[app.packageName ?? ""] ?? AppWindow)
    : (app.icon ?? AppWindow);

  return (
    <button className="kids-icon-card" onClick={onOpen} type="button">
      <div className="kids-icon-surface">
        <Icon className="kids-icon-symbol" size={56} strokeWidth={2} />
      </div>

      <span className="kids-icon-name">{app.name}</span>
    </button>
  );
}
