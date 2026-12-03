import fs from "node:fs";
import { cenasNacional } from "../src/anuncio/Anuncio";
for (const g of ["h1", "h2", "h3"] as const) {
  let f = 0;
  const scenes = cenasNacional(g).map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
  fs.writeFileSync(`.cache/timeline-anuncio-nacional-${g}.json`, JSON.stringify({ total: f / 30, scenes }));
  console.log(g, (f / 30).toFixed(1), "s");
}
