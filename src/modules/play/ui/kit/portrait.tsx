import type { ActorArt } from "../scene/actor-art";
import { cx } from "../theme";

/** Head and shoulders of a character, cropped from its scene sprite. */
export function Portrait({ art, big = false }: { art: ActorArt; big?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx("shrink-0 bg-[length:auto_185%] bg-top bg-no-repeat", big ? "size-28" : "size-12")}
      style={{ backgroundImage: `url(${art.front.idle})` }}
    />
  );
}
