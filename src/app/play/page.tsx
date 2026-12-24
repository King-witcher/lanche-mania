import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/modules/identity";
import { loadGame } from "@/modules/play";
import { GameScreen } from "@/modules/play/client";
import { GAME_TITLE } from "@/shared/config/game";

export const metadata: Metadata = { title: { absolute: GAME_TITLE } };

export default function PlayPage() {
  return (
    <main className="h-dvh w-full overflow-hidden">
      {/* requireUser reads cookies: under cacheComponents it must render inside Suspense. */}
      <Suspense fallback={<LoadingGame />}>
        <Game />
      </Suspense>
    </main>
  );
}

async function Game() {
  const user = await requireUser();
  const snapshot = await loadGame(user);
  return <GameScreen initialSnapshot={snapshot} />;
}

function LoadingGame() {
  return (
    <div className="flex h-full items-center justify-center bg-amber-50 text-lg font-semibold text-amber-900">
      Abrindo a lanchonete...
    </div>
  );
}
