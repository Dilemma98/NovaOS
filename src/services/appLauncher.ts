import { registerPlugin, type PluginListenerHandle } from "@capacitor/core";

// Defines the structure of an installed Android app
export type InstalledApp = {
  name: string;
  packageName: string;
  icon: string;
};

// Defines the native Android plugin
type AppLauncherPlugin = {
  getInstalledApps(): Promise<{
    apps: InstalledApp[];
  }>;

  openApp(options: { packageName: string }): Promise<void>;

  addListener(
    eventName: "installedAppsChanged",
    listenerFunc: () => void,
  ): Promise<PluginListenerHandle>;
};

// Connects TypeScript to the native Android plugin
const AppLauncher = registerPlugin<AppLauncherPlugin>("AppLauncher");

// Stores the app list request so it only runs once
let installedAppsPromise: Promise<InstalledApp[]> | null = null;

// Retrieves and caches installed Android apps
export function getInstalledApps(): Promise<InstalledApp[]> {
  if (!installedAppsPromise) {
    installedAppsPromise = AppLauncher.getInstalledApps()
      .then((result) => result.apps)
      .catch((error: unknown) => {
        installedAppsPromise = null;
        throw error;
      });
  }

  return installedAppsPromise;
}

export function refreshInstalledApps(): void {
  installedAppsPromise = null
}

// Opens an installed Android app
export async function openApp(packageName: string): Promise<void> {
  await AppLauncher.openApp({ packageName });
}

// Listens for changes to installed Android apps
export function addInstalledAppsChangedListener(
  listener: () => void
): Promise<PluginListenerHandle> {
  return AppLauncher.addListener('installedAppsChanged', listener)
}
