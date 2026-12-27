import { Container, Sprite } from "pixi.js";
import type { Payment } from "../state/hall-guests";
import { SCENE_COLORS } from "./colors";
import { UI_ICONS } from "./scene-art";
import { spriteTexture } from "./sprites";
import { sceneText } from "./text-style";

const ICON_SIZE = 15;
const ICON_GAP = 2;
const PART_GAP = 7;

/** "diamond +1  coin +2  xp +1" in one row, centered on (0, 0). */
export function rewardView({ coins, xp, premium }: Payment): Container {
  const row = new Container();
  let x = 0;
  const add = (icon: string, name: string, amount: number) => {
    if (amount <= 0) return;
    if (x > 0) x += PART_GAP;
    const texture = spriteTexture(icon);
    if (texture) {
      const sprite = new Sprite({ texture, anchor: { x: 0, y: 0.5 } });
      sprite.scale.set(ICON_SIZE / Math.max(texture.width, texture.height));
      sprite.x = x;
      row.addChild(sprite);
      x += ICON_SIZE + ICON_GAP;
    }
    const label = sceneText(texture ? `+${amount}` : `+${amount} ${name}`, 14, SCENE_COLORS.text);
    label.style.stroke = { color: 0xffffff, width: 4 };
    label.anchor.set(0, 0.5);
    label.x = x;
    row.addChild(label);
    x += label.width;
  };
  add(UI_ICONS.diamond, "Diamante", premium);
  add(UI_ICONS.coin, "moedas", coins);
  add(UI_ICONS.xp, "XP", xp);
  row.pivot.x = x / 2;
  return row;
}
