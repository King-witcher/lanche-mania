import { Assets, Matrix, Sprite, Texture } from "pixi.js";
import { SPRITE_SCALE } from "./iso";

const textures = new Map<string, Texture>();
const loading = new Map<string, Promise<void>>();
/** Whatever uses one of these falls back to the placeholder drawing, instead of waiting for it. */
const failed = new Set<string>();

/** Those that cannot be drawn yet, also because they failed before: the network may be back. */
export const unloadedSprites = (urls: readonly string[]): string[] => urls.filter((url) => !textures.has(url));

/** Those still worth waiting for before drawing the room. */
export const missingSprites = (urls: readonly string[]): string[] => urls.filter((url) => !textures.has(url) && !failed.has(url));

/** Resolves when all of them are ready to draw, or failed. One that failed before gets another chance. */
export async function loadSprites(urls: readonly string[]): Promise<void> {
  await Promise.all([...new Set(urls)].map((url) => (textures.has(url) ? null : (loading.get(url) ?? load(url)))));
}

function load(url: string): Promise<void> {
  const done = Assets.load<Texture>(url)
    .then((texture) => {
      textures.set(url, texture);
      failed.delete(url);
    })
    .catch(() => {
      failed.add(url);
      console.warn(`[scene] sprite não carregou: ${url}`);
    })
    .finally(() => loading.delete(url));
  loading.set(url, done);
  return done;
}

/** Usual width of the outline drawn around a hovered or selected piece, in world px. */
const OUTLINE = 2.5;

type Mask = { width: number; height: number; alpha: Uint8ClampedArray };
const masks = new Map<Texture, Mask | null>();
/** By art and by how thick it is, in px of the file. */
const outlines = new Map<Texture, Map<number, Texture | null>>();

function drawToCanvas(texture: Texture, width: number, height: number, draw: (g: CanvasRenderingContext2D, art: CanvasImageSource) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const art = texture.source.resource as CanvasImageSource | undefined;
  if (!g || !art) return null;
  draw(g, art);
  return { canvas, g };
}

/** The art's opacity at one sample per world px: precise enough to click, cheap to keep. */
function maskOf(texture: Texture): Mask | null {
  const known = masks.get(texture);
  if (known !== undefined) return known;
  const width = Math.max(1, Math.round(texture.width * SPRITE_SCALE));
  const height = Math.max(1, Math.round(texture.height * SPRITE_SCALE));
  const drawn = drawToCanvas(texture, width, height, (g, art) => g.drawImage(art, 0, 0, width, height));
  const mask = drawn && {
    width,
    height,
    alpha: drawn.g.getImageData(0, 0, width, height).data.filter((_, i) => i % 4 === 3),
  };
  masks.set(texture, mask);
  return mask;
}

/** Whether a world point touches the drawing itself, not the empty part of its image. */
export function isOnSprite(sprite: Sprite, point: { x: number; y: number }): boolean {
  const mask = maskOf(sprite.texture);
  if (!mask) return false;
  // Undoes whatever the sprite does to its art: mirrored (furniture) or skewed (wall pieces).
  sprite.updateLocalTransform();
  const local = sprite.localTransform.applyInverse(point);
  const u = local.x / sprite.texture.width + sprite.anchor.x;
  const v = local.y / sprite.texture.height + sprite.anchor.y;
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return false;
  return mask.alpha[Math.floor(v * mask.height) * mask.width + Math.floor(u * mask.width)] > 60;
}

/** A white silhouette slightly larger than the art: tinted and drawn behind it, it is an outline. */
function outlineTexture(texture: Texture, pad: number): Texture | null {
  const ofArt = outlines.get(texture) ?? new Map<number, Texture | null>();
  outlines.set(texture, ofArt);
  const known = ofArt.get(pad);
  if (known !== undefined) return known;
  const drawn = drawToCanvas(texture, texture.width + pad * 2, texture.height + pad * 2, (g, art) => {
    for (let step = 0; step < 24; step++) {
      const angle = (step / 24) * Math.PI * 2;
      g.drawImage(art, pad + Math.cos(angle) * pad, pad + Math.sin(angle) * pad, texture.width, texture.height);
    }
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#fff";
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  });
  const outline = drawn && Texture.from(drawn.canvas);
  ofArt.set(pad, outline);
  return outline;
}

/** `width`: in world px. */
export function outlineSprite(sprite: Sprite, color: number, width = OUTLINE): Sprite | null {
  const texture = outlineTexture(sprite.texture, Math.round(width / Math.abs(sprite.scale.x)));
  if (!texture) return null;
  const outline = new Sprite({ texture, anchor: 0.5, tint: color });
  // The same transform (scale, mirror, skew), around the center of the art.
  sprite.updateLocalTransform();
  const { a, b, c, d } = sprite.localTransform;
  const center = sprite.localTransform.apply({
    x: (0.5 - sprite.anchor.x) * sprite.texture.width,
    y: (0.5 - sprite.anchor.y) * sprite.texture.height,
  });
  outline.setFromMatrix(new Matrix(a, b, c, d, center.x, center.y));
  return outline;
}

export function spriteTexture(url: string | undefined): Texture | null {
  return (url && textures.get(url)) || null;
}
