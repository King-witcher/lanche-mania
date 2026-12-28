"use client";

import { useMemo } from "react";
import type { CafeView } from "@/modules/cafe/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useNowValue } from "../clock/use-clock";
import type { ScenePerson, SceneSnapshot, SceneView } from "../scene/types";
import { cityNeighbors } from "../state/city-neighbors";
import { expansionOffer } from "../state/expansion-offer";
import type { HallGuest } from "../state/hall-guests";
import { type TryOn, withTryOn } from "../try-on/try-on";
import { canEmpty } from "./served-dishes";
import type { SupplyTargets } from "./supply-targets";
import type { ScreenModeApi } from "./use-screen-mode";

type Options = {
  snapshot: GameSnapshot;
  /** The layout with the changes still on their way to the server. */
  cafe: CafeView;
  tryOn: TryOn | null;
  guests: readonly HallGuest[];
  people: readonly ScenePerson[];
  hasMail: boolean;
  modeApi: ScreenModeApi;
  /** Where what the player holds can be used. */
  offers?: SupplyTargets;
  /** Past the tutorial and playing: there is somebody to write to, and to speak to. */
  isSociable: boolean;
  /** A panel or a dialog is open over the room. */
  isCovered: boolean;
};

/** What the scene draws and what answers the pointer in it. The same objects until something in them changes: each new one makes the scene look at everything again. */
export function useSceneModel(options: Options): { sceneSnapshot: SceneSnapshot; sceneView: SceneView } {
  const { snapshot, cafe, tryOn, guests, people, hasMail, modeApi, offers, isSociable, isCovered } = options;
  const sceneSnapshot = useMemo(
    () => ({
      ...snapshot,
      cafe: tryOn ? withTryOn(cafe, tryOn, snapshot.serverNow) : cafe,
      guests,
      people,
      city: cityNeighbors(snapshot.neighbors),
      hasMail,
      expansion: tryOn ? null : expansionOffer(snapshot),
    }),
    [snapshot, cafe, tryOn, guests, people, hasMail],
  );

  const isPlaying = modeApi.mode.kind === "play";
  const sweepableIds = useNowValue((nowMs) =>
    isPlaying ? snapshot.kitchen.stoves.flatMap((stove) => (canEmpty(stove, nowMs) ? [stove.id] : [])).join() : "",
  );
  const sceneView = useMemo(
    () => ({
      ...modeApi.sceneView,
      offers,
      sweepable: new Set(sweepableIds.split(",")),
      mailboxIsButton: isSociable,
      meIsButton: isSociable,
      marksFreeStoves: isPlaying,
      isCovered,
    }),
    [modeApi.sceneView, offers, sweepableIds, isPlaying, isSociable, isCovered],
  );
  return { sceneSnapshot, sceneView };
}
