"use client";

import { useNowValue } from "../../clock/use-clock";
import { eventGroup, type SectionGroup } from "./sections";

const isSameGroup = (a: SectionGroup | undefined, b: SectionGroup | undefined) =>
  a?.note === b?.note && a?.sections.map(({ key }) => key).join() === b?.sections.map(({ key }) => key).join();

/** What the shop sells for a limited time: the same object until an event opens or ends, or its time left reads otherwise. */
export const useOpenEvents = (playerLevel: number): SectionGroup | undefined =>
  useNowValue((nowMs) => eventGroup(playerLevel, nowMs), isSameGroup);
