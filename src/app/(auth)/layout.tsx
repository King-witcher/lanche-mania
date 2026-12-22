import type { ReactNode } from "react";
import { GAME_TAGLINE, GAME_TITLE } from "@/shared/config/game";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-gradient-to-b from-amber-100 to-orange-50 px-4 py-12">
      <header className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-amber-900">{GAME_TITLE}</h1>
        <p className="mt-2 text-amber-800/80">{GAME_TAGLINE}</p>
      </header>
      {children}
    </main>
  );
}
