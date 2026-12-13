// Capa 3:4 (1080×1440) para a aba Séries do Instagram, no molde da "Missão Redação".
// Uso: node capa-serie.mjs <saida.png> <numero> <PALAVRA> "<subtítulo>"
import { createRequire } from "module";
import fs from "fs";
const { chromium } = createRequire("/usr/lib/node_modules/")("playwright");
const [, , saida, num, palavra, sub] = process.argv;
const selo = "data:image/png;base64," + fs.readFileSync(new URL("../assets/selo.png", import.meta.url)).toString("base64");
const icone = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;900&family=JetBrains+Mono:wght@500;700&family=Alfa+Slab+One&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1440px;background:#0E0E11;font-family:Inter;color:#fff;overflow:hidden;position:relative}
.grid{position:absolute;inset:0;background-image:linear-gradient(#1C1C22 2px,transparent 2px),linear-gradient(90deg,#1C1C22 2px,transparent 2px);background-size:60px 60px;opacity:.55}
.glow{position:absolute;left:50%;top:430px;width:1000px;height:1000px;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(227,25,43,.28),transparent 60%)}
.faixa{position:absolute;left:0;right:0;height:26px;background:repeating-linear-gradient(-60deg,#E3192B 0 46px,transparent 46px 74px)}
.c{position:absolute;width:70px;height:70px;border:5px solid #E3192B}
.mono{font-family:'JetBrains Mono';font-weight:500;font-size:22px;letter-spacing:.28em;text-transform:uppercase}
.anel{position:absolute;left:50%;top:430px;transform:translate(-50%,-50%);width:500px;height:500px;border-radius:50%;border:2px solid rgba(255,255,255,.14)}
.circ{position:absolute;left:50%;top:430px;transform:translate(-50%,-50%);width:360px;height:360px;border-radius:50%;border:10px solid #E3192B;background:#141418;box-shadow:0 0 60px rgba(227,25,43,.55),inset 0 0 40px rgba(227,25,43,.25);display:grid;place-items:center}
.circ svg{width:190px;height:190px}
.tag{position:absolute;left:50%;top:735px;transform:translateX(-50%);background:#E3192B;font-family:'Alfa Slab One';font-size:40px;letter-spacing:.24em;padding:6px 22px 4px 30px}
h1{position:absolute;left:0;right:0;top:810px;text-align:center;font-family:'Alfa Slab One';font-size:${palavra.length > 10 ? 86 : 120}px;letter-spacing:.02em;line-height:1}
.linha{position:absolute;left:50%;top:${palavra.length > 10 ? 935 : 955}px;transform:translateX(-50%);width:200px;height:7px;background:#E3192B}
.sub{position:absolute;left:150px;right:150px;top:${palavra.length > 10 ? 975 : 995}px;text-align:center;font-weight:500;font-size:34px;line-height:1.35;color:#E8E8EA}
.rod{position:absolute;left:0;right:0;top:1230px;display:flex;align-items:center;justify-content:center;gap:18px;color:#A7A7AD}.rod img{width:62px;height:62px}
</style></head><body><div class="grid"></div><div class="glow"></div>
<div class="faixa" style="top:28px"></div><div class="faixa" style="bottom:28px"></div>
<div class="c" style="left:60px;top:110px;border-right:0;border-bottom:0"></div><div class="c" style="right:60px;top:110px;border-left:0;border-bottom:0"></div>
<div class="c" style="left:60px;bottom:110px;border-right:0;border-top:0"></div><div class="c" style="right:60px;bottom:110px;border-left:0;border-top:0"></div>
<p class="mono" style="position:absolute;left:120px;top:150px;color:#E3192B">// Série ${num}</p><p class="mono" style="position:absolute;right:120px;top:150px;color:#C9C9CE">Operação Aprovação</p>
<div class="anel"></div><div class="circ">${icone}</div>
<div class="tag">MISSÃO</div><h1>${palavra}</h1><div class="linha"></div><p class="sub">${sub}</p>
<div class="rod"><img src="${selo}"><span class="mono">Preparação policial</span></div>
</body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1440 } });
await p.setContent(html, { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: saida }); await b.close();
