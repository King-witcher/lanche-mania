import Image from "next/image";
import { type Furniture, isTrophy, type PaintSurface, type Surface } from "@/modules/catalog";
import { toCssColor } from "../../scene/colors";
import { cx } from "../../theme";
import { DoorArt } from "./door-art";

export function FurnitureArt({ furniture }: { furniture: Furniture }) {
  const sprite = furniture.visual.sprite?.front;
  if (sprite) return <Image src={sprite} alt="" width={96} height={96} unoptimized className={cx("size-24 object-contain", isTrophy(furniture.key) && "gm-trophy")} />;
  return <span className="size-20 rounded-xl border-2 border-[#3b2414]" style={{ backgroundColor: toCssColor(furniture.visual.color) }} />;
}

export function SurfaceArt({ surface }: { surface: Surface }) {
  return surface.kind === "door" ? <DoorArt door={surface} /> : <PaintArt surface={surface} />;
}

/** Floors as an isometric patch of 2x2 tiles, walls as a panel: how each one reads in the scene. */
function PaintArt({ surface }: { surface: PaintSurface }) {
  const a = toCssColor(surface.visual.color);
  const b = toCssColor(surface.visual.accent);
  const texture = surface.visual.texture && `url(${surface.visual.texture}) 0 0 / 100% 100%`;
  if (surface.kind === "floor") {
    return (
      <span className="grid h-24 w-28 place-items-center">
        <span
          className="size-18 border-[3px] border-[#3b2414]"
          style={{ background: texture ?? `repeating-conic-gradient(${a} 0 25%, ${b} 0 50%) 0 0 / 50% 50%`, transform: "scaleY(0.5) rotate(45deg)" }}
        />
      </span>
    );
  }
  return (
    <span
      className="block h-18 w-24 rounded-md border-[3px] border-[#3b2414]"
      style={{ background: texture ?? `repeating-linear-gradient(90deg, ${a} 0 20px, ${b} 20px 23px)` }}
    />
  );
}
