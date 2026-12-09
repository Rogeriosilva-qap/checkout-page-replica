// Story: Trindade (GO) + chamada para o grupo Missão Polícias Municipais GO. Deixa espaço para a figurinha de link.
// Uso: node tools/story-trindade-grupo.mjs
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const FOTO = b64("assets/trindade-prefeito.jpg", "image/jpeg");
const ICONE = b64("grupos/policias-municipais-go/icone-comunidade.png", "image/png");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
background:radial-gradient(ellipse 60% 40% at 50% 75%,rgba(227,25,43,.2),transparent 70%),linear-gradient(#1C1C22 2px,transparent 2px) -1px -1px/64px 64px,linear-gradient(90deg,#1C1C22 2px,transparent 2px) -1px -1px/64px 64px,#0E0E11}
.mono{font-family:"JetBrains Mono",monospace;font-weight:700;letter-spacing:2px}h1{font-weight:900;text-transform:uppercase;letter-spacing:-.04em;line-height:.95}
.hit{color:#E3192B;font-style:italic;padding-right:.04em}
</style></head><body>
<div style="position:absolute;left:0;right:0;top:0;height:10px;background:#E3192B"></div>
<div class="mono" style="position:absolute;left:80px;top:150px;font-size:30px;color:#E3192B">// PRIMEIRA MÃO · TRINDADE (GO)</div>
<h1 style="position:absolute;left:80px;right:80px;top:200px;font-size:92px">🚨 Vem concurso da <span class="hit">Polícia Municipal</span></h1>
<div style="position:absolute;left:80px;right:80px;top:520px;height:560px;border-radius:18px;overflow:hidden;border:4px solid #E3192B;background:url(${FOTO}) center 18%/cover"></div>
<div class="mono" style="position:absolute;left:80px;right:80px;top:1095px;font-size:20px;color:#A7A7AD;text-align:center;letter-spacing:0">Prefeito Marden Júnior · Rádio Difusora Goiânia · previsão: início de 2027</div>
<div style="position:absolute;left:80px;right:80px;top:1170px;display:flex;gap:30px;align-items:center">
  <img src="${ICONE}" style="width:230px;height:230px;border-radius:50%">
  <div><div class="mono" style="font-size:24px;color:#E3192B">GRUPO GRATUITO NO WHATSAPP</div>
  <h1 style="font-size:58px;margin-top:8px">Missão Polícias<br><span class="hit">Municipais GO</span></h1></div>
</div>
<div style="position:absolute;left:80px;right:80px;top:1450px;text-align:center;font-weight:900;font-size:46px;text-transform:uppercase">👇 Toca no link e entra 👇</div>
<div style="position:absolute;left:190px;right:190px;top:1540px;height:130px;border:4px dashed rgba(255,255,255,.35);border-radius:20px;display:flex;align-items:center;justify-content:center" class="mono"><span style="font-size:22px;color:rgba(255,255,255,.4)">FIGURINHA DE LINK AQUI</span></div>
<div class="mono" style="position:absolute;left:80px;right:80px;top:1730px;text-align:center;font-size:18px;color:#A7A7AD;letter-spacing:0;line-height:1.5">Edital ainda não publicado. Conteúdo educativo, sem vínculo com a Prefeitura.</div>
</body></html>`;
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.setContent(html, { waitUntil: "load" });
await pg.evaluate(() => document.fonts.ready);
fs.mkdirSync(path.join(ROOT, "stories-trindade"), { recursive: true });
await pg.screenshot({ path: path.join(ROOT, "stories-trindade/story-grupo-municipais.png") });
await browser.close();
