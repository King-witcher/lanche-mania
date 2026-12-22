import { describe, expect, it } from "vitest";
import { ensureNotLastAppliance } from "./last-appliance";
import type { PlacedItem } from "./types";

const item = (id: string, furnitureKey: PlacedItem["furnitureKey"]): PlacedItem => ({
  id,
  furnitureKey,
  x: 0,
  y: 0,
  rotation: 0,
});

describe("ensureNotLastAppliance", () => {
  const stove = item("stove", "fogao_simples");
  const counter = item("counter", "balcao_madeira");
  const chair = item("chair", "cadeira_madeira");
  const items = [stove, counter, chair];

  it("refuses the last stove and the last counter", () => {
    expect(() => ensureNotLastAppliance(items, stove)).toThrow(expect.objectContaining({ code: "cafe.last_stove" }));
    expect(() => ensureNotLastAppliance(items, counter)).toThrow(
      expect.objectContaining({ code: "cafe.last_counter" }),
    );
  });

  it("allows it when another of the same kind stays, even a different model", () => {
    expect(() => ensureNotLastAppliance([...items, item("other", "balcao_marmore")], counter)).not.toThrow();
  });

  it("does not restrict other furniture", () => {
    expect(() => ensureNotLastAppliance(items, chair)).not.toThrow();
  });
});
