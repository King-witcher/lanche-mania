"use client";

import { effectsPreference, musicPreference } from "./audio-preference";

/**
 * The only AudioContext of the page, shared by the music and the effects, so
 * one place wakes and suspends it. It lives on `globalThis` so that a hot
 * reload in dev does not leave a second one behind.
 */
const page = globalThis as { lancheManiaAudio?: AudioContext };

const isWanted = () => !document.hidden && (musicPreference.read() || effectsPreference.read());

/** Suspended while the tab is hidden or everything is off, so it costs nothing. */
export function syncAudio(): void {
  const ctx = page.lancheManiaAudio;
  if (!ctx) return;
  if (!isWanted()) void ctx.suspend();
  else if (ctx.state !== "running") void ctx.resume();
}

/**
 * Must first be called from a user gesture (browser autoplay rules). Any later
 * one brings the audio back if the system cut it (a call, another app, the
 * computer asleep).
 */
export function wakeAudio(): AudioContext | null {
  if (!isWanted()) return null;
  if (!page.lancheManiaAudio) {
    page.lancheManiaAudio = new AudioContext({ latencyHint: "playback" });
    document.addEventListener("visibilitychange", syncAudio);
  }
  syncAudio();
  return page.lancheManiaAudio;
}

/** Null before the first gesture and while suspended. */
export const runningAudio = (): AudioContext | null => (page.lancheManiaAudio?.state === "running" ? page.lancheManiaAudio : null);
