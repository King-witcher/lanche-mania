import { toCssColor } from "../scene/colors";
import type { Point } from "../scene/iso";
import type { Affine } from "../scene/wall-line";
import type { EmbeddedArt } from "./art-files";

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
