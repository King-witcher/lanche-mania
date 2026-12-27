import { describe, expect, it } from "vitest";
import { aboutWhenText, whenText } from "./when-text";

const zone = { timeZone: "America/Sao_Paulo" };
/** A Sunday, at 22:20 in São Paulo: already Monday in UTC. */
const NOW = Date.parse("2026-12-27T22:20:00-03:00");
const at = (time: string) => Date.parse(`${time}:00-03:00`);

describe("whenText", () => {
  it("names the day as the player sees it", () => {
    expect(whenText(at("2026-12-27T23:40"), NOW, zone)).toBe("hoje às 23h40");
    expect(whenText(at("2026-12-28T01:00"), NOW, zone)).toBe("amanhã à 1h");
    expect(whenText(at("2026-12-29T09:05"), NOW, zone)).toBe("terça às 9h05");
  });
});

describe("aboutWhenText", () => {
  it("rounds down to the half hour, and never to a time that is gone", () => {
    expect(aboutWhenText(at("2026-12-27T23:50"), NOW, zone)).toBe("até ~23h30");
    expect(aboutWhenText(at("2026-12-28T14:10"), NOW, zone)).toBe("até amanhã, ~14h");
    expect(aboutWhenText(at("2026-12-27T22:50"), NOW, zone)).toBe("menos de 1 h");
  });
});
