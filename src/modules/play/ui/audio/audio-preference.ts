"use client";

import { useSyncExternalStore } from "react";

export type AudioPreference = { read: () => boolean; write: (enabled: boolean) => void; subscribe: (onChange: () => void) => () => void };

/** Something the player hears, on by default and remembered per browser. */
function audioPreference(name: "music" | "effects"): AudioPreference {
  const storageKey = `lanche-mania:${name}`;
  const changeEvent = `${storageKey}-change`;
  return {
    subscribe(onChange) {
      window.addEventListener("storage", onChange);
      window.addEventListener(changeEvent, onChange);
      return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(changeEvent, onChange);
      };
    },
    read: () => localStorage.getItem(storageKey) !== "off",
    write(enabled) {
      localStorage.setItem(storageKey, enabled ? "on" : "off");
      window.dispatchEvent(new Event(changeEvent));
    },
  };
}

export const musicPreference = audioPreference("music");
export const effectsPreference = audioPreference("effects");

export const useAudioPreference = ({ subscribe, read }: AudioPreference): boolean => useSyncExternalStore(subscribe, read, () => true);
