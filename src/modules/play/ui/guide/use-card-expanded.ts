"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "lanche-mania:mission-card";
const CHANGE_EVENT = "lanche-mania:mission-card-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** On a phone the open card covers the room, so there it only opens when asked. */
const isOpenByDefault = () => window.matchMedia("(min-width: 640px)").matches;

function read(): boolean {
  const chosen = localStorage.getItem(STORAGE_KEY);
  return chosen === null ? isOpenByDefault() : chosen === "expanded";
}

function write(expanded: boolean) {
  localStorage.setItem(STORAGE_KEY, expanded ? "expanded" : "collapsed");
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Whether the mission card is open; remembered per browser once the player chooses. */
export function useCardExpanded(): [boolean, (expanded: boolean) => void] {
  return [useSyncExternalStore(subscribe, read, () => true), write];
}
