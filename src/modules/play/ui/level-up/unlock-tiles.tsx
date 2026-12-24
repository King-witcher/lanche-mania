import Image from "next/image";
import type { ReactNode } from "react";
import type { ComfortLevel, Expansion, Furniture, Recipe, Supply, Surface } from "@/modules/catalog";
import type { LevelUnlocks } from "../../application/level-unlocks";
import { FurnitureArt, SurfaceArt } from "../panels/shop/item-art";

export type UnlockTile = { key: string; name: string; art: ReactNode };

export const recipeTile = ({ key, name, visual }: Recipe): UnlockTile => ({ key, name, art: visual.sprite && <Picture src={visual.sprite} /> });

export const supplyTile = ({ key, name, visual }: Supply): UnlockTile => ({ key, name, art: <Picture src={visual.sprite} /> });

const Picture = ({ src }: { src: string }) => (
  <Image src={src} alt="" width={96} height={96} unoptimized className="size-20 object-contain" />
);

export const itemTile = (item: Furniture | Surface): UnlockTile => ({
  key: item.key,
  name: item.name,
  // The shop's art is made for its taller cards.
  art: <span className="[zoom:0.8]">{isSurface(item) ? <SurfaceArt surface={item} /> : <FurnitureArt furniture={item} />}</span>,
});

const expansionTile = ({ tier, size }: Expansion): UnlockTile => ({
  key: `expansion-${tier}`,
  name: `Ampliação ${size}×${size}`,
  art: <span aria-hidden className="gm-icon gm-icon-expansion size-16" />,
});

const comfortTile = ({ level, name }: ComfortLevel): UnlockTile => ({
  key: `comfort-${level}`,
  name: `Conforto: ${name}`,
  art: <span aria-hidden className="gm-icon gm-icon-seating size-16" />,
});

/** All that is new in the shop, piece by piece: the ones of a set only come first, side by side. */
export const shopTiles = ({ lines, items, supplies, expansions, comforts }: LevelUnlocks): UnlockTile[] => [
  ...[...lines.flatMap((set) => set.items), ...items].map(itemTile),
  ...supplies.map(supplyTile),
  ...expansions.map(expansionTile),
  ...comforts.map(comfortTile),
];

const isSurface = (item: Furniture | Surface): item is Surface =>
  item.kind === "floor" || item.kind === "wall" || item.kind === "door";
