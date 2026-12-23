import { DIALOGUES, type Character, type CharacterKey, type Dialogue, type DialogueSpeaker } from "@/modules/catalog";

type Talker = { character: Pick<Character, "key" | "role"> };

export type Casting<T> = { dialogue: Dialogue; speakers: readonly [T, T] };

type Request<T> = {
  present: readonly T[];
  /** Everyone here has to be in the conversation. */
  including?: readonly T[];
  /** Only words of someone about to go; otherwise, never those. */
  farewell?: boolean;
  /** Only whispers about this person, who just left; otherwise, never those. */
  about?: CharacterKey;
  isResting: (dialogue: Dialogue) => boolean;
  random: () => number;
};

/** A rare subject already rests for long: when it may come up and the two are there, it often does. */
const RARE_CHANCE = 0.6;
/** Lines written for someone in particular come before small talk. */
const PERSONAL_SHARE = 0.65;

/** A conversation for the people present, or null when nobody has anything new to say. */
export function pickDialogue<T extends Talker>({ present, including = [], farewell = false, about, isResting, random }: Request<T>): Casting<T> | null {
  const castings = DIALOGUES.filter((dialogue) => (dialogue.farewell ?? false) === farewell && dialogue.about === about && !isResting(dialogue))
    .map((dialogue) => ({ dialogue, pairs: pairsFor(dialogue, present, including) }))
    .filter(({ pairs }) => pairs.length > 0);
  const pickOne = <V>(items: readonly V[]): V => items[Math.floor(random() * items.length)];
  const cast = (options: typeof castings): Casting<T> => {
    const { dialogue, pairs } = pickOne(options);
    return { dialogue, speakers: pickOne(pairs) };
  };

  const rare = castings.filter(({ dialogue }) => dialogue.rare);
  if (rare.length > 0 && random() < RARE_CHANCE) return cast(rare);
  const personal = castings.filter(({ dialogue }) => !dialogue.rare && !isSmallTalk(dialogue));
  const smallTalk = castings.filter(({ dialogue }) => isSmallTalk(dialogue));
  if (personal.length > 0 && (smallTalk.length === 0 || random() < PERSONAL_SHARE)) return cast(personal);
  return smallTalk.length > 0 ? cast(smallTalk) : null;
}

function pairsFor<T extends Talker>({ between: [first, second] }: Dialogue, present: readonly T[], including: readonly T[]) {
  const answering = present.filter((person) => isSpeaker(person, second));
  return present
    .filter((person) => isSpeaker(person, first))
    .flatMap((a) => answering.filter((b) => b !== a).map((b) => [a, b] as const))
    .filter((pair) => including.every((person) => pair.includes(person)));
}

const isSpeaker = ({ character }: Talker, speaker: DialogueSpeaker) => speaker === character.key || speaker === character.role;

const isSmallTalk = ({ between }: Dialogue) => between.every((speaker) => speaker === "customer" || speaker === "waiter");
