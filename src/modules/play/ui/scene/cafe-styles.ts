import { DOORS, SURFACES, type DoorStyle, type PaintSurface } from "@/modules/catalog";

/** The café's floor or wall; a key this build does not know falls back to the first of its kind. */
export function paintOf(kind: PaintSurface["kind"], key: string): PaintSurface | undefined {
  const paints = SURFACES.filter((surface): surface is PaintSurface => surface.kind === kind);
  return paints.find((paint) => paint.key === key) ?? paints[0];
}

export function doorStyleOf(key: string): DoorStyle {
  return DOORS.find((door) => door.key === key) ?? DOORS[0];
}
