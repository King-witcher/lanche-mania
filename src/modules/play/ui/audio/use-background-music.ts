"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { createMusicPlayer, type MusicPlayer } from "./music-player";

const STORAGE_KEY = "lanche-mania:music";
const CHANGE_EVENT = "lanche-mania:music-change";
/** Clicks on elements marked with this attribute don't count as the "start the music" gesture. */
export const MUSIC_TOGGLE_ATTR = "data-music-toggle";

const preference = {
  subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(CHANGE_EVENT, onChange);
    };
  },
  read: () => localStorage.getItem(STORAGE_KEY) !== "off",
  readOnServer: () => true,
  write(enabled: boolean) {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
    window.dispatchEvent(new Event(CHANGE_EVENT));
  },
};

/**
 * Background music, on by default and remembered per browser. Browsers only
 * allow audio after a user gesture, so it starts on the first click/key; it
 * pauses while the tab is hidden.
 */
export function useBackgroundMusic() {
  const enabled = useSyncExternalStore(preference.subscribe, preference.read, preference.readOnServer);
  const player = useRef<MusicPlayer | null>(null);

  const start = useCallback(() => {
    if (document.hidden) return;
    player.current ??= createMusicPlayer();
    player.current.play();
  }, []);

  useEffect(() => {
    if (!enabled) {
      player.current?.pause();
      return;
    }
    if (player.current) start();

    const onGesture = (event: Event) => {
      if (event.target instanceof Element && event.target.closest(`[${MUSIC_TOGGLE_ATTR}]`)) return;
      start();
      removeGesture();
    };
    const removeGesture = () => {
      window.removeEventListener("pointerdown", onGesture, { capture: true });
      window.removeEventListener("keydown", onGesture, { capture: true });
    };
    if (!player.current) {
      window.addEventListener("pointerdown", onGesture, { capture: true });
      window.addEventListener("keydown", onGesture, { capture: true });
    }
    const onVisibility = () => (document.hidden ? player.current?.pause() : player.current && start());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      removeGesture();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, start]);

  useEffect(
    () => () => {
      player.current?.dispose();
      player.current = null;
    },
    [],
  );

  const toggle = useCallback(() => {
    const next = !preference.read();
    preference.write(next);
    // Start inside the click itself: it is the gesture the browser needs.
    if (next) start();
  }, [start]);

  return { enabled, toggle };
}
