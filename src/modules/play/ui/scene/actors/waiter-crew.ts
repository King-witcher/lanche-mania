import type { Container } from "pixi.js";
import { artOf, waiterCharacter } from "../actor-art";
import type { Street } from "../backdrop/backdrop";
import type { Chat, ChatPerson } from "../chat/chat";
import type { Door } from "../door/door";
import type { Cell } from "../iso";
import { ActorSprite } from "./actor-sprite";
import { Customer } from "./customer";
import type { Customers } from "./customers";
import type { Diner } from "./diner";
import { insideDoor, isSameCell, type HallMood } from "./hall-mood";
import { findPath } from "./pathfinding";
import { Shift } from "./shift";
import { DOORSTEP_X } from "./trip";
import { Walker } from "./walker";

const PICKUP_MS = 600;

type WaiterTask = { diner: Diner; phase: "fetching" | "picking" | "delivering"; timerMs: number };

export type Waiter = ChatPerson & {
  walker: Walker;
  shift: Shift;
  task: WaiterTask | null;
  homeIndex: number;
};

/** The hired waiters: from the counter to whoever is waiting, and home when the café closes. */
export class WaiterCrew {
  private waiters: Waiter[] = [];

  constructor(
    private readonly room: Container,
    private readonly street: Street,
    private readonly door: Door,
    private readonly chat: Chat,
    private readonly customers: Customers,
    /** Everyone a dish may go to, in the order they are served. */
    private readonly diners: () => readonly Diner[],
  ) {}

  get all(): readonly Waiter[] {
    return this.waiters;
  }

  /** Hires and dismisses to match. `resized`: the street was rebuilt, and the door moved with the wall. */
  setMood(mood: HallMood, resized: boolean): void {
    if (resized) for (const { shift } of this.waiters) shift.doorMoved();
    while (this.waiters.length < mood.waiters.length) this.hire(mood);
    while (this.waiters.length > mood.waiters.length) this.dismiss(this.waiters.pop()!);
  }

  setHidden(hidden: boolean): void {
    for (const { sprite } of this.waiters) sprite.container.visible = !hidden;
  }

  tick(mood: HallMood, deltaMs: number): void {
    for (const waiter of this.waiters) this.update(waiter, mood, deltaMs);
  }

  destroy(): void {
    for (const waiter of this.waiters) this.dismiss(waiter);
    this.waiters = [];
  }

  private hire(mood: HallMood): void {
    const homeIndex = this.waiters.length;
    const character = waiterCharacter(mood.waiters[homeIndex].name);
    const home = homeOf(homeIndex, mood);
    const sprite = new ActorSprite({ art: artOf(character), bodyColor: 0x3b2414, headColor: 0xe9b98f, apron: true });
    const walker = new Walker(mood.isOpen ? { x: home.x + 0.5, y: home.y + 0.5 } : { x: DOORSTEP_X + 0.5, y: mood.door.y + 0.5 });
    const shift = new Shift(sprite, walker, this.door, homeIndex, mood.isOpen);
    this.room.addChild(sprite.container);
    this.waiters.push({
      character,
      sprite,
      walker,
      shift,
      task: null,
      homeIndex,
      isAtCurb: false,
      get spot() {
        return { pos: walker.pos, tableId: null };
      },
    });
  }

  private dismiss({ shift, sprite }: Waiter): void {
    shift.cancel();
    sprite.destroy();
  }

  private update(waiter: Waiter, mood: HallMood, deltaMs: number): void {
    const { walker, sprite, shift } = waiter;
    const { size, blocked } = mood.layout;
    walker.step(deltaMs);
    // The last customer done eating is what sends the staff home.
    const needed = mood.isOpen || this.customers.all.some((customer) => customer.isVisiting);
    shift.step(deltaMs, needed, { door: mood.door, inside: insideDoor(mood), pathTo: (cell) => findPath(walker.cell, cell, size, blocked) });
    const outdoors = walker.pos.x < 0;
    const layer = outdoors ? this.street.layer : this.room;
    if (sprite.container.parent !== layer) layer.addChild(sprite.container);
    sprite.place(walker.pos, { outdoors });
    sprite.animate(walker.heading, walker.arrived ? "idle" : "walk", deltaMs);
    if (!shift.isWorking) return this.dropTask(waiter);

    const task = waiter.task;
    if (task && (!task.diner.isWaiting || !task.diner.seat)) this.dropTask(waiter);
    if (!waiter.task) this.takeNextOrder(waiter, mood);
    if (waiter.task) this.advanceTask(waiter, waiter.task, mood, deltaMs);
    // With nobody to serve, they finish what they were saying.
    else if (!this.chat.isTalking(waiter)) this.goHome(waiter, mood);
  }

  /** The first one waiting whom nobody is serving yet: walk to the counter for their dish. */
  private takeNextOrder(waiter: Waiter, mood: HallMood): void {
    const busy = new Set(this.waiters.map((w) => w.task?.diner));
    const diner = this.diners().find((d) => d.isWaiting && d.seat && !busy.has(d));
    if (!diner) return;
    waiter.task = { diner, phase: "fetching", timerMs: 0 };
    const homes = mood.layout.waiterHomes;
    const free = homes.filter((home) => !this.waiters.some((w) => w !== waiter && isSameCell(w.walker.destination, home)));
    walkTo(waiter, nearest(waiter.walker.cell, free.length > 0 ? free : homes), mood);
  }

  private advanceTask(waiter: Waiter, task: WaiterTask, mood: HallMood, deltaMs: number): void {
    if (!waiter.walker.arrived) return;
    const { diner } = task;
    if (task.phase === "fetching") {
      task.phase = "picking";
      task.timerMs = 0;
    } else if (task.phase === "picking") {
      task.timerMs += deltaMs;
      if (task.timerMs < PICKUP_MS) return;
      task.phase = "delivering";
      waiter.sprite.setCarrying({ recipeKey: diner.dishKey });
      walkTo(waiter, diner.seat!.serviceCell, mood);
    } else {
      diner.serve(this.room);
      this.dropTask(waiter);
      if (diner instanceof Customer) this.chat.met(waiter, diner);
    }
  }

  private dropTask(waiter: Waiter): void {
    waiter.task = null;
    waiter.sprite.setCarrying(null);
  }

  private goHome(waiter: Waiter, mood: HallMood): void {
    if (!waiter.walker.arrived) return;
    const home = homeOf(waiter.homeIndex, mood);
    if (!isSameCell(waiter.walker.cell, home)) walkTo(waiter, home, mood);
  }
}

const homeOf = (homeIndex: number, { layout: { waiterHomes } }: HallMood): Cell => waiterHomes[homeIndex % waiterHomes.length];

function walkTo({ walker }: Waiter, cell: Cell, { layout }: HallMood): void {
  walker.walk(findPath(walker.cell, cell, layout.size, layout.blocked));
}

function nearest(from: Cell, cells: readonly Cell[]): Cell {
  const distance = (cell: Cell) => Math.abs(cell.x - from.x) + Math.abs(cell.y - from.y);
  return cells.reduce((best, cell) => (distance(cell) < distance(best) ? cell : best));
}
