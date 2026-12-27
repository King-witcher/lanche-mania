"use client";

import { useSyncExternalStore } from "react";

/** One key of the `localStorage`. */
export type BrowserStore = {
  /** Null when this browser has nothing there yet. */
  read: () => string | null;
  write: (value: string) => void;
  subscribe: (onChange: () => void) => () => void;
};

/** Something remembered per browser. Every part of the page that shows it follows a change, and so do the other tabs. */
export function browserStore(key: string): BrowserStore {
  // The browser only tells the other tabs.
  const changeEvent = `${key}-change`;
  return {
    read: () => localStorage.getItem(key),
    write(value) {
      localStorage.setItem(key, value);
      window.dispatchEvent(new Event(changeEvent));
    },
    subscribe(onChange) {
      window.addEventListener("storage", onChange);
      window.addEventListener(changeEvent, onChange);
      return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(changeEvent, onChange);
      };
    },
  };
}

/** Undefined while the page comes from the server, which cannot tell. `store` must be stable. */
export const useBrowserValue = ({ subscribe, read }: BrowserStore): string | null | undefined =>
  useSyncExternalStore<string | null | undefined>(subscribe, read, () => undefined);
