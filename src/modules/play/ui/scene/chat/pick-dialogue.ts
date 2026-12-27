import { DIALOGUES, type Character, type CharacterKey, type Dialogue, type DialogueSpeaker } from "@/modules/catalog";
import { FRIENDS_REACH, STRANGERS_REACH, type TalkSpot, tilesApart } from "./earshot";

type Talker = { character: Pick<Character, "key" | "role" | "loud">; readonly spot: TalkSpot; readonly isAtCurb: boolean };

export type Casting<T> = { dialogue: Dialogue; speakers: readonly [T, T] };

type Request<T> = {
  present: readonly T[];
  /** Everyone here has to be in the conversation. Two people are already face to face, wherever they are. */
  including?: readonly T[];
  /** Only words of someone about to go; otherwise, never those. */
  farewell?: boolean;
  /** Only whispers about this person, who just left; otherwise, never those. */
  about?: CharacterKey;
  /** Only heard while an event lasts: they often come before the usual ones. */
  eventDialogues?: readonly Dialogue[];
  isResting: (dialogue: Dialogue) => boolean;
  random: () => number;
};

/** A rare subject already rests for long: when it may come up and the two are there, it often does. */
const RARE_CHANCE = 0.6;
/** Lines written for someone in particular come before small talk. */
const PERSONAL_SHARE = 0.65;
/** How often people speak of the event going on, when they have something to say about it: above all to say goodbye. */
const EVENT_SHARE = { farewell: 0.65, conversation: 0.35 };
/** With people sharing a table, they are who talks, almost always. */
const SAME_TABLE_SHARE = 0.8;
/** How often somebody loud talks to a person across the room instead. */
const ACROSS_THE_ROOM_SHARE = 0.12;

type Option<T> = { dialogue: Dialogue; pairs: (readonly [T, T])[] };
type PairFilter<T> = (pair: readonly [T, T], dialogue: Dialogue) => boolean;

/** A conversation for the people present, or null when nobody close enough to somebody else has anything new to say. */
export function pickDialogue<T extends Talker>({ eventDialogues = [], ...request }: Request<T>): Casting<T> | null {
  const { farewell, about, random } = request;
  const isFestive = !about && eventDialogues.length > 0 && random() < EVENT_SHARE[farewell ? "farewell" : "conversation"];
  return (isFestive ? pickAmong(eventDialogues, request) : null) ?? pickAmong(DIALOGUES, request);
}

function pickAmong<T extends Talker>(
  dialogues: readonly Dialogue[],
  { present, including = [], farewell = false, about, isResting, random }: Omit<Request<T>, "eventDialogues">,
): Casting<T> | null {
  const options = dialogues
    .filter((dialogue) => (dialogue.farewell ?? false) === farewell && dialogue.about === about && !isResting(dialogue))
    .map((dialogue) => ({ dialogue, pairs: pairsFor(dialogue, present, including) }));
  if (including.length === 2) return pickFrom(options, random);
  // On the way out the thanks go to the closest waiter, even one across the room.
  if (farewell) return pickFrom(options.map(({ dialogue, pairs }) => ({ dialogue, pairs: closest(pairs) })), random);

  const circles: PairFilter<T>[] = [
    ...(!about && random() < ACROSS_THE_ROOM_SHARE ? [isAcrossTheRoom] : []),
    ...(random() < SAME_TABLE_SHARE ? [([a, b]: readonly [T, T]) => tilesApart(a.spot, b.spot) === 0] : []),
    isCloseBy,
  ];
  for (const isIn of circles) {
    const casting = pickFrom(options.map(({ dialogue, pairs }) => ({ dialogue, pairs: pairs.filter((pair) => isIn(pair, dialogue)) })), random);
    if (casting) return casting;
  }
  return null;
}

function pickFrom<T>(options: readonly Option<T>[], random: () => number): Casting<T> | null {
  const castings = options.filter(({ pairs }) => pairs.length > 0);
  const pickOne = <V>(items: readonly V[]): V => items[Math.floor(random() * items.length)];
  const cast = (from: readonly Option<T>[]): Casting<T> => {
    const { dialogue, pairs } = pickOne(from);
    return { dialogue, speakers: pickOne(pairs) };
  };

  const rare = castings.filter(({ dialogue }) => dialogue.rare);
  if (rare.length > 0 && random() < RARE_CHANCE) return cast(rare);
  const personal = castings.filter(({ dialogue }) => !dialogue.rare && !isSmallTalk(dialogue));
  const smallTalk = castings.filter(({ dialogue }) => isSmallTalk(dialogue));
  if (personal.length > 0 && (smallTalk.length === 0 || random() < PERSONAL_SHARE)) return cast(personal);
  return smallTalk.length > 0 ? cast(smallTalk) : null;
}

function pairsFor<T extends Talker>({ between: [first, second], at }: Dialogue, present: readonly T[], including: readonly T[]) {
  const there = present.filter(({ isAtCurb }) => isAtCurb === (at === "curb"));
  const answering = there.filter((person) => isSpeaker(person, second));
  return there
    .filter((person) => isSpeaker(person, first))
    .flatMap((a) => answering.filter((b) => b !== a).map((b) => [a, b] as const))
    .filter((pair) => including.every((person) => pair.includes(person)));
}

const isCloseBy = ([a, b]: readonly [Talker, Talker], dialogue: Dialogue) =>
  tilesApart(a.spot, b.spot) <= (isSmallTalk(dialogue) ? STRANGERS_REACH : FRIENDS_REACH);

const isAcrossTheRoom = (pair: readonly [Talker, Talker], dialogue: Dialogue) => pair[0].character.loud === true && !isCloseBy(pair, dialogue);

function closest<T extends Talker>(pairs: readonly (readonly [T, T])[]) {
  const distances = pairs.map(([a, b]) => tilesApart(a.spot, b.spot));
  const least = Math.min(...distances);
  return pairs.filter((_, i) => distances[i] === least);
}

const isSpeaker = ({ character }: Talker, speaker: DialogueSpeaker) => speaker === character.key || speaker === character.role;

const isSmallTalk = ({ between }: Dialogue) => between.every((speaker) => speaker === "customer" || speaker === "waiter");
