"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PersonView, PresenceResult, PresenceView, StrollTarget } from "../../application/contracts/presence";
import type { ScenePerson } from "../scene/types";
import { OFFLINE_MESSAGE } from "../state/use-server-line";
import { isAwayNow } from "./attention";
import type { PlayerNews, PresenceLink } from "./presence-client";
import { scenePeople } from "./scene-people";

/** With somebody else there: often enough to follow their steps. */
const NEWS_EVERY_MS = 1_000;

/** The server takes a limited list; the rest goes next time. */
const HEARD_PER_NEWS = 100;

const NOBODY: readonly ScenePerson[] = [];

type StrollOptions = {
  /** To the café where they are. Always the same object: a new one starts over. */
  link: PresenceLink;
  playerId: string;
  /** Between the news of somebody alone there. */
  aloneMs?: number;
  /** Somebody only this screen shows, besides the people in the answer. */
  alsoThere?: (presence: PresenceView) => PersonView | null;
  /** Everybody there, with each news. */
  onPeople?: (people: readonly ScenePerson[]) => void;
  notify: (text: string) => void;
};

/**
 * The player's own steps and words at a café, theirs or a neighbor's (GDD
 * §12), and everybody else's. The server decides every walk; here it is asked
 * for, waited for and renewed regularly, which is also what keeps them there.
 */
export function useStroll({ link, playerId, aloneMs = NEWS_EVERY_MS, alsoThere, onPeople, notify }: StrollOptions) {
  const [people, setPeople] = useState(NOBODY);
  /** Lines the player read and the server does not know of yet. */
  const heardLines = useRef(new Set<string>());
  const latest = useRef({ alsoThere, onPeople, notify });
  const inFlight = useRef<Promise<unknown> | null>(null);
  const sent = useRef(0);
  const adopted = useRef(0);
  const asking = useRef(0);
  const hasCompany = useRef(false);
  /** Changes with every new destination: whoever waited for the previous one gives up. */
  const turn = useRef(0);

  useEffect(() => {
    latest.current = { alsoThere, onPeople, notify };
  });

  const send = useCallback(
    async (news: PlayerNews): Promise<PresenceResult | null> => {
      const seq = ++sent.current;
      const request = link.send(news);
      inFlight.current = request;
      const result = await request;
      if (result?.ok && seq > adopted.current) {
        adopted.current = seq;
        const { presence } = result;
        const extra = latest.current.alsoThere?.(presence);
        const there = scenePeople(extra ? { ...presence, people: [...presence.people, extra] } : presence, playerId, performance.now());
        hasCompany.current = there.some(({ isMe }) => !isMe);
        setPeople(there);
        latest.current.onPeople?.(there);
      }
      return result;
    },
    [link, playerId],
  );

  /** Something the player asked for: meanwhile no regular news go out, or an older answer could undo it. */
  const ask = useCallback(
    async (news: PlayerNews): Promise<PresenceResult | null> => {
      asking.current++;
      return send(news).finally(() => asking.current--);
    },
    [send],
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let isRenewing = false;
    const goodbye = () => link.leave();
    const renew = async () => {
      isRenewing = true;
      if (document.visibilityState === "visible" && asking.current === 0) {
        const heard = [...heardLines.current].slice(0, HEARD_PER_NEWS);
        // Until the first answer, they are still arriving.
        const result = await send({ target: adopted.current === 0 ? { to: "inside" } : undefined, isAway: isAwayNow(), heard });
        if (result?.ok) for (const id of heard) heardLines.current.delete(id);
      }
      isRenewing = false;
      if (!stopped) timer = setTimeout(renew, hasCompany.current ? NEWS_EVERY_MS : aloneMs);
    };
    // Not right away: React's double mount in development would arrive twice.
    timer = setTimeout(renew, 0);
    const onLook = () => {
      if (document.visibilityState === "hidden") return link.lookAway();
      if (isRenewing) return;
      // Awake again for everybody without waiting for the next turn.
      clearTimeout(timer);
      timer = setTimeout(renew, 0);
    };
    document.addEventListener("visibilitychange", onLook);
    window.addEventListener("pagehide", goodbye);
    return () => {
      stopped = true;
      turn.current++;
      clearTimeout(timer);
      window.removeEventListener("pagehide", goodbye);
      document.removeEventListener("visibilitychange", onLook);
      // After the last walk asked for, or that one would bring them back.
      void inFlight.current?.finally(goodbye);
    };
  }, [link, aloneMs, send]);

  /** Walks there. True once arrived; false when there is no way or another walk came first. */
  const walkTo = useCallback(
    async (target: StrollTarget): Promise<boolean> => {
      const mine = ++turn.current;
      const result = await ask({ target });
      if (mine !== turn.current) return false;
      if (!result?.ok) {
        latest.current.notify(result?.error ?? OFFLINE_MESSAGE);
        return false;
      }
      const me = scenePeople(result.presence, playerId, performance.now()).find(({ isMe }) => isMe);
      if (!me) return false;
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, me.arrivesAt - performance.now())));
      return mine === turn.current;
    },
    [ask, playerId],
  );

  /** Says it over their head, for everybody there. True once said; the same `lineId` again is not said twice. */
  const say = useCallback(
    async (text: string, lineId: string): Promise<boolean> => {
      const result = await ask({ say: text, lineId });
      if (!result?.ok) latest.current.notify(result?.error ?? OFFLINE_MESSAGE);
      return result?.ok ?? false;
    },
    [ask],
  );

  /** The player read this line: the server need not keep it any longer. It goes with the next news. */
  const markRead = useCallback((lineId: string) => void heardLines.current.add(lineId), []);

  return { people, walkTo, say, markRead };
}

export type WalkTo = ReturnType<typeof useStroll>["walkTo"];
export type Say = ReturnType<typeof useStroll>["say"];
