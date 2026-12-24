"use client";

import { useCallback, useEffect, useRef } from "react";
import { runningAudio, syncAudio, wakeAudio } from "./audio-output";
import { musicPreference, useAudioPreference } from "./audio-preference";
import { createMusicPlayer, type MusicPlayer } from "./music-player";

/**
 * Background music, on by default and remembered per browser. Browsers only
 * allow audio after a user gesture, so it starts on the first click/key.
 */
export function useBackgroundMusic() {
  const enabled = useAudioPreference(musicPreference);
  const player = useRef<MusicPlayer | null>(null);

  const start = useCallback(() => {
    const ctx = wakeAudio();
    if (!ctx) return;
    player.current ??= createMusicPlayer(ctx);
    if (!player.current.isPlaying()) player.current.play();
  }, []);

  useEffect(() => {
    if (!enabled) {
      player.current?.pause();
      syncAudio();
      return;
    }
    // Coming from another screen, the gesture was already made there.
    if (player.current || runningAudio()) start();
    window.addEventListener("pointerdown", start, { capture: true });
    window.addEventListener("keydown", start, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", start, { capture: true });
      window.removeEventListener("keydown", start, { capture: true });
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
    const next = !musicPreference.read();
    musicPreference.write(next);
    // Start inside the click itself: it is the gesture the browser needs.
    if (next) start();
  }, [start]);

  return { enabled, toggle };
}
