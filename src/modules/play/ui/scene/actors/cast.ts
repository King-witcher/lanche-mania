import { CUSTOMERS, DIALOGUES, type Character, type CharacterKey } from "@/modules/catalog";

/** How often who comes in is somebody with a story with a person already there. */
const COMPANY_SHARE = 0.4;
/** Dona Teresa and Dalva leave mass and gira at about the same time: one often finds the other here. */
const RARE_COMPANY_SHARE = 0.25;

/** Pairs of customers with something of their own to say. */
const ACQUAINTED = DIALOGUES.filter(({ rare }) => !rare).map(({ between }) => between);
const RARELY_TALKING = DIALOGUES.filter(({ rare }) => rare).map(({ between }) => between);

/** Decides which character the next customer is: everyone gets a turn before anyone repeats, except to meet a friend. */
export class Cast {
  private deck: Character[] = [];

  constructor(private readonly random: () => number = Math.random) {}

  /** `present`: whoever is in the hall or on the street; nobody is in two places at once. */
  next(present: ReadonlySet<CharacterKey>): Character {
    const away = CUSTOMERS.filter(({ key }) => !present.has(key));
    // More people than characters: better a double than an empty seat.
    if (away.length === 0) return this.pickOne(CUSTOMERS);
    const knowing = (pairs: typeof ACQUAINTED) =>
      away.filter(({ key }) => pairs.some(([a, b]) => (a === key && present.has(b)) || (b === key && present.has(a))));
    const chosen = this.pickOne(
      this.invited(knowing(RARELY_TALKING), RARE_COMPANY_SHARE) ??
        this.invited(knowing(ACQUAINTED), COMPANY_SHARE) ??
        this.waitingTurn(away),
    );
    this.deck = this.deck.filter((character) => character !== chosen);
    return chosen;
  }

  private invited(company: readonly Character[], share: number): readonly Character[] | null {
    return company.length > 0 && this.random() < share ? company : null;
  }

  private waitingTurn(away: readonly Character[]): readonly Character[] {
    const waiting = this.deck.filter((character) => away.includes(character));
    if (waiting.length > 0) return waiting;
    this.deck = [...CUSTOMERS];
    return away;
  }

  private pickOne<T>(items: readonly T[]): T {
    return items[Math.floor(this.random() * items.length)];
  }
}
