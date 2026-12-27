import { describe, expect, it } from "vitest";
import { DECOR_POINTS } from "@/modules/cafe/client";
import { findFurniture, findSurface, furnitureRefund } from "@/modules/catalog";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { dealOf, type TryOn, withTryOn } from "./try-on";

const CHAIRS = 8;
const PLAIN = "cadeira_madeira";
const swap = (toKey: string, quantity: number, fromKey = PLAIN): TryOn => ({
  kind: "swap",
  swap: { itemId: "chair-1", fromKey, toKey, quantity },
});
const rich = snapshotWith({ chairs: CHAIRS, level: 40, coins: 1_000_000 });

describe("withTryOn", () => {
  const { cafe } = rich;
  const showing = (tryOn: TryOn) => withTryOn(cafe, tryOn, NOW);
  const idsOf = (key: string, tryOn: TryOn) => showing(tryOn).items.flatMap(({ id, furnitureKey }) => (furnitureKey === key ? [id] : []));

  it("shows the new model in that piece alone or in all the equal ones, where they stand", () => {
    expect(idsOf("cadeira_gala", swap("cadeira_gala", 1))).toEqual(["chair-1"]);
    expect(idsOf("cadeira_gala", swap("cadeira_gala", CHAIRS))).toHaveLength(CHAIRS);
    expect(idsOf(PLAIN, swap("cadeira_gala", CHAIRS))).toEqual([]);

    const spots = (items: typeof cafe.items) => items.map(({ furnitureKey: _, ...spot }) => spot);
    expect(spots(showing(swap("cadeira_gala", CHAIRS)).items)).toEqual(spots(cafe.items));
  });

  it("changes only the floor, the wall or the door", () => {
    const { decor: _, ...room } = cafe;
    expect(showing({ kind: "surface", surfaceKey: "piso_xadrez" })).toMatchObject({ ...room, floorKey: "piso_xadrez" });
    expect(showing({ kind: "surface", surfaceKey: "porta_retro" })).toMatchObject({ ...room, doorKey: "porta_retro" });
  });

  it("decorates as it would with the new pieces", () => {
    expect(cafe.decor.groups).toMatchObject({ chair: { pieces: 0 }, floor: { pieces: 0 } });
    expect(showing(swap("cadeira_gala", CHAIRS)).decor.groups.chair.pieces).toBe(CHAIRS);
    expect(showing({ kind: "surface", surfaceKey: "piso_xadrez" }).decor.groups.floor.pieces).toBe(1);
  });
});

describe("dealOf", () => {
  const priceOf = (key: string) => findFurniture(key)!.price;
  const refund = furnitureRefund(priceOf(PLAIN)).amount;

  it("asks for all the pieces together, and says what the player still misses", () => {
    const amount = (priceOf("cadeira_gala").amount - refund) * CHAIRS;
    expect(dealOf(swap("cadeira_gala", CHAIRS), rich)).toMatchObject({
      name: "Cadeira de gala",
      verb: "Trocar",
      price: { currency: "coins", amount },
      problem: null,
    });

    const poor = { ...rich, wallet: { ...rich.wallet, coins: amount - 1 } };
    expect(dealOf(swap("cadeira_gala", CHAIRS), poor)?.problem).toBe("Falta 1 moeda.");
    expect(dealOf(swap("cadeira_gala", 1), poor)?.problem).toBeNull();
  });

  it("gives coins back for a cheaper model, even to an empty wallet", () => {
    const broke = { ...rich, wallet: { ...rich.wallet, coins: 0 } };
    const amount = furnitureRefund(priceOf("cadeira_gala")).amount - priceOf(PLAIN).amount;
    const deal = dealOf(swap("cadeira_madeira_azul", 1, "cadeira_gala"), broke);
    expect(deal).toMatchObject({
      name: "Cadeira de madeira (azul)",
      verb: "Trocar e receber",
      price: { currency: "coins", amount },
      problem: null,
    });
  });

  it("diz quanto a decoração muda, cadeira por cadeira, e o que ela perde com as simples de volta", () => {
    const { chair, floor } = DECOR_POINTS;
    expect(dealOf(swap("cadeira_gala", 1), rich)?.decor).toBe(chair);
    expect(dealOf(swap("cadeira_gala", CHAIRS), rich)?.decor).toBe(CHAIRS * chair);
    expect(dealOf(swap("cadeira_madeira_azul", CHAIRS), rich)?.decor).toBe(0);
    expect(dealOf({ kind: "surface", surfaceKey: "piso_xadrez" }, rich)?.decor).toBe(floor);

    const gala = { ...rich, cafe: withTryOn(rich.cafe, swap("cadeira_gala", CHAIRS), NOW) };
    expect(dealOf(swap("cadeira_moderna", CHAIRS, "cadeira_gala"), gala)?.decor).toBe(0);
    expect(dealOf(swap(PLAIN, CHAIRS, "cadeira_gala"), gala)?.decor).toBe(-CHAIRS * chair);
  });

  it("asks what the shop asks for a floor, less for another color of one the player has", () => {
    const tryOn: TryOn = { kind: "surface", surfaceKey: "piso_xadrez_vermelho" };
    const { price } = findSurface(tryOn.surfaceKey)!;
    expect(dealOf(tryOn, rich)).toMatchObject({ verb: "Comprar", price });
    const withBlack = { ...rich, cafe: { ...rich.cafe, ownedSurfaceKeys: ["piso_xadrez"] } };
    expect(dealOf(tryOn, withBlack)!.price.amount).toBeLessThan(price.amount);
  });
});
