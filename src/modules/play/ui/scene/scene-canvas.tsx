"use client";

import { useEffect, useRef } from "react";
import type { CafeScene } from "./cafe-scene";
import type { SceneCallbacks, SceneHandle, SceneSnapshot, SceneView } from "./types";

type SceneCanvasProps = SceneCallbacks & {
  snapshot: SceneSnapshot;
  nowMs: number;
  view: SceneView;
  /** Receives the live scene (or null on unmount) to trigger floating texts. */
  onReady?: (scene: SceneHandle | null) => void;
};

/**
 * React wrapper of the Pixi scene. Pixi touches `window`, so the scene module
 * is imported only inside the effect. Safe under Strict Mode double mounting:
 * a scene that finishes initializing after unmount is destroyed right away.
 */
export function SceneCanvas({ snapshot, nowMs, view, onReady, ...callbacks }: SceneCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<CafeScene | null>(null);
  /** Outlives the scene: Next hides a page left behind and creates a new scene on the way back. */
  const missedShown = useRef(0);
  const latest = useRef({ snapshot, nowMs, view, callbacks, onReady });

  useEffect(() => {
    latest.current = { snapshot, nowMs, view, callbacks, onReady };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let scene: CafeScene | null = null;

    const stableCallbacks: SceneCallbacks = {
      onTileClick: (cell, screen) => latest.current.callbacks.onTileClick(cell, screen),
      onItemClick: (id, screen) => latest.current.callbacks.onItemClick(id, screen),
      onItemMenu: (id) => latest.current.callbacks.onItemMenu?.(id),
      onItemHover: (id) => latest.current.callbacks.onItemHover?.(id),
      onNeighborClick: (id) => latest.current.callbacks.onNeighborClick?.(id),
      onDoorClick: () => latest.current.callbacks.onDoorClick?.(),
      onMailboxClick: () => latest.current.callbacks.onMailboxClick?.(),
      onMeClick: () => latest.current.callbacks.onMeClick?.(),
      onExpansionClick: () => latest.current.callbacks.onExpansionClick?.(),
      onGuestSettled: (id) => latest.current.callbacks.onGuestSettled?.(id),
      onGuestPaid: () => latest.current.callbacks.onGuestPaid?.(),
      onEdit: (event) => latest.current.callbacks.onEdit?.(event),
    };

    void import("./cafe-scene").then(async ({ CafeScene }) => {
      const created = await CafeScene.create(host, stableCallbacks, missedShown.current);
      if (cancelled) {
        created.destroy();
        return;
      }
      scene = created;
      sceneRef.current = created;
      const { snapshot: s, nowMs: n, view: v } = latest.current;
      created.update(s, n, v);
      missedShown.current = s.missed;
      latest.current.onReady?.(created);
    });

    return () => {
      cancelled = true;
      scene?.destroy();
      sceneRef.current = null;
      latest.current.onReady?.(null);
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    sceneRef.current.update(snapshot, nowMs, view);
    missedShown.current = snapshot.missed;
  }, [snapshot, nowMs, view]);

  return <div ref={hostRef} className="absolute inset-0 overflow-hidden" aria-label="Lanchonete" role="img" />;
}
