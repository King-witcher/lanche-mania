import { cacheLife } from "next/cache";
import { gameSharePicture, SHARE_PICTURE } from "@/modules/play";

export const alt = "Uma lanchonete cheia de clientes, com o letreiro do Lanche Mania";
export const size = { width: SHARE_PICTURE.width, height: SHARE_PICTURE.height };
export const contentType = "image/jpeg";

/** Always the same, so the build draws it once. */
export default async function GamePicture() {
  return new Response(await gamePicture(), { headers: { "Content-Type": contentType } });
}

async function gamePicture() {
  "use cache";
  cacheLife("max");
  return new Uint8Array(await gameSharePicture());
}
