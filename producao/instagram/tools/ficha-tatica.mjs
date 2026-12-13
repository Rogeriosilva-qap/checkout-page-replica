// Recria uma Ficha Tática no visual da plataforma (FichaTatica.tsx, modo fixo 900px) a partir do JSON do banco.
// Cards fora de `--abertos` saem borrados NA IMAGEM (raster), para o vídeo não entregar o conteúdo pago.
// Uso: node ficha-tatica.mjs <ficha.json> <saida.png> --abertos=3,4
import { createRequire } from "module";
import fs from "fs";
const { chromium } = createRequire("/usr/lib/node_modules/")("playwright");
const [, , entrada, saida, ...rest] = process.argv;
const abertos = new Set((rest.find((a) => a.startsWith("--abertos=")) || "--abertos=").slice(10).split(",").filter(Boolean).map(Number));
const f = JSON.parse(fs.readFileSync(entrada, "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const tx = (s) => esc(s).split("\n").map((l) => l.replace(/\*\*([^*]+)\*\*/g, '<b class="neg">$1</b>').replace(/==([^=]+)==/g, '<span class="ouro">$1</span>').replace(/\[no\]/g, '<span class="no">✕</span>').replace(/\[ok\]/g, '<span class="ok">✓</span>')).join("<br>");
const juris = (j) => `<ul class="juris">${j.map((x) => `<li><span class="org">⚖ ${esc(x.orgao)}</span>${tx(x.texto)}</li>`).join("")}</ul>`;
const bloco = (b) => b.tipo === "artigo" ? `<div class="art"><div class="caixa"><p class="ref">${esc(b.ref)}</p><p class="lei">${tx(b.texto)}</p></div>${b.juris ? `<div style="padding-left:10px">${juris(b.juris)}</div>` : ""}</div>`
  : b.tipo === "alerta" ? `<p class="alerta">${tx(b.texto)}</p>`
  : b.tipo === "juris" || (b.tipo === "lista" && typeof b.itens[0] === "object") ? juris(b.itens || b.juris)
  : b.tipo === "lista" ? `<ul class="lista">${b.itens.map((i) => `<li>${tx(i)}</li>`).join("")}</ul>`
  : b.tipo === "colunas" ? `<ul class="lista">${b.colunas.map((c) => `<li>${c.map(tx).join("<br>")}</li>`).join("")}</ul>`
  : `<p class="texto">${tx(b.texto)}</p>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet"><style>
:root{--bg:oklch(0.173 0.004 264.5);--fg:oklch(0.932 0.013 86.8);--card:oklch(0.209 0.006 271.1);--gold:oklch(0.751 0.133 85.5);--glow:oklch(0.86 0.148 92);--cg:oklch(0.238 0.022 88);--mut:oklch(0.634 0.015 88.7);--bd:oklch(0.29 0.007 274.7)}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);font-family:Barlow,sans-serif;color:var(--fg)}
article{width:900px;padding:44px 40px 30px;position:relative;background:var(--bg)}
.topo{position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(90deg,var(--gold),var(--glow),var(--gold))}
.cab{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.marca{display:flex;align-items:center;gap:14px}
.oa{width:54px;height:54px;display:grid;place-items:center;border-radius:3px;background:var(--gold);font:700 26px 'Barlow Condensed';color:#000}
.nome{font:700 24px/1 'Barlow Condensed';text-transform:uppercase;letter-spacing:.14em}.nome span{display:block;margin-top:6px;font:500 10px 'JetBrains Mono';letter-spacing:.22em;color:var(--gold)}
.box{border:1px solid var(--bd);border-radius:3px;padding:8px 12px;font:400 10.5px/1.7 'JetBrains Mono';text-transform:uppercase;letter-spacing:.06em;color:var(--mut);text-align:right}.box b{color:var(--gold)}
.etq{display:inline-block;margin-top:28px;background:var(--gold);color:#000;padding:5px 11px;border-radius:2px;font:700 10.5px 'JetBrains Mono';letter-spacing:.24em}
h2{margin-top:12px;font:700 52px/.98 'Barlow Condensed';text-transform:uppercase;letter-spacing:.03em}.sub{margin-top:10px;font-size:16px;color:var(--mut)}
.grid{margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:10px}
section{border:1px solid var(--bd);background:var(--card);border-radius:6px;padding:14px 16px 15px}section.largo{grid-column:span 2}section.ourocard{border-color:color-mix(in oklab,var(--gold) 55%,transparent);background:var(--cg)}
section.fechado{filter:blur(7px);opacity:.75}
.n{font:700 11px 'JetBrains Mono';letter-spacing:.12em;color:var(--gold)}h3{margin-top:2px;font:700 20px/1.1 'Barlow Condensed';text-transform:uppercase;letter-spacing:.06em}
.art{margin-top:8px}.caixa{border:1px solid var(--bd);border-radius:2px;background:color-mix(in oklab,var(--bg) 60%,transparent);padding:7px 10px}
.ref{font:700 10.5px 'JetBrains Mono';text-transform:uppercase;letter-spacing:.1em;color:var(--gold)}.lei{margin-top:2px;font-size:13px;line-height:1.45}
.juris{list-style:none;margin-top:6px}.juris li{font-size:12px;line-height:1.4;color:var(--mut)}.org{margin-right:6px;font:700 10px 'JetBrains Mono';letter-spacing:.08em;color:var(--gold);white-space:nowrap}
.texto{margin-top:6px;font-size:13.5px;line-height:1.45;color:var(--mut)}.alerta{margin-top:8px;font-size:13px;line-height:1.45}
.neg{font-weight:600;color:var(--fg)}.lista{list-style:none;margin-top:8px}.lista li{position:relative;padding-left:16px;margin-top:5px;font-size:13px;line-height:1.45;color:var(--mut)}.lista li::before{content:'';position:absolute;left:0;top:6px;width:7px;height:7px;background:var(--gold)}.no{display:inline-block;padding:0 4px;border:1px solid #e5484d;color:#e5484d;border-radius:2px;font-size:11px}.ok{display:inline-block;padding:0 4px;border:1px solid #3fb950;color:#3fb950;border-radius:2px;font-size:11px}.ouro{font-weight:600;color:var(--gold)}
footer{margin-top:24px;display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:1px solid var(--bd);padding-top:14px}
footer p{font:400 9.5px/1.8 'JetBrains Mono';text-transform:uppercase;letter-spacing:.16em;color:var(--mut);max-width:560px}footer b{font:700 17px 'Barlow Condensed';text-transform:uppercase;letter-spacing:.16em;color:var(--gold);white-space:nowrap}
</style></head><body><article><div class="topo"></div>
<div class="cab"><div class="marca"><div class="oa">OA</div><p class="nome">Operação Aprovação<span>FICHA TÁTICA</span></p></div><div class="box">Matéria <b>${esc(f.disciplina)}</b><br>Vale para <b>todas as bancas</b></div></div>
<span class="etq">RESUMO DO ASSUNTO</span><h2>${esc(f.assunto)}</h2><p class="sub">${esc(f.subtitulo)}</p>
<div class="grid">${f.cards.map((c, i) => `<section id="c${i + 1}" class="${c.largo ? "largo " : ""}${c.ouro ? "ourocard " : ""}${abertos.has(i + 1) ? "" : "fechado"}"><p class="n">${String(i + 1).padStart(2, "0")}</p><h3>${esc(c.titulo)}</h3>${c.blocos.map(bloco).join("")}</section>`).join("")}</div>
<footer><p>Base: ${esc(f.fontes.join(" · "))}<br>simuladosoperaçãoaprovação.com.br</p><b>Constância vence intensidade</b></footer></article></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 2 });
await p.setContent(html, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.locator("article").screenshot({ path: saida });
const pos = await p.evaluate(() => [...document.querySelectorAll("section")].map((s) => { const r = s.getBoundingClientRect(); return [s.id, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }));
console.log(JSON.stringify(pos));
await b.close();
