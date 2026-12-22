import type { Container } from "pixi.js";
import type { Point } from "./iso";

const DRAG_THRESHOLD_PX = 6;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 3;

export type CameraHandlers = {
  /** A click/tap that did not turn into a drag. Points are canvas CSS pixels. */
  onTap: (screen: Point, world: Point) => void;
  /** Mouse hover (no button pressed); null when the pointer leaves the canvas. */
  onHover: (world: Point | null) => void;
};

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
  private pinchDistance: number | null = null;
  private readonly abort = new AbortController();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly world: Container,
    private readonly handlers: CameraHandlers,
  ) {
    const options = { signal: this.abort.signal };
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", this.onPointerDown, options);
    canvas.addEventListener("pointermove", this.onPointerMove, options);
    canvas.addEventListener("pointerup", this.onPointerUp, options);
    canvas.addEventListener("pointercancel", this.onPointerCancel, options);
    canvas.addEventListener("pointerleave", () => this.handlers.onHover(null), options);
    canvas.addEventListener("wheel", this.onWheel, { ...options, passive: false });
  }

  toWorld(screen: Point): Point {
    const scale = this.world.scale.x;
    return { x: (screen.x - this.world.x) / scale, y: (screen.y - this.world.y) / scale };
  }

  /** Centers the room and zooms so it fits the viewport (minus the HUD band). */
  fit(bounds: WorldBounds, viewport: { width: number; height: number }, topInset = 72): void {
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    const usableHeight = Math.max(100, viewport.height - topInset);
    const zoom = clamp(Math.min(viewport.width / width, usableHeight / height) * 0.9, MIN_ZOOM, MAX_ZOOM);
    this.world.scale.set(zoom);
    this.world.position.set(
      viewport.width / 2 - ((bounds.minX + bounds.maxX) / 2) * zoom,
      topInset + usableHeight / 2 - ((bounds.minY + bounds.maxY) / 2) * zoom,
    );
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
    this.canvas.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, this.local(event));
    if (this.pointers.size === 1) {
      this.dragStart = this.local(event);
      this.dragging = false;
    } else {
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
      this.dragging = Math.hypot(point.x - this.dragStart.x, point.y - this.dragStart.y) > DRAG_THRESHOLD_PX;
    }
    if (this.dragging) {
      this.world.x += point.x - previous.x;
      this.world.y += point.y - previous.y;
    } else if (event.pointerType === "mouse") {
      this.handlers.onHover(this.toWorld(point));
    }
  };

  private onPointerUp = (event: PointerEvent) => {
    const wasTap = this.pointers.size === 1 && !this.dragging && this.dragStart !== null;
    this.release(event.pointerId);
    if (wasTap) {
      const screen = this.local(event);
      this.handlers.onTap(screen, this.toWorld(screen));
    }
  };

  private onPointerCancel = (event: PointerEvent) => this.release(event.pointerId);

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
    const zoom = clamp(this.world.scale.x * factor, MIN_ZOOM, MAX_ZOOM);
    this.world.scale.set(zoom);
    this.world.position.set(screen.x - before.x * zoom, screen.y - before.y * zoom);
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
