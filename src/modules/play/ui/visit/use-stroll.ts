"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PresenceResult, StrollTarget } from "../../application/presence";
import { sayGoodbye, sendNews } from "../presence/presence-client";
import { scenePeople } from "../presence/scene-people";
import type { ScenePerson } from "../scene/types";

const NEWS_EVERY_MS = 1_000;
const OFFLINE_MESSAGE = "Sem conexão com o servidor. Tentando de novo em instantes.";

type StrollOptions = {
  hostId: string;
  visitorId: string;
  /** What the visit's snapshot says: it knows first when the café closes by itself. */
  isOpen: boolean;
  notify: (text: string) => void;
  /** The host opened or closed since that snapshot. */
  onOpeningChange: () => void;
};

/**
 * The visitor's own steps at a neighbor's café (GDD §12), and everybody
 * else's. The server decides every walk; here it is asked for, waited for and
 * renewed each second, which is also what keeps the visitor there.
 */
export function useStroll({ hostId, visitorId, isOpen, notify, onOpeningChange }: StrollOptions) {
  const [people, setPeople] = useState<readonly ScenePerson[]>([]);
  const latest = useRef({ isOpen, onOpeningChange });
  /** As in the last answer. A café that closed by itself stays open there until its owner is back, so only a change counts. */
  const savedOpen = useRef<boolean | null>(null);
  const inFlight = useRef<Promise<unknown> | null>(null);
  const sent = useRef(0);
  const adopted = useRef(0);
  const asking = useRef(0);
  /** Changes with every new destination: whoever waited for the previous one gives up. */
  const turn = useRef(0);

  useEffect(() => {
    latest.current = { isOpen, onOpeningChange };
  });

  const send = useCallback(
    async (target?: StrollTarget): Promise<PresenceResult | null> => {
      const seq = ++sent.current;
      const request = sendNews(hostId, target);
      inFlight.current = request;
      const result = await request;
      if (result?.ok && seq > adopted.current) {
        adopted.current = seq;
        setPeople(scenePeople(result.presence, performance.now()));
        const before = savedOpen.current ?? latest.current.isOpen;
        savedOpen.current = result.presence.isOpen;
        if (result.presence.isOpen !== before) latest.current.onOpeningChange();
      }
      return result;
    },
    [hostId],
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const goodbye = () => sayGoodbye(hostId);
    const renew = async () => {
      // An older answer must not undo the walk the player just asked for.
      if (document.visibilityState === "visible" && asking.current === 0) {
        await send(nextStep(latest.current.isOpen, savedOpen.current === null));
      }
      if (!stopped) timer = setTimeout(renew, NEWS_EVERY_MS);
    };
    // Not right away: React's double mount in development would arrive twice.
    timer = setTimeout(renew, 0);
    window.addEventListener("pagehide", goodbye);
    return () => {
      stopped = true;
      turn.current++;
      clearTimeout(timer);
      window.removeEventListener("pagehide", goodbye);
      // After the last walk asked for, or that one would bring them back.
      void inFlight.current?.finally(goodbye);
    };
  }, [hostId, send]);

  /** Walks there. True once arrived; false when there is no way, the café is closed or another walk came first. */
  const walkTo = useCallback(
    async (target: StrollTarget): Promise<boolean> => {
      const mine = ++turn.current;
      asking.current++;
      const result = await send(target).finally(() => asking.current--);
      if (mine !== turn.current) return false;
      if (!result?.ok) {
        notify(result?.error ?? OFFLINE_MESSAGE);
        return false;
      }
      const me = scenePeople(result.presence, performance.now()).find(({ id }) => id === visitorId);
      if (!me || !result.presence.isOpen) return false;
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, me.arrivesAt - performance.now())));
      return mine === turn.current;
    },
    [send, notify, visitorId],
  );

  return { people, walkTo };
}

/** The server keeps who is at the door there, and brings them in when the owner opens. It does not know yet of a café that closed by itself. */
function nextStep(isOpen: boolean, isArrival: boolean): StrollTarget | undefined {
  if (!isOpen) return { to: "door" };
  return isArrival ? { to: "inside" } : undefined;
}

export type WalkTo = ReturnType<typeof useStroll>["walkTo"];
