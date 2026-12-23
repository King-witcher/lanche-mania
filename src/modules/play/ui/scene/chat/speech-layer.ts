import { Container, Graphics } from "pixi.js";
import type { ActorSprite } from "../actors/actor-sprite";
import { SCENE_COLORS } from "../colors";
import { sceneText } from "../text-style";
import type { Balloon, ChatPerson } from "./chat";

const TEXT_WIDTH = 150;
const PADDING = 8;
const TAIL = 7;
/** Balloons grow as the camera moves away, up to this much, so they stay readable. */
const READABLE_ZOOM = 1.15;
const MAX_SCALE = 2;
/** Said low: a little see-through, still easy to read. */
const WHISPER_ALPHA = 0.85;

type Tag = { view: Container; sprite: ActorSprite };

/** What people say, and the name of who is under the mouse, above everything else in the scene. */
export class SpeechLayer {
  readonly container = new Container({ eventMode: "none" });
  private balloon: Tag | null = null;
  private name: Tag | null = null;
  /** Always shown: who is a player, not one of the cast. */
  private readonly pinned = this.container.addChild(new Container());
  private pins: Tag[] = [];

  say = (balloon: Balloon | null): void => {
    this.balloon?.view.destroy({ children: true });
    this.balloon = balloon && { view: this.container.addChild(balloonView(balloon)), sprite: balloon.who.sprite };
  };

  showName(person: ChatPerson | null): void {
    // The balloon already says the name.
    const sprite = person && person.sprite !== this.balloon?.sprite ? person.sprite : null;
    if (sprite === (this.name?.sprite ?? null)) return;
    this.name?.view.destroy({ children: true });
    this.name = sprite && person ? { view: this.container.addChild(nameView(person.character.name)), sprite } : null;
  }

  pinName(sprite: ActorSprite, name: string): void {
    this.pins.push({ view: this.pinned.addChild(nameView(name, SCENE_COLORS.terracotta)), sprite });
  }

  unpinName(sprite: ActorSprite): void {
    for (const pin of this.pins) if (pin.sprite === sprite) pin.view.destroy({ children: true });
    this.pins = this.pins.filter((pin) => pin.sprite !== sprite);
  }

  setNamesVisible(visible: boolean): void {
    this.pinned.visible = visible;
  }

  tick(zoom: number): void {
    const scale = Math.min(MAX_SCALE, Math.max(1, READABLE_ZOOM / zoom));
    for (const tag of [this.balloon, this.name, ...this.pins]) {
      if (!tag) continue;
      tag.view.scale.set(scale);
      tag.view.position.copyFrom(tag.sprite.speechSpot);
    }
  }
}

/** Name and text on white paper; the tail's tip is the origin. */
function balloonView({ who, text, tone }: Balloon): Container {
  const feud = tone === "feud";
  const whisper = tone === "whisper";
  const color = feud ? SCENE_COLORS.ghostBad : SCENE_COLORS.text;
  const name = sceneText(who.character.name, 9, feud ? SCENE_COLORS.ghostBad : SCENE_COLORS.terracotta);
  const words = sceneText(text, whisper ? 9.5 : 11);
  words.style.fontWeight = "500";
  if (whisper) words.style.fontStyle = "italic";
  words.style.align = "center";
  words.style.wordWrap = true;
  words.style.wordWrapWidth = TEXT_WIDTH;
  for (const label of [name, words]) label.resolution = 4;
  const width = Math.max(name.width, words.width) + PADDING * 2;
  const height = name.height + words.height + PADDING * 1.5;
  const top = -TAIL - height;
  name.position.set(0, top + PADDING * 0.75 + name.height / 2);
  words.position.set(0, top + PADDING * 0.75 + name.height + words.height / 2);
  return new Container({ children: [paper(width, height, color), name, words], alpha: whisper ? WHISPER_ALPHA : 1 });
}

function nameView(name: string, color: number = SCENE_COLORS.text): Container {
  const label = sceneText(name, 11, color);
  label.resolution = 4;
  const height = label.height + 6;
  label.position.set(0, -TAIL - height / 2);
  return new Container({ children: [paper(label.width + PADDING * 2, height, color), label] });
}

function paper(width: number, height: number, color: number): Graphics {
  return new Graphics()
    .roundRect(-width / 2, -TAIL - height, width, height, 8)
    .fill(0xffffff)
    .stroke({ width: 1.5, color })
    .poly([-5, -TAIL - 1, 5, -TAIL - 1, 0, 0])
    .fill(0xffffff)
    .moveTo(-5, -TAIL)
    .lineTo(0, 0)
    .lineTo(5, -TAIL)
    .stroke({ width: 1.5, color });
}
