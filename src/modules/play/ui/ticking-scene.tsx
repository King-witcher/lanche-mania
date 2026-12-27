"use client";

import type { ComponentProps } from "react";
import { useNow } from "./clock/use-clock";
import { SceneCanvas } from "./scene/scene-canvas";

/** The scene with the clock running. It reads the time here, so that a tick draws the scene and not the screen around it. */
export function TickingScene(props: Omit<ComponentProps<typeof SceneCanvas>, "nowMs">) {
  return <SceneCanvas {...props} nowMs={useNow()} />;
}
