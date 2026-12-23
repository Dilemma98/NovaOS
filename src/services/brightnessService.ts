
import { registerPlugin } from "@capacitor/core";

interface BrightnessPlugin {
  hasPermission(): Promise<{ granted: boolean }>;

  openPermissionSettings(): Promise<void>;

  getBrightness(): Promise<{ brightness: number }>;

  setBrightness(options: { brightness: number }): Promise<void>;
}

const Brightness = registerPlugin<BrightnessPlugin>("Brightness");

export async function hasBrightnessPermission(): Promise<boolean> {
  const result = await Brightness.hasPermission();
  return result.granted;
}

export async function openBrightnessPermissionSettings(): Promise<void> {
  await Brightness.openPermissionSettings();
}

export async function getScreenBrightness(): Promise<number> {
  const result = await Brightness.getBrightness();
  return result.brightness;
}

export async function setScreenBrightness(
  brightness: number
): Promise<void> {
  await Brightness.setBrightness({ brightness });
}
