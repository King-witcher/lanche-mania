import Image from "next/image";
import type { ReactNode } from "react";
import { GAME_TAGLINE, GAME_TITLE } from "@/shared/config/game";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-14 bg-[#f3e6d3] px-6 py-10">
      <header className="text-center">
        <h1>
          <Image src="/ui/logo.png" alt={GAME_TITLE} width={320} height={200} unoptimized preload className="mx-auto h-44 w-auto" />
        </h1>
        <p className="mt-2 font-semibold text-[#4a2e1b]">{GAME_TAGLINE}</p>
      </header>
      {children}
    </main>
  );
}
