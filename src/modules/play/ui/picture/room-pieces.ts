import type { CafeShowcase } from "../../application/showcase/cafe-showcase";
import { footprint } from "@/modules/cafe/client";
import { CUSTOMERS, findFurniture, findRecipe, isTrophy } from "@/modules/catalog";
import { stableRoll } from "@/shared/kernel";
import { artOf, avatarArt, SOLES } from "../scene/actor-art";
import { facesViewer, hallLayout, PLATE_WIDTH, plateSpot, SEATED_LIFT, type Seat } from "../scene/actors/hall-layout";
import { furnitureStance } from "../scene/furniture-stance";
import { SPRITE_SCALE, tileToWorld, zIndexAt, zIndexOf, type Point } from "../scene/iso";
import { TROPHY_RIM } from "../scene/trophy-rim";
import { hangingMatrix, IN_SHADE, wallLine } from "../scene/wall-line";
import type { ArtLoader } from "./art-files";
import { image, rim, standingImage } from "./svg";

/** Painter's order: the lowest `z` is drawn first. */
type Drawn = { z: number; svg: string };

/** Behind everything that stands in the room. */
const WALL_Z = -50;
/** Of a dish on a counter, like the scene's. */
const DISH = { width: 30, lift: 8 };
/** How many of the seats are taken. */
const FULLNESS = 0.55;

/** Everything in the room, from the back to the front: furniture, dishes, the owner and some customers. */
export async function roomPieces(cafe: CafeShowcase, load: ArtLoader): Promise<string> {
  const { seats } = hallLayout(cafe.room.size, cafe.room.items);
  const drawn = await Promise.all([
    ...cafe.room.items.map((item) => piece(item, load)),
    ...cafe.dishes.map((dish) => counterDish(cafe, dish, load)),
    owner(cafe, load),
    ...guests(cafe, seats).map((guest) => seatedGuest(guest, load)),
  ]);
  return drawn
    .flat()
    .sort((a, b) => a.z - b.z)
    .map(({ svg }) => svg)
    .join("");
}

async function piece(item: CafeShowcase["room"]["items"][number], load: ArtLoader): Promise<Drawn[]> {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return [];
  if (furniture.kind === "wall_decor") {
    const art = await load(furniture.visual.sprite?.front, { tint: item.rotation === 90 ? IN_SHADE : undefined });
    if (!art) return [];
    const { width } = furniture.size;
    return [{ z: WALL_Z, svg: image(art, hangingMatrix(art, wallLine(item, width), width, furniture.visual.height)) }];
  }
  const { art: url, foot, mirrored, depth } = furnitureStance(item, furniture);
  const [art, shape] = await Promise.all([load(url), isTrophy(furniture.key) ? load(url, { fill: TROPHY_RIM.color }) : null]);
  if (!art) return [];
  const stand = { scale: SPRITE_SCALE, mirrored };
  const outline = shape ? rim(`rim-${item.x}-${item.y}`, standingImage(shape, foot, stand), TROPHY_RIM.width) : "";
  return [{ z: zIndexOf(depth), svg: outline + standingImage(art, foot, stand) }];
}

async function counterDish(
  { room }: CafeShowcase,
  { counterId, recipeKey }: CafeShowcase["dishes"][number],
  load: ArtLoader,
): Promise<Drawn[]> {
  const counter = room.items.find(({ id }) => id === counterId);
  const furniture = counter && findFurniture(counter.furnitureKey);
  if (!furniture) return [];
  const { width, depth } = footprint(furniture, counter.rotation);
  const top = tileToWorld(counter.x + width / 2, counter.y + depth / 2);
  const at = { x: top.x, y: top.y - furniture.visual.height - DISH.lift };
  return dish(recipeKey, at, DISH.width, zIndexAt(counter.x, counter.y) + 1, load);
}

/** Centered on a point, about `width` px wide. */
async function dish(recipeKey: string, at: Point, width: number, z: number, load: ArtLoader): Promise<Drawn[]> {
  const art = await load(findRecipe(recipeKey)?.visual.sprite);
  return art ? [{ z, svg: standingImage(art, at, { scale: width / Math.max(art.width, art.height), anchor: 0.5 }) }] : [];
}

async function owner({ owner: { avatarKey }, ownerCell: spot }: CafeShowcase, load: ArtLoader): Promise<Drawn[]> {
  const art = await load(avatarArt(avatarKey).front.idle);
  if (!art || !spot) return [];
  const at = tileToWorld(spot.x + 0.5, spot.y + 0.5);
  const shadow = `<ellipse cx="${at.x}" cy="${at.y}" rx="10" ry="5" opacity="0.18"/>`;
  return [{ z: zIndexAt(spot.x, spot.y) + 5, svg: shadow + standingImage(art, at, { scale: SPRITE_SCALE, anchor: SOLES }) }];
}

type Guest = { seat: Seat; sit: string; mirrored: boolean; recipeKey: string | undefined };

/** Nobody real: a café looks its best with people in it. The same café always has the same ones, each a different character. */
function guests({ owner, ownerCell: spot, dishes }: CafeShowcase, seats: readonly Seat[]): Guest[] {
  const roll = (text: string) => stableRoll(`${owner.username}:${text}`);
  const cast = CUSTOMERS.filter(({ key }) => key !== owner.avatarKey).sort((a, b) => roll(a.key) - roll(b.key));
  const taken = seats.filter(({ id, chair }) => roll(id) < FULLNESS && !(chair.x === spot?.x && chair.y === spot.y));
  return taken.slice(0, cast.length).flatMap((seat, i) => {
    const direction = { x: seat.table.x - seat.chair.x, y: seat.table.y - seat.chair.y };
    const away = direction.x < 0 || direction.y < 0;
    const art = artOf(cast[i]);
    const { sit } = away ? art.back : art.front;
    return sit ? [{ seat, sit, mirrored: direction.x !== 0, recipeKey: dishes[i % Math.max(1, dishes.length)]?.recipeKey }] : [];
  });
}

async function seatedGuest({ seat, sit, mirrored, recipeKey }: Guest, load: ArtLoader): Promise<Drawn[]> {
  const { chair } = seat;
  const at = tileToWorld(chair.x + 0.5, chair.y + 0.5);
  const plate = plateSpot(seat);
  const [art, plates] = await Promise.all([load(sit), recipeKey ? dish(recipeKey, plate, PLATE_WIDTH, plate.zIndex, load) : []]);
  if (!art) return plates;
  const svg = standingImage(art, { x: at.x, y: at.y - SEATED_LIFT }, { scale: SPRITE_SCALE, mirrored, anchor: SOLES });
  return [{ z: zIndexAt(chair.x, chair.y) + (facesViewer(seat) ? 5 : -1), svg }, ...plates];
}
