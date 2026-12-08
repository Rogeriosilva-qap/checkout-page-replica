// Stories 08/12: início (bom dia + enquete), meio (teste rápido), fim (resposta + CTA plano gratuito). 1080×1920.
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
.sun{position:absolute;right:-180px;top:-180px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,rgba(227,25,43,.35),rgba(227,25,43,0) 68%)}
.txt{font-weight:700;font-size:52px;line-height:1.35}
.dica{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:26px;color:#A7A7AD}</style></head>
<body><div class="sun"></div><div class="top"></div>${inner}<div style="position:absolute;left:0;right:0;bottom:150px;text-align:center"><span class="mono" style="font-size:26px;color:rgba(255,255,255,.62)">@operacaoaprovacaoconcursos</span></div></body></html>`;
const BD = (n) => `<div class="w mono red" style="top:280px;font-size:32px">// ${n}</div>`;
const C = (inner) => `<div class="w" style="top:360px;display:flex;flex-direction:column;gap:60px">${inner}</div>`;
const STORIES = [
  ["inicio", story(`${BD("TERÇA · 08/12 · INÍCIO DO DIA")}${C(`
    <h1 style="font-size:100px;line-height:1.02">Bom dia! ☀️<br><span class="hit">Terça é dia<br>de constância.</span></h1>
    <div class="txt">Não precisa ser perfeito, precisa ser todo dia 💪<br>Já estudou hoje? 📚</div>`)}`)],
  ["meio", story(`${BD("TESTE RÁPIDO · CONSTITUCIONAL")}${C(`
    <h1 style="font-size:96px">Polícia ostensiva<br>e preservação da<br><span class="hit">ordem pública</span><br>cabem a quem? 🤔</h1>
    <div class="dica">Vota aqui embaixo 👇 A resposta vem no próximo story 👀</div>`)}`)],
  ["fim", story(`${BD("RESPOSTA")}${C(`
    <h1 style="font-size:110px"><span style="color:#22B35E">✓</span> Às <span class="hit">Polícias<br>Militares</span></h1>
    <div class="txt">CF, art. 144, § 5º 📌<br>Errou? Esse tipo de pegadinha cai muito 😉</div>
    <div class="card" style="margin:0"><b>🎯 Treine com questões no padrão da sua banca</b><span>Comece pelo plano gratuito</span></div>
    <div class="btn" style="height:150px;font-size:56px;flex-direction:column;line-height:1.1">LINK NA BIO 👆</div>`)}`)],
];
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: SH } });
const outS = path.join(ROOT, "stories-08-12");
fs.mkdirSync(outS, { recursive: true });
for (const [i, [nome, html]] of STORIES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(outS, `story-${i + 1}-${nome}.png`) });
}
await browser.close();
console.log(`${STORIES.length} stories em stories-08-12/`);
