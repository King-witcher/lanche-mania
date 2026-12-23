import { EQUAL_DECOR_LIMIT } from "@/modules/cafe/client";
import type { FurnitureKind, SupplyKind, SurfaceKind } from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import type { ShopSection } from "../../interaction/overlay";

/** What one page of the shop shows. */
export type Section =
  | { type: "furniture"; key: FurnitureKind; label: string; hint?: string }
  | { type: "surface"; key: SurfaceKind; label: string; hint?: string }
  | { type: "supply"; key: SupplyKind; label: string; hint?: string }
  | { type: "lines" | "expansion" | "xp_boost" | "chest"; key: ShopSection; label: string; hint?: string };

/** An entry of the side menu: its sections are tabs, unless there is only one. */
export type SectionGroup = { key: string; label: string; icon: string; sections: readonly [Section, ...Section[]] };

const DECOR_HINT = `Uma lanchonete bonita atrai mais clientes. De cada peça, só ${EQUAL_DECOR_LIMIT} iguais contam. Alguns enfeites formam conjuntos e valem mais juntos.`;
const SURFACE_HINT = "Compre uma vez e troque quando quiser.";

export const SECTION_GROUPS: readonly SectionGroup[] = [
  {
    key: "kitchen",
    label: "Cozinha",
    icon: "gm-icon-kitchen",
    sections: [
      { type: "furniture", key: "stove", label: "Fogões", hint: "A decoração vale a média de todos os fogões." },
      { type: "furniture", key: "counter", label: "Balcões", hint: "A decoração vale a média de todos os balcões." },
    ],
  },
  {
    key: "seating",
    label: "Mesas e cadeiras",
    icon: "gm-icon-seating",
    sections: [
      { type: "furniture", key: "table", label: "Mesas", hint: "A decoração vale a média de todas as mesas." },
      {
        type: "furniture",
        key: "chair",
        label: "Cadeiras",
        hint: `A decoração vale a média de todas as cadeiras. Cada garçom cuida de no máximo ${SEATS_PER_WAITER} lugares.`,
      },
    ],
  },
  {
    key: "decor",
    label: "Enfeites",
    icon: "gm-icon-decor",
    sections: [
      { type: "furniture", key: "decor", label: "De chão", hint: DECOR_HINT },
      { type: "furniture", key: "wall_decor", label: "De parede", hint: DECOR_HINT },
    ],
  },
  {
    key: "remodel",
    label: "Reforma",
    icon: "gm-icon-remodel",
    // The expansion comes last: most of the time it is locked or done, and it opens by itself when it is news.
    sections: [
      { type: "surface", key: "floor", label: "Pisos", hint: SURFACE_HINT },
      { type: "surface", key: "wall", label: "Paredes", hint: SURFACE_HINT },
      { type: "surface", key: "door", label: "Portas", hint: SURFACE_HINT },
      { type: "expansion", key: "expansion", label: "Ampliação" },
    ],
  },
  {
    key: "lines",
    label: "Coleções",
    icon: "gm-icon-lines",
    sections: [{ type: "lines", key: "lines", label: "Coleções", hint: "Peças que ficam bem juntas. Misturar é livre." }],
  },
  {
    key: "pantry",
    label: "Despensa",
    icon: "gm-icon-pantry",
    // What is used up, unlike everything else in the shop.
    sections: [
      {
        type: "supply",
        key: "seasoning",
        label: "Temperos",
        hint: "Pegue na Despensa da barra de baixo e toque em um balcão. Nos pratos com que combina, cada porção paga 1 moeda a mais.",
      },
      {
        type: "supply",
        key: "potion",
        label: "Poções",
        hint: "Pegue na Despensa da barra de baixo e toque em um fogão cozinhando. É uma por prato e tira no máximo metade do tempo.",
      },
      { type: "xp_boost", key: "xp_boost", label: "Boost de XP", hint: "As próximas porções vendidas dão o dobro de XP. Um pacote por dia." },
    ],
  },
  {
    key: "chest",
    label: "Baú",
    icon: "gm-icon-chest",
    sections: [{ type: "chest", key: "chest", label: "Baú", hint: "Colocar de volta na sala é grátis." }],
  },
];

export const groupOf = (section: ShopSection): SectionGroup =>
  SECTION_GROUPS.find((group) => group.sections.some(({ key }) => key === section)) ?? SECTION_GROUPS[0];

/** The tab a group opens on: what the mission asks for, then what the level just unlocked, then the first one. */
export function sectionToOpen({ sections }: SectionGroup, wanted: ShopSection | null, news: ReadonlySet<ShopSection>): Section {
  return sections.find(({ key }) => key === wanted) ?? sections.find(({ key }) => news.has(key)) ?? sections[0];
}
