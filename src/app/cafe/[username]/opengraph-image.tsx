import { cacheLife } from "next/cache";
import { cafeSharePicture, type CafeShowcase, loadCafeShowcase, SHARE_PICTURE } from "@/modules/play";
import { decodeUsername } from "./decode-username";

export const alt = "O salão da lanchonete, com o nome, o nível e a nota";
export const size = { width: SHARE_PICTURE.width, height: SHARE_PICTURE.height };
export const contentType = "image/jpeg";

/** A shared link is opened by many at once, and the room changes little: a few minutes old is fine. */
const CACHE = "public, max-age=300, s-maxage=300, stale-while-revalidate=300";

export default async function CafePicture({ params }: { params: Promise<{ username: string }> }) {
  const cafe = await loadCafeShowcase(decodeUsername((await params).username));
  if (!cafe) return new Response(null, { status: 404 });
  return new Response(await picture(cafe), { headers: { "Content-Type": contentType, "Cache-Control": CACHE } });
}

/** Drawing is the slow part, and anyone can ask for it: the same room is only drawn again hours later. */
async function picture(cafe: CafeShowcase) {
  "use cache";
  cacheLife("hours");
  return new Uint8Array(await cafeSharePicture(cafe));
}
