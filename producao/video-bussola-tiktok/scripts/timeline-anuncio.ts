import fs from "node:fs";
import { cenasNacional, cenasEdital, EDITAIS, type Cena } from "../src/anuncio/Anuncio";
const grava = (nome: string, cenas: Cena[]) => {
  let f = 0;
  const scenes = cenas.map((s) => { const o = { id: s.id, start: f / 30, frames: s.frames }; f += s.frames; return o; });
  fs.writeFileSync(`.cache/timeline-anuncio-${nome}.json`, JSON.stringify({ total: f / 30, scenes }));
  console.log(nome, (f / 30).toFixed(1), "s");
};
for (const g of ["h1", "h2", "h3"] as const) grava(`nacional-${g}`, cenasNacional(g));
for (const [e, gs] of EDITAIS) for (const g of gs) grava(`${e.id}-${g}`, cenasEdital(e, g));
