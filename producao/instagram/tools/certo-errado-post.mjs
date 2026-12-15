// Post Certo ou Errado (padrão Cebraspe) em 2 imagens 1080x1350: item + gabarito comentado.
// Uso: node tools/certo-errado-post.mjs → certo-errado/<slug>-1-item.png e -2-gabarito.png
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SELO = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets/selo.png")).toString("base64");
const HANDLE = "@operacaoaprovacaoconcursos";

const POST = {
  slug: "retroatividade-lei-benefica",
  materia: "DIREITO PENAL",
  tema: "⚖️ Lei penal no tempo",
  item: `Sobrevindo lei penal posterior que, de qualquer modo, favoreça o agente, a referida norma poderá retroagir para alcançar fatos anteriores à sua vigência, cabendo ao juiz da execução penal avaliar a conveniência de sua aplicação, especialmente nos casos em que já houver sentença condenatória transitada em julgado.`,
  gabarito: "ERRADO",
  pontos: [
    ["⚖️", "A lei mais benéfica <b>retroage sempre</b>. É obrigatório, não fica a critério do juiz.", "CF, art. 5º, XL"],
    ["📜", "Alcança fatos anteriores <b>ainda que já decididos por sentença transitada em julgado</b>.", "CP, art. 2º, parágrafo único"],
    ["👨‍⚖️", "Depois do trânsito em julgado, quem aplica é o <b>juiz da execução</b>, mas como dever.", "Súmula 611 do STF · LEP, art. 66, I"],
  ],
  pegadinha: `A banca trocou o <b>dever</b> por "<b>avaliar a conveniência</b>". Viu "conveniência" na retroatividade benéfica? 🚨 Item errado.`,
};

const CSS = `*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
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
.box{background:#16161B;border:2px solid #2A2A32;border-left:8px solid #E3192B;border-radius:8px}
.hl{background:#E3192B;color:#fff;padding:0 8px;border-radius:4px;font-weight:900;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.ce{flex:1;height:120px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:16px;font-weight:900;font-size:54px;letter-spacing:-1px;background:#16161B;border:4px solid #2A2A32}
.p{display:flex;gap:22px;padding:22px 0;border-top:2px solid #2A2A32}.p:first-child{border-top:0}
.p .e{font-size:46px;line-height:1;flex:none;width:58px;text-align:center}
.p .t{font-size:31px;line-height:1.33;font-weight:600}.p .t b{font-weight:900}
.p .f{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:21px;color:#E3192B;margin-top:8px}
.foot{position:absolute;left:0;right:0;bottom:62px;text-align:center}`;

const page = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="top"></div><div class="c tl"></div><div class="c tr"></div><div class="c br"></div><div class="c bl"></div>
<img src="${SELO}" style="position:absolute;left:80px;top:86px;width:96px">${inner}
<div class="foot mono gray" style="font-size:24px">${HANDLE}</div></body></html>`;

const s1 = page(`
<div class="mono red" style="position:absolute;right:80px;top:104px;font-size:26px;text-align:right">// CERTO OU ERRADO?<br><span class="gray">PADRÃO CEBRASPE</span></div>
<div class="w" style="top:230px"><h1 style="font-size:96px">Julgue <span class="hit">o item</span> 🧐</h1></div>
<div class="w box" style="top:370px;padding:30px 32px">
  <div class="mono gray" style="font-size:20px">${POST.materia} · ${POST.tema}</div>
  <div style="font-weight:700;font-size:37px;line-height:1.4;margin-top:14px">${POST.item}</div>
</div>
<div class="w" style="top:1010px;display:flex;gap:24px">
  <div class="ce">✅ CERTO</div><div class="ce">❌ ERRADO</div>
</div>
<div class="w" style="top:1160px;text-align:center;font-weight:800;font-size:34px">Comenta <span class="red">C</span> ou <span class="red">E</span> 👇 e arrasta pro gabarito ➡️</div>`);

const s2 = page(`
<div class="mono red" style="position:absolute;right:80px;top:104px;font-size:26px;text-align:right">// GABARITO<br><span class="gray">${POST.materia}</span></div>
<div class="w" style="top:230px;display:flex;align-items:center;gap:26px">
  <div style="background:#16161B;border:5px solid #E3192B;border-radius:14px;padding:12px 34px;box-shadow:0 0 50px rgba(227,25,43,.45)"><h1 style="font-size:104px">❌ <span class="hit">${POST.gabarito}</span></h1></div>
</div>
<div class="w box" style="top:400px;padding:12px 32px">${POST.pontos.map(([e, t, f]) => `<div class="p"><div class="e">${e}</div><div><div class="t">${t}</div><div class="f">${f}</div></div></div>`).join("")}</div>
<div class="w" style="top:1010px;background:rgba(227,25,43,.14);border:3px solid #E3192B;border-radius:12px;padding:24px 30px">
  <div class="mono red" style="font-size:22px">🎯 PEGADINHA DA BANCA</div>
  <div style="font-size:31px;line-height:1.35;font-weight:600;margin-top:8px">${POST.pegadinha}</div>
</div>`);

const out = path.join(ROOT, "certo-errado");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [nome, html] of [["1-item", s1], ["2-gabarito", s2]]) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => [...document.querySelectorAll(".w")].map((e) => Math.round(e.getBoundingClientRect().bottom)));
  console.log(nome, "bottoms:", over.join(","));
  await pg.screenshot({ path: path.join(out, `${POST.slug}-${nome}.png`) });
  await pg.close();
}
await browser.close();
