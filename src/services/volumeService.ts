
import { registerPlugin } from "@capacitor/core";

interface VolumePlugin {
  getVolume(): Promise<{ volume: number }>;

  setVolume(options: { volume: number }): Promise<void>;
}

const Volume = registerPlugin<VolumePlugin>("Volume");

export async function getMediaVolume(): Promise<number> {
  const result = await Volume.getVolume();
  return result.volume;
}

export async function setMediaVolume(volume: number): Promise<void> {
  await Volume.setVolume({ volume });
}
