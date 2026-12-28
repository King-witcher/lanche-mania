import { DECOR_POINTS } from "@/modules/cafe/client";
import { openEvents, PAIR_EXTRA, type EventCollection, type FurnitureKind, type SupplyKind, type SurfaceKind } from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import { timeLeft } from "@/modules/progression/client";
import type { ShopSection } from "../../interaction/overlay";

/** What one page of the shop shows. */
export type Section =
  | { type: "furniture"; key: FurnitureKind; label: string; hint?: string }
  | { type: "surface"; key: SurfaceKind; label: string; hint?: string }
  | { type: "supply"; key: SupplyKind; label: string; hint?: string }
  | { type: "event"; key: `event:${string}`; label: string; hint?: string; event: EventCollection }
  | { type: "lines" | "staff" | "expansion" | "comfort" | "xp_boost"; key: ShopSection; label: string; hint?: string };

/** An entry of the side menu: its sections are tabs, unless there is only one. */
export type SectionGroup = { key: string; label: string; icon: string; note?: string; sections: readonly [Section, ...Section[]] };

const DECOR_HINT =
  "Uma sala bonita traz mais clientes e mais gorjeta. Qualquer enfeite conta, mesmo repetido, até o limite da sala, que cresce com as ampliações. Alguns formam conjuntos e valem mais juntos.";
/** `butPlain`: the only ones that add nothing. */
const eachHint = (kind: "stove" | "counter" | "table" | "chair", butPlain: string) =>
  `Menos ${butPlain}, qualquer modelo soma ${DECOR_POINTS[kind]} de decoração.`;
const SURFACE_HINT = "Compre uma vez e troque quando quiser.";

export const SECTION_GROUPS: readonly SectionGroup[] = [
  {
    key: "improvements",
    label: "Melhorias",
    icon: "gm-icon-improvements",
    // Bought in order, for the whole house, with nothing to put in the room. In the order they first unlock.
    sections: [
      {
        type: "staff",
        key: "staff",
        label: "Equipe",
        hint: `Cada garçom cuida de ${SEATS_PER_WAITER} lugares. Lugar sem garçom não traz clientes.`,
      },
      { type: "expansion", key: "expansion", label: "Ampliação" },
      {
        type: "comfort",
        key: "comfort",
        label: "Conforto",
        hint: "Cada melhoria vale para a casa toda, com qualquer móvel: traz mais clientes e aumenta a gorjeta, em moedas e XP.",
      },
    ],
  },
  {
    key: "kitchen",
    label: "Cozinha",
    icon: "gm-icon-kitchen",
    sections: [
      { type: "furniture", key: "stove", label: "Fogões", hint: eachHint("stove", "o fogão simples") },
      { type: "furniture", key: "counter", label: "Balcões", hint: eachHint("counter", "o balcão de madeira") },
    ],
  },
  {
    key: "seating",
    label: "Mesas e cadeiras",
    icon: "gm-icon-seating",
    sections: [
      { type: "furniture", key: "table", label: "Mesas", hint: eachHint("table", "a mesa quadrada") },
      {
        type: "furniture",
        key: "chair",
        label: "Cadeiras",
        hint: `${eachHint("chair", "a cadeira de madeira")} Cada garçom cuida de ${SEATS_PER_WAITER} lugares.`,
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
    key: "surfaces",
    label: "Pisos e paredes",
    icon: "gm-icon-remodel",
    sections: [
      { type: "surface", key: "floor", label: "Pisos", hint: SURFACE_HINT },
      { type: "surface", key: "wall", label: "Paredes", hint: SURFACE_HINT },
      { type: "surface", key: "door", label: "Portas", hint: SURFACE_HINT },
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
        hint: "Peças que ficam bem juntas. Fora as simples do começo, todas decoram igual: escolha pelo gosto e misture à vontade.",
      },
    ],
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
        hint: `Pegue na Despensa da barra de baixo e toque em um balcão. Nos pratos com que combina, o bônus é ${PAIR_EXTRA * 100}% maior.`,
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
];

/**
 * What is on sale for a limited time, with how long is left: one entry of the menu for every event, a tab each, which
 * goes away with them. Before the level of its first piece an event does not show: the player has the game to learn.
 */
export function eventGroup(playerLevel: number, nowMs: number): SectionGroup | undefined {
  const [first, ...others] = openEvents(nowMs).filter(({ furniture, surfaces }) =>
    [...furniture, ...surfaces].some((piece) => piece.unlockLevel <= playerLevel),
  );
  if (!first) return undefined;
  return {
    key: "events",
    label: others.length > 0 ? "Eventos" : first.label,
    icon: first.icon,
    note: timeLeft(Date.parse(first.endsAt) - nowMs),
    sections: [eventSection(first), ...others.map(eventSection)],
  };
}

const eventSection = (event: EventCollection): Section => ({
  type: "event",
  key: `event:${event.key}`,
  label: event.label,
  hint: event.description,
  event,
});

/** A section that is no longer in the shop (the event is over) gives the first of the usual groups. */
export const groupOf = (section: ShopSection, groups: readonly SectionGroup[] = SECTION_GROUPS): SectionGroup =>
  groups.find((group) => group.sections.some(({ key }) => key === section)) ?? groups[0];

/** The usual groups with only these sections in them. */
export const groupsWith = (sections: readonly ShopSection[]): SectionGroup[] =>
  SECTION_GROUPS.flatMap((group) => {
    const [first, ...others] = group.sections.filter(({ key }) => sections.includes(key));
    return first ? [{ ...group, sections: [first, ...others] as const }] : [];
  });

/** The tab a group opens on: what the mission asks for, then what the level just unlocked, then the first one. */
export function sectionToOpen({ sections }: SectionGroup, wanted: ShopSection | null, news: ReadonlySet<ShopSection>): Section {
  return sections.find(({ key }) => key === wanted) ?? sections.find(({ key }) => news.has(key)) ?? sections[0];
}

type ShopVisit = {
  /** Where the player asked to go. */
  asked?: ShopSection;
  /** What they have not opened yet. */
  news: ReadonlySet<ShopSection>;
  /** Where they were last time. */
  last: ShopSection | null;
};

/** Where the shop opens: where the player asked, then on news they have not seen, then where they were. */
export function sectionAtOpening(groups: readonly SectionGroup[], { asked, news, last }: ShopVisit): Section {
  const sections = groups.flatMap((group) => group.sections);
  const fresh = sections.find(({ key }) => news.has(key))?.key;
  const wanted = asked ?? fresh ?? last ?? "stove";
  return sections.find(({ key }) => key === wanted) ?? sections.find(({ key }) => key === "stove") ?? sections[0];
}
