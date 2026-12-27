"use client";

import { useCallback, useMemo, type RefObject } from "react";
import { messHelpReward, visitorServingXp } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { Mess } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import type { GiftInput, LetterInput } from "../action-input";
import { messIdOf, type SceneHandle } from "../scene/types";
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
import type { RunVisitAction } from "./use-visit";

/** Visit actions with the floating feedback shown over the furniture on success. `level`: the visitor's, which says what each one gives. */
export function useVisitActions(
  run: RunVisitAction,
  { username: hostUsername, isResident }: NeighborView,
  level: number,
  scene: RefObject<SceneHandle | null>,
) {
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
      const result = await run(() => helpNeighbor(hostUsername, stoveId));
      if (result?.ok) scene.current?.floatAtItem(stoveId, "Fogão limpo", "info");
      return result?.ok ?? false;
    },
    [run, hostUsername, scene],
  );

  const cleanMess = useCallback(
    async (mess: Mess) => {
      const result = await run(() => cleanNeighborMess(hostUsername, mess.slot));
      const { coins, xp } = messHelpReward(level);
      if (result?.ok) scene.current?.floatAtItem(mess.on === "table" ? mess.tableId : messIdOf(mess), `+${formatCoins(coins)} moedas, +${xp} XP`);
    },
    [run, hostUsername, level, scene],
  );

  const setFavorite = useCallback(
    (neighborId: string, favorite: boolean) => run(() => favoriteFromVisit(hostUsername, neighborId, favorite)),
    [run, hostUsername],
  );

  const rate = useCallback(() => run(() => rateNeighbor(hostUsername)), [run, hostUsername]);

  const sendLetter = useCallback(
    async (letter: LetterInput) => (await run(() => sendLetterFromVisit(hostUsername, letter)))?.ok ?? false,
    [run, hostUsername],
  );

  const sendGift = useCallback(
    async (gift: GiftInput) => (await run(() => sendGiftFromVisit(hostUsername, gift)))?.ok ?? false,
    [run, hostUsername],
  );

  return useMemo(
    () => ({ order, help, cleanMess, setFavorite, rate, sendLetter, sendGift }),
    [order, help, cleanMess, setFavorite, rate, sendLetter, sendGift],
  );
}

export type VisitActions = ReturnType<typeof useVisitActions>;
