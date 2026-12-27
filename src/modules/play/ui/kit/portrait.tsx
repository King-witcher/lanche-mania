import type { ActorArt } from "../scene/actor-art";

/** Head and shoulders of a character, cropped from its scene sprite. */
export function Portrait({ art }: { art: ActorArt }) {
  return (
    <span
      aria-hidden
      className="size-12 shrink-0 bg-[length:auto_185%] bg-top bg-no-repeat"
      style={{ backgroundImage: `url(${art.front.idle})` }}
    />
  );
}
