import { styleLine, type StyleLineKey } from "@/modules/catalog";

/** The line a piece belongs to, as the shop shows it. */
export const lineName = (line: StyleLineKey | null): string => (line ? styleLine(line).name : "Avulso");
