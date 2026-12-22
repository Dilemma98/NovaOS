
import { Preferences } from "@capacitor/preferences";

// Stores the preference key used for Kids Mode apps
const KIDS_APPS_KEY = "novaos-kids-apps";

// Retrieves all selected Kids Mode app IDs
export async function getKidsApps(): Promise<string[]> {
  const { value } = await Preferences.get({
    key: KIDS_APPS_KEY,
  });

  if (!value) {
    return [];
  }

  return JSON.parse(value) as string[];
}

// Saves the selected Kids Mode app IDs
export async function saveKidsApps(appIds: string[]): Promise<void> {
  await Preferences.set({
    key: KIDS_APPS_KEY,
    value: JSON.stringify(appIds),
  });
}
