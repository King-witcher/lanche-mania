"use client";

import { useEffect, useState } from "react";
import type { CorrespondenceLetterView } from "@/modules/social/client";
import { getCorrespondence } from "./correspondence-action";

const NONE: readonly CorrespondenceLetterView[] = [];

/** What the player and this neighbor wrote to each other, newest first. Empty until it arrives, or if it does not: the sheet works without it. */
export function useCorrespondence(neighborId: string): readonly CorrespondenceLetterView[] {
  const [loaded, setLoaded] = useState({ neighborId, letters: NONE });
  useEffect(() => {
    let isCurrent = true;
    getCorrespondence(neighborId)
      .then((result) => {
        if (isCurrent && result.ok) setLoaded({ neighborId, letters: result.letters });
      })
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, [neighborId]);
  return loaded.neighborId === neighborId ? loaded.letters : NONE;
}
