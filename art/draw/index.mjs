// Runs the drawing code of the names given: art/svg/ first, then their PNGs in art/sprites/ and WebPs in public/sprites/.
// A name is a person's key, or the file of a door, stove, wall piece, floor or wallpaper. usage: npm run art:draw -- bianca porta_indiana_folha
import fs from "node:fs";
import path from "node:path";
import { exportPngs } from "../export-png.mjs";
import { person } from "./body.mjs";
import { DOORS } from "./doors.mjs";
import { FLOORS } from "./floors.mjs";
import { POSES } from "./rig.mjs";
import { STOVES } from "./stoves.mjs";
import { TOP_STOVES } from "./stoves-top.mjs";
import { WALL } from "./wall.mjs";
import { WALLPAPERS } from "./wallpapers.mjs";

const PEOPLE = path.join(import.meta.dirname, "people");
const SVG = path.join(import.meta.dirname, "../svg");

/** One element per line: a hand edit, or a new color, is a small diff. */
function save(file, svg) {
  const out = path.join(SVG, `${file}.svg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${svg.replaceAll("><", ">\n<")}\n`);
}

/** Whoever has `sits: false`, such as a waiter, is never seen on a chair. */
const posesOf = (look) => [...Object.keys(POSES), "costas_sentado"].filter((pose) => look.sits !== false || !pose.endsWith("sentado"));

function drawPerson(key, look) {
  for (const pose of posesOf(look)) save(`actors/${key}/${key}_${pose}`, person(look, pose));
}

// All of them before the first drawing: a stroke made while a file loads takes the scale of whoever was drawn last.
const people = await Promise.all(fs.readdirSync(PEOPLE).sort().map(async (file) => [path.basename(file, ".mjs"), (await import(path.join(PEOPLE, file))).look]));

const drawings = {
  ...Object.fromEntries(people.map(([key, look]) => [key, () => drawPerson(key, look)])),
  ...Object.fromEntries(Object.entries(DOORS).map(([name, draw]) => [name, () => save(`door/${name}`, draw())])),
  ...Object.fromEntries(Object.entries({ ...STOVES, ...TOP_STOVES }).map(([name, draw]) => [name, () => save(`furniture/${name}`, draw())])),
  ...Object.fromEntries(Object.entries(WALL).map(([name, draw]) => [name, () => save(`wall/${name}`, draw())])),
  ...Object.fromEntries(Object.entries({ ...FLOORS, ...WALLPAPERS }).map(([name, draw]) => [name, () => save(`surfaces/${name}`, draw())])),
};

const names = process.argv.slice(2);
const unknown = names.filter((name) => !(name in drawings));
if (!names.length || unknown.length) {
  console.error(`${unknown.length ? `Não existe: ${unknown.join(", ")}. ` : ""}Escolha entre: ${Object.keys(drawings).join(", ")}`);
  process.exit(1);
}
for (const name of names) drawings[name]();
await exportPngs(names);
