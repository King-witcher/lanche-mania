"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { StoredFurniture } from "@/modules/cafe/client";
import { styleLine, type StyleLineKey } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import { cx, ui } from "../../theme";
import { FurnitureCard } from "./furniture-tab";
import { LineCard, LineCount, shortName } from "./line-card";
import { furnitureOf, isLineLocked, lineShelf, ownedShopKeys, summaryOf, surfacesOf } from "./line-shelf";
import { isNewAt, ShopGrid } from "./shop-card";
import { SurfaceCard } from "./surfaces-tab";

type LinesTabProps = {
  snapshot: GameSnapshot;
  stored: readonly StoredFurniture[];
  pending: boolean;
  /** Collection open at first; without it, the gallery. */
  initialLine?: StyleLineKey;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
  /** Shows a floor, a wall or a door in the room before buying it. */
  onTryOn?: (surfaceKey: string) => void;
};

/** A gallery of collections; each one opens on all its pieces, from the furniture to the door. */
export function LinesTab({ initialLine, ...props }: LinesTabProps) {
  const { items, ownedSurfaceKeys } = props.snapshot.cafe;
  const { stored } = props;
  const ownedKeys = useMemo(() => ownedShopKeys({ items, stored, ownedSurfaceKeys }), [items, stored, ownedSurfaceKeys]);
  const [open, setOpen] = useState<StyleLineKey | null>(initialLine ?? null);
  /** The one the player came back from: the gallery returns to it. */
  const [lastOpen, setLastOpen] = useState<StyleLineKey | null>(null);
  const show = (line: StyleLineKey | null) => {
    setLastOpen(open);
    setOpen(line);
  };

  if (open) return <LinePieces key={open} {...props} line={open} ownedKeys={ownedKeys} onBack={() => show(null)} />;
  return <LineGallery playerLevel={props.snapshot.progress.level} ownedKeys={ownedKeys} returnTo={lastOpen} onOpen={show} />;
}

type LineGalleryProps = {
  playerLevel: number;
  ownedKeys: ReadonlySet<string>;
  returnTo: StyleLineKey | null;
  onOpen: (line: StyleLineKey) => void;
};

function LineGallery({ playerLevel, ownedKeys, returnTo, onOpen }: LineGalleryProps) {
  const returnCard = useRef<HTMLButtonElement>(null);
  // Focus also scrolls to it: the player goes on from where they were.
  useEffect(() => returnCard.current?.focus(), []);

  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 px-1 pt-3 pb-2 sm:gap-x-4 md:grid-cols-3">
      {lineShelf(playerLevel, ownedKeys).map((summary) => {
        const { key } = summary.line;
        return (
          <LineCard
            key={key}
            summary={summary}
            isNew={[...furnitureOf(key), ...surfacesOf(key)].some(({ unlockLevel }) => isNewAt(playerLevel, unlockLevel))}
            locked={isLineLocked(summary, playerLevel)}
            buttonRef={key === returnTo ? returnCard : undefined}
            onOpen={() => onOpen(key)}
          />
        );
      })}
    </ul>
  );
}

type LinePiecesProps = Omit<LinesTabProps, "initialLine" | "stored"> & {
  line: StyleLineKey;
  ownedKeys: ReadonlySet<string>;
  onBack: () => void;
};

function LinePieces({ snapshot, pending, line: key, ownedKeys, onBuyFurniture, onUseSurface, onTryOn, onBack }: LinePiecesProps) {
  const line = styleLine(key);
  const { owned, total } = summaryOf(line, ownedKeys);
  const top = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // The gallery may have been scrolled far down.
    top.current?.scrollIntoView({ block: "start" });
    backButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={top}>
      <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button ref={backButton} type="button" onClick={onBack} className={cx(ui.button, "px-3 py-1 text-sm")}>
          <span aria-hidden>←</span> Todas as coleções
        </button>
        <h4 className="gm-title text-xl leading-tight">{shortName(line.name)}</h4>
        <LineCount owned={owned} total={total} />
      </div>
      <p className="mb-3 text-sm text-[#4a2e1b]/80">{line.description}</p>
      <ShopGrid>
        {furnitureOf(key).map((furniture) => (
          <FurnitureCard key={furniture.key} snapshot={snapshot} furniture={furniture} onBuy={onBuyFurniture} />
        ))}
        {surfacesOf(key).map((surface) => (
          <SurfaceCard key={surface.key} snapshot={snapshot} surface={surface} pending={pending} onUse={onUseSurface} onTryOn={onTryOn} />
        ))}
      </ShopGrid>
    </div>
  );
}
