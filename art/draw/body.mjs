// Puts a person together: legs, shoes, trunk, arms and head, back to front, in any pose of rig.mjs.
import { band, bentLeg, flat, hand, INK, limb, limbPath, limbShade, line, move, POSES, setScale, shape, widen, neck, napeAndEar, resetIds } from "./rig.mjs";

const SOLE = { frente: "M-15,-3C-16,4 -20,9 -28,14C-36,19 -37,26 -33,30C-22,35 4,35 13,30C19,26 20,12 17,-3Q2,3 -15,-3Z", costas: "M-14,-3C-17,8 -19,20 -15,27C-8,32 8,31 18,25C30,20 35,9 29,3C23,-1 17,1 14,-3Q0,2 -14,-3Z" };
const SHAFT = { frente: (h) => `M-17,${-h}Q0,${-h + 7} 18,${-h}L18,8C20,14 20,25 13,30C4,35 -22,35 -33,30C-37,26 -36,18 -28,13C-20,9 -17,4 -16,-4Z`, costas: (h) => `M-17,${-h}Q0,${-h + 7} 17,${-h}L16,-1C20,2 24,-1 30,4C35,9 30,20 18,25C8,31 -8,32 -15,27C-19,20 -17,6 -16,-4Z` };
const SOLE_EDGE = { frente: "M-38,24C-26,31 4,31 22,20L22,40H-38Z", costas: "M-22,18C-8,26 10,24 36,6L36,40H-22Z" };
const SOLE_LINE = { frente: "M-36,24C-24,30 4,30 18,21", costas: "M-17,19C-6,25 12,22 32,8" };

/** `shaft`: boots, in px above the ankle. `over`: details per view, drawn inside the outline. */
export const shoe = ({ fill, shade, sole = null, shaft = 0, over = {}, open = null, thick = 0 }) => (view) => {
  const d = shaft ? SHAFT[view](shaft) : SOLE[view];
  const shadow = flat(view === "frente" ? "M4,-60L22,-60V40H-10C6,30 10,10 4,-60Z" : "M4,-60L20,-60V4L40,4V40H-6C10,26 6,8 4,-60Z", shade);
  const base = `${open ? flat("M-60,-60H60V60H-60Z", open) : ""}${shadow}${sole ? move(0, -thick, flat(SOLE_EDGE[view], sole)) + move(0, -thick, line(SOLE_LINE[view], INK, 0.6)) : ""}${over[view] ?? ""}`;
  return shape(d, fill, base);
};
export const LACES = { frente: line("M-20,12Q-14,10 -10,14M-14,6Q-8,4 -4,8", INK, 0.55), costas: line("M12,2Q14,10 24,12", INK, 0.55) };

const scaleWidth = (joints, k) => joints.map(([x, y, w]) => [x, y, w * k]);

/** How far the shin leans, in degrees: a tall boot has to follow it. */
const shinAngle = (joints) => { const [a, b] = joints.slice(-2); return (Math.atan2(a[0] - b[0], b[1] - a[1]) * 180) / Math.PI; };

function legs(spec, pose, view) {
  const { fill, shade, width = 1, hem } = spec.legs, p = POSES[pose];
  return ["far", "near"].map((which) => {
    const tall = spec.boots === "tall", [x, y, rot] = p.feet[which], dx = (which === "near" ? 1 : -1) * (spec.stance ?? 0), joints = widen(scaleWidth(p.legs[which], width), dx);
    const foot = move(x + dx, y, spec.shoe(view), tall && !p.sit ? (rot + shinAngle(joints)) / 2 : rot);
    const leg = p.sit ? move(dx, 0, bentLeg(which, fill, shade, Math.min(1, width))) : limb(joints, fill, shade, { start: 2, end: 2, to: tall ? 0.62 : 1 });
    const cuff = hem && !p.sit ? band(joints, 0.86, { w: 0.6 }) : hem ? move(dx, 0, line(which === "far" ? "M83,342Q98,348 113,344" : "M114,350Q129,357 145,353", INK, 0.6)) : "";
    return (spec.boots ? leg + foot : foot + leg) + cuff + (spec.legOver?.(which, pose) ?? "");
  });
}

function arm(spec, pose, view, which) {
  const p = POSES[pose], out = spec.armsOut ?? 0, dx = which === "far" ? -out : out, joints = widen(p.arms[which], dx, spec.armW ?? 1), [x, y, rot] = p.hands[which];
  const { to = 1, fill, shade, grow = 0, cuff, over } = spec.sleeve, { skin, shade: skinShade } = spec.skin, bare = scaleWidth(joints, 0.82);
  // A bare forearm and its hand are one shape: both outlines first, then both fills.
  const palm = to < 1 ? bareArm(bare, [x + dx, y, rot], skin, skinShade, view) : hand([x + dx, y, rot], skin, skinShade, view === "costas");
  return `${palm}${spec.wrist?.(bare, which, pose) ?? ""}${limb(joints, fill, shade, { to, grow, start: 5, end: 2 })}${cuff ? band(joints, cuff.t ?? 0.88, { grow, color: cuff.color ?? INK, w: cuff.w ?? 0.65 }) : ""}${over?.(joints, which, pose) ?? ""}`;
}
const BARE_HAND = "M-9,-14C-15,-3 -16,10 -8,16C2,21 14,16 15,4C16,-4 13,-10 9,-15Z";
function bareArm(joints, [x, y, rot], skin, shade, view) {
  const at = (s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(0.9)">${s}</g>`, [, , w] = joints.at(-1), arm = [...joints.map(([a, b, q]) => [a, b, q - 3]), [x, y, w * 0.78]];
  const path = limbPath(arm, { end: 0 }), thumb = view === "costas" ? "" : line("M-6,3Q-3,10 3,12", INK, 0.6);
  return line(path, INK, 1.7) + at(line(BARE_HAND, INK, 1.85)) + flat(path, skin) + at(flat(BARE_HAND, skin)) + at(flat("M10,-6C10,5 5,13 -5,17L4,18Q14,14 15,4C16,-1 15,-4 13,-8Z", shade))
    + flat(limbShade(arm, { to: 1 }, -1), shade) + at(thumb);
}

/** The whole drawing, in the 336-wide cell the scene expects. */
export function person(spec, pose) {
  resetIds();
  const view = pose.startsWith("frente") ? "frente" : "costas", source = pose === "costas_sentado" ? "costas" : pose, p = POSES[source];
  const cellH = (spec.height + 1) * 6, body = spec.bodyScale ?? (spec.height * 6) / 389, head = spec.headScale ?? body, [ux, uy] = p.up;
  // The seated frames are centered on the head; the others, on the feet of who stands still.
  const slide = pose === "costas_sentado" ? 6 : 0;
  const inBody = (s) => (setScale(body), `<g transform="translate(${(168 + slide - 168 * body).toFixed(2)} ${(cellH - 396 * body).toFixed(2)}) scale(${body.toFixed(4)})">${s()}</g>`);
  const chinY = cellH - (396 - 168 - uy) * body, pivot = view === "frente" ? 168 : 163;
  const inHead = (s) => (setScale(head), `<g transform="translate(${(168 + slide + (pivot - 168 + ux) * body - pivot * head).toFixed(2)} ${(chinY - 168 * head).toFixed(2)}) scale(${head.toFixed(4)})">${s()}</g>`);
  const up = (s) => move(ux, uy, s), sit = !!p.sit;
  const parts = [];
  if (view === "frente" && spec.head.behind) parts.push(inHead(() => spec.head.behind(pose)));
  parts.push(inBody(() => {
    const [far, near] = legs(spec, source, view), skirt = spec.skirt?.(source) ?? "", trunk = up(neck(spec.skin, view === "costas") + spec.trunk[view](source));
    const farArm = up(arm(spec, source, view, "far")), nearArm = up(arm(spec, source, view, "near")), over = up(spec.over?.[view]?.(source) ?? "");
    return sit ? far + near + skirt + farArm + trunk + over + nearArm : farArm + far + near + skirt + trunk + over + nearArm;
  }));
  parts.push(inHead(() => (view === "frente" ? spec.head.front(pose) : (spec.head.noNape ? "" : napeAndEar(spec.skin)) + spec.head.back(pose))));
  if (spec.top?.[view]) parts.push(inBody(() => up(spec.top[view](source))));
  // Behind a chair only what shows above its seat is drawn.
  const cut = pose === "costas_sentado" ? cellH - 17 * 6 : cellH;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="${cellH}" viewBox="0 0 336 ${cellH}"><clipPath id="cell"><rect width="336" height="${cut}"/></clipPath><g clip-path="url(#cell)">${parts.join("")}</g></svg>`;
}
