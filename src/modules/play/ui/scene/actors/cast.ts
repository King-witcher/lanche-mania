import { CUSTOMERS, DIALOGUES, type CharacterKey, type CustomerCharacter, type RecipeKey } from "@/modules/catalog";

/** How often who comes in is somebody with a story with a person already there. */
const COMPANY_SHARE = 0.4;
/** Dona Teresa and Dalva leave mass and gira at about the same time: one often finds the other here. */
const RARE_COMPANY_SHARE = 0.25;
/** How much likelier than anybody else a fan of the dish is to be who came for it: noticeable, never a rule. */
const FAN_WEIGHT = 3;
/** Whoever came this recently lets others come first, so a fan is not always at the door. */
const RESTING_COUNT = 4;

/** Pairs of customers with something of their own to say. */
const ACQUAINTED = DIALOGUES.filter(({ rare }) => !rare).map(({ between }) => between);
const RARELY_TALKING = DIALOGUES.filter(({ rare }) => rare).map(({ between }) => between);

/** Decides which character the next customer is. The server only says which dish was sold; the dish draws its fans. */
export class Cast {
  /** The last ones to come, newest first. */
  private resting: CharacterKey[] = [];

  constructor(private readonly random: () => number = Math.random) {}

  /** `present`: whoever is in the hall or on the street; nobody is in two places at once. */
  next(present: ReadonlySet<CharacterKey>, dish: RecipeKey | null = null): CustomerCharacter {
    const away = CUSTOMERS.filter(({ key }) => !present.has(key));
    // More people than characters: better a double than an empty seat.
    if (away.length === 0) return this.pickFor(dish, CUSTOMERS);
    const rested = away.filter(({ key }) => !this.resting.includes(key));
    const candidates = rested.length > 0 ? rested : away;
    const knowing = (pairs: typeof ACQUAINTED) =>
      candidates.filter(({ key }) => pairs.some(([a, b]) => (a === key && present.has(b)) || (b === key && present.has(a))));
    const chosen = this.pickFor(
      dish,
      this.invited(knowing(RARELY_TALKING), RARE_COMPANY_SHARE) ??
        this.invited(knowing(ACQUAINTED), COMPANY_SHARE) ??
        candidates,
    );
    this.resting = [chosen.key, ...this.resting].slice(0, RESTING_COUNT);
    return chosen;
  }

  private invited(company: readonly CustomerCharacter[], share: number): readonly CustomerCharacter[] | null {
    return company.length > 0 && this.random() < share ? company : null;
  }

  private pickFor(dish: RecipeKey | null, people: readonly CustomerCharacter[]): CustomerCharacter {
    const tickets = people.flatMap((person) =>
      dish && person.favorites.includes(dish) ? Array<CustomerCharacter>(FAN_WEIGHT).fill(person) : [person],
    );
    return tickets[Math.floor(this.random() * tickets.length)];
  }
}
