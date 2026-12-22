"use client";

import { useState } from "react";
import type { StoredFurniture } from "@/modules/cafe/client";
import { EXPANSIONS, FURNITURE, SURFACES, type FurnitureKind, type StyleLineKey, type SurfaceKind } from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/snapshot";
import { CurrencyIcon } from "../hud/currency";
import type { ShopSection } from "../interaction/overlay";
import { BoardPanel } from "./panel-shell";
import { ChestTab } from "./shop/chest-tab";
import { ExpansionTab } from "./shop/expansion-tab";
import { FurnitureTab } from "./shop/furniture-tab";
import { LinesTab, newLineAt } from "./shop/lines-tab";
import { isNewAt } from "./shop/shop-card";
import { SurfacesTab } from "./shop/surfaces-tab";

type Section =
  | { type: "furniture"; key: FurnitureKind; label: string; hint: string }
  | { type: "surface"; key: SurfaceKind; label: string; hint: string }
  | { type: "lines"; key: "lines"; label: string; hint: string }
  | { type: "expansion"; key: "expansion"; label: string; hint: string }
  | { type: "chest"; key: "chest"; label: string; hint: string };

const SURFACE_HINT = "Compre uma vez e troque quando quiser. Não tem reembolso.";

const SECTIONS: Section[] = [
  { type: "furniture", key: "stove", label: "Fogões", hint: "Cada fogão prepara um prato por vez." },
  { type: "furniture", key: "counter", label: "Balcões", hint: "É do balcão que os garçons servem os clientes." },
  { type: "furniture", key: "table", label: "Mesas", hint: "Encoste cadeiras viradas para a mesa para criar lugares." },
  { type: "furniture", key: "chair", label: "Cadeiras", hint: `Cadeira virada para uma mesa, com passagem, vira lugar. Cada garçom cuida de ${SEATS_PER_WAITER}: além disso, cadeira não traz clientes.` },
  { type: "furniture", key: "decor", label: "Decoração", hint: "Uma lanchonete bonita atrai mais clientes." },
  {
    type: "furniture",
    key: "wall_decor",
    label: "Quadros",
    hint: "Quadros, relógios, espelhos e prateleiras: decoram as paredes sem ocupar o chão.",
  },
  { type: "surface", key: "floor", label: "Pisos", hint: SURFACE_HINT },
  { type: "surface", key: "wall", label: "Paredes", hint: SURFACE_HINT },
  {
    type: "surface",
    key: "door",
    label: "Portas",
    hint: `É a primeira coisa que o cliente vê: uma porta bonita atrai bem mais gente. Só conta a que está em uso. ${SURFACE_HINT}`,
  },
  { type: "lines", key: "lines", label: "Linhas", hint: "Peças que combinam, do fogão à porta. Aqui aparecem todas, até as dos últimos níveis." },
  { type: "expansion", key: "expansion", label: "Ampliação", hint: "Mais espaço para mesas, fogões e decoração." },
  { type: "chest", key: "chest", label: "Baú", hint: "O que você guardou. Colocar de volta na sala é grátis." },
];

type ShopPanelProps = {
  snapshot: GameSnapshot;
  /** What is in the chest, with the changes still on their way to the server. */
  stored: readonly StoredFurniture[];
  pending: boolean;
  /** Section open at first. */
  initialSection?: ShopSection;
  /** Line open at first in "Linhas". */
  initialLine?: StyleLineKey;
  /** Section with what the current mission asks for: its items get a "Missão" tag. */
  wantedSection: ShopSection | null;
  onClose: () => void;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
  onExpand: () => void;
  onPlaceStored: (furnitureKey: string) => void;
};

/** The shop as a menu board: sections on the side (on top on phones), one section at a time. */
export function ShopPanel({
  snapshot,
  stored,
  pending,
  initialSection,
  initialLine,
  wantedSection,
  onClose,
  onBuyFurniture,
  onUseSurface,
  onExpand,
  onPlaceStored,
}: ShopPanelProps) {
  const [section, setSection] = useState<Section>(() => SECTIONS.find((s) => s.key === initialSection) ?? SECTIONS[0]);
  const wanted = section.key === wantedSection;
  const { wallet } = snapshot;
  const news = sectionsWithNews(snapshot);

  return (
    <BoardPanel title="Loja" onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-3 pt-7 sm:flex-row sm:gap-4">
        <div className="flex shrink-0 flex-col gap-2 sm:w-36 sm:border-r-2 sm:border-dashed sm:border-[#fff6e3]/20 sm:pr-3">
          <div role="tablist" aria-label="Seções da loja" className="flex flex-wrap gap-x-1 sm:flex-col">
            {SECTIONS.map((s) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={s.key === section.key}
                onClick={() => setSection(s)}
                className="gm-board-tab px-2.5 py-1 text-left sm:px-3"
              >
                {s.label}
                {news.has(s.key) && (
                  <span className="ml-1.5 inline-block size-2.5 rounded-full bg-[#f3a6b8] align-middle">
                    <span className="sr-only">tem novidade</span>
                  </span>
                )}
              </button>
            ))}
          </div>
          <p className="gm-title flex gap-4 px-2.5 tabular-nums sm:mt-auto sm:flex-col sm:gap-1 sm:pb-2" aria-label="Seu saldo">
            {(["coins", "premium"] as const).map((currency) => (
              <span key={currency} className="inline-flex items-center gap-1.5">
                <CurrencyIcon currency={currency} className="size-6" />
                {formatCoins(wallet[currency])}
              </span>
            ))}
          </p>
        </div>

        <div role="tabpanel" aria-label={section.label} className="min-h-0 flex-1 overflow-y-auto pr-1 pb-2">
          <h3 className="gm-title text-2xl leading-tight text-[#f8c945]">{section.label}</h3>
          <p className="mb-3 text-sm text-[#fff6e3]/80">{section.hint}</p>
          {section.type === "furniture" && (
            <FurnitureTab snapshot={snapshot} kind={section.key} wanted={wanted} onBuy={onBuyFurniture} />
          )}
          {section.type === "surface" && (
            <SurfacesTab snapshot={snapshot} kind={section.key} pending={pending} onUse={onUseSurface} />
          )}
          {section.type === "lines" && (
            <LinesTab
              snapshot={snapshot}
              pending={pending}
              initialLine={initialLine}
              onBuyFurniture={onBuyFurniture}
              onUseSurface={onUseSurface}
            />
          )}
          {section.type === "chest" && <ChestTab stored={stored} onPlace={onPlaceStored} />}
          {section.type === "expansion" && (
            <ExpansionTab snapshot={snapshot} pending={pending} wanted={wanted} onExpand={onExpand} />
          )}
        </div>
      </div>
    </BoardPanel>
  );
}

/** Sections with something the current level unlocked (styles already bought do not count). */
function sectionsWithNews({ progress: { level }, cafe }: GameSnapshot): ReadonlySet<ShopSection> {
  const surfaces = SURFACES.filter((s) => !cafe.ownedSurfaceKeys.includes(s.key));
  const fresh = [...FURNITURE, ...surfaces].filter((item) => isNewAt(level, item.unlockLevel));
  const news = new Set<ShopSection>(fresh.map((item) => item.kind));
  if (newLineAt(level)) news.add("lines");
  if (EXPANSIONS.some((e) => e.tier === cafe.tier + 1 && isNewAt(level, e.unlockLevel))) news.add("expansion");
  return news;
}
