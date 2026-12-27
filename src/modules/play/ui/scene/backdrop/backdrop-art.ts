/** Backdrop sprites are drawn at 3x the scene scale: they are soft scenery, never looked at up close. */
export const BACKDROP_SPRITE_SCALE = 1 / 3;

const art = (name: string) => `/sprites/backdrop/${name}.webp`;

/** Each kind of prop picks one of its drawings. The files are already washed out. */
export const BACKDROP_ART = {
  tree: [art("arvore_copa"), art("arvore_alta"), art("arvore_ipe")],
  bush: [art("arbusto"), art("arbusto_flores")],
  tuft: [art("capim")],
  flowers: [art("flores")],
  lamp: [art("poste")],
  bench: [art("banco")],
  fountain: [art("fonte")],
  /** The front looks to +x (bottom-right); mirrored, to +y. */
  building: ["loja_padaria", "sobrado", "loja_livros", "predio_azul", "casa", "mercado", "loja_flores", "predio_tijolo"].map(art),
} as const satisfies Record<string, readonly string[]>;

/** Neighbors' cafés: livelier colors than the rest of the city, because they can be clicked. */
const NEIGHBOR_ART = [1, 2, 3, 4].map((n) => art(`cafe_vizinho_${n}`));

/** Always the same café for the same person. */
export function neighborArtFor(id: string): string {
  let sum = 0;
  for (const char of id) sum += char.charCodeAt(0);
  return NEIGHBOR_ART[sum % NEIGHBOR_ART.length];
}

export type PropKind = keyof typeof BACKDROP_ART;

/** `front` drives to +y (bottom-left), `back` to −y (top-right); mirroring covers ±x. */
export type CarArt = { front: string; back: string };

const car = (name: string): CarArt => ({ front: art(`carro_${name}_frente`), back: art(`carro_${name}_costas`) });

export const CAR_ART = { coral: car("coral"), van: car("van"), taxi: car("taxi"), app: car("app"), minibus: car("lotacao") };

export type CarModel = keyof typeof CAR_ART;
/** The ones a customer can call to go home. */
export const RIDE_MODELS: readonly CarModel[] = ["taxi", "app"];
/** The one that comes for the whole line. */
export const MINIBUS_MODELS: readonly CarModel[] = ["minibus"];

export function backdropArtUrls(): string[] {
  return [...Object.values(BACKDROP_ART).flat(), ...NEIGHBOR_ART, ...Object.values(CAR_ART).flatMap(({ front, back }) => [front, back])];
}
