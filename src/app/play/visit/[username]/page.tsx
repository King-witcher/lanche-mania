import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/modules/identity";
import { loadVisit } from "@/modules/play";
import { VisitScreen } from "@/modules/play/client";
import { GAME_TITLE } from "@/shared/config/game";

export const metadata: Metadata = { title: `Visita · ${GAME_TITLE}` };

type VisitPageProps = { params: Promise<{ username: string }> };

export default function VisitPage({ params }: VisitPageProps) {
  return (
    <main className="h-dvh w-full overflow-hidden">
      {/* params and requireUser are runtime data: under cacheComponents they must render inside Suspense. */}
      <Suspense fallback={<LoadingVisit />}>
        <Visit params={params} />
      </Suspense>
    </main>
  );
}

async function Visit({ params }: VisitPageProps) {
  const { username } = await params;
  const user = await requireUser();
  const result = await loadVisit(user, decodeUsername(username));
  if (result.kind === "own_cafe") redirect("/play");
  if (result.kind === "not_found") notFound();
  // Keyed by host: hopping to another neighbor starts a fresh screen (clock, deltas, toasts).
  return <VisitScreen key={result.snapshot.host.id} initialSnapshot={result.snapshot} />;
}

function decodeUsername(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function LoadingVisit() {
  return (
    <div className="flex h-full items-center justify-center bg-amber-50 text-lg font-semibold text-amber-900">
      Indo até o vizinho...
    </div>
  );
}
