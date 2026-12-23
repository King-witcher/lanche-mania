"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PresenceResult, StrollTarget } from "../../application/presence";
import { sayGoodbye, sendNews } from "../presence/presence-client";
import { isAtDoor, scenePeople } from "../presence/scene-people";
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
  const latest = useRef({ isOpen, onOpeningChange, people });
  const sent = useRef(0);
  const adopted = useRef(0);
  const asking = useRef(0);
  /** Changes with every new destination: whoever waited for the previous one gives up. */
  const turn = useRef(0);

  useEffect(() => {
    latest.current = { isOpen, onOpeningChange, people };
  });

  const send = useCallback(
    async (target?: StrollTarget): Promise<PresenceResult | null> => {
      const seq = ++sent.current;
      const result = await sendNews(hostId, target);
      if (result?.ok && seq > adopted.current) {
        adopted.current = seq;
        setPeople(scenePeople(result.presence, performance.now()));
        if (result.presence.isOpen !== latest.current.isOpen) latest.current.onOpeningChange();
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
        const me = latest.current.people.find(({ id }) => id === visitorId);
        await send(followOpening(latest.current.isOpen, me));
      }
      if (!stopped) timer = setTimeout(renew, NEWS_EVERY_MS);
    };
    void renew();
    window.addEventListener("pagehide", goodbye);
    return () => {
      stopped = true;
      turn.current++;
      clearTimeout(timer);
      window.removeEventListener("pagehide", goodbye);
      goodbye();
    };
  }, [hostId, visitorId, send]);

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

/** Out when the café closes, back in when it opens. */
function followOpening(isOpen: boolean, me: ScenePerson | undefined): StrollTarget | undefined {
  if (!isOpen) return me && isAtDoor(me) ? undefined : { to: "door" };
  return me && isAtDoor(me) ? { to: "inside" } : undefined;
}

export type WalkTo = ReturnType<typeof useStroll>["walkTo"];
