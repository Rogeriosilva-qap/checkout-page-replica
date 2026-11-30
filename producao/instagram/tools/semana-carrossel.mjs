// Carrossel "Sua semana de estudo em 7 dias (pra quem trabalha)" (7 slides, 1080×1350) com marca d'água.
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
const P = (inner, n) => page(`${inner}${MARCA}${n ? `<div class="pg">${n}/07</div>` : ""}`);
const lbl = (t) => `<div class="w mono red" style="top:104px;font-size:28px">${t}</div>`;

const DIA = (d, t, x, cor = "#E3192B") => `<div class="card" style="display:flex;gap:20px;align-items:center;border-left-color:${cor};padding:16px 22px;margin-bottom:11px"><div class="mono" style="font-size:28px;width:84px;flex:none;color:${cor}">${d}</div><div><b style="font-size:34px">${t}</b><span style="font-size:25px;margin-top:2px">${x}</span></div></div>`;
const SLIDES = [
  P(`${lbl("// PLANO DE ESTUDO · CONCURSO POLICIAL")}
    <div class="w" style="top:180px"><h1 style="font-size:84px">Trabalha e estuda<br>pra concurso?</h1></div>
    <div class="w" style="top:430px"><h1 style="font-size:120px"><span class="hit">Sua semana</span><br>em 7 dias</h1></div>
    <div class="w" style="top:800px;font-weight:800;font-size:44px;line-height:1.3">Com <span class="red">1h30 por dia</span>.<br>Sem virar a noite, sem culpa.</div>
    <div class="w" style="top:1010px;display:flex;gap:12px">${["PM", "PC", "GCM", "PRF"].map((t) => `<span class="mono" style="font-size:30px;border:3px solid #E3192B;border-radius:8px;padding:10px 18px">${t}</span>`).join("")}</div>
    <div class="w mono" style="top:1150px;font-size:30px">SALVA E COMEÇA HOJE →</div>`),
  P(`${lbl("// A REGRA")}
    <div class="w" style="top:160px"><h1 style="font-size:84px">3 blocos,<br><span class="hit">90 minutos</span></h1></div>
    <div class="w" style="top:450px">
      <div class="card"><b>1 · Teoria curta · 30 min</b><span>Um assunto só. Resumo ou lei seca, nada de ler 40 páginas.</span></div>
      <div class="card"><b>2 · Questões da banca · 40 min</b><span>Do mesmo assunto, no estilo da sua banca. É aqui que você aprende.</span></div>
      <div class="card"><b>3 · Revisão dos erros · 20 min</b><span>Anote cada erro: o que marcou, o certo e por que errou.</span></div></div>`, "02"),
  P(`${lbl("// ANTES DE COMEÇAR")}
    <div class="w" style="top:160px"><h1 style="font-size:76px">Escolha suas<br><span class="hit">3 matérias-chave</span></h1></div>
    <div class="w" style="top:420px;font-weight:700;font-size:36px;line-height:1.4">Abra o edital e veja quais matérias têm <b class="red">mais questões ou peso maior</b>. Elas ganham mais dias na semana.</div>
    <div class="w" style="top:640px">
      <div class="card"><b>PM SP (Vunesp)</b><span>Português (20) e Matemática (15): 35 das 60 questões.</span></div>
      <div class="card"><b>PMGO (último edital, AOCP)</b><span>Matérias de Direito com peso 2: 70 dos 85 pontos.</span></div></div>
    <div class="w mono gray" style="top:1110px;font-size:22px">Sem edital ainda? Use o último como base.</div>`, "03"),
  P(`${lbl("// A SEMANA")}
    <div class="w" style="top:150px"><h1 style="font-size:76px">Segunda a <span class="hit">domingo</span></h1></div>
    <div class="w" style="top:290px">
      ${DIA("SEG", "Matéria-chave 1", "3 blocos de 30 + 40 + 20 min")}
      ${DIA("TER", "Matéria-chave 2", "3 blocos + revisão de 24h da segunda")}
      ${DIA("QUA", "Matéria-chave 1", "assunto novo + revisão de 24h")}
      ${DIA("QUI", "Matéria-chave 3", "3 blocos + revisão de 24h")}
      ${DIA("SEX", "Lei seca + revisão", "revisão de 7 dias dos erros da semana", "#A7A7AD")}
      ${DIA("SÁB", "Bloco longo · 2h", "questões misturadas de todas as matérias", "#A7A7AD")}
      ${DIA("DOM", "Simulado + análise", "prova cronometrada e onde perdeu ponto", "#D4A63A")}</div>`, "04"),
  P(`${lbl("// O DOMINGO QUE MUDA TUDO")}
    <div class="w" style="top:160px"><h1 style="font-size:84px">Simulado +<br><span class="hit">análise</span></h1></div>
    <div class="w" style="top:450px">
      <div class="card"><b>1 · Faça cronometrado</b><span>Como no dia da prova, sem consultar nada.</span></div>
      <div class="card"><b>2 · Veja a nota por matéria</b><span>Onde você está perdendo ponto de verdade?</span></div>
      <div class="card"><b>3 · Ajuste a próxima semana</b><span>A matéria mais fraca ganha um dia a mais.</span></div></div>`, "05"),
  P(`${lbl("// PRA NÃO ESQUECER")}
    <div class="w" style="top:160px"><h1 style="font-size:96px">24h · 7 dias<br><span class="hit">· 30 dias</span></h1></div>
    <div class="w" style="top:470px;font-weight:700;font-size:38px;line-height:1.4">Todo assunto estudado volta <b class="red">3 vezes</b>: no dia seguinte, uma semana depois e um mês depois.</div>
    <div class="w" style="top:690px">
      <div class="card"><b>Revisar ≠ reler</b><span>Revise fazendo 5 a 10 questões do assunto. Reler dá falsa sensação de que sabe.</span></div>
      <div class="card"><b>Marque no calendário</b><span>Terminou o estudo? Já agende as 3 revisões.</span></div></div>`, "06"),
  P(`<div style="position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center"><img src="${SELO}" style="width:150px"></div>
    <div class="w" style="top:290px;text-align:center"><h1 style="font-size:84px">Salva e manda<br>pra quem <span class="hit">estuda<br>com você</span></h1></div>
    <div class="w" style="top:620px">
      <div class="card" style="text-align:center;border-left-color:#E3192B"><b>📚 Questão do Dia grátis</b><span>Nos grupos de estudo do seu concurso: link na bio 👆</span></div>
      <div class="card" style="text-align:center;border-left-color:#D4A63A"><b>🎯 Simulado do domingo</b><span>Na plataforma Operação Aprovação, com correção na hora e nota por matéria. O 1º é grátis.</span></div></div>
    <div class="w disc" style="top:1190px;text-align:center">Conteúdo educativo. Não garantimos aprovação.</div>`, "07"),
];
const out = path.join(ROOT, "semana-7-dias");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [i, html] of SLIDES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `semana-${String(i + 1).padStart(2, "0")}.png`) });
}
await browser.close();
console.log(`${SLIDES.length} slides em semana-7-dias/`);
