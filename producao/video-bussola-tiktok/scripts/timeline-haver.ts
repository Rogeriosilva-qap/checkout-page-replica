import fs from "node:fs";
import { SCENES_HAVER_AULA } from "../src/port/HaverAula";
let f = 0;
const scenes = SCENES_HAVER_AULA.map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
fs.writeFileSync(".cache/timeline-haver-aula.json", JSON.stringify({ total: f / 30, scenes }));
console.log((f / 30).toFixed(1), "s", JSON.stringify(scenes.map((s) => [s.id, Math.round(s.start * 30)])));
