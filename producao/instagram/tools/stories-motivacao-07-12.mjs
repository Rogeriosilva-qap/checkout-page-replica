// Stories motivacionais 07/12 (segunda-feira): chamada pra ação → Trilha Recruta (link na bio / sticker de link). 1080×1920.
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SELO = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets/selo.png")).toString("base64");
const W = 1080, H = 1350;
const CSS = `*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
 background:radial-gradient(ellipse 75% 45% at 50% 50%,rgba(227,25,43,.15),rgba(227,25,43,0) 70%),
 linear-gradient(#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,linear-gradient(90deg,#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,#0E0E11}
.top{position:absolute;left:0;right:0;top:0;height:8px;background:#E3192B}
.c{position:absolute;width:64px;height:64px}.c::before,.c::after{content:"";position:absolute;background:#E3192B;left:0;top:0}
.c::before{width:64px;height:8px}.c::after{width:8px;height:64px}
.tl{left:28px;top:34px}.tr{right:28px;top:34px;transform:rotate(90deg)}.br{right:28px;bottom:28px;transform:rotate(180deg)}.bl{left:28px;bottom:28px;transform:rotate(270deg)}
.mono{font-family:"JetBrains Mono",monospace;font-weight:700;letter-spacing:1px}
.red{color:#E3192B}.gray{color:#A7A7AD}.hit{color:#E3192B;font-style:italic;padding-right:.05em}
h1{font-weight:900;text-transform:uppercase;letter-spacing:-.04em;line-height:.95}
.w{position:absolute;left:80px;right:80px}
.tag{display:inline-block;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:24px;color:#fff;padding:8px 14px;border-radius:8px 8px 0 0}
.game{background:#16161B;border:3px solid #3a3a44;border-radius:0 12px 12px 12px;padding:28px 32px;font-weight:700;font-size:44px;line-height:1.28}
.law{background:#16161B;border:3px solid #E3192B;border-radius:0 12px 12px 12px;padding:26px 30px}
.trap{background:rgba(227,25,43,.10);border:3px dashed #E3192B;border-radius:12px;padding:26px 30px;font-weight:600;font-size:37px;line-height:1.35}
.trap b{color:#fff;font-weight:900}
.stars{position:absolute;right:96px;top:96px;font-size:40px;letter-spacing:4px}
.disc{font-family:"JetBrains Mono",monospace;font-size:18px;color:#A7A7AD;line-height:1.4}
.CSSX{}

.card{background:#16161B;border:2px solid #2A2A32;border-left:8px solid #E3192B;border-radius:10px;padding:24px 28px;margin-bottom:16px}
.card b{display:block;font-weight:900;font-size:44px;letter-spacing:-1px;line-height:1.05}.card span{display:block;color:#A7A7AD;font-size:32px;line-height:1.3;margin-top:8px}
.big{font-weight:900;font-size:72px;color:#E3192B;font-style:italic;letter-spacing:-2px;line-height:1}
.pg{position:absolute;right:96px;top:104px;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:24px;color:#A7A7AD}
.btn{display:flex;align-items:center;justify-content:center;background:#E3192B;border-radius:12px;font-weight:900;letter-spacing:-1px;color:#fff;box-shadow:0 0 40px rgba(227,25,43,.45)}`;

const page = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="top"></div><div class="c tl"></div><div class="c tr"></div><div class="c br"></div><div class="c bl"></div>${inner}</body></html>`;
const SH = 1920;
const story = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS.replace(`height:${H}px`, `height:${SH}px`)}
.g{position:absolute;left:0;right:0;bottom:0;height:900px;background:radial-gradient(ellipse 80% 60% at 50% 100%,rgba(227,25,43,.28),rgba(227,25,43,0) 70%)}</style></head>
<body><div class="g"></div><div class="top"></div>${inner}<div style="position:absolute;left:0;right:0;bottom:150px;text-align:center"><span class="mono" style="font-size:26px;color:rgba(255,255,255,.62)">@operacaoaprovacaoconcursos</span></div></body></html>`;
const STORIES = [
  // 1 — gancho + enquete
  story(`<div class="w mono red" style="top:280px;font-size:32px">// SEGUNDA-FEIRA · 07/12</div>
    <div class="w" style="top:360px"><h1 style="font-size:150px">Quem vai<br>passar não<br><span class="hit">espera</span><br><span class="hit">vontade.</span></h1></div>
    <div class="w" style="top:1190px;font-weight:700;font-size:54px;line-height:1.35">Vontade vem e vai.<br><span class="red">Rotina</span> é o que aprova.</div>`),
  // 2 — ação
  story(`<div class="w mono red" style="top:280px;font-size:32px">// MISSÃO DE HOJE</div>
    <div class="w" style="top:360px"><h1 style="font-size:120px">Começa<br><span class="hit">hoje.</span><br>Não segunda<br>que vem.</h1></div>
    <div class="w" style="top:930px">
      <div class="card"><b>1 matéria por dia</b></div>
      <div class="card"><b>Questões no padrão da prova</b></div>
      <div class="card"><b>Simulado no fim pra ver a evolução</b></div>
    </div>
    <div class="w btn" style="top:1360px;height:200px;font-size:60px;flex-direction:column;line-height:1.1">COMECE A TRILHA RECRUTA<span style="font-size:42px;font-weight:800">link na bio 👆</span></div>`),
];
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: SH } });
const outS = path.join(ROOT, "stories-07-12-motivacao");
fs.mkdirSync(outS, { recursive: true });
for (const [i, html] of STORIES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(outS, `story-${String(i + 1).padStart(2, "0")}.png`) });
}
await browser.close();
console.log(`${STORIES.length} stories em stories-07-12-motivacao/`);
