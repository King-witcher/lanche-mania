import { NEIGHBOR_TALK_LEVEL } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { assertCanSpeakAt, assertCanWriteLetters } from "./neighbor-talk";

const TOO_LOW = NEIGHBOR_TALK_LEVEL - 1;

describe("talking to neighbors", () => {
  it("lets only who reached the level write letters", () => {
    expect(() => assertCanWriteLetters(TOO_LOW)).toThrow("social.letters_locked");
    expect(() => assertCanWriteLetters(NEIGHBOR_TALK_LEVEL)).not.toThrow();
  });

  it("asks for the level to speak at a neighbor's café, but not at home", () => {
    expect(() => assertCanSpeakAt({ speakerId: "ana", hostId: "bia", speakerLevel: TOO_LOW })).toThrow("social.speech_locked");
    expect(() => assertCanSpeakAt({ speakerId: "ana", hostId: "bia", speakerLevel: NEIGHBOR_TALK_LEVEL })).not.toThrow();
    expect(() => assertCanSpeakAt({ speakerId: "ana", hostId: "ana", speakerLevel: 1 })).not.toThrow();
  });
});
