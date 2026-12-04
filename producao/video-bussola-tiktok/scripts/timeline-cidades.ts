import fs from "node:fs";
import { VIDEOS_CIDADES } from "../src/cidades/Cidades";
for (const d of VIDEOS_CIDADES) {
  let f = 0;
  const scenes = d.cenas.map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
  fs.writeFileSync(`.cache/timeline-${d.id}.json`, JSON.stringify({ total: f / 30, scenes }));
  console.log(d.id, (f / 30).toFixed(1), "s", scenes.map((s) => `${s.id}:${Math.round(s.start * 30)}`).join(" "));
}
