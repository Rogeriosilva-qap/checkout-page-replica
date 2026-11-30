// Arte fixa do "Simulado de domingo" para o grupo PM SP (1080×1350).
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SELO = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets/selo.png")).toString("base64");
const W = 1080, H = 1350;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}body{width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
background:radial-gradient(ellipse 70% 40% at 50% 28%,rgba(212,166,58,.18),transparent 70%),linear-gradient(#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,linear-gradient(90deg,#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,#0E0E11}
.mono{font-family:"JetBrains Mono",monospace;font-weight:700;letter-spacing:1px}.gold{color:#D4A63A}.red{color:#E3192B}
h1{font-weight:900;text-transform:uppercase;letter-spacing:-.04em;line-height:.92}
.w{position:absolute;left:64px;right:64px}
.step{display:flex;gap:20px;align-items:center;background:#16161B;border:2px solid #2A2A32;border-left:8px solid #D4A63A;border-radius:12px;padding:18px 22px;margin-bottom:14px}
.step .n{flex:none;width:58px;height:58px;border-radius:10px;background:#D4A63A;color:#111;display:flex;align-items:center;justify-content:center;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:32px}
.step b{display:block;font-size:34px;font-weight:900}.step span{display:block;font-size:25px;color:#cfcfd4;margin-top:3px;line-height:1.3}
</style></head><body>
<div style="position:absolute;left:0;right:0;top:0;height:8px;background:#D4A63A"></div>
<div style="position:absolute;left:0;right:0;top:70px;display:flex;justify-content:center"><img src="${SELO}" style="width:140px"></div>
<div class="w mono gold" style="top:240px;text-align:center;font-size:28px">// MISSÃO PM SP · TODO DOMINGO</div>
<div class="w" style="top:290px;text-align:center"><h1 style="font-size:118px">Simulado de<br><span class="gold" style="font-style:italic">domingo</span></h1></div>
<div class="w" style="top:540px;text-align:center;font-weight:800;font-size:36px;line-height:1.35">60 questões no padrão Vunesp, com cronômetro,<br>correção na hora e nota por matéria.</div>
<div class="w" style="top:690px">
  <div class="step"><span class="n">1</span><div><b>Crie sua conta grátis</b><span>${"simuladosoperaçãoaprovação.com.br"}</span></div></div>
  <div class="step"><span class="n">2</span><div><b>Escolha a prova</b><span>PM › SP › Aluno-Soldado (Edital DP-4/321/26)</span></div></div>
  <div class="step"><span class="n">3</span><div><b>Poste sua nota aqui 📸</b><span>Print do resultado. Bora ver quem lidera a semana!</span></div></div>
</div>
<div class="w" style="top:1150px;text-align:center;font-weight:900;font-size:36px">🎯 O 1º simulado é <span class="gold">grátis</span> · sem cartão</div>
<div class="w mono" style="top:1270px;text-align:center;font-size:20px;color:#A7A7AD;font-weight:400">@operacaoaprovacaoconcursos · sem vínculo com a PM SP ou a Vunesp</div>
</body></html>`;
const out = path.join(ROOT, "grupos", "pmsp");
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
await pg.setContent(html, { waitUntil: "load" });
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: path.join(out, "simulado-de-domingo.png") });
await browser.close();
console.log("ok grupos/pmsp/simulado-de-domingo.png");
