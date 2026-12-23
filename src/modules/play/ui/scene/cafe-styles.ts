import { ALL_SURFACES, DOORS, type DoorStyle, type PaintSurface } from "@/modules/catalog";

/** The café's floor or wall; a key this build does not know falls back to the first of its kind. */
export function paintOf(kind: PaintSurface["kind"], key: string): PaintSurface | undefined {
  const paints = ALL_SURFACES.filter((surface): surface is PaintSurface => surface.kind === kind);
  return paints.find((paint) => paint.key === key) ?? paints[0];
}

export function doorStyleOf(key: string): DoorStyle {
  const doors = ALL_SURFACES.filter((surface): surface is DoorStyle => surface.kind === "door");
  return doors.find((door) => door.key === key) ?? DOORS[0];
}
