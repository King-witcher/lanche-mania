"use client";

import { useCallback, useMemo, type RefObject } from "react";
import { messHelpReward, visitorServingXp } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { Mess } from "@/modules/social/client";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import type { GiftInput, LetterInput } from "../action-input";
import { useClock } from "../clock/use-clock";
import { messIdOf, type SceneHandle } from "../scene/types";
import { wasTaken } from "../state/use-server-line";
import {
  cleanNeighborMess,
  favoriteFromVisit,
  helpNeighbor,
  orderAtNeighbor,
  orderAtResident,
  rateNeighbor,
  sendGiftFromVisit,
  sendLetterFromVisit,
} from "../visit-actions";
import { takesHelpAt } from "./stove-help";
import type { RunVisitAction } from "./use-visit";

type Options = {
  run: RunVisitAction;
  snapshot: VisitSnapshot;
  /** The last one the server sent, even before React draws it. */
  latest: () => VisitSnapshot;
  scene: RefObject<SceneHandle | null>;
};

/**
 * Visit actions with the floating feedback shown over the furniture on success. A second click
 * on what the first one is already cleaning, or rating, does nothing.
 */
export function useVisitActions({ run, snapshot, latest, scene }: Options) {
  const { username: hostUsername, isResident } = snapshot.host;
  /** The visitor's, which says what each action gives. */
  const { level } = snapshot.visitor;
  const clock = useClock();

  const order = useCallback(
    async (counterId: string, seatId: string) => {
      const result = await run(() => (isResident ? orderAtResident(hostUsername, counterId) : orderAtNeighbor(hostUsername, counterId, 1)));
      if (result?.ok) scene.current?.floatAtItem(seatId, `+${visitorServingXp(level)} XP`);
      return result?.ok ?? false;
    },
    [run, hostUsername, isResident, level, scene],
  );

  const help = useCallback(
    async (stoveId: string) => {
      const isStillSpoiled = () => latest().kitchen.stoves.some((stove) => stove.id === stoveId && takesHelpAt(stove, clock.now()));
      const result = await run(() => helpNeighbor(hostUsername, stoveId), isStillSpoiled);
      if (result?.ok) scene.current?.floatAtItem(stoveId, "Fogão limpo", "info");
      return result?.ok ?? false;
    },
    [run, hostUsername, latest, clock, scene],
  );

  const cleanMess = useCallback(
    async (mess: Mess) => {
      const isStillThere = () => latest().messes.some(({ slot }) => slot === mess.slot);
      const result = await run(() => cleanNeighborMess(hostUsername, mess.slot), isStillThere);
      const { coins, xp } = messHelpReward(level);
      if (result?.ok) scene.current?.floatAtItem(mess.on === "table" ? mess.tableId : messIdOf(mess), `+${formatCoins(coins)} moedas, +${xp} XP`);
    },
    [run, hostUsername, latest, level, scene],
  );

  const setFavorite = useCallback(
    (neighborId: string, favorite: boolean) => run(() => favoriteFromVisit(hostUsername, neighborId, favorite)),
    [run, hostUsername],
  );

  const rate = useCallback(
    () => run(() => rateNeighbor(hostUsername), () => latest().allowance.canRate),
    [run, hostUsername, latest],
  );

  const sendLetter = useCallback(
    (letter: LetterInput) => wasTaken(run(() => sendLetterFromVisit(hostUsername, letter))),
    [run, hostUsername],
  );

  const sendGift = useCallback(
    (gift: GiftInput) => wasTaken(run(() => sendGiftFromVisit(hostUsername, gift))),
    [run, hostUsername],
  );

  return useMemo(
    () => ({ order, help, cleanMess, setFavorite, rate, sendLetter, sendGift }),
    [order, help, cleanMess, setFavorite, rate, sendLetter, sendGift],
  );
}

export type VisitActions = ReturnType<typeof useVisitActions>;
