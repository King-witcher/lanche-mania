import { expect, it } from "vitest";
import { openingZoom, wholeRoomZoom } from "./framing";

const LAPTOP = { width: 1440, height: 800 };
const PHONE = { width: 390, height: 750 };

it("opens a small room whole, and never shrinks the furniture as the room grows", () => {
  expect(openingZoom(10, LAPTOP, null)).toBe(wholeRoomZoom(10, LAPTOP));
  expect(openingZoom(20, LAPTOP, null)).toBe(openingZoom(12, LAPTOP, null));
});

it("keeps the tiles big enough for a finger on a phone", () => {
  expect(openingZoom(16, PHONE, null) * 64).toBeCloseTo(38);
});

it("opens with the zoom the player left, from the whole room to a close look", () => {
  const whole = wholeRoomZoom(16, LAPTOP);
  expect(openingZoom(16, LAPTOP, 1.2)).toBe(1.2);
  expect(openingZoom(16, LAPTOP, whole / 2)).toBe(whole);
  expect(openingZoom(16, LAPTOP, 100)).toBe(openingZoom(16, LAPTOP, null) * 2);
});
