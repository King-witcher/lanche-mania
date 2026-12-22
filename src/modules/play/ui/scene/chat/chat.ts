import type { Character, CharacterMoment, Dialogue } from "@/modules/catalog";
import type { ActorSprite } from "../actors/actor-sprite";
import { pickDialogue } from "./pick-dialogue";

export type ChatPerson = { character: Character; sprite: ActorSprite };

export type Balloon = { who: ChatPerson; text: string; feud: boolean };

/** Who can be heard right now; `chatty` are the ones in the mood for a conversation. */
export type Audience = { around: readonly ChatPerson[]; chatty: readonly ChatPerson[] };

const MINUTE_MS = 60_000;
/** A dialogue is not heard again for a while; rare ones share one long rest per pair. */
const REST_MS = 8 * MINUTE_MS;
const RARE_REST_MS = 25 * MINUTE_MS;
/** Between two conversations nobody asked for: calmer when only the staff is there. */
const QUIET_MS = { customers: 12_000, staffOnly: 70_000 };
/** Someone arriving or being served may talk sooner, but never right after others. */
const BREATH_MS = 3_000;
const MEET_CHANCE = 0.5;
const FAREWELL_CHANCE = 0.45;
const REMARK_CHANCE: Record<CharacterMoment, number> = { arrive: 0.6, enjoy: 0.35, noFood: 0.6 };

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
  private audience: Audience = { around: [], chatty: [] };

  constructor(
    private readonly show: (balloon: Balloon | null) => void,
    private readonly random: () => number = Math.random,
  ) {}

  tick(deltaMs: number, audience: Audience): void {
    this.audience = audience;
    this.clockMs += deltaMs;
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

  /** Somebody just sat down: they greet someone they know, or think out loud. */
  arrived(person: ChatPerson): void {
    if (!this.isFree || (this.random() < MEET_CHANCE && this.converse([person]))) return;
    this.remark(person, "arrive");
  }

  /** Two people face to face, like a waiter bringing a dish. */
  met(a: ChatPerson, b: ChatPerson): void {
    if (this.isFree && this.random() < MEET_CHANCE) this.converse([a, b]);
  }

  /** Done eating: now and then they thank the staff before going. */
  leaving(person: ChatPerson): void {
    if (this.isFree && this.random() < FAREWELL_CHANCE) this.converse([person], { farewell: true });
  }

  remark(who: ChatPerson, moment: CharacterMoment): void {
    const lines = who.character.lines[moment] ?? [];
    if (!this.isFree || lines.length === 0 || this.random() >= REMARK_CHANCE[moment]) return;
    this.start([{ who, text: lines[Math.floor(this.random() * lines.length)], feud: false }]);
  }

  stop(): void {
    this.balloons = [];
    this.quietMs = 0;
    this.patience = 0.7 + this.random() * 0.6;
    this.show(null);
  }

  private get isFree(): boolean {
    return this.balloons.length === 0 && this.quietMs >= BREATH_MS;
  }

  private breakSilence(deltaMs: number): void {
    this.quietMs += deltaMs;
    const hasCustomer = this.audience.chatty.some(({ character }) => character.role === "customer");
    if (this.quietMs < this.patience * (hasCustomer ? QUIET_MS.customers : QUIET_MS.staffOnly)) return;
    // Nobody to talk to, or nothing new to say: try again later.
    if (!this.converse([])) this.quietMs = BREATH_MS;
  }

  private converse(including: readonly ChatPerson[], { farewell = false } = {}): boolean {
    const isResting = (dialogue: Dialogue) => (this.restsUntil.get(restKey(dialogue)) ?? 0) > this.clockMs;
    // Whoever just sat down is not in the audience of the last tick yet.
    const present = [...new Set([...this.audience.chatty, ...including])];
    const casting = pickDialogue({ present, including, farewell, isResting, random: this.random });
    if (!casting) return false;
    const { dialogue, speakers } = casting;
    this.restsUntil.set(restKey(dialogue), this.clockMs + (dialogue.rare ? RARE_REST_MS : REST_MS));
    this.start(
      dialogue.turns.map((turn, i) => ({
        who: speakers[i % 2],
        text: turn.replaceAll("{outro}", speakers[(i + 1) % 2].character.name),
        feud: dialogue.tone === "feud",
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
    this.show(this.balloons[0]);
  }
}

const restKey = ({ key, between, rare }: Dialogue) => (rare ? [...between].sort().join("+") : key);
