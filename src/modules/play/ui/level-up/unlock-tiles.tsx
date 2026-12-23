import Image from "next/image";
import type { ReactNode } from "react";
import type { Expansion, Furniture, Recipe, Supply, Surface } from "@/modules/catalog";
import type { LineUnlock } from "../../application/level-unlocks";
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

/** The set shows itself through one of its pieces. */
export const lineTile = ({ line, items }: LineUnlock): UnlockTile => ({
  key: `line-${line.key}`,
  name: `${line.name}: ${items.length} peças`,
  art: itemTile(items.find((item) => item.kind === "chair") ?? items[0]).art,
});

export const expansionTile = ({ tier, size }: Expansion): UnlockTile => ({
  key: `expansion-${tier}`,
  name: `Ampliação ${size}×${size}`,
  art: <span aria-hidden className="gm-icon gm-icon-expansion size-16" />,
});

const isSurface = (item: Furniture | Surface): item is Surface =>
  item.kind === "floor" || item.kind === "wall" || item.kind === "door";
