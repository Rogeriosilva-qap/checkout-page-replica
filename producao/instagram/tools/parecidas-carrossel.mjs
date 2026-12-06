// Carrossel "6 palavras que derrubam concurseiro da polícia" (parônimos, 9 slides 1080×1350) + 4 stories 1080×1920.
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
const MARCA = `<div style="position:absolute;left:0;right:0;bottom:46px;text-align:center"><span class="mono" style="font-size:22px;color:rgba(255,255,255,.62);background:rgba(14,14,17,.55);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:6px 16px">@operacaoaprovacaoconcursos</span></div>`;
const P = (inner, n) => page(`${inner}${MARCA}${n ? `<div class="pg">${n}/09</div>` : ""}`);
const lbl = (t) => `<div class="w mono red" style="top:104px;font-size:28px">${t}</div>`;


const PAR = (n, a, am, ae, b, bm, be, dica) => P(`${lbl(`// ${n} · NÃO CONFUNDA`)}
    <div class="w" style="top:170px">
      <div class="card" style="padding:40px 36px"><b style="font-size:96px;color:#fff">${a}</b><span style="font-size:40px;color:#fff;font-weight:700;margin-top:14px">${am}</span><span style="font-size:36px;font-style:italic;margin-top:10px">“${ae}”</span></div>
      <div class="mono gray" style="text-align:center;font-size:40px;margin:6px 0 14px">≠</div>
      <div class="card" style="padding:40px 36px;border-left-color:#A7A7AD"><b style="font-size:96px;color:#fff">${b}</b><span style="font-size:40px;color:#fff;font-weight:700;margin-top:14px">${bm}</span><span style="font-size:36px;font-style:italic;margin-top:10px">“${be}”</span></div></div>
    <div class="w" style="top:1030px"><div class="trap">💡 <b>Macete:</b> ${dica}</div></div>`, n);
const SLIDES = [
  P(`${lbl("// PORTUGUÊS · CONCURSO POLICIAL")}
    <div class="w" style="top:190px"><h1 style="font-size:150px"><span class="hit">6 palavras</span></h1></div>
    <div class="w" style="top:360px"><h1 style="font-size:92px">que derrubam<br>concurseiro<br>da polícia</h1></div>
    <div class="w" style="top:720px;display:flex;flex-wrap:wrap;gap:14px">${["flagrante × fragrante", "mandado × mandato", "infringir × infligir"].map((t) => `<span class="mono" style="font-size:32px;border:3px solid #E3192B;border-radius:8px;padding:10px 18px">${t}</span>`).join("")}</div>
    <div class="w" style="top:1000px;font-weight:800;font-size:44px;line-height:1.25">Parecem iguais. <span class="red">Não são.</span><br>E a banca sabe disso.</div>
    <div class="w mono" style="top:1170px;font-size:30px">SALVA E ARRASTA →</div>`),
  PAR("02", "FLAGRANTE", "evidente; no momento do crime", "Foi preso em flagrante.", "FRAGRANTE", "perfumado, cheiroso", "O perfume é fragrante.", "f<b>L</b>agrante = f<b>L</b>agrou o crime · f<b>R</b>agrante = f<b>R</b>agrância (perfume)."),
  PAR("03", "MANDADO", "ordem por escrito de uma autoridade", "O juiz expediu o mandado de prisão.", "MANDATO", "período de um cargo; procuração", "O mandato do prefeito é de 4 anos.", "manda<b>DO</b> = or<b>D</b>em · manda<b>TO</b> = <b>T</b>empo no cargo."),
  PAR("04", "INFRINGIR", "violar, desrespeitar (lei, regra)", "O motorista infringiu o código.", "INFLIGIR", "aplicar (pena, castigo)", "O juiz infligiu a pena ao réu.", "inf<b>R</b>ingir = <b>R</b>omper a regra · inf<b>L</b>igir = ap<b>L</b>icar a pena."),
  PAR("05", "IMINENTE", "prestes a acontecer", "O perigo era iminente.", "EMINENTE", "ilustre, elevado", "Um eminente jurista.", "<b>I</b>minente = <b>I</b>mediato · <b>E</b>minente = <b>E</b>levado."),
  PAR("06", "TRÁFICO", "comércio ilegal", "Tráfico de drogas.", "TRÁFEGO", "trânsito, fluxo de veículos", "O tráfego na rodovia está intenso.", "tráfi<b>C</b>o = <b>C</b>omércio ilegal · tráfe<b>G</b>o = fluxo de veículos."),
  PAR("07", "DISCRIMINAR", "distinguir; tratar com preconceito", "Discriminar alguém pela cor é crime.", "DESCRIMINAR", "deixar de considerar crime; inocentar", "Descriminar uma conduta.", "<b>DIS</b>criminar = <b>DIS</b>tinguir · <b>DES</b>criminar = <b>DES</b>fazer o crime."),
  P(`${lbl("// TESTE RÁPIDO")}
    <div class="w" style="top:170px"><h1 style="font-size:96px">Agora é <span class="hit">com você</span></h1></div>
    <div class="w" style="top:420px">
      <div class="card"><b>1 · O juiz expediu o _______ de prisão.</b><span>mandado ou mandato?</span></div>
      <div class="card"><b>2 · Ele foi preso em _______.</b><span>flagrante ou fragrante?</span></div>
      <div class="card"><b>3 · O condutor _______ a lei de trânsito.</b><span>infringiu ou infligiu?</span></div></div>
    <div class="w" style="top:1080px;font-weight:900;font-size:56px">Comenta as 3 respostas 👇</div>`, "08"),
  P(`<div style="position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center"><img src="${SELO}" style="width:150px"></div>
    <div class="w" style="top:290px;text-align:center"><h1 style="font-size:84px">Salva pra revisar<br>e <span class="hit">segue pra mais</span></h1></div>
    <div class="w" style="top:600px">
      <div class="card" style="text-align:center"><b>⏱️ Quiz toda semana</b><span>Português e legislação pra concurso policial, aqui no perfil.</span></div>
      <div class="card" style="text-align:center"><b>🎯 Simulados no padrão da prova</b><span>Operação Aprovação: 1 simulado por mês grátis, sem cartão. Link na bio 👆</span></div></div>
    <div class="w disc" style="top:1190px;text-align:center">Conteúdo educativo. Não garantimos aprovação.</div>`, "09"),
];
const out = path.join(ROOT, "carrossel-parecidas");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [i, html] of SLIDES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `parecidas-${String(i + 1).padStart(2, "0")}.png`) });
}
// ---------------- stories 1080×1920 ----------------
const SH = 1920;
const story = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS.replace(`height:${H}px`, `height:${SH}px`)}</style></head>
<body><div class="top"></div>${inner}<div style="position:absolute;left:0;right:0;bottom:150px;text-align:center"><span class="mono" style="font-size:26px;color:rgba(255,255,255,.62)">@operacaoaprovacaoconcursos</span></div></body></html>`;
// espaço livre para o sticker (sem moldura, para não aparecer em volta do sticker)
const VAGA = () => "";
const STORIES = [
  story(`<div class="w mono red" style="top:300px;font-size:32px">// OBRIGADO</div>
    <div class="w" style="top:370px"><h1 style="font-size:230px"><span class="hit">1.100</span></h1></div>
    <div class="w" style="top:640px"><h1 style="font-size:96px">concurseiros<br>no perfil 🙏</h1></div>
    <div class="w" style="top:930px;font-weight:700;font-size:46px;line-height:1.35">Se você chegou pelo <span class="red">quiz</span>, seja bem-vindo!<br>Aqui tem quiz, questões e simulados pra concurso policial.</div>
    ${VAGA("ESPAÇO PRO STICKER<br>DE REAÇÃO / EMOJI 🔥", 1300, 220)}`),
  story(`<div class="w mono red" style="top:300px;font-size:32px">// TESTE RÁPIDO · PORTUGUÊS</div>
    <div class="w" style="top:380px"><h1 style="font-size:100px">O juiz expediu o<br><span class="hit">_______</span> de prisão.</h1></div>
    ${VAGA("ESPAÇO PRO STICKER DE TESTE<br>A) mandado ✓ · B) mandato", 760, 420)}
    <div class="w" style="top:1260px;font-weight:700;font-size:44px;line-height:1.35">A resposta e mais 5 palavras que confundem estão no <span class="red">post novo do feed</span> 👇</div>`),
  story(`<div class="w mono red" style="top:300px;font-size:32px">// VOCÊ ESCOLHE</div>
    <div class="w" style="top:380px"><h1 style="font-size:104px">Qual matéria no<br><span class="hit">próximo quiz?</span></h1></div>
    ${VAGA("ESPAÇO PRO STICKER DE ENQUETE<br>Português · Direito · Legislação", 800, 420)}`),
  story(`<div class="w mono red" style="top:300px;font-size:32px">// TREINO DE VERDADE</div>
    <div class="w" style="top:380px"><h1 style="font-size:104px">Quiz é aquecimento.<br><span class="hit">Simulado é treino.</span></h1></div>
    <div class="w" style="top:820px;font-weight:700;font-size:48px;line-height:1.35">Simulado no padrão da prova, com correção e desempenho por matéria.<br><span class="red">1 por mês grátis, sem cartão.</span></div>
    ${VAGA("ESPAÇO PRO STICKER DE LINK<br>(link da plataforma)", 1200, 220)}`),
];
const outS = path.join(ROOT, "stories-07-12");
fs.mkdirSync(outS, { recursive: true });
await pg.setViewportSize({ width: W, height: SH });
for (const [i, html] of STORIES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(outS, `story-${String(i + 1).padStart(2, "0")}.png`) });
}
await browser.close();
console.log(`${SLIDES.length} slides em carrossel-parecidas/ e ${STORIES.length} stories em stories-07-12/`);
