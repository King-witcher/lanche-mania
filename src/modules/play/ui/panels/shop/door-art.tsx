import Image from "next/image";
import type { DoorStyle } from "@/modules/catalog";
import { FRAME, OPENING_WIDTH } from "../../scene/door/door-shape";

const WIDTH = OPENING_WIDTH + 2 * FRAME.side;
const percent = (share: number) => `${share * 100}%`;
/** The leaf stands inside the frame just like in the scene. */
const LEAF_PLACE = {
  left: percent(FRAME.side / WIDTH),
  width: percent(OPENING_WIDTH / WIDTH),
  height: "auto",
};

/** The door seen from the front, closed. */
export function DoorArt({ door }: { door: DoorStyle }) {
  const { leaf, frame } = door.visual.sprite;
  return (
    <span className="relative block h-24">
      <Image src={leaf} alt="" width={238} height={444} unoptimized className="absolute bottom-0 max-w-none bg-[#cfe6ea]" style={LEAF_PLACE} />
      <Image src={frame} alt="" width={340} height={522} unoptimized className="relative h-full w-auto max-w-none" />
    </span>
  );
}
