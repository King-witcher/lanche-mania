import { describe, expect, it } from "vitest";
import { chooseSeat } from "./choose-seat";
import type { Seat } from "./hall-layout";

const seat = (id: string, tableX: number): Seat => ({
  id,
  chair: { x: tableX, y: 6 },
  tableId: `table-${tableX}`,
  table: { x: tableX, y: 5 },
  tableHeight: 30,
  serviceCell: { x: tableX + 1, y: 6 },
});
const draws = [0, 0.3, 0.6, 0.99];
const chosen = (free: Seat[], company: Parameters<typeof chooseSeat>[1]) => new Set(draws.map((draw) => chooseSeat(free, company, () => draw)?.id));

describe("chooseSeat", () => {
  it("shares the friend's table, or takes the closest one", () => {
    const friends = [seat("friend", 2)];
    expect(chosen([seat("same", 2), seat("next", 4), seat("far", 12)], { friends, inPair: false })).toEqual(new Set(["same"]));
    expect(chosen([seat("next", 4), seat("far", 12)], { friends, inPair: false })).toEqual(new Set(["next"]));
  });

  it("takes any seat when alone, or when the friend is too far", () => {
    const free = [seat("a", 9), seat("b", 12)];
    expect(chosen(free, { friends: [], inPair: false })).toEqual(new Set(["a", "b"]));
    expect(chosen(free, { friends: [seat("friend", 2)], inPair: false })).toEqual(new Set(["a", "b"]));
  });

  it("looks for a table for two when somebody comes along", () => {
    expect(chosen([seat("lonely", 2), seat("a", 9), seat("b", 9)], { friends: [], inPair: true })).toEqual(new Set(["a", "b"]));
    expect(chosen([seat("last", 2)], { friends: [], inPair: true })).toEqual(new Set(["last"]));
  });

  it("prefers to face us, but not over sitting with a friend", () => {
    const back = (id: string, tableX: number): Seat => ({ ...seat(id, tableX), chair: { x: tableX, y: 6 } });
    const front = (id: string, tableX: number): Seat => ({ ...seat(id, tableX), chair: { x: tableX, y: 4 } });
    const alone = { friends: [], inPair: false };
    expect(chosen([back("a", 2), front("b", 9), back("c", 12)], alone)).toEqual(new Set(["b"]));
    const friends = [front("friend", 2)];
    expect(chosen([back("a", 2), front("b", 4)], { friends, inPair: false })).toEqual(new Set(["a"]));
    expect(chosen([back("a", 2), { ...front("b", 2), chair: { x: 1, y: 5 } }], { friends, inPair: false })).toEqual(new Set(["b"]));
    const pair = [front("one", 2), back("two", 2), front("three", 9), { ...front("four", 9), chair: { x: 8, y: 5 } }];
    expect(chosen(pair, { friends: [], inPair: true })).toEqual(new Set(["three", "four"]));
  });

  it("has nothing in a full hall", () => {
    expect(chooseSeat([], { friends: [], inPair: false })).toBeNull();
  });
});
