import { describe, expect, it } from "vitest";
import { CUSTOMERS, DIALOGUES, WAITERS } from "@/modules/catalog";
import type { ActorSprite } from "../actors/actor-sprite";
import { Chat, readingMs, type Balloon, type ChatPerson } from "./chat";
import { pickDialogue } from "./pick-dialogue";

const person = (key: string): ChatPerson => ({
  character: [...CUSTOMERS, ...WAITERS].find((c) => c.key === key)!,
  sprite: {} as ActorSprite,
});
/** Deterministic, but well spread: every branch gets its turn. */
function seeded(seed = 1) {
  return () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
}

function hall(people: ChatPerson[], random = seeded()) {
  const said: Balloon[] = [];
  const chat = new Chat((balloon) => void (balloon && said.push(balloon)), random);
  const run = (ms: number, audience = people) => {
    for (let t = 0; t < ms; t += 100) chat.tick(100, { around: audience, chatty: audience });
  };
  return { chat, said, run };
}

describe("pickDialogue", () => {
  const nobodyRests = () => false;

  it("casts each part with someone who fits it, never the same person twice", () => {
    const present = ["osvaldo", "waldir", "joana", "tiao"].map(person);
    const random = seeded();
    for (let i = 0; i < 300; i++) {
      const { dialogue, speakers } = pickDialogue({ present, isResting: nobodyRests, random })!;
      expect(speakers[0]).not.toBe(speakers[1]);
      dialogue.between.forEach((part, k) => {
        expect([speakers[k].character.key, speakers[k].character.role]).toContain(part);
      });
    }
  });

  it("keeps to who has to be in it", () => {
    const [dudu, bia, joana] = ["dudu", "bia", "joana"].map(person);
    const random = seeded();
    for (let i = 0; i < 100; i++) {
      const casting = pickDialogue({ present: [dudu, bia, joana], including: [dudu, joana], isResting: nobodyRests, random })!;
      expect(new Set(casting.speakers)).toEqual(new Set([dudu, joana]));
    }
  });

  it("keeps thanks and goodbyes for who is leaving", () => {
    const [dalva, joana] = ["dalva", "joana"].map(person);
    const random = seeded();
    for (let i = 0; i < 100; i++) {
      const request = { present: [dalva, joana], including: [dalva], isResting: nobodyRests, random };
      expect(pickDialogue(request)!.dialogue.farewell).toBeFalsy();
      const goodbye = pickDialogue({ ...request, farewell: true })!;
      expect(goodbye.dialogue.farewell).toBe(true);
      expect(goodbye.speakers).toEqual([dalva, joana]);
    }
  });

  it("has nothing for someone alone, or when everything was just said", () => {
    expect(pickDialogue({ present: [person("bia")], isResting: nobodyRests, random: seeded() })).toBeNull();
    expect(pickDialogue({ present: [person("bia"), person("joana")], isResting: () => true, random: seeded() })).toBeNull();
  });
});

describe("Chat", () => {
  it("takes turns, one balloon at a time, with the names filled in", () => {
    const { said, run } = hall([person("joana"), person("tiao")]);
    run(120_000);
    expect(said.length).toBeGreaterThanOrEqual(2);
    expect(said[0].who).not.toBe(said[1].who);
    for (const { text } of said) expect(text).not.toContain("{");
  });

  it("ends the conversation when one of them leaves", () => {
    const [osvaldo, waldir] = ["osvaldo", "waldir"].map(person);
    const { chat, said, run } = hall([osvaldo, waldir]);
    while (said.length === 0) run(1_000);
    expect(chat.isTalking(waldir)).toBe(true);
    run(200, [osvaldo]);
    expect(chat.isTalking(osvaldo)).toBe(false);
    expect(said).toHaveLength(1);
  });

  it("lets the subject of faith come up now and then, never twice in a while", () => {
    const { said, run } = hall([person("teresa"), person("dalva"), person("joana")]);
    const openings = new Set(DIALOGUES.filter((d) => d.rare).map((d) => d.turns[0]));
    run(24 * 60_000);
    expect(said.filter(({ text }) => openings.has(text)).length).toBeLessThanOrEqual(1);
    run(180 * 60_000);
    expect(said.filter(({ text }) => openings.has(text)).length).toBeGreaterThan(1);
  });

  it("leaves time to read the longest line", () => {
    expect(readingMs("x".repeat(80))).toBeGreaterThan(4_500);
  });
});
