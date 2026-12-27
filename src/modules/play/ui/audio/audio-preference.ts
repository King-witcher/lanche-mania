"use client";

import { type BrowserStore, browserStore, useBrowserValue } from "../kit/browser-store";

export type AudioPreference = { store: BrowserStore; read: () => boolean; write: (enabled: boolean) => void };

const isOn = (stored: string | null | undefined) => stored !== "off";

/** Something the player hears, on by default and remembered per browser. */
function audioPreference(name: "music" | "effects"): AudioPreference {
  const store = browserStore(`lanche-mania:${name}`);
  return { store, read: () => isOn(store.read()), write: (enabled) => store.write(enabled ? "on" : "off") };
}

export const musicPreference = audioPreference("music");
export const effectsPreference = audioPreference("effects");

export const useAudioPreference = ({ store }: AudioPreference): boolean => isOn(useBrowserValue(store));
