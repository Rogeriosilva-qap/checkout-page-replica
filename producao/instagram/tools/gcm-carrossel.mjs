// Série "Concurso em 1 minuto" · Ep. 01: GCM Goiânia (7 slides, 1080×1350).
// Dados: notícias de 2026 (comissão 01/09/2026; previsão 200 + 500 CR); último concurso em 2005; CF art. 144 §8º; Lei 13.022/2014; STF ADPF 995 (2023).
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
const SERIE = `<div class="w" style="top:104px;display:flex;gap:12px;align-items:center"><span class="mono" style="background:#E3192B;font-size:22px;padding:6px 12px;border-radius:4px">CONCURSO EM 1 MINUTO</span><span class="mono gray" style="font-size:22px">EP. 01</span></div>`;
const MARCA = `<div style="position:absolute;left:0;right:0;bottom:46px;text-align:center"><span class="mono" style="font-size:22px;color:rgba(255,255,255,.62);background:rgba(14,14,17,.55);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:6px 16px">@operacaoaprovacaoconcursos</span></div>`;
const P = (inner, n) => page(`${SERIE}${inner}${MARCA}${n ? `<div class="pg">${n}/07</div>` : ""}`);
const lbl = (t) => `<div class="w mono red" style="top:104px;font-size:28px">${t}</div>`;

const SLIDES = [
  P(`<div class="w" style="top:200px"><h1 style="font-size:96px">GCM Goiânia:<br><span class="hit">20+ anos</span><br>sem concurso</h1></div>
    <div class="w" style="top:640px;font-weight:800;font-size:46px;line-height:1.25">O que já se sabe sobre o novo concurso<br><span class="red">e por onde começar agora.</span></div>
    <div class="w" style="top:900px;display:flex;gap:12px">${["GCM", "GOIÂNIA", "GUARDA CIVIL"].map((t) => `<span class="mono" style="font-size:30px;border:3px solid #E3192B;border-radius:8px;padding:10px 18px">${t}</span>`).join("")}</div>
    <div class="w mono" style="top:1150px;font-size:30px">ARRASTA E SALVA →</div>`),
  P(`<div class="w" style="top:190px"><h1 style="font-size:84px">A linha do <span class="hit">tempo</span></h1></div>
    <div class="w" style="top:430px">
      <div class="card"><b>2005</b><span>Último concurso da Guarda Civil Metropolitana de Goiânia.</span></div>
      <div class="card" style="border-left-color:#3a3a44"><b style="color:#A7A7AD">2006 → 2025</b><span>Mais de 20 anos sem novo concurso.</span></div>
      <div class="card"><b>1º/09/2026</b><span>Prefeitura forma a comissão do novo concurso.</span></div></div>`, "02"),
  P(`<div class="w" style="top:190px"><h1 style="font-size:84px">Vagas <span class="hit">previstas</span></h1></div>
    <div class="w" style="top:380px;text-align:center"><div class="big" style="font-size:240px;font-style:normal;color:#fff">700</div></div>
    <div class="w" style="top:690px;display:grid;grid-template-columns:2fr 5fr;gap:12px">
      <div class="card" style="margin:0;text-align:center"><div class="big">200</div><span>imediatas</span></div>
      <div class="card" style="margin:0;text-align:center;border-left-color:#6b6b75"><div class="big" style="color:#fff">500</div><span>cadastro reserva</span></div></div>
    <div class="w" style="top:1010px;font-weight:700;font-size:32px;line-height:1.35">⚠️ É a previsão divulgada. <span class="red">O número oficial só vem no edital.</span></div>`, "03"),
  P(`<div class="w" style="top:190px"><h1 style="font-size:84px">O que ainda <span class="hit">falta</span></h1></div>
    <div class="w" style="top:410px">${["Edital", "Banca organizadora", "Requisitos oficiais", "Salário e datas"].map((t) => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;border-left-color:#6b6b75"><b style="font-size:42px">${t}</b><span class="mono" style="margin:0;font-size:24px">A CONFIRMAR</span></div>`).join("")}</div>
    <div class="w" style="top:1060px;font-weight:800;font-size:38px;line-height:1.3">Quem espera o edital pra começar <span class="red">já começa atrasado.</span></div>`, "04"),
  P(`<div class="w" style="top:190px"><h1 style="font-size:80px">Por onde <span class="hit">começar</span></h1></div>
    <div class="w" style="top:380px">${[["1", "Estatuto Geral das Guardas", "Lei 13.022/2014: princípios e competências."], ["2", "Constituição", "Art. 144 (segurança pública) e direitos fundamentais."], ["3", "Direito Administrativo", "Atos, poderes e agentes públicos."], ["4", "Português", "Interpretação de texto, toda semana."]].map(([n, t, x]) => `<div class="card" style="display:flex;gap:22px;align-items:center"><div class="big" style="font-size:64px;width:60px;flex:none">${n}</div><div><b style="font-size:40px">${t}</b><span style="font-size:28px">${x}</span></div></div>`).join("")}</div>
    <div class="w mono gray" style="top:1210px;font-size:22px">Base comum dos concursos de guarda municipal. Ajuste quando o edital sair.</div>`, "05"),
  P(`<div class="w" style="top:190px"><h1 style="font-size:80px">🔥 Assunto <span class="hit">quente</span></h1></div>
    <div class="w" style="top:390px">
      <div class="law" style="border-radius:12px"><div class="mono red" style="font-size:24px;margin-bottom:10px">CF · ART. 144, § 8º</div><div style="font-weight:600;font-size:36px;line-height:1.4">"Os Municípios poderão constituir guardas municipais destinadas à proteção de seus bens, serviços e instalações, conforme dispuser a lei."</div></div>
      <div class="card" style="margin-top:22px"><b style="font-size:40px">STF · ADPF 995 (2023)</b><span>Decidiu que as guardas municipais integram o Sistema de Segurança Pública.</span></div></div>
    <div class="w" style="top:1020px;font-weight:800;font-size:36px;line-height:1.35">Por que importa: <span class="red">o papel da guarda na segurança pública</span> é tema clássico de prova.</div>`, "06"),
  P(`<div style="position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center"><img src="${SELO}" style="width:150px"></div>
    <div class="w" style="top:350px;text-align:center"><h1 style="font-size:92px">Missão<br><span class="hit">GCM Goiânia</span></h1></div>
    <div class="w" style="top:590px;text-align:center;font-weight:800;font-size:38px;line-height:1.45">Grupo de estudos gratuito no WhatsApp:<br>Questão do Dia, gabarito comentado<br>e notícias só com fonte oficial.</div>
    <div class="w btn" style="top:860px;height:130px;font-size:60px">COMENTE "GCM"</div>
    <div class="w mono" style="top:1020px;text-align:center;font-size:30px">ou entre pelo link da bio 👆</div>
    <div class="w disc" style="top:1200px;text-align:center">Conteúdo educativo, sem vínculo com a Prefeitura de Goiânia, a GCM ou bancas. Não garantimos aprovação.</div>`, "07"),
];
const out = path.join(ROOT, "gcm-goiania");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [i, html] of SLIDES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `gcm-${String(i + 1).padStart(2, "0")}.png`) });
}
await browser.close();
console.log(`${SLIDES.length} slides em gcm-goiania/`);
