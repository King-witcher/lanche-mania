"use client";

import type { GameSnapshot } from "../../application/contracts/snapshot";
import { sameContent } from "../clock/now-reader";
import { useNowValue } from "../clock/use-clock";
import { currentGuide, type Guide } from "./current-guide";
import type { TutorialStage } from "./tutorial";

/** While there is only to wait, the sentence counts the seconds: `StepText` follows it alone. */
const butTheCountdown = (guide: Guide | null) => guide && (guide.step.target ? guide : { ...guide, step: null });

const isSameGuide = (a: Guide | null, b: Guide | null) => sameContent(butTheCountdown(a), butTheCountdown(b));

/** `currentGuide` as the time goes by: the same object until what to do changes. */
export const useGuide = (snapshot: GameSnapshot, tutorial: TutorialStage): Guide | null =>
  useNowValue((nowMs) => currentGuide(snapshot, nowMs, tutorial), isSameGuide);

/** What to do now, in one sentence, always up to date. */
export function StepText({ snapshot, tutorial }: { snapshot: GameSnapshot; tutorial: TutorialStage }) {
  return useNowValue((nowMs) => currentGuide(snapshot, nowMs, tutorial)?.step.text);
}
