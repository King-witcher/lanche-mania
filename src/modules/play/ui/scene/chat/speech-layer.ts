import { Container, Graphics } from "pixi.js";
import type { ActorSprite } from "../actors/actor-sprite";
import { SCENE_COLORS } from "../colors";
import { sceneText } from "../text-style";
import type { ScenePerson } from "../types";
import { lastInputAt } from "../../presence/attention";
import { balloonView, PADDING, paper, TAIL } from "./balloon-view";
import type { Balloon, ChatPerson } from "./chat";
import { addLine, type PlayerLine, readLines } from "./player-words";
import { SleepSign } from "./sleep-sign";
import { WordStack } from "./word-stack";

/** Balloons grow as the camera moves away, up to this much, so they stay readable. */
const READABLE_ZOOM = 1.15;
const MAX_SCALE = 2;

/** A player's name goes under their feet, on a dark tag without a tail: a balloon over the head is only for who is talking. */
const NAME_TAG = { height: 13, padding: 5, belowFeet: 5, alpha: 0.62 };
const NAME_COLORS = { me: 0xffd66b, others: 0xfff8ec };

type Tag = { view: Container; sprite: ActorSprite };
type PlayerWords = Tag & { player: PlayerTag; lines: readonly PlayerLine[]; stack: WordStack };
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
  private asleep: (Tag & { sign: SleepSign })[] = [];

  /** Something is open over the room: nobody can read what is said in it. */
  isCovered = false;

  /** `onRead`: these words of another player had all their time on the screen. */
  constructor(private readonly onRead: (lineId: string) => void) {}

  say = (balloon: Balloon | null): void => {
    this.balloon?.view.destroy({ children: true });
    this.balloon = balloon && { view: this.cast.addChild(balloonView(balloon.who.character.name, balloon).view), sprite: balloon.who.sprite };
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

  /** Their new words go under the last ones, closer to the head. */
  playerSays(sprite: ActorSprite, player: PlayerTag, line: Pick<PlayerLine, "id" | "text">): void {
    const words = this.wordsOf(sprite, player);
    words.lines = addLine(words.lines, line, performance.now());
    words.stack.show(player.name, words.lines);
  }

  /** Nobody is playing them: a sign over the head, while they have nothing said there. */
  setAsleep(sprite: ActorSprite, isAsleep: boolean): void {
    if (isAsleep === this.asleep.some((tag) => tag.sprite === sprite)) return;
    if (!isAsleep) {
      this.asleep = without(this.asleep, sprite);
      return;
    }
    const sign = new SleepSign();
    this.asleep.push({ view: this.playerNames.addChild(sign.container), sprite, sign });
  }

  /** Answers which of their words did not have all their time. */
  removePlayer(sprite: ActorSprite): string[] {
    const unread = this.words.find((words) => words.sprite === sprite)?.lines ?? [];
    this.names = without(this.names, sprite);
    this.words = without(this.words, sprite);
    this.asleep = without(this.asleep, sprite);
    return unread.map(({ id }) => id);
  }

  setPlayersVisible(visible: boolean): void {
    this.playerNames.visible = visible;
    this.playerWords.visible = visible;
  }

  tick(zoom: number, deltaMs: number): void {
    const canBeRead = this.playerWords.visible && !this.isCovered;
    for (const words of [...this.words]) {
      if (canBeRead) this.read(words, deltaMs);
      words.stack.tick(deltaMs);
      if (words.stack.isGone) this.words = without(this.words, words.sprite);
    }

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
    for (const { view, sprite, sign } of this.asleep) {
      sign.tick(deltaMs);
      view.visible = !this.words.some((words) => words.sprite === sprite && words.lines.length > 0);
      view.alpha = sprite.container.alpha;
      view.scale.set(scale);
      view.position.copyFrom(sprite.speechSpot);
    }
  }

  private read(words: PlayerWords, deltaMs: number): void {
    const { player, stack } = words;
    // Their own words need no proof that they are here.
    const { lines, read } = readLines(words.lines, deltaMs, player.isMe ? Number.POSITIVE_INFINITY : lastInputAt());
    words.lines = lines;
    if (!read) return;
    stack.show(player.name, lines);
    if (!player.isMe) this.onRead(read.id);
  }

  private wordsOf(sprite: ActorSprite, player: PlayerTag): PlayerWords {
    const known = this.words.find((words) => words.sprite === sprite);
    if (known) return known;
    const stack = new WordStack();
    const words = { view: this.playerWords.addChild(stack.container), sprite, player, lines: [], stack };
    this.words.push(words);
    return words;
  }
}

/** Takes away what belongs to this person. */
function without<T extends Tag>(tags: readonly T[], sprite: ActorSprite): T[] {
  for (const tag of tags) if (tag.sprite === sprite) tag.view.destroy({ children: true });
  return tags.filter((tag) => tag.sprite !== sprite);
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
