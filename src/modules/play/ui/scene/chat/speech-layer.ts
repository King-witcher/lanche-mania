import { Container, Graphics } from "pixi.js";
import type { ActorSprite } from "../actors/actor-sprite";
import { SCENE_COLORS } from "../colors";
import { sceneText } from "../text-style";
import type { ScenePerson } from "../types";
import { type Balloon, type ChatPerson, readingMs } from "./chat";

const TEXT_WIDTH = 150;
const PADDING = 8;
const TAIL = 7;
/** Balloons grow as the camera moves away, up to this much, so they stay readable. */
const READABLE_ZOOM = 1.15;
const MAX_SCALE = 2;
/** Said low: a little see-through, still easy to read. */
const WHISPER_ALPHA = 0.85;

/** What a player says stays longer than small talk: whoever it is for may be looking elsewhere. */
const playersReadingMs = (text: string) => 2_500 + readingMs(text);

/** A player's name goes under their feet, on a dark tag without a tail: a balloon over the head is only for who is talking. */
const NAME_TAG = { height: 13, padding: 5, belowFeet: 5, alpha: 0.62 };
const NAME_COLORS = { me: 0xffd66b, others: 0xfff8ec };

type Tag = { view: Container; sprite: ActorSprite };
type PlayerWords = Tag & { leftMs: number };
type PlayerTag = Pick<ScenePerson, "name" | "isMe">;

/** What people say, the names of the players and of who is under the mouse, above everything else in the scene. */
export class SpeechLayer {
  readonly container = new Container({ eventMode: "none" });
  private balloon: Tag | null = null;
  private name: Tag | null = null;
  /** Always shown: who is a player, not one of the cast. */
  private readonly playerNames = this.container.addChild(new Container());
  private names: Tag[] = [];
  private readonly cast = this.container.addChild(new Container());
  /** Real people talking: over the small talk, and each with a balloon of their own. */
  private readonly playerWords = this.container.addChild(new Container());
  private words: PlayerWords[] = [];

  say = (balloon: Balloon | null): void => {
    this.balloon?.view.destroy({ children: true });
    this.balloon = balloon && { view: this.cast.addChild(balloonView(balloon.who.character.name, balloon)), sprite: balloon.who.sprite };
  };

  showName(person: ChatPerson | null): void {
    // The balloon already says the name.
    const sprite = person && person.sprite !== this.balloon?.sprite ? person.sprite : null;
    if (sprite === (this.name?.sprite ?? null)) return;
    this.name?.view.destroy({ children: true });
    this.name = sprite && person ? { view: this.cast.addChild(nameView(person.character.name)), sprite } : null;
  }

  addPlayer(sprite: ActorSprite, player: PlayerTag): void {
    this.names.push({ view: this.playerNames.addChild(playerNameView(player)), sprite });
  }

  /** Their new words take the place of the last ones. */
  playerSays(sprite: ActorSprite, name: string, text: string): void {
    this.words = without(this.words, sprite);
    this.words.push({ view: this.playerWords.addChild(balloonView(name, { text })), sprite, leftMs: playersReadingMs(text) });
  }

  removePlayer(sprite: ActorSprite): void {
    this.names = without(this.names, sprite);
    this.words = without(this.words, sprite);
  }

  setPlayersVisible(visible: boolean): void {
    this.playerNames.visible = visible;
    this.playerWords.visible = visible;
  }

  tick(zoom: number, deltaMs: number): void {
    for (const words of this.words) words.leftMs -= deltaMs;
    for (const { sprite } of this.words.filter(({ leftMs }) => leftMs <= 0)) this.words = without(this.words, sprite);

    const scale = Math.min(MAX_SCALE, Math.max(1, READABLE_ZOOM / zoom));
    for (const tag of [this.balloon, this.name, ...this.words]) {
      if (!tag) continue;
      tag.view.scale.set(scale);
      tag.view.position.copyFrom(tag.sprite.speechSpot);
    }
    for (const { view, sprite } of this.names) {
      view.scale.set(scale);
      view.position.copyFrom(sprite.feet);
    }
  }
}

/** Takes away what belongs to this person. */
function without<T extends Tag>(tags: readonly T[], sprite: ActorSprite): T[] {
  for (const tag of tags) if (tag.sprite === sprite) tag.view.destroy({ children: true });
  return tags.filter((tag) => tag.sprite !== sprite);
}

/** Name and text on white paper; the tail's tip is the origin. */
function balloonView(speaker: string, { text, tone }: Pick<Balloon, "text" | "tone">): Container {
  const feud = tone === "feud";
  const whisper = tone === "whisper";
  const color = feud ? SCENE_COLORS.ghostBad : SCENE_COLORS.text;
  const name = sceneText(speaker, 9, feud ? SCENE_COLORS.ghostBad : SCENE_COLORS.terracotta);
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
  const height = name.height + words.height + PADDING * 1.5;
  const top = -TAIL - height;
  name.position.set(0, top + PADDING * 0.75 + name.height / 2);
  words.position.set(0, top + PADDING * 0.75 + name.height + words.height / 2);
  return new Container({ children: [paper(width, height, color), name, words], alpha: whisper ? WHISPER_ALPHA : 1 });
}

/** Hangs from its origin, the feet. */
function playerNameView({ name, isMe }: PlayerTag): Container {
  const { height, padding, belowFeet, alpha } = NAME_TAG;
  const label = sceneText(name, 8.5, isMe ? NAME_COLORS.me : NAME_COLORS.others);
  label.style.fontWeight = "600";
  label.resolution = 4;
  label.position.set(0, belowFeet + height / 2);
  const width = label.width + padding * 2;
  const shade = new Graphics().roundRect(-width / 2, belowFeet, width, height, height / 2).fill({ color: SCENE_COLORS.text, alpha });
  return new Container({ children: [shade, label] });
}

function nameView(name: string): Container {
  const color = SCENE_COLORS.text;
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
