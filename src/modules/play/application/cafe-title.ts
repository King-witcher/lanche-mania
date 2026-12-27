import type { PlayerView } from "./contracts/snapshot";

/** What a café is called: the name its owner gave it, or theirs. */
export const cafeTitle = ({ cafeName, displayName }: Pick<PlayerView, "cafeName" | "displayName">): string =>
  cafeName ?? `Lanchonete de ${displayName}`;
