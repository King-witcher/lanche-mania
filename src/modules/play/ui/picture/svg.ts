import { toCssColor } from "../scene/colors";
import type { Point } from "../scene/iso";
import type { Affine } from "../scene/wall-line";
import type { EmbeddedArt } from "./art-files";

/** Enough copies for a smooth outline. */
const RIM_STEPS = 16;

/** `points`: flattened, like the ones of Graphics.poly. */
export const polygon = (points: readonly number[], color: number): string =>
  `<polygon points="${points.join(" ")}" fill="${toCssColor(color)}"/>`;

export const image = ({ href, width, height }: EmbeddedArt, matrix: Affine): string =>
  `<image href="${href}" width="${width}" height="${height}" transform="matrix(${matrix.join(" ")})"/>`;

/** `anchor`: the point of the art that goes `at`, as a share of its size. */
export function standingImage(
  art: EmbeddedArt,
  at: Point,
  { scale, mirrored = false, anchor = 1 }: { scale: number; mirrored?: boolean; anchor?: number },
): string {
  const across = mirrored ? -scale : scale;
  return image(art, [across, 0, 0, scale, at.x - (across * art.width) / 2, at.y - scale * art.height * anchor]);
}

/** An outline of `width` around whatever is drawn over it: `shape` (one color) repeated in a circle. `id` is unique in the picture. */
export function rim(id: string, shape: string, width: number): string {
  const copies = Array.from({ length: RIM_STEPS }, (_, step) => {
    const angle = (step / RIM_STEPS) * Math.PI * 2;
    return `<use href="#${id}" x="${Math.cos(angle) * width}" y="${Math.sin(angle) * width}"/>`;
  });
  return `<defs><g id="${id}">${shape}</g></defs>${copies.join("")}`;
}
