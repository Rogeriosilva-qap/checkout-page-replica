import fs from "node:fs";
import { CENAS_15, CENAS_60, CENAS_SITE_15, CENAS_SITE_60 } from "../src/promo/PromoLancamento";
for (const [n, c] of [["60", CENAS_60], ["15", CENAS_15], ["site-60", CENAS_SITE_60], ["site-15", CENAS_SITE_15]] as const) {
  let f = 0;
  const scenes = c.map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
  fs.writeFileSync(`.cache/timeline-promo-${n}.json`, JSON.stringify({ total: f / 30, scenes }));
  console.log(n, (f / 30).toFixed(1), "s");
}
