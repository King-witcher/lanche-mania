import { cafeTitle } from "../../application/cafe-title";
import type { PlayerView } from "../../application/contracts/snapshot";
import { showcaseHref } from "./showcase-href";

/**
 * Hands over the link to a café: the system's own menu on a phone, the clipboard elsewhere.
 * Returns what to tell the player, or null when the menu already said it all.
 */
export async function shareCafe(owner: Pick<PlayerView, "username" | "displayName" | "cafeName">): Promise<string | null> {
  const url = new URL(showcaseHref(owner.username), window.location.origin).href;
  if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ title: cafeTitle(owner), url });
      return null;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return null;
    }
  }
  return (await copy(url)) ? "Link copiado! Agora é só colar na conversa." : `Copie o link: ${url}`;
}

/** The browser only offers the clipboard over https (or localhost), and at home the game is plain http. */
async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyFromField(text);
  }
}

function copyFromField(text: string): boolean {
  const field = document.createElement("textarea");
  field.value = text;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  return copied;
}
