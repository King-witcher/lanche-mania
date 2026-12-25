import type { ReactNode } from "react";

/** Holds the one bar at the bottom of the screen: the clicks around it go to the room. */
export function BottomBar({ children }: { children: ReactNode }) {
  return <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">{children}</div>;
}
