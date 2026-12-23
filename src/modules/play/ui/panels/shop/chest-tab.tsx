"use client";

import { findFurniture } from "@/modules/catalog";
import type { RoomPieces, StoredFurniture } from "@/modules/cafe/client";
import { cx, ui } from "../../theme";
import { furnitureDetail } from "./furniture-tab";
import { FurnitureArt } from "./item-art";
import { setLines } from "./set-lines";
import { SetList } from "./set-list";
import { ShopGrid } from "./shop-card";

type ChestTabProps = { stored: readonly StoredFurniture[]; room: RoomPieces; onPlace: (furnitureKey: string) => void };

/** What the player put away: one card per kind of piece, free to put back in the room. */
export function ChestTab({ stored, room, onPlace }: ChestTabProps) {
  if (stored.length === 0) {
    return (
      <p className="py-10 text-center text-[#fff6e3]/80">
        O baú está vazio. Para guardar um móvel, clique nele, escolha “Mover, guardar ou vender” e depois “Guardar”.
      </p>
    );
  }
  return (
    <ShopGrid>
      {stored.map(({ furnitureKey, quantity }) => {
        const furniture = findFurniture(furnitureKey);
        if (!furniture) return null;
        return (
          <li key={furnitureKey} className="gm-board-card relative flex flex-col items-center p-3 text-center">
            <span className="gm-title absolute top-2 right-3 text-lg text-[#f8c945]">×{quantity}</span>
            <div className="grid h-24 place-items-center">
              <FurnitureArt furniture={furniture} />
            </div>
            <p className="gm-title mt-2 leading-tight">{furniture.name}</p>
            <p className="mb-2 min-h-4 text-xs text-[#fff6e3]/75">
              {furnitureDetail(furniture, room)}
              <SetList sets={setLines(furnitureKey, room)} />
            </p>
            <button
              type="button"
              onClick={() => onPlace(furnitureKey)}
              aria-label={`Colocar ${furniture.name} na sala`}
              className={cx(ui.button, ui.mint, "mt-auto w-full max-w-36")}
            >
              Colocar
            </button>
          </li>
        );
      })}
    </ShopGrid>
  );
}
