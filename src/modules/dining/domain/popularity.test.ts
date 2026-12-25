import { describe, expect, it } from "vitest";
import { popularity } from "./popularity";

const BARE = { reputation: 50, decorPoints: 0, comfortLevel: 0 };

describe("popularity", () => {
  it("vale 1 sem decoração nem conforto e com um prato só, e nota abaixo de 3 estrelas não tira nada", () => {
    for (const reputation of [0, 25, 50]) expect(popularity({ ...BARE, reputation })).toBe(1);
  });

  it("cresce com a nota, com a decoração e com o conforto, e cada um multiplica os outros", () => {
    const [stars, decor, comfort] = [{ reputation: 100 }, { decorPoints: 400 }, { comfortLevel: 1 }].map((change) =>
      popularity({ ...BARE, ...change }),
    );
    for (const factor of [stars, decor, comfort]) expect(factor).toBeGreaterThan(1);
    expect(popularity({ reputation: 100, decorPoints: 400, comfortLevel: 1 })).toBeCloseTo(stars * decor * comfort);
  });
});
