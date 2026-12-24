import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { formatStars } from "@/modules/dining/client";
import { getCurrentUser } from "@/modules/identity";
import { cafeTitle, loadCafeShowcase, ShowcaseCard } from "@/modules/play";
import { OPEN_GRAPH } from "@/shared/config/game";
import { decodeUsername } from "./decode-username";

type CafePageProps = { params: Promise<{ username: string }> };

/** Once per request: the metadata and the page need the same café. */
const loadCafe = cache(loadCafeShowcase);

export async function generateMetadata({ params }: CafePageProps): Promise<Metadata> {
  const cafe = await loadCafe(decodeUsername((await params).username));
  if (!cafe) return { title: "Lanchonete não encontrada" };
  const title = cafeTitle(cafe.owner);
  const description = `De ${cafe.owner.displayName}: nível ${cafe.level}, nota ${formatStars(cafe.reputation)}. Venha visitar e monte a sua!`;
  // Players share it with whom they want: search engines stay out.
  return { title, description, robots: { index: false }, openGraph: { ...OPEN_GRAPH, title, description } };
}

/** Public: the link to somebody's café, for whoever has an account and whoever does not. */
export default function CafePage({ params }: CafePageProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[#f3e6d3] px-3 py-6">
      {/* params and the session are runtime data: under cacheComponents they must render inside Suspense. */}
      <Suspense>
        <Showcase params={params} />
      </Suspense>
    </main>
  );
}

async function Showcase({ params }: CafePageProps) {
  const { username } = await params;
  const [cafe, user] = await Promise.all([loadCafe(decodeUsername(username)), getCurrentUser()]);
  if (!cafe) notFound();
  return <ShowcaseCard cafe={cafe} isPlayer={user !== null} />;
}
