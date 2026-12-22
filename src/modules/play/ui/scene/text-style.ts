import { Text } from "pixi.js";
import { SCENE_COLORS } from "./colors";

/** Small bold label used by bubbles and floating texts. */
export function sceneText(text: string, size = 11, fill: number = SCENE_COLORS.text): Text {
  const label = new Text({
    text,
    style: { fontFamily: "Fredoka, ui-rounded, system-ui, sans-serif", fontSize: size, fontWeight: "700", fill },
    resolution: 2,
  });
  label.anchor.set(0.5);
  return label;
}
