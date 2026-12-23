import type { EventCollection } from "@/modules/catalog";
import { HOUR } from "@/shared/kernel";

const DAY_AND_MONTH = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });

/** "6 de janeiro". An event ends when the player's day turns, at 4 am: its last day is the one before. */
export const lastDayOf = ({ endsAt }: Pick<EventCollection, "endsAt">): string => DAY_AND_MONTH.format(Date.parse(endsAt) - 5 * HOUR);
