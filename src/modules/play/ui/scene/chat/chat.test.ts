import { describe, expect, it } from "vitest";
import { CUSTOMERS, DIALOGUES, EVENT_COLLECTIONS, WAITERS } from "@/modules/catalog";
import type { ActorSprite } from "../actors/actor-sprite";
import { Chat, readingMs, type Balloon, type ChatPerson } from "./chat";
import { pickDialogue } from "./pick-dialogue";

/** At the same table, unless told otherwise. */
const person = (key: string, { tableId = "table", x = 0, isAtCurb = false } = {}): ChatPerson => ({
  character: [...CUSTOMERS, ...WAITERS].find((c) => c.key === key)!,
  sprite: {} as ActorSprite,
  spot: { pos: { x, y: 0 }, tableId: isAtCurb ? null : tableId },
  isAtCurb,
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
    const present = ["osvaldo", "waldir", "joana", "tiao"].map((key) => person(key));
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
    const [dudu, bia, joana] = ["dudu", "bia", "joana"].map((key) => person(key));
    const random = seeded();
    for (let i = 0; i < 100; i++) {
      const casting = pickDialogue({ present: [dudu, bia, joana], including: [dudu, joana], isResting: nobodyRests, random })!;
      expect(new Set(casting.speakers)).toEqual(new Set([dudu, joana]));
    }
  });

  it("keeps thanks and goodbyes for who is leaving", () => {
    const [dalva, joana] = ["dalva", "joana"].map((key) => person(key));
    const random = seeded();
    for (let i = 0; i < 100; i++) {
      const request = { present: [dalva, joana], including: [dalva], isResting: nobodyRests, random };
      expect(pickDialogue(request)!.dialogue.farewell).toBeFalsy();
      const goodbye = pickDialogue({ ...request, farewell: true })!;
      expect(goodbye.dialogue.farewell).toBe(true);
      expect(goodbye.speakers).toEqual([dalva, joana]);
    }
  });

  it("is mostly between people at the same table, and never across the room unless somebody is loud", () => {
    const [teo, bia, minji] = [person("teo"), person("bia"), person("minji", { tableId: "next", x: 2 })];
    const [kenji, caique] = [person("kenji", { tableId: "far", x: 12 }), person("caique", { tableId: "farther", x: 24 })];
    const random = seeded();
    const pick = (present: ChatPerson[]) =>
      Array.from({ length: 1_000 }, () => pickDialogue({ present, isResting: nobodyRests, random })).flatMap((casting) => casting ?? []);

    const quiet = pick([teo, bia, minji, kenji]);
    expect(quiet.some(({ speakers }) => speakers.includes(kenji))).toBe(false);
    expect(quiet.filter(({ speakers }) => !speakers.includes(minji)).length / quiet.length).toBeGreaterThan(0.7);

    const called = pick([teo, bia, minji, kenji, caique]).filter(({ speakers }) => speakers.includes(kenji) || speakers.includes(caique));
    expect(called.length).toBeGreaterThan(0);
    expect(called.length).toBeLessThan(200);
    expect(called.every(({ speakers }) => speakers[0] === caique)).toBe(true);
  });

  it("has its own subjects for the line outside, where nobody talks to the people inside", () => {
    const present = [person("teo"), person("nina", { isAtCurb: true }), person("rubens", { isAtCurb: true, x: 1 })];
    const random = seeded();
    for (let i = 0; i < 100; i++) {
      const { dialogue, speakers } = pickDialogue({ present, isResting: nobodyRests, random })!;
      expect(dialogue.at).toBe("curb");
      expect(speakers).not.toContain(present[0]);
    }
  });

  it("sends the thanks to the closest waiter, however far", () => {
    const [bia, joana, tiao] = [person("bia"), person("joana", { tableId: "a", x: 9 }), person("tiao", { tableId: "b", x: 15 })];
    const random = seeded();
    for (let i = 0; i < 50; i++) {
      expect(
        pickDialogue({ present: [bia, tiao, joana], including: [bia], farewell: true, isResting: nobodyRests, random })!.speakers,
      ).toEqual([bia, joana]);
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

  it("lets friends catch up as soon as they are both at the tables", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const [teresa, dalva] = ["teresa", "dalva"].map((key) => person(key));
      const { said, run } = hall([teresa, dalva, person("joana"), person("tiao")], seeded(seed));
      run(6_000);
      expect([teresa, dalva]).toContain(said[0]?.who);
      run(3_000);
      expect([teresa, dalva]).toContain(said[1]?.who);
    }
  });

  describe("when Renata leaves", () => {
    const whispers = new Set(DIALOGUES.filter((d) => d.about === "renata").map((d) => d.turns[0]));
    const others = ["bia", "joana", "tiao"].map((key) => person(key));
    const visit = (speaks: boolean) => {
      const renata = person("renata");
      const { chat, said, run } = hall([renata, ...others]);
      run(3_000);
      // Chance 0.6 to say something on arrival: ask until she does.
      while (speaks && !said.some(({ who }) => who === renata)) chat.remark(renata, "arrive");
      run(100);
      const before = said.length;
      run(60_000, others);
      return { said: said.slice(before), run: (ms: number) => run(ms, others), all: said };
    };

    it("is whispered about when she said nothing, once in a while", () => {
      const { said, run, all } = visit(false);
      expect(whispers.has(said[0].text)).toBe(true);
      expect(said[0].tone).toBe("whisper");
      expect(said.every(({ who }) => who.character.key !== "renata")).toBe(true);
      run(20 * 60_000);
      expect(all.filter(({ text }) => whispers.has(text))).toHaveLength(1);
    });

    it("is not when she talked", () => {
      expect(visit(true).said.some(({ text }) => whispers.has(text))).toBe(false);
    });

    it("never hears it herself", () => {
      const { said, run } = hall([person("renata"), ...others]);
      run(60 * 60_000);
      expect(said.some(({ text }) => whispers.has(text))).toBe(false);
    });
  });

  it("ends the conversation when one of them leaves", () => {
    const [osvaldo, waldir] = ["osvaldo", "waldir"].map((key) => person(key));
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

  it("lets who sits down remark on a single dish to choose from, now and then and in place of what they usually say", () => {
    const bia = person("bia");
    const guest = { ...bia, character: { ...bia.character, lines: { arrive: ["Oi!"], shortMenu: ["Só um prato hoje?"] } } };
    const random = seeded();
    const remarks = (hasShortMenu: boolean) =>
      Array.from({ length: 1_000 }, () => {
        const { chat, said, run } = hall([guest], random);
        run(4_000);
        chat.arrived(guest, hasShortMenu);
        return said[0]?.text;
      });
    const share = (said: (string | undefined)[], text?: string) => said.filter((line) => line === text).length / said.length;

    const [varied, short] = [remarks(false), remarks(true)];
    expect(share(varied, "Só um prato hoje?")).toBe(0);
    expect(share(short, "Só um prato hoje?")).toBeGreaterThan(0.1);
    expect(share(short, "Oi!")).toBeGreaterThan(share(short, "Só um prato hoje?"));
    expect(share(short)).toBeCloseTo(share(varied), 1);
  });

  describe("while it is Christmas", () => {
    const talk = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!.talk!;
    const openings = new Set(talk.dialogues.filter(({ farewell }) => farewell).map(({ turns }) => turns[0].split("{outro}")[0]));
    const isFestive = (text: string) => [...openings].some((opening) => text.startsWith(opening));
    const [dudu, joana] = ["dudu", "joana"].map((key) => person(key));
    const firstWords = (act: (chat: Chat) => void, eventTalk = [talk]) => {
      const random = seeded();
      return Array.from({ length: 1_000 }, () => {
        const { chat, said, run } = hall([dudu, joana], random);
        chat.setEventTalk(eventTalk);
        run(3_000);
        act(chat);
        return said[0]?.text;
      }).filter((text) => text !== undefined);
    };
    const share = (said: string[], test: (text: string) => boolean) => said.filter(test).length / said.length;

    it("has most of those who leave say so, and the usual goodbyes too", () => {
      const goodbyes = firstWords((chat) => chat.leaving(dudu));
      expect(share(goodbyes, isFestive)).toBeGreaterThan(0.5);
      expect(share(goodbyes, isFestive)).toBeLessThan(0.8);
    });

    it("gives people something else to think out loud", () => {
      const lines = talk.lines.dudu.arrive!;
      expect(
        share(
          firstWords((chat) => chat.remark(dudu, "arrive")),
          (text) => lines.includes(text),
        ),
      ).toBeGreaterThan(0.25);
    });

    it("is never mentioned once it is over", () => {
      expect(
        share(
          firstWords((chat) => chat.leaving(dudu), []),
          isFestive,
        ),
      ).toBe(0);
      expect(
        share(
          firstWords((chat) => chat.remark(dudu, "arrive"), []),
          (text) => talk.lines.dudu.arrive!.includes(text),
        ),
      ).toBe(0);
    });
  });

  it("always lets who came because of the high rating say so, after whoever is talking", () => {
    const [aurora, dudu, joana] = ["aurora", "dudu", "joana"].map((key) => person(key));
    const { chat, said, run } = hall([aurora, dudu, joana], () => 0);
    run(4_000);
    chat.met(dudu, joana);
    const turns = said.length;
    chat.announce(aurora);
    expect(said).toHaveLength(turns);
    run(40_000);
    expect(said.filter(({ who, text }) => who === aurora && aurora.character.lines.visit?.includes(text))).toHaveLength(1);
  });
});
