// Imagem de ano novo: "agradecer em vez de pedir".
// Uso: node ano-novo-gratidao.mjs <saida.png> <largura> <altura> <fundo.png>
//
// O texto veio de um julgamento de 20 candidatos por tres juizes (verdade emocional,
// fidelidade ao briefing, regras duras). Nao promete aprovacao: o "enfim..." fica
// aberto de proposito, porque foi assim que o dono pediu.
import { createRequire } from "module";
import fs from "fs";
const { chromium } = createRequire("/usr/lib/node_modules/")("playwright");
const [, , saida, LARG, ALT, fundoPath] = process.argv;
const W = Number(LARG), H = Number(ALT);
const b64 = (p) => "data:image/png;base64," + fs.readFileSync(p).toString("base64");
const fundo = b64(fundoPath);
const selo = b64(new URL("../assets/selo.png", import.meta.url));

// escala tudo a partir da largura, para o 9:16 e o 4:5 sairem com o mesmo peso visual
const k = W / 1080;
const alto = H / W > 1.5;          // formato de status, que tem mais altura sobrando

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,700;0,900;1,900&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:#07080C;font-family:Inter;color:#fff;overflow:hidden;position:relative}
.foto{position:absolute;inset:0;background:url('${fundo}') center/cover no-repeat}
/* escurece o ceu, onde o texto mora, e deixa a mesa e a luminaria respirarem embaixo */
.scrim{position:absolute;inset:0;background:
  linear-gradient(rgba(7,8,12,.90) 0%, rgba(7,8,12,.84) ${alto ? 52 : 47}%, rgba(7,8,12,.52) ${alto ? 66 : 62}%, rgba(7,8,12,.10) ${alto ? 78 : 76}%, rgba(7,8,12,.52) 100%)}
/* sombra so atras do bloco de texto, para o fogo aparecer no resto do ceu */
.leito{position:absolute;left:0;right:0;top:0;height:${(alto ? 1180 : 900) * k}px;
  background:linear-gradient(100deg, rgba(7,8,12,.80) 0%, rgba(7,8,12,.62) 58%, rgba(7,8,12,.05) 92%)}
.vinheta{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%, transparent 38%, rgba(7,8,12,.55) 100%)}
.txt{position:absolute;left:${84 * k}px;right:${84 * k}px;top:${(alto ? 150 : 96) * k}px}
.sel{font-family:'JetBrains Mono';font-weight:700;font-size:${25 * k}px;letter-spacing:.34em;color:#E3192B}
.risco{width:${64 * k}px;height:${5 * k}px;background:#E3192B;margin:${26 * k}px 0 ${30 * k}px}
h1{font-weight:900;font-size:${85 * k}px;line-height:1.02;letter-spacing:-.022em}
h1 em{font-style:italic;color:#E3192B;display:block}
.anos{font-family:'JetBrains Mono';font-weight:700;font-size:${34 * k}px;letter-spacing:.07em;color:#8E9099;
  margin-top:${44 * k}px}
.frase{font-weight:500;font-size:${42 * k}px;line-height:1.34;color:#EDEDEF;margin-top:${16 * k}px}
.frase b{font-weight:900;color:#fff}
.fecho{font-weight:500;font-size:${40 * k}px;line-height:1.34;color:#C6C7CD;margin-top:${40 * k}px}
.fecho span{font-weight:900;font-style:italic;color:#E3192B}
.rod{position:absolute;left:${84 * k}px;bottom:${(alto ? 104 : 62) * k}px;display:flex;align-items:center;gap:${16 * k}px}
.rod img{width:${54 * k}px;height:${54 * k}px;opacity:.95}
.rod span{font-family:'JetBrains Mono';font-weight:500;font-size:${23 * k}px;letter-spacing:.14em;color:#9A9BA3}
</style></head><body>
<div class="foto"></div><div class="scrim"></div><div class="leito"></div><div class="vinheta"></div>
<div class="txt">
  <p class="sel">01 . 01 . 2027</p>
  <div class="risco"></div>
  <h1>Obrigado, ano<em>que não me aprovou.</em></h1>
  <p class="anos">2023 · 2024 · 2025 · 2026</p>
  <p class="frase">Nenhum me deu a vaga.<br><b>Todos me deram o hábito.</b></p>
  <p class="fecho">Esse ano eu não peço nada.<br>Eu agradeço, sento, faço de novo<br>— e <span>enfim…</span></p>
</div>
<div class="rod"><img src="${selo}"><span>@operacaoaprovacaoconcursos</span></div>
</body></html>`;

const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H } });
await pg.setContent(html, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: saida });
await br.close();
