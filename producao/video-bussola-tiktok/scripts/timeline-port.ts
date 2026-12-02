// Exporta a timeline de cada vídeo da série de português (para a trilha).
import fs from "node:fs";
import { QUESTOES, scenesGabarito, scenesQuestao } from "../src/port/serie-data";
for (const q of QUESTOES) {
  for (const [tipo, sc] of [["q", scenesQuestao(q)], ["g", scenesGabarito(q)]] as const) {
    let f = 0;
    const scenes = sc.map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
    fs.writeFileSync(`.cache/timeline-port-${q.id}-${tipo}.json`, JSON.stringify({ total: f / 30, scenes }));
    console.log(q.id, tipo, (f / 30).toFixed(1), "s");
  }
}
