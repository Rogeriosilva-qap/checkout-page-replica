import fs from "node:fs";
import { DICAS, cenasDica } from "../src/dica/Dica";
for (const d of DICAS) {
  let f = 0;
  const scenes = cenasDica(d).map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
  fs.writeFileSync(`.cache/timeline-${d.id}.json`, JSON.stringify({ total: f / 30, scenes }));
  console.log(d.id, (f / 30).toFixed(1), "s");
}
