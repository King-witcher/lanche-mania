import type { Container } from "pixi.js";
import { TOP_INSET, type Viewport } from "./framing";
import type { Point } from "./iso";

/** How far a press may slip and still be a tap: fingers are less steady than a mouse. */
const TAP_SLOP_PX = { mouse: 5, touch: 12 };
const MAX_ZOOM = 3;

/** Pens behave like fingers: no hover to rely on. */
export type PointerKind = "mouse" | "touch";

export type CameraHandlers = {
  /** A click/tap that did not turn into a drag. Points are canvas CSS pixels. */
  onTap: (screen: Point, world: Point, kind: PointerKind) => void;
  /** Right click (or Ctrl+click on a Mac). */
  onSecondaryTap: (world: Point) => void;
  /** Whether a drag starting here carries something (`onGrab*`) instead of panning the camera. */
  canGrab: (world: Point, kind: PointerKind) => boolean;
  onGrabStart: (world: Point) => void;
  onGrabMove: (world: Point) => void;
  /** `dropped` is false when the gesture was interrupted (second finger, system gesture). */
  onGrabEnd: (dropped: boolean) => void;
  /** Mouse hover (no button pressed); null when the pointer leaves the canvas. */
  onHover: (world: Point | null) => void;
};

type Framing = { viewport: Viewport; zoom: number; minZoom: number };

export type WorldBounds = { minX: number; minY: number; maxX: number; maxY: number };

/**
 * Pan (drag), zoom (wheel / pinch) and tap detection with plain DOM pointer
 * events, so mouse and touch behave the same and nothing depends on Pixi's
 * event system.
 */
export class Camera {
  private readonly pointers = new Map<number, Point>();
  private dragStart: Point | null = null;
  private dragging = false;
  /** This press may carry something; it does once `dragging`. */
  private grabbing = false;
  private pinchDistance: number | null = null;
  private limits: WorldBounds | null = null;
  private minZoom = 0;
  private viewport: Viewport = { width: 0, height: 0 };
  /** The player panned or zoomed since the last `frame`. */
  private moved = false;
  private readonly abort = new AbortController();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly world: Container,
    private readonly handlers: CameraHandlers,
    /** The player zoomed, with the wheel or two fingers. */
    private readonly onZoomed: (zoom: number) => void,
  ) {
    const options = { signal: this.abort.signal };
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", this.onPointerDown, options);
    canvas.addEventListener("pointermove", this.onPointerMove, options);
    canvas.addEventListener("pointerup", this.onPointerUp, options);
    canvas.addEventListener("pointercancel", this.onPointerCancel, options);
    canvas.addEventListener("pointerleave", () => this.handlers.onHover(null), options);
    canvas.addEventListener("contextmenu", (event) => event.preventDefault(), options);
    canvas.addEventListener("wheel", this.onWheel, { ...options, passive: false });
  }

  toWorld(screen: Point): Point {
    const scale = this.world.scale.x;
    return { x: (screen.x - this.world.x) / scale, y: (screen.y - this.world.y) / scale };
  }

  /** The camera never shows anything outside these bounds. */
  setLimits(limits: WorldBounds): void {
    this.limits = limits;
  }

  get wasMoved(): boolean {
    return this.moved;
  }

  /** Centers the bounds below the HUD band. Too tall for it, they overflow at the bottom: the kitchen is usually at the back. */
  frame(bounds: WorldBounds, { viewport, zoom, minZoom }: Framing): void {
    this.viewport = viewport;
    this.minZoom = minZoom;
    this.moved = false;
    const scale = this.clampZoom(zoom);
    this.world.scale.set(scale);
    this.moveTo(
      viewport.width / 2 - ((bounds.minX + bounds.maxX) / 2) * scale,
      Math.max((TOP_INSET + viewport.height) / 2 - ((bounds.minY + bounds.maxY) / 2) * scale, TOP_INSET - bounds.minY * scale),
    );
  }

  /** The canvas changed size: what was in the middle stays there, with the same zoom. */
  resize(viewport: Viewport, minZoom: number): void {
    const center = this.toWorld({ x: this.viewport.width / 2, y: this.viewport.height / 2 });
    this.viewport = viewport;
    this.minZoom = minZoom;
    const zoom = this.clampZoom(this.world.scale.x);
    this.world.scale.set(zoom);
    this.moveTo(viewport.width / 2 - center.x * zoom, viewport.height / 2 - center.y * zoom);
  }

  toScreen(world: Point): Point {
    const scale = this.world.scale.x;
    return { x: this.world.x + world.x * scale, y: this.world.y + world.y * scale };
  }

  destroy(): void {
    this.abort.abort();
    this.pointers.clear();
  }

  private local(event: PointerEvent | WheelEvent): Point {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && (event.button === 2 || (event.button === 0 && event.ctrlKey))) {
      this.handlers.onSecondaryTap(this.toWorld(this.local(event)));
      return;
    }
    this.canvas.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, this.local(event));
    if (this.pointers.size === 1) {
      this.dragStart = this.local(event);
      this.dragging = false;
      // The middle button always pans.
      this.grabbing = event.button === 0 && this.handlers.canGrab(this.toWorld(this.dragStart), kindOf(event));
    } else {
      this.endGrab(false);
      this.pinchDistance = this.currentPinchDistance();
      this.dragging = true;
    }
  };

  private onPointerMove = (event: PointerEvent) => {
    const point = this.local(event);
    const previous = this.pointers.get(event.pointerId);
    if (!previous) {
      if (event.pointerType === "mouse") this.handlers.onHover(this.toWorld(point));
      return;
    }
    this.pointers.set(event.pointerId, point);

    if (this.pointers.size >= 2) {
      this.pinch();
      return;
    }
    if (this.dragStart && !this.dragging) {
      const slipped = Math.hypot(point.x - this.dragStart.x, point.y - this.dragStart.y);
      this.dragging = slipped > TAP_SLOP_PX[kindOf(event)];
      if (this.dragging && this.grabbing) this.handlers.onGrabStart(this.toWorld(this.dragStart));
    }
    if (this.dragging && this.grabbing) {
      this.handlers.onGrabMove(this.toWorld(point));
    } else if (this.dragging) {
      this.moved = true;
      this.moveTo(this.world.x + point.x - previous.x, this.world.y + point.y - previous.y);
    } else if (event.pointerType === "mouse") {
      this.handlers.onHover(this.toWorld(point));
    }
  };

  private onPointerUp = (event: PointerEvent) => {
    // The release of a press that never started here (right click) is not a tap.
    if (!this.pointers.has(event.pointerId)) return;
    const wasTap = this.pointers.size === 1 && !this.dragging && this.dragStart !== null && event.button === 0;
    this.endGrab(true);
    this.release(event.pointerId);
    if (wasTap) {
      if (kindOf(event) === "touch") skipBrowserClick();
      const screen = this.local(event);
      this.handlers.onTap(screen, this.toWorld(screen), kindOf(event));
    }
  };

  private onPointerCancel = (event: PointerEvent) => {
    this.endGrab(false);
    this.release(event.pointerId);
  };

  private endGrab(dropped: boolean): void {
    const carried = this.grabbing && this.dragging;
    this.grabbing = false;
    if (carried) this.handlers.onGrabEnd(dropped);
  }

  private release(pointerId: number): void {
    this.pointers.delete(pointerId);
    if (this.pointers.size < 2) this.pinchDistance = null;
    if (this.pointers.size === 0) {
      this.dragStart = null;
      this.dragging = false;
    }
  }

  private onWheel = (event: WheelEvent) => {
    event.preventDefault();
    this.zoomAround(this.local(event), Math.exp(-event.deltaY * 0.0015));
  };

  private pinch(): void {
    const distance = this.currentPinchDistance();
    if (this.pinchDistance && distance) {
      const [a, b] = [...this.pointers.values()];
      this.zoomAround({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance / this.pinchDistance);
    }
    this.pinchDistance = distance;
  }

  private currentPinchDistance(): number | null {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : null;
  }

  private zoomAround(screen: Point, factor: number): void {
    const before = this.toWorld(screen);
    const zoom = this.clampZoom(this.world.scale.x * factor);
    this.world.scale.set(zoom);
    this.moveTo(screen.x - before.x * zoom, screen.y - before.y * zoom);
    this.moved = true;
    this.onZoomed(zoom);
  }

  /** Never so far out that the view is bigger than the limits. */
  private clampZoom(zoom: number): number {
    const { clientWidth, clientHeight } = this.canvas;
    const covers = this.limits
      ? Math.max(clientWidth / (this.limits.maxX - this.limits.minX), clientHeight / (this.limits.maxY - this.limits.minY))
      : 0;
    return clamp(zoom, Math.max(covers, this.minZoom), MAX_ZOOM);
  }

  /** Moves the world's origin to a canvas point, stopping at the limits. */
  private moveTo(x: number, y: number): void {
    const { limits } = this;
    const zoom = this.world.scale.x;
    const { clientWidth, clientHeight } = this.canvas;
    this.world.position.set(
      limits ? clamp(x, clientWidth - limits.maxX * zoom, -limits.minX * zoom) : x,
      limits ? clamp(y, clientHeight - limits.maxY * zoom, -limits.minY * zoom) : y,
    );
  }
}

const kindOf = (event: PointerEvent): PointerKind => (event.pointerType === "mouse" ? "mouse" : "touch");

/**
 * After a tap the browser also clicks, on whatever is under the finger by then: in the dialog the tap has just
 * opened, that would press a button the player has not even seen.
 */
function skipBrowserClick(): void {
  const waiting = new AbortController();
  const options = { capture: true, signal: waiting.signal };
  const skip = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    waiting.abort();
  };
  window.addEventListener("click", skip, options);
  // It never came, as after a long press: the next click is a real one.
  window.addEventListener("pointerdown", () => waiting.abort(), options);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
