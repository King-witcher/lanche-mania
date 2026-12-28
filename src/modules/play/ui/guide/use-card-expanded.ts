"use client";

import { browserStore, useBrowserValue } from "../kit/browser-store";

const store = browserStore("lanche-mania:mission-card");
const setExpanded = (expanded: boolean) => store.write(expanded ? "expanded" : "collapsed");

/** On a phone the open card covers the room, or the toolbar when it is lying down, so there it only opens when asked. */
const isOpenByDefault = () => window.matchMedia("(min-width: 640px) and (min-height: 500px)").matches;

/** Whether the mission card is open; remembered per browser once the player chooses. */
export function useCardExpanded(): [boolean, (expanded: boolean) => void] {
  const chosen = useBrowserValue(store);
  if (chosen === undefined) return [true, setExpanded];
  return [chosen === null ? isOpenByDefault() : chosen === "expanded", setExpanded];
}
