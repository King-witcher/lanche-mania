import { facesViewer, type Seat } from "./hall-layout";

/** Farther than this (in tiles, between tables) is not together: any seat will do. */
const NEARBY = 3;

type Company = {
  /** Where their friends sit, or are about to. */
  friends: readonly Seat[];
  /** Somebody comes with them, and needs a seat too. */
  inPair: boolean;
};

/** Friends share a table when there is room, or take one close by. Then, whoever can faces us, so we see them better. */
export function chooseSeat(free: readonly Seat[], { friends, inPair }: Company, random: () => number = Math.random): Seat | null {
  if (free.length === 0) return null;
  const options = free.map((seat) => {
    const others = friends.length > 0 ? friends : inPair ? free.filter((other) => other !== seat) : [];
    const distance = others.length > 0 ? Math.min(...others.map((other) => tablesApart(seat, other))) : 0;
    // In a pair, a table where the two of them can face us is better still.
    const pairFaces = friends.length === 0 && others.some((other) => tablesApart(seat, other) === distance && facesViewer(other));
    return { seat, distance, faces: Number(facesViewer(seat)) + Number(pairFaces) };
  });
  const closest = Math.min(...options.map(({ distance }) => distance));
  const together = closest <= NEARBY ? options.filter(({ distance }) => distance === closest) : options;
  const mostFaces = Math.max(...together.map(({ faces }) => faces));
  const best = together.filter(({ faces }) => faces === mostFaces);
  return best[Math.floor(random() * best.length)].seat;
}

const tablesApart = ({ table: a }: Seat, { table: b }: Seat) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
