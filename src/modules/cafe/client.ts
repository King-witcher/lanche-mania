/**
 * Client-safe API of the café module: pure layout rules for the scene and
 * the layout editor (to preview placements), view types and pt-BR messages.
 * The server re-validates everything.
 */
export {
  FACING,
  ROTATIONS,
  WALL_ROTATIONS,
  canPlace,
  countSeats,
  decorScore,
  doorCell,
  footprint,
  isInside,
  isRotation,
  isWallPiece,
  occupiedCells,
  onOtherWall,
  seating,
} from "./domain";
export type { ChairSeat, Seating, SeatProblem } from "./domain";
export type { Cell, Footprint, Layout, PlacedItem, PlacementCandidate, PlacementCheck, StoredFurniture } from "./domain";
export type { CafeView, PlacedItemView } from "./application/views";

/** Player-facing text for each `cafe.*` DomainError code. */
export const messages: Record<string, string> = {
  "cafe.not_found": "Sua lanchonete ainda não foi criada.",
  "cafe.item_not_found": "Esse móvel não está mais na lanchonete.",
  "cafe.unknown_furniture": "Móvel desconhecido.",
  "cafe.unknown_surface": "Piso, parede ou porta desconhecida.",
  "cafe.unknown_tier": "Tamanho de lanchonete desconhecido.",
  "cafe.out_of_bounds": "O móvel precisa caber dentro da lanchonete.",
  "cafe.overlap": "Já tem outro móvel nesse lugar.",
  "cafe.not_on_wall": "Esse item só pode ficar pendurado na parede.",
  "cafe.on_door": "Aí é a porta: pendure em outro ponto da parede.",
  "cafe.locked_by_level": "Você ainda não tem nível para isso.",
  "cafe.last_stove": "Esse é seu único fogão: não dá para tirar.",
  "cafe.last_counter": "Esse é seu único balcão: não dá para tirar.",
  "cafe.not_in_chest": "Esse móvel não está mais no baú.",
  "cafe.max_size": "Sua lanchonete já está no tamanho máximo.",
  "cafe.surface_owned": "Você já comprou esse item.",
  "cafe.surface_not_owned": "Compre antes de aplicar.",
};
