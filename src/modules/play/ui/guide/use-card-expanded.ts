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

const read = () => localStorage.getItem(STORAGE_KEY) !== "collapsed";

function write(expanded: boolean) {
  localStorage.setItem(STORAGE_KEY, expanded ? "expanded" : "collapsed");
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Whether the mission card is open; open by default and remembered per browser. */
export function useCardExpanded(): [boolean, (expanded: boolean) => void] {
  return [useSyncExternalStore(subscribe, read, () => true), write];
}
