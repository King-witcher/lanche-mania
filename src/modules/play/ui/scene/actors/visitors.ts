import type { Container } from "pixi.js";
import { isOnStreet, streetCell, walkPath } from "@/modules/cafe/client";
import type { CharacterKey } from "@/modules/catalog";
import { destinationOf, TILES_PER_SECOND } from "@/modules/social/client";
import { avatarArt } from "../actor-art";
import type { Street } from "../backdrop/backdrop";
import type { SpeechLayer } from "../chat/speech-layer";
import type { Door } from "../door/door";
import type { Cell, Point } from "../iso";
import type { ScenePerson } from "../types";
import { ActorSprite } from "./actor-sprite";
import { isSameCell, type HallMood } from "./hall-mood";
import { FADE_MS } from "./trip";
import { Walker } from "./walker";

/** News of a walk arrive a little late: they hurry up to this much to be on time. */
const MAX_HURRY = 1.8;
/** The leaf opens before they reach it, in tiles from the doorway. Who waits at a closed café (`doorstepCell`) is out of its reach. */
const DOOR_REACH = { outside: -1.4, inside: 1 };
/** Waiting at a closed café they step back from the shut door, or the wall would hide their face. */
const WAITING_STEP: Point = { x: -0.4, y: 0 };
const WAITING_STEP_MS = 250;

type Visitor = {
  person: ScenePerson;
  sprite: ActorSprite;
  walker: Walker;
  /** No longer at the café: on the way out, then fading. */
  leaving: boolean;
  alpha: number;
  /** How much of `WAITING_STEP` they took, 0 to 1. */
  waiting: number;
};

/**
 * The players walking around the café, each with the avatar they chose. Unlike
 * customers they are real: the server says where each one is going.
 */
export class Visitors {
  private everyone: Visitor[] = [];
  private mood: HallMood | null = null;
  private hidden = false;

  constructor(
    private readonly room: Container,
    private readonly street: Street,
    private readonly door: Door,
    private readonly speech: SpeechLayer,
  ) {}

  /** Their characters: nobody is in two places at once, so they do not come as customers meanwhile. */
  get avatars(): CharacterKey[] {
    return this.everyone.map(({ person }) => person.avatarKey);
  }

  get isAnyoneInside(): boolean {
    return this.everyone.some(({ walker }) => walker.pos.x >= 0);
  }

  get isAnyoneWaiting(): boolean {
    return this.everyone.some(({ waiting }) => waiting > 0);
  }

  setMood(mood: HallMood): void {
    this.mood = mood;
  }

  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    for (const { sprite } of this.everyone) sprite.container.visible = !hidden;
    this.speech.setNamesVisible(!hidden);
  }

  /** Call after `setMood`: the way there depends on the furniture. */
  setPeople(people: readonly ScenePerson[]): void {
    const { mood } = this;
    if (!mood) return;
    for (const person of people) {
      const known = this.everyone.find((visitor) => visitor.person.id === person.id);
      if (known && known.person.avatarKey === person.avatarKey && known.person.name === person.name) this.follow(known, person, mood);
      else {
        if (known) this.remove(known);
        this.welcome(person);
      }
    }
    const present = new Set(people.map(({ id }) => id));
    for (const visitor of this.everyone) if (!visitor.leaving && !present.has(visitor.person.id)) this.sayGoodbye(visitor, mood);
  }

  tick(mood: HallMood, deltaMs: number): void {
    for (const visitor of [...this.everyone]) this.step(visitor, mood, deltaMs);
  }

  destroy(): void {
    for (const visitor of [...this.everyone]) this.remove(visitor);
  }

  private welcome(person: ScenePerson): void {
    const sprite = new ActorSprite({ art: avatarArt(person.avatarKey), bodyColor: 0x6c8ebf });
    sprite.alpha = 0;
    sprite.container.visible = !this.hidden;
    const walker = new Walker(centerOf(person.isFresh ? person.path[0] : destinationOf(person)));
    if (person.isFresh) walk(walker, person.path, person);
    this.everyone.push({ person, sprite, walker, leaving: false, alpha: 0, waiting: 0 });
    this.speech.pinName(sprite, person.name);
  }

  private follow(visitor: Visitor, person: ScenePerson, mood: HallMood): void {
    const { walker } = visitor;
    const goal = destinationOf(person);
    visitor.person = person;
    if (!visitor.leaving && isSameCell(walker.destination, goal)) return;
    visitor.leaving = false;
    const way = walkPath(mood.layout, walker.cell, [goal]);
    // No way from where they are drawn: the room changed. The server's own is the truth.
    if (!way) walker.pos = centerOf(person.path[0]);
    walk(walker, way ?? person.path, person);
  }

  private sayGoodbye(visitor: Visitor, { layout }: HallMood): void {
    visitor.leaving = true;
    visitor.walker.speed = TILES_PER_SECOND;
    visitor.walker.walk((walkPath(layout, visitor.walker.cell, [streetCell(layout.size)]) ?? []).slice(1));
  }

  private step(visitor: Visitor, mood: HallMood, deltaMs: number): void {
    const { walker, sprite } = visitor;
    walker.step(deltaMs);
    const outdoors = walker.pos.x < 0;
    const layer = outdoors ? this.street.layer : this.room;
    if (sprite.container.parent !== layer) layer.addChild(sprite.container);
    if (this.isAtDoorway(walker.pos, mood)) this.door.hold(visitor);
    else this.door.done(visitor);

    const isGone = visitor.leaving && walker.arrived;
    visitor.alpha = Math.min(1, Math.max(0, visitor.alpha + (isGone ? -deltaMs : deltaMs) / FADE_MS));
    sprite.alpha = visitor.alpha;
    if (isGone && visitor.alpha === 0) return this.remove(visitor);

    // Waiting at the door, they look in.
    const isWaiting = !visitor.leaving && walker.arrived && isOnStreet(walker.cell);
    if (isWaiting) walker.heading = { x: 1, y: 0 };
    visitor.waiting = Math.min(1, Math.max(0, visitor.waiting + (isWaiting ? deltaMs : -deltaMs) / WAITING_STEP_MS));
    const { x, y } = walker.pos;
    sprite.place({ x: x + WAITING_STEP.x * visitor.waiting, y: y + WAITING_STEP.y * visitor.waiting }, { outdoors });
    sprite.animate(walker.heading, walker.arrived ? "idle" : "walk", deltaMs);
  }

  private isAtDoorway({ x, y }: Point, { door }: HallMood): boolean {
    return Math.floor(y) === door.y && x > DOOR_REACH.outside && x < DOOR_REACH.inside;
  }

  private remove(visitor: Visitor): void {
    this.door.done(visitor);
    this.speech.unpinName(visitor.sprite);
    visitor.sprite.destroy();
    this.everyone = this.everyone.filter((other) => other !== visitor);
  }
}

const centerOf = ({ x, y }: Cell): Point => ({ x: x + 0.5, y: y + 0.5 });

/** Along `path`, whose first tile is where they already are, at the pace that gets them there on time. */
function walk(walker: Walker, path: readonly Cell[], { arrivesAt }: ScenePerson): void {
  const steps = path.slice(1);
  const secondsLeft = Math.max(0.001, (arrivesAt - performance.now()) / 1000);
  walker.speed = Math.min(TILES_PER_SECOND * MAX_HURRY, Math.max(TILES_PER_SECOND, steps.length / secondsLeft));
  walker.walk(steps);
}
