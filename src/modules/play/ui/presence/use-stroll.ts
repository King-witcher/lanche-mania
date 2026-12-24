"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PersonView, PresenceResult, PresenceView, StrollTarget } from "../../application/presence";
import type { ScenePerson } from "../scene/types";
import type { PlayerNews, PresenceLink } from "./presence-client";
import { isAtDoor, scenePeople } from "./scene-people";

/** With somebody else there: often enough to follow their steps. */
const NEWS_EVERY_MS = 1_000;
const OFFLINE_MESSAGE = "Sem conexão com o servidor. Tentando de novo em instantes.";

const NOBODY: readonly ScenePerson[] = [];

type StrollOptions = {
  /** To the café where they are. Always the same object: a new one starts over. */
  link: PresenceLink;
  playerId: string;
  /** Between the news of somebody alone there. */
  aloneMs?: number;
  /** Where the regular news take the player, if anywhere. `isArrival`: until the first answer. */
  nextStep: (isArrival: boolean) => StrollTarget | undefined;
  /** Somebody only this screen shows, besides the people in the answer. */
  alsoThere?: (presence: PresenceView) => PersonView | null;
  onPresence: (presence: PresenceView, people: readonly ScenePerson[]) => void;
  notify: (text: string) => void;
};

/**
 * The player's own steps and words at a café, theirs or a neighbor's (GDD
 * §12), and everybody else's. The server decides every walk; here it is asked
 * for, waited for and renewed regularly, which is also what keeps them there.
 */
export function useStroll({ link, playerId, aloneMs = NEWS_EVERY_MS, nextStep, alsoThere, onPresence, notify }: StrollOptions) {
  const [people, setPeople] = useState(NOBODY);
  const latest = useRef({ nextStep, alsoThere, onPresence, notify });
  const inFlight = useRef<Promise<unknown> | null>(null);
  const sent = useRef(0);
  const adopted = useRef(0);
  const asking = useRef(0);
  const hasCompany = useRef(false);
  /** Changes with every new destination: whoever waited for the previous one gives up. */
  const turn = useRef(0);

  useEffect(() => {
    latest.current = { nextStep, alsoThere, onPresence, notify };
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
        latest.current.onPresence(presence, there);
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
    const goodbye = () => link.leave();
    const renew = async () => {
      if (document.visibilityState === "visible" && asking.current === 0) {
        await send({ target: latest.current.nextStep(adopted.current === 0) });
      }
      if (!stopped) timer = setTimeout(renew, hasCompany.current ? NEWS_EVERY_MS : aloneMs);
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
  }, [link, aloneMs, send]);

  /** Walks there. True once arrived; false when there is no way, they were left at the door or another walk came first. */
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
      if (!me || isAtDoor(me)) return false;
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, me.arrivesAt - performance.now())));
      return mine === turn.current;
    },
    [ask, playerId],
  );

  /** Says it over their head, for everybody there. True once said. */
  const say = useCallback(
    async (text: string): Promise<boolean> => {
      const result = await ask({ say: text });
      if (!result?.ok) latest.current.notify(result?.error ?? OFFLINE_MESSAGE);
      return result?.ok ?? false;
    },
    [ask],
  );

  return { people, walkTo, say };
}

export type WalkTo = ReturnType<typeof useStroll>["walkTo"];
export type Say = ReturnType<typeof useStroll>["say"];
