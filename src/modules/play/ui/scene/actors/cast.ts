import { CUSTOMERS, DIALOGUES, type CharacterKey, type CustomerCharacter, type RecipeKey } from "@/modules/catalog";
import { areFriends } from "./friends";

/** How often who comes in is somebody with a story with a person already there. */
const COMPANY_SHARE = 0.4;
/** Dona Teresa and Dalva leave mass and gira at about the same time: one often finds the other here. */
const RARE_COMPANY_SHARE = 0.4;
/** How often somebody brings a friend along, when there is one more customer to come. */
const TOGETHER_SHARE = 0.35;
/** How much likelier than anybody else a fan of the dish is to be who came for it: noticeable, never a rule. */
const FAN_WEIGHT = 3;
/** Whoever came this recently lets others come first, so a fan is not always at the door. */
const RESTING_COUNT = 4;

const AURORA: CharacterKey = "aurora";
/** Word of a good café reaches who travels: how likely Aurora is to come, against the usual, from 1 star to 5. */
const AURORA_AT_1_STAR = 0.3;
const AURORA_AT_5_STARS = 1.2;

/** Pairs of customers with something of their own to say. */
const ACQUAINTED = DIALOGUES.filter(({ rare }) => !rare).map(({ between }) => between);
const RARELY_TALKING = DIALOGUES.filter(({ rare }) => rare).map(({ between }) => between);

type Scene = {
  /** Whoever is in the hall or on the street; nobody is in two places at once. */
  present: ReadonlySet<CharacterKey>;
  /** Those of them who will still be there when the next one sits down. */
  staying?: ReadonlySet<CharacterKey>;
  dish?: RecipeKey | null;
  /** 1..5, the reputation of the café; without it, everybody is as likely as usual. */
  stars?: number;
};

const auroraChance = (stars: number) => AURORA_AT_1_STAR + ((stars - 1) / 4) * (AURORA_AT_5_STARS - AURORA_AT_1_STAR);

/** Decides which character the next customer is. The server only says which dish was sold; the dish draws its fans. */
export class Cast {
  /** The last ones to come, newest first. */
  private resting: CharacterKey[] = [];

  constructor(private readonly random: () => number = Math.random) {}

  next({ present, staying = present, dish = null, stars }: Scene): CustomerCharacter {
    const away = CUSTOMERS.filter(({ key }) => !present.has(key));
    // More people than characters: better a double than an empty seat.
    if (away.length === 0) return this.pickFor(dish, CUSTOMERS, stars);
    const rested = away.filter(({ key }) => !this.resting.includes(key));
    const candidates = rested.length > 0 ? rested : away;
    const knowing = (pairs: typeof ACQUAINTED) =>
      candidates.filter(({ key }) => pairs.some(([a, b]) => (a === key && staying.has(b)) || (b === key && staying.has(a))));
    return this.cast(
      this.pickFor(
        dish,
        this.invited(knowing(RARELY_TALKING), RARE_COMPANY_SHARE, stars) ??
          this.invited(knowing(ACQUAINTED), COMPANY_SHARE, stars) ??
          candidates,
        stars,
      ),
    );
  }

  /** Somebody in particular, who has a reason to come. */
  invite(key: CharacterKey): CustomerCharacter {
    return this.cast(CUSTOMERS.find((person) => person.key === key) ?? CUSTOMERS[0]);
  }

  /** The friend who comes along with somebody, or null when they come alone. */
  friendOf(key: CharacterKey, { present, dish = null, stars }: Omit<Scene, "staying">): CustomerCharacter | null {
    const friends = CUSTOMERS.filter((other) => areFriends(key, other.key) && !present.has(other.key) && !this.resting.includes(other.key));
    const company = this.invited(friends, TOGETHER_SHARE, stars);
    return company && this.cast(this.pickFor(dish, company, stars));
  }

  private cast(chosen: CustomerCharacter): CustomerCharacter {
    this.resting = [chosen.key, ...this.resting].slice(0, RESTING_COUNT);
    return chosen;
  }

  /** Fewer who feel like coming make the company itself less likely: someone alone in it would come anyway. */
  private invited(company: readonly CustomerCharacter[], share: number, stars?: number): readonly CustomerCharacter[] | null {
    if (company.length === 0) return null;
    const eagerness = company.reduce((sum, person) => sum + weightOf(person, null, stars), 0) / company.length;
    return this.random() < share * eagerness ? company : null;
  }

  private pickFor(dish: RecipeKey | null, people: readonly CustomerCharacter[], stars?: number): CustomerCharacter {
    const weights = people.map((person) => weightOf(person, dish, stars));
    let left = this.random() * weights.reduce((sum, weight) => sum + weight, 0);
    const chosen = weights.findIndex((weight) => {
      left -= weight;
      return left < 0;
    });
    return people.at(chosen) ?? people[0];
  }
}

function weightOf({ key, favorites }: CustomerCharacter, dish: RecipeKey | null, stars?: number): number {
  const fan = dish && favorites.includes(dish) ? FAN_WEIGHT : 1;
  return key === AURORA && stars !== undefined ? fan * auroraChance(stars) : fan;
}
