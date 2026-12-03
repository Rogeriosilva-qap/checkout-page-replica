import fs from "node:fs";
import { CENAS_CENTRAL, CENAS_NATAL } from "../src/operacao/Operacao";
for (const [n, cenas] of [["central", CENAS_CENTRAL], ["operacao-natal", CENAS_NATAL]] as const) {
  let f = 0;
  const scenes = cenas.map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
  fs.writeFileSync(`.cache/timeline-${n}.json`, JSON.stringify({ total: f / 30, scenes }));
  console.log(n, (f / 30).toFixed(1), "s");
}
