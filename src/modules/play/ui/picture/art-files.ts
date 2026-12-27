import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { SPRITE_SCALE } from "../scene/iso";
import type { ArtSize } from "../scene/wall-line";

/** A picture ready to go inside an SVG. The size is the one of the original file, whatever is embedded. */
export type EmbeddedArt = ArtSize & { href: string };

type ArtOptions = {
  /** How big it is drawn in the scene, compared to the file. */
  scale?: number;
  /** Multiplies its colors, like a tint of the scene. */
  tint?: number;
  /** All of it in a single color: the shape of the art. */
  fill?: number;
};

/** Null without a url or when the file does not load: a missing piece must not spoil the whole picture. */
export type ArtLoader = (url: string | undefined, options?: ArtOptions) => Promise<EmbeddedArt | null>;

/** `url`: as the browser would ask for it. next.config.ts takes these files along to the server: left to itself, the build would take the whole folder to every page. */
export const readArt = (url: string): Promise<Buffer> => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "public", url));

/** For one picture, with `zoom` px per px of the scene. Equal chairs share the same art. */
export function artLoader(zoom: number): ArtLoader {
  const loaded = new Map<string, Promise<EmbeddedArt | null>>();
  return async (url, { scale = SPRITE_SCALE, tint = 0xffffff, fill } = {}) => {
    if (!url) return null;
    const key = `${url}:${scale}:${tint}:${fill}`;
    const known = loaded.get(key) ?? embed(url, scale * zoom, tint, fill);
    loaded.set(key, known);
    return known;
  };
}

/** With no more pixels than the ones that will show. */
async function embed(url: string, scale: number, tint: number, fill?: number): Promise<EmbeddedArt | null> {
  try {
    const file = await readArt(url);
    const { width, height, hasAlpha } = await sharp(file).metadata();
    const rgb = (color: number) => [16, 8, 0].map((shift) => (color >> shift) & 0xff);
    const colors = fill === undefined ? rgb(tint).map((value) => value / 0xff) : [0, 0, 0];
    const added = fill === undefined ? [0, 0, 0] : rgb(fill);
    const channels = hasAlpha ? [...colors, 1] : colors;
    const small = await sharp(file)
      .resize({ width: Math.max(1, Math.ceil(width * scale)), withoutEnlargement: true })
      .linear(
        channels,
        channels.map((_, i) => added[i] ?? 0),
      )
      .png({ compressionLevel: 1 })
      .toBuffer();
    return { href: `data:image/png;base64,${small.toString("base64")}`, width, height };
  } catch (error) {
    console.warn(`[picture] arte não carregou: ${url}`, error);
    return null;
  }
}
