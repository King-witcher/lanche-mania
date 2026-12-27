import { CITY_LOTS } from "@/modules/catalog";
import type { NeighborView } from "../../application/contracts/snapshot";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import type { SceneNeighbor } from "../scene/types";

/** Neighbors whose cafés are drawn around the player's own. */
export function cityNeighbors(neighbors: readonly NeighborView[]): SceneNeighbor[] {
  return neighbors.flatMap(({ id, cafeName, displayName, level, favorite, cityLot }) =>
    cityLot === null ? [] : [{ id, name: cafeName ?? displayName, level, favorite, lot: cityLot }],
  );
}

/**
 * The same street seen from the café being visited: it left its lot, and the
 * visitor's own café stands there, as the way back home.
 */
export function cityDuringVisit({ neighbors, host, visitor }: VisitSnapshot): SceneNeighbor[] {
  const homeLot = host.cityLot ?? CITY_LOTS - 1;
  const home: SceneNeighbor = {
    id: visitor.player.id,
    name: visitor.player.cafeName ?? "Seu café",
    level: visitor.level,
    favorite: false,
    lot: homeLot,
    home: true,
  };
  return [home, ...cityNeighbors(neighbors).filter((n) => n.id !== host.id && n.lot !== homeLot)];
}
