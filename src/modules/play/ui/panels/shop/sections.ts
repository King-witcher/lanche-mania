import { EQUAL_DECOR_LIMIT } from "@/modules/cafe/client";
import type { FurnitureKind, SurfaceKind } from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import type { ShopSection } from "../../interaction/overlay";

/** What one page of the shop shows. */
export type Section =
  | { type: "furniture"; key: FurnitureKind; label: string; hint: string }
  | { type: "surface"; key: SurfaceKind; label: string; hint: string }
  | { type: "lines" | "expansion" | "xp_boost" | "chest"; key: ShopSection; label: string; hint: string };

/** An entry of the side menu: its sections are tabs, unless there is only one. */
export type SectionGroup = { key: string; label: string; icon: string; sections: readonly [Section, ...Section[]] };

const SET_HINT = "Alguns enfeites formam conjuntos e valem mais juntos: o card diz quais.";
const averageHint = (kind: string) => `A decoração vale a média de ${kind} da sala.`;
const SURFACE_HINT = "Compre uma vez e troque quando quiser. Não tem reembolso.";

export const SECTION_GROUPS: readonly SectionGroup[] = [
  {
    key: "kitchen",
    label: "Cozinha",
    icon: "gm-icon-kitchen",
    sections: [
      { type: "furniture", key: "stove", label: "Fogões", hint: `Cada fogão prepara um prato por vez. ${averageHint("todos os fogões")}` },
      { type: "furniture", key: "counter", label: "Balcões", hint: `É do balcão que os garçons servem os clientes. ${averageHint("todos os balcões")}` },
    ],
  },
  {
    key: "seating",
    label: "Mesas e cadeiras",
    icon: "gm-icon-seating",
    sections: [
      { type: "furniture", key: "table", label: "Mesas", hint: `Encoste cadeiras viradas para a mesa para criar lugares. ${averageHint("todas as mesas")}` },
      {
        type: "furniture",
        key: "chair",
        label: "Cadeiras",
        hint: `Cadeira virada para uma mesa, com passagem, vira lugar. Cada garçom cuida de ${SEATS_PER_WAITER}: além disso, cadeira não traz clientes. ${averageHint("todas as cadeiras")}`,
      },
    ],
  },
  {
    key: "decor",
    label: "Enfeites",
    icon: "gm-icon-decor",
    sections: [
      {
        type: "furniture",
        key: "decor",
        label: "De chão",
        hint: `Uma lanchonete bonita atrai mais clientes. De cada peça, só ${EQUAL_DECOR_LIMIT} iguais contam. ${SET_HINT}`,
      },
      {
        type: "furniture",
        key: "wall_decor",
        label: "De parede",
        hint: `Quadros, relógios, espelhos e prateleiras: decoram as paredes sem ocupar o chão. De cada um, só ${EQUAL_DECOR_LIMIT} iguais contam. ${SET_HINT}`,
      },
    ],
  },
  {
    key: "remodel",
    label: "Reforma",
    icon: "gm-icon-remodel",
    // The expansion comes last: most of the time it is locked or done, and it opens by itself when it is news.
    sections: [
      { type: "surface", key: "floor", label: "Pisos", hint: `Só conta o que está em uso. ${SURFACE_HINT}` },
      { type: "surface", key: "wall", label: "Paredes", hint: `Só conta a que está em uso. ${SURFACE_HINT}` },
      {
        type: "surface",
        key: "door",
        label: "Portas",
        hint: `É a primeira coisa que o cliente vê: uma porta bonita atrai bem mais gente. Só conta a que está em uso. ${SURFACE_HINT}`,
      },
      { type: "expansion", key: "expansion", label: "Ampliação", hint: "Mais espaço para mesas, fogões e decoração." },
    ],
  },
  {
    key: "lines",
    label: "Coleções",
    icon: "gm-icon-lines",
    sections: [
      {
        type: "lines",
        key: "lines",
        label: "Coleções",
        hint: "Peças que ficam bem juntas, até as dos últimos níveis. Misturar é livre: não muda os pontos. Cadeiras, mesas, balcões e fogões contam pela média de cada tipo.",
      },
    ],
  },
  {
    key: "xp_boost",
    label: "XP em dobro",
    icon: "gm-icon-xp",
    sections: [{ type: "xp_boost", key: "xp_boost", label: "XP em dobro", hint: "Para subir de nível mais rápido. Um pacote por dia." }],
  },
  {
    key: "chest",
    label: "Baú",
    icon: "gm-icon-chest",
    sections: [
      {
        type: "chest",
        key: "chest",
        label: "Baú",
        hint: "O que você guardou. Colocar de volta na sala é grátis. Cadeiras, mesas, balcões e fogões contam pela média de cada tipo.",
      },
    ],
  },
];

export const groupOf = (section: ShopSection): SectionGroup =>
  SECTION_GROUPS.find((group) => group.sections.some(({ key }) => key === section)) ?? SECTION_GROUPS[0];

/** The tab a group opens on: what the mission asks for, then what the level just unlocked, then the first one. */
export function sectionToOpen({ sections }: SectionGroup, wanted: ShopSection | null, news: ReadonlySet<ShopSection>): Section {
  return sections.find(({ key }) => key === wanted) ?? sections.find(({ key }) => news.has(key)) ?? sections[0];
}
