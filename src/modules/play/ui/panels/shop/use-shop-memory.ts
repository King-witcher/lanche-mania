"use client";

import { useCallback, useMemo } from "react";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import type { ShopSection } from "../../interaction/overlay";
import { browserStore, useBrowserValue } from "../../kit/browser-store";
import { rememberSeen, sectionsWithNews, seenSectionsAt } from "./shop-news";

/** Sections with news the player has not opened yet, remembered per browser. */
export function useShopNews({ player, progress, cafe, dining }: GameSnapshot) {
  const store = useMemo(() => browserStore(`lanche-mania:seen-shop:${player.id}`), [player.id]);
  const remembered = useBrowserValue(store) ?? null;
  const { level } = progress;

  const news = useMemo((): ReadonlySet<ShopSection> => {
    const seen = seenSectionsAt(level, remembered);
    return new Set([...sectionsWithNews({ progress, cafe, dining })].filter((section) => !seen.includes(section)));
  }, [remembered, level, progress, cafe, dining]);

  const markSeen = useCallback(
    (section: ShopSection) => {
      const seen = seenSectionsAt(level, store.read());
      if (!seen.includes(section)) store.write(rememberSeen(level, [...seen, section]));
    },
    [store, level],
  );

  return { news, markSeen };
}

/** Where the player was in the shop, to open there again. An event that ended is for the shop to notice. */
export function useLastSection(playerId: string) {
  return useMemo(() => {
    const store = browserStore(`lanche-mania:last-shop-section:${playerId}`);
    return {
      read: () => store.read() as ShopSection | null,
      write: (section: ShopSection) => store.write(section),
    };
  }, [playerId]);
}
