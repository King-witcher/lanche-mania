import { Container, Graphics } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { sceneText } from "../text-style";
import type { Balloon } from "./chat";

const TEXT_WIDTH = 150;
export const PADDING = 8;
export const TAIL = 7;
/** Said low: a little see-through, still easy to read. */
const WHISPER_ALPHA = 0.85;

/** Name and text on white paper; the tail's tip is the origin. */
export function balloonView(speaker: string | null, { text, tone }: Pick<Balloon, "text" | "tone">, hasTail = true): { view: Container; height: number } {
  const feud = tone === "feud";
  const whisper = tone === "whisper";
  const color = feud ? SCENE_COLORS.ghostBad : SCENE_COLORS.text;
  const name = sceneText(speaker ?? "", 9, feud ? SCENE_COLORS.ghostBad : SCENE_COLORS.terracotta);
  const words = sceneText(text, whisper ? 9.5 : 11);
  words.style.fontWeight = "500";
  if (whisper) words.style.fontStyle = "italic";
  words.style.align = "center";
  words.style.wordWrap = true;
  // Players may write anything, even one endless word.
  words.style.breakWords = true;
  words.style.wordWrapWidth = TEXT_WIDTH;
  for (const label of [name, words]) label.resolution = 4;
  const width = Math.max(name.width, words.width) + PADDING * 2;
  const nameHeight = speaker === null ? 0 : name.height;
  const height = nameHeight + words.height + PADDING * 1.5;
  const top = -TAIL - height;
  name.position.set(0, top + PADDING * 0.75 + name.height / 2);
  words.position.set(0, top + PADDING * 0.75 + nameHeight + words.height / 2);
  const view = new Container({ children: [paper(width, height, color, hasTail), name, words], alpha: whisper ? WHISPER_ALPHA : 1 });
  return { view, height };
}

export function paper(width: number, height: number, color: number, hasTail = true): Graphics {
  const sheet = new Graphics()
    .roundRect(-width / 2, -TAIL - height, width, height, 8)
    .fill(0xffffff)
    .stroke({ width: 1.5, color });
  if (!hasTail) return sheet;
  return sheet
    .poly([-5, -TAIL - 1, 5, -TAIL - 1, 0, 0])
    .fill(0xffffff)
    .moveTo(-5, -TAIL)
    .lineTo(0, 0)
    .lineTo(5, -TAIL)
    .stroke({ width: 1.5, color });
}
