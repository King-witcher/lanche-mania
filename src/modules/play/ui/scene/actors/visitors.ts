import type { Container } from "pixi.js";
import { sitPath, streetCell, walkPath } from "@/modules/cafe/client";
import { destinationOf, TILES_PER_SECOND } from "@/modules/social/client";
import type { Street } from "../backdrop/backdrop";
import type { SpeechLayer } from "../chat/speech-layer";
import type { Door } from "../door/door";
import { cellKey, type Cell, type Point } from "../iso";
import type { ScenePerson } from "../types";
import { isSameCell, type HallMood } from "./hall-mood";
import { FADE_MS } from "./trip";
import { Visitor } from "./visitor";
import { Walker } from "./walker";

/** News of a walk arrive a little late: they hurry up to this much to be on time. */
const MAX_HURRY = 1.8;
/** The leaf opens before they reach it, in tiles from the doorway. */
const DOOR_REACH = { outside: -1.4, inside: 1 };
/**
 * The players walking around the café, its owner included, each with the avatar
 * they chose. Unlike customers they are real: the server says where each one is
 * going. The same character may be here as a customer too: the name tag tells them apart.
 */
export class Visitors {
  private everyone: Visitor[] = [];
  private mood: HallMood | null = null;
  private hidden = false;
  /** Lines already shown: the presence repeats them for a while. */
  private readonly shownLines = new Set<string>();

  constructor(
    private readonly room: Container,
    private readonly street: Street,
    private readonly door: Door,
    private readonly speech: SpeechLayer,
  ) {}

  /** In the order they arrived. */
  get all(): readonly Visitor[] {
    return this.everyone;
  }

  /** Whoever is playing on this screen, while they are here. */
  get me(): Visitor | null {
    return this.everyone.find(({ person, leaving }) => person.isMe && !leaving) ?? null;
  }

  /** The tiles they are on, or going to: a customer cannot have the chair there. */
  get spots(): ReadonlySet<string> {
    return new Set(this.everyone.filter(({ leaving }) => !leaving).map(({ person }) => cellKey(destinationOf(person))));
  }

  setMood(mood: HallMood): void {
    this.mood = mood;
  }

  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    for (const visitor of this.everyone) visitor.visible = !hidden;
    this.speech.setPlayersVisible(!hidden);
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
    for (const visitor of this.everyone) {
      if (visitor.person.meal) visitor.order(visitor.person.meal);
      this.speech.setAsleep(visitor.sprite, visitor.person.isAway && !visitor.leaving);
      for (const line of visitor.person.words) {
        if (this.shownLines.has(line.id)) continue;
        this.shownLines.add(line.id);
        this.speech.playerSays(visitor.sprite, visitor.person, line);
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
    const walker = new Walker(centerOf(person.isFresh ? person.path[0] : destinationOf(person)));
    if (person.isFresh) walk(walker, person.path, person);
    const visitor = new Visitor(person, walker);
    visitor.visible = !this.hidden;
    this.everyone.push(visitor);
    this.speech.addPlayer(visitor.sprite, person);
  }

  private follow(visitor: Visitor, person: ScenePerson, mood: HallMood): void {
    const { walker } = visitor;
    const goal = destinationOf(person);
    visitor.person = person;
    if (!visitor.leaving && isSameCell(walker.destination, goal)) return;
    visitor.leaving = false;
    visitor.dropMeal();
    const { layout } = mood;
    const isChair = layout.seats.some(({ chair }) => isSameCell(chair, goal));
    const way = isChair ? sitPath(layout, walker.cell, [goal]) : walkPath(layout, walker.cell, [goal]);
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

    visitor.updateSeat(mood.layout);
    visitor.eat(this.room, deltaMs);
    visitor.draw(deltaMs, { outdoors });
  }

  private isAtDoorway({ x, y }: Point, { door }: HallMood): boolean {
    return Math.floor(y) === door.y && x > DOOR_REACH.outside && x < DOOR_REACH.inside;
  }

  private remove(visitor: Visitor): void {
    this.door.done(visitor);
    // Unread, they show again if this player comes back.
    for (const lineId of this.speech.removePlayer(visitor.sprite)) this.shownLines.delete(lineId);
    visitor.destroy();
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
