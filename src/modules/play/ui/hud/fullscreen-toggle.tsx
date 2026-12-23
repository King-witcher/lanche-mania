"use client";

import { useSyncExternalStore } from "react";
import { cx } from "../theme";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

type FullscreenState = "unavailable" | "off" | "on";

const read = (): FullscreenState => {
  // Safari on the iPhone only shows videos in full screen.
  if (!document.fullscreenEnabled) return "unavailable";
  return document.fullscreenElement ? "on" : "off";
};

export function FullscreenToggle() {
  const state = useSyncExternalStore(subscribe, read, () => "unavailable");
  if (state === "unavailable") return null;

  const isOn = state === "on";
  const label = isOn ? "Sair da tela cheia" : "Tela cheia";
  // The browser may refuse; then nothing changes, and the button stays as it was.
  const toggle = () => void (isOn ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="gm-chip gm-icon-btn size-11 justify-center">
      <span aria-hidden className={cx("gm-icon size-6", isOn ? "gm-icon-fullscreen-exit" : "gm-icon-fullscreen")} />
    </button>
  );
}
