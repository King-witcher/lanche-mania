"use client";

import { useEffect, useRef, useState } from "react";
import type { CafeScene } from "./cafe-scene";
import type { SceneCallbacks, SceneHandle, SceneSnapshot, SceneView } from "./types";

type SceneCanvasProps = SceneCallbacks & {
  snapshot: SceneSnapshot;
  nowMs: number;
  view: SceneView;
  /** Receives the live scene (or null on unmount) to trigger floating texts. */
  onReady?: (scene: SceneHandle | null) => void;
};

/** The scene or, when it cannot open (a file did not come, no WebGL), a way to try again. */
export function SceneCanvas(props: SceneCanvasProps) {
  const [failed, setFailed] = useState(false);
  if (!failed) return <LiveScene {...props} onFailed={() => setFailed(true)} />;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-amber-50 px-6 text-center font-semibold text-amber-900">
      <p>Não deu para desenhar a lanchonete.</p>
      <button type="button" className="gm-btn" onClick={() => setFailed(false)}>
        Tentar de novo
      </button>
    </div>
  );
}

/**
 * React wrapper of the Pixi scene. Pixi touches `window`, so the scene module
 * is imported only inside the effect. Safe under Strict Mode double mounting:
 * a scene that finishes initializing after unmount is destroyed right away.
 */
function LiveScene({ snapshot, nowMs, view, onReady, onFailed, ...callbacks }: SceneCanvasProps & { onFailed: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<CafeScene | null>(null);
  const latest = useRef({ snapshot, nowMs, view, callbacks, onReady, onFailed });

  useEffect(() => {
    latest.current = { snapshot, nowMs, view, callbacks, onReady, onFailed };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let scene: CafeScene | null = null;

    const stableCallbacks: SceneCallbacks = {
      onTileClick: (cell, screen) => latest.current.callbacks.onTileClick(cell, screen),
      onItemClick: (id, screen) => latest.current.callbacks.onItemClick(id, screen),
      onSweep: (id) => latest.current.callbacks.onSweep?.(id),
      onItemMenu: (id) => latest.current.callbacks.onItemMenu?.(id),
      onItemHover: (id) => latest.current.callbacks.onItemHover?.(id),
      onNeighborClick: (id) => latest.current.callbacks.onNeighborClick?.(id),
      onDoorClick: () => latest.current.callbacks.onDoorClick?.(),
      onMailboxClick: () => latest.current.callbacks.onMailboxClick?.(),
      onMeClick: () => latest.current.callbacks.onMeClick?.(),
      onExpansionClick: () => latest.current.callbacks.onExpansionClick?.(),
      onGuestSettled: (id) => latest.current.callbacks.onGuestSettled?.(id),
      onGuestPaid: () => latest.current.callbacks.onGuestPaid?.(),
      onWordsRead: (id) => latest.current.callbacks.onWordsRead?.(id),
      onEdit: (event) => latest.current.callbacks.onEdit?.(event),
    };

    const open = async () => {
      const { CafeScene } = await import("./cafe-scene");
      const created = await CafeScene.create(host, stableCallbacks, latest.current.snapshot);
      if (cancelled) return created.destroy();
      scene = created;
      sceneRef.current = created;
      const { snapshot: s, nowMs: n, view: v } = latest.current;
      created.update(s, n, v);
      latest.current.onReady?.(created);
    };
    open().catch((error: unknown) => {
      console.error("[scene] could not open", error);
      if (!cancelled) latest.current.onFailed();
    });

    return () => {
      cancelled = true;
      scene?.destroy();
      sceneRef.current = null;
      latest.current.onReady?.(null);
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.update(snapshot, latest.current.nowMs, view);
  }, [snapshot, view]);

  useEffect(() => {
    sceneRef.current?.setNow(nowMs);
  }, [nowMs]);

  return <div ref={hostRef} className="absolute inset-0 overflow-hidden" aria-label="Lanchonete" role="img" />;
}
