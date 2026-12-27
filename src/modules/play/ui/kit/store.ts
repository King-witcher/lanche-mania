import { useSyncExternalStore } from "react";

export type Store<T> = { get: () => T; set: (next: T) => void; subscribe: (onChange: () => void) => () => void };

/** A value outside React: only who reads it with `useStore` draws again when it changes, not the screen that made it. */
export function createStore<T>(initial: T): Store<T> {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const listener of [...listeners]) listener();
    },
    subscribe(onChange) {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
  };
}

export const useStore = <T>({ subscribe, get }: Store<T>): T => useSyncExternalStore(subscribe, get, get);
