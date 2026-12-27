"use client";

import { type RefObject, useCallback, useEffect, useMemo, useRef } from "react";
import { type SeatSpot, seatSpots } from "@/modules/cafe/client";
import { destinationOf } from "@/modules/social/client";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import type { SceneHandle, ScenePerson } from "../scene/types";
import type { Meal } from "./use-meal";
import type { WalkTo } from "../presence/use-stroll";
import type { VisitActions } from "./use-visit-actions";

type TableOptions = {
  snapshot: VisitSnapshot;
  people: readonly ScenePerson[];
  walkTo: WalkTo;
  actions: VisitActions;
  meal: Meal;
  scene: RefObject<SceneHandle | null>;
};

/** The visitor's place at a table: sitting down, and ordering from there (GDD §12). */
export function useTable({ snapshot, people, walkTo, actions, meal, scene }: TableOptions) {
  const seats = useMemo(() => seatSpots(snapshot.cafe), [snapshot.cafe]);
  const me = people.find(({ id }) => id === snapshot.visitor.player.id);
  const seat = me ? seatAt(seats, destinationOf(me)) : null;
  const latest = useRef({ seats, seat, snapshot });
  useEffect(() => {
    latest.current = { seats, seat, snapshot };
  });

  /** On that chair, or at that table; somebody else's becomes the closest free one. True once seated. */
  const sitAt = useCallback(
    (itemId: string): Promise<boolean> => {
      const { seats, seat } = latest.current;
      if (seat && (seat.chairId === itemId || seat.tableId === itemId)) return walkTo({ to: "seat", chairId: seat.chairId });
      // With no seat free on screen, a customer gives up theirs.
      const theirs = seats.find(({ chairId, tableId }) => chairId === itemId || tableId === itemId);
      return walkTo({ to: "seat", chairId: scene.current?.freeSeatNear(itemId) ?? theirs?.chairId });
    },
    [walkTo, scene],
  );

  /** One serving, from the table they are at or, still standing, from the closest free one to the counter. */
  const order = useCallback(
    async (counterId: string): Promise<void> => {
      const chairId = latest.current.seat?.chairId ?? scene.current?.freeSeatNear(counterId) ?? undefined;
      if (!(await walkTo({ to: "seat", chairId }))) return;
      meal.begin();
      if (!(await actions.order(counterId, latest.current.seat?.chairId ?? counterId))) meal.cancel();
    },
    [walkTo, actions, meal, scene],
  );

  return { seat, sitAt, order };
}

const seatAt = (seats: readonly SeatSpot[], { x, y }: { x: number; y: number }) => seats.find(({ cell }) => cell.x === x && cell.y === y) ?? null;

export type Table = ReturnType<typeof useTable>;
