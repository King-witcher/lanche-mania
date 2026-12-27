import {
  CHARMED_LINES,
  DIALOGUES,
  type Character,
  type CharacterKey,
  type CharacterMoment,
  type Dialogue,
  type EventTalk,
} from "@/modules/catalog";
import type { ActorSprite } from "../actors/actor-sprite";
import { areFriends } from "../actors/friends";
import { FRIENDS_REACH, type TalkSpot, tilesApart } from "./earshot";
import { pickDialogue } from "./pick-dialogue";

export type ChatPerson = {
  character: Character;
  sprite: ActorSprite;
  /** Where they are now: people mostly talk to who is close. */
  readonly spot: TalkSpot;
  /** Outside, waiting for a ride. */
  readonly isAtCurb: boolean;
};

export type Balloon = { who: ChatPerson; text: string; tone?: Dialogue["tone"] };

/** Who can be heard right now; `chatty` are the ones in the mood for a conversation. */
export type Audience = { around: readonly ChatPerson[]; chatty: readonly ChatPerson[] };

const MINUTE_MS = 60_000;
/** A dialogue is not heard again for a while; rare ones share one long rest per pair, and whispers one per person they are about. */
const REST_MS = 8 * MINUTE_MS;
const RARE_REST_MS = 25 * MINUTE_MS;
/** Between two conversations nobody asked for: calmer when only the staff is there. */
const QUIET_MS = { customers: 12_000, staffOnly: 70_000 };
/** Someone arriving or being served may talk sooner, but never right after others. */
const BREATH_MS = 3_000;
/** Friends at the tables start sooner than small talk would. */
const FRIENDS_QUIET_MS = 5_000;
/** The others whisper once the one who left is away from the table, while it is still fresh. */
const WHISPER_AFTER_MS = 4_000;
const WHISPER_UNTIL_MS = 60_000;
const MEET_CHANCE = 0.5;
const FAREWELL_CHANCE = 0.45;
/** What people may think out loud; why somebody came for a visit is always said (`announce`). */
type Remark = Exclude<CharacterMoment, "visit">;
const REMARK_CHANCE: Record<Remark, number> = { arrive: 0.6, enjoy: 0.35, shortMenu: 0.6 };
/** With a single dish to choose from, how often that is what they remark on when they sit down: no more than anything else they say then. */
const SHORT_MENU_SHARE = 0.35;
/** While an event lasts, how often what they think out loud is about it. */
const EVENT_LINE_SHARE = 0.4;

/** People whose silence is news. */
const MISSED_IN_SILENCE: ReadonlySet<CharacterKey> = new Set(DIALOGUES.flatMap(({ about }) => about ?? []));

/** Long enough to read, short enough to keep up with the hall. */
export const readingMs = (text: string) => 1_400 + text.length * 45;

/**
 * COSMETIC small talk: one balloon at a time in the whole hall, so it can be
 * read. Whoever leaves in the middle ends the conversation.
 */
export class Chat {
  private balloons: Balloon[] = [];
  private shownMs = 0;
  private quietMs = 0;
  private patience = 1;
  private clockMs = 0;
  private readonly restsUntil = new Map<string, number>();
  /** Friends who already had their chat in this visit. */
  private readonly caughtUp = new WeakSet<ChatPerson>();
  private readonly spoke = new WeakSet<ChatPerson>();
  /** Who left without a word, and when. */
  private silentExit: { key: CharacterKey; atMs: number } | null = null;
  private wereInside: readonly ChatPerson[] = [];
  private audience: Audience = { around: [], chatty: [] };
  private eventTalk: readonly EventTalk[] = [];

  constructor(
    private readonly show: (balloon: Balloon | null) => void,
    private readonly random: () => number = Math.random,
  ) {}

  /** What the events of now add to the usual talk; nothing once they are over. */
  setEventTalk(eventTalk: readonly EventTalk[]): void {
    this.eventTalk = eventTalk;
  }

  tick(deltaMs: number, audience: Audience): void {
    this.clockMs += deltaMs;
    this.noticeSilentExit(audience);
    this.audience = audience;
    const balloon = this.balloons[0];
    if (!balloon) return this.breakSilence(deltaMs);
    if (!this.balloons.every(({ who }) => audience.around.includes(who))) return this.stop();
    this.shownMs += deltaMs;
    if (this.shownMs < readingMs(balloon.text)) return;
    this.balloons.shift();
    if (this.balloons.length > 0) this.showNext();
    else this.stop();
  }

  /** Still has something to say or to hear: they should not walk away yet. */
  isTalking(person: ChatPerson): boolean {
    return this.balloons.some(({ who }) => who === person);
  }

  /** Somebody just sat down: they greet someone they know, a friend above all, or think out loud. */
  arrived(person: ChatPerson, hasShortMenu: boolean): void {
    if (!this.isFree || this.catchUp([person, ...this.audience.chatty]) || (this.random() < MEET_CHANCE && this.converse([person]))) return;
    this.remark(person, hasShortMenu && this.random() < SHORT_MENU_SHARE ? "shortMenu" : "arrive");
  }

  /** Two people face to face, like a waiter bringing a dish. */
  met(a: ChatPerson, b: ChatPerson): void {
    if (this.isFree && this.random() < MEET_CHANCE) this.converse([a, b]);
  }

  /** Done eating: now and then they thank the staff before going. */
  leaving(person: ChatPerson): void {
    if (this.isFree && this.random() < FAREWELL_CHANCE) this.converse([person], { farewell: true });
  }

  remark(who: ChatPerson, moment: Remark): void {
    if (!this.isFree || this.random() >= REMARK_CHANCE[moment]) return;
    const text = this.lineOf(who, moment);
    if (text) this.start([{ who, text }]);
  }

  /** In love with the room: they say so, unless somebody is talking. */
  charmed(who: ChatPerson): void {
    if (this.isFree) this.start([{ who, text: CHARMED_LINES[Math.floor(this.random() * CHARMED_LINES.length)] }]);
  }

  /** Who came because of the high rating says so: right away, or as soon as whoever is talking is done. */
  announce(who: ChatPerson): void {
    const text = this.lineOf(who, "visit");
    if (!text) return;
    if (this.balloons.length > 0) this.balloons.push({ who, text });
    else this.start([{ who, text }]);
  }

  stop(): void {
    this.balloons = [];
    this.quietMs = 0;
    this.patience = 0.7 + this.random() * 0.6;
    this.show(null);
  }

  private lineOf({ character }: ChatPerson, moment: CharacterMoment): string | undefined {
    const aboutEvent =
      moment === "arrive" || moment === "enjoy" ? this.eventTalk.flatMap(({ lines }) => lines[character.key]?.[moment] ?? []) : [];
    const lines = aboutEvent.length > 0 && this.random() < EVENT_LINE_SHARE ? aboutEvent : (character.lines[moment] ?? []);
    return lines[Math.floor(this.random() * lines.length)];
  }

  private get isFree(): boolean {
    return this.balloons.length === 0 && this.quietMs >= BREATH_MS;
  }

  private breakSilence(deltaMs: number): void {
    this.quietMs += deltaMs;
    if (this.quietMs >= BREATH_MS && this.whisper()) return;
    if (this.quietMs >= FRIENDS_QUIET_MS && this.catchUp(this.audience.chatty)) return;
    const hasCustomer = this.audience.chatty.some(({ character }) => character.role === "customer");
    if (this.quietMs < this.patience * (hasCustomer ? QUIET_MS.customers : QUIET_MS.staffOnly)) return;
    // Nobody to talk to, or nothing new to say: try again later.
    if (!this.converse([])) this.quietMs = BREATH_MS;
  }

  private noticeSilentExit({ around }: Audience): void {
    const inside = around.filter(({ isAtCurb }) => !isAtCurb);
    const gone = this.wereInside.find(
      (person) => MISSED_IN_SILENCE.has(person.character.key) && !inside.includes(person) && !this.spoke.has(person),
    );
    this.wereInside = inside;
    if (gone) this.silentExit = { key: gone.character.key, atMs: this.clockMs };
    else if (this.silentExit && inside.some(({ character }) => character.key === this.silentExit?.key)) this.silentExit = null;
  }

  private whisper(): boolean {
    if (!this.silentExit) return false;
    const { key, atMs } = this.silentExit;
    const sinceMs = this.clockMs - atMs;
    if (sinceMs < WHISPER_AFTER_MS) return false;
    const hasWhispered = sinceMs < WHISPER_UNTIL_MS && this.converse([], { about: key });
    if (hasWhispered || sinceMs >= WHISPER_UNTIL_MS) this.silentExit = null;
    return hasWhispered;
  }

  /** Two friends among the customers, at tables close by, talk to each other, once per visit. */
  private catchUp(people: readonly ChatPerson[]): boolean {
    const waiting = people.filter((person) => person.character.role === "customer" && !person.isAtCurb && !this.caughtUp.has(person));
    for (const [i, person] of waiting.entries()) {
      const friend = waiting.slice(i + 1).find((other) => areFriends(person.character.key, other.character.key) && tilesApart(person.spot, other.spot) <= FRIENDS_REACH);
      if (!friend) continue;
      this.caughtUp.add(person).add(friend);
      if (this.converse([person, friend])) return true;
    }
    return false;
  }

  private converse(including: readonly ChatPerson[], { farewell = false, about }: { farewell?: boolean; about?: CharacterKey } = {}): boolean {
    const isResting = (dialogue: Dialogue) => (this.restsUntil.get(restKey(dialogue)) ?? 0) > this.clockMs;
    // Whoever just sat down is not in the audience of the last tick yet.
    const present = [...new Set([...this.audience.chatty, ...including])];
    const eventDialogues = this.eventTalk.flatMap(({ dialogues }) => dialogues);
    const casting = pickDialogue({ present, including, farewell, about, eventDialogues, isResting, random: this.random });
    if (!casting) return false;
    const { dialogue, speakers } = casting;
    this.restsUntil.set(restKey(dialogue), this.clockMs + (dialogue.rare || dialogue.about ? RARE_REST_MS : REST_MS));
    this.start(
      dialogue.turns.map((turn, i) => ({
        who: speakers[i % 2],
        text: turn.replaceAll("{outro}", speakers[(i + 1) % 2].character.name),
        tone: dialogue.tone,
      })),
    );
    return true;
  }

  private start(balloons: Balloon[]): void {
    this.balloons = balloons;
    this.showNext();
  }

  private showNext(): void {
    this.shownMs = 0;
    this.spoke.add(this.balloons[0].who);
    this.show(this.balloons[0]);
  }
}

const restKey = ({ key, between, rare, about }: Dialogue) => {
  if (about) return `about:${about}`;
  return rare ? [...between].sort().join("+") : key;
};
