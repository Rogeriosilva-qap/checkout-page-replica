// Matemática do zero (11/12): carrossel 1080×1350 (9 slides) + stories 1080×1920 (4). Base: consenso de professores de concursos
// (ordem da base) + pesquisa: exemplo resolvido/recuperação, estudo espaçado, prática intercalada (Rohrer, Dedrick & Burgess 2014:
// 72% x 38%), escrita expressiva antes da prova (Ramirez & Beilock, Science 2011).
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
const SPACE = (t, h = 230) => `<div style="height:${h}px;border:4px dashed rgba(255,255,255,.3);border-radius:22px;display:flex;align-items:center;justify-content:center" class="mono"><span style="font-size:24px;color:rgba(255,255,255,.4)">${t}</span></div>`;
const T = (n) => `<div class="pg">${n}/9</div>`;
const K = (n) => `<div class="w mono red" style="top:110px;font-size:26px">// ${n}</div>`;
const DEG = ["Tabuada + 4 operações", "Frações", "Porcentagem", "Razão e proporção", "Regra de três", "Equação do 1º grau"];
const escada = (top, h, gap, fs) => DEG.map((t, i) => `<div style="position:absolute;left:${80 + i * 36}px;right:80px;top:${top - i * (h + gap)}px;height:${h}px;background:${i === 5 ? "#E3192B" : "#16161B"};border:3px solid #E3192B;border-radius:10px;display:flex;align-items:center;gap:16px;padding:0 22px"><span class="mono" style="font-size:${fs - 10}px;color:${i === 5 ? "#fff" : "#E3192B"}">0${i + 1}</span><b style="font-weight:900;font-size:${fs}px;text-transform:uppercase;letter-spacing:-1px">${t}</b></div>`).join("");
const CARROSSEL = [
  ["01-capa", page(`${K("MATEMÁTICA DO ZERO · PRA CONCURSO")}
    <h1 class="w" style="top:190px;font-size:118px">Trava em<br><span class="hit">matemática?</span></h1>
    <div class="w" style="top:470px;font-weight:800;font-size:46px;line-height:1.25">😩 Monta a <span class="red">base</span> antes de abrir o edital</div>
    ${escada(1130, 70, 12, 30)}
    <div class="mono gray" style="position:absolute;right:96px;bottom:70px;font-size:26px">ARRASTA ➡️</div>`)],
  ["02-problema", page(`${K("PRIMEIRO, ENTENDA")}${T(2)}
    <h1 class="w" style="top:190px;font-size:84px">O problema quase<br>nunca é <span class="hit">você</span></h1>
    <div class="w" style="top:440px;font-weight:700;font-size:44px;line-height:1.4">Matemática é <b class="red">acumulativa</b>: um assunto depende do outro.<br><br>Se ficou um buraco lá atrás (fração, tabuada…), tudo que vem depois parece impossível.</div>
    <div class="w trap" style="top:1010px">Por isso pular direto pro edital costuma dar errado: <b>primeiro a base</b>.</div>`)],
  ["03-escada", page(`${K("A ESCADA DA BASE")}${T(3)}
    <h1 class="w" style="top:180px;font-size:84px">Sobe nessa <span class="hit">ordem</span></h1>
    ${escada(1080, 120, 18, 44)}
    <div class="w" style="top:300px;text-align:right"><span style="display:inline-block;font-weight:900;font-size:40px;border:3px solid #22B35E;background:rgba(34,179,94,.15);border-radius:10px;padding:8px 18px">🎯 aí sim: edital</span></div>
    <div class="w disc" style="top:1225px">Porcentagem é fração · regra de três é proporção · pulou degrau, trava</div>`)],
  ["04-metodo1", page(`${K("COMO ESTUDAR · 1/4")}${T(4)}
    <h1 class="w" style="top:180px;font-size:92px">Vê resolvido,<br><span class="hit">refaz sem olhar</span></h1>
    <div style="position:absolute;left:80px;top:500px;width:440px;height:430px;background:#F7F5F0;color:#15151A;border-radius:14px;padding:26px"><div class="mono red" style="font-size:22px">EXEMPLO RESOLVIDO</div><div style="font-weight:900;font-size:40px;margin-top:12px">20% de 150</div><div style="font-weight:600;font-size:36px;margin-top:12px;line-height:1.45">= 20/100 × 150<br>= 0,2 × 150<br>= <b style="color:#E3192B">30</b></div></div>
    <div style="position:absolute;left:560px;top:500px;width:440px;height:430px;background:#16161B;border:3px dashed #E3192B;border-radius:14px;padding:26px"><div class="mono red" style="font-size:22px">AGORA SEM OLHAR</div><div style="font-weight:900;font-size:40px;margin-top:12px">30% de 200</div><div style="font-weight:600;font-size:36px;margin-top:12px">= ? 🤔</div><div class="gray" style="position:absolute;bottom:26px;font-weight:700;font-size:28px">(resposta: 60)</div></div>
    <div class="w" style="top:990px;font-weight:700;font-size:38px;line-height:1.35">Tentar lembrar sozinho fixa muito mais do que só reler a resolução 🧠</div>`)],
  ["05-metodo2", page(`${K("COMO ESTUDAR · 2/4")}${T(5)}
    <h1 class="w" style="top:180px;font-size:100px">Pouco,<br><span class="hit">todo dia</span></h1>
    <div class="w" style="top:520px;display:flex;align-items:flex-end;gap:14px;height:200px">${["S","T","Q","Q","S","S","D"].map((d) => `<div style="flex:1;text-align:center"><div style="height:120px;background:#E3192B;border-radius:8px"></div><div class="mono" style="font-size:26px;margin-top:10px">${d}</div></div>`).join("")}</div>
    <div class="w" style="top:790px;font-weight:900;font-size:54px;line-height:1.15">✅ 20 min por dia<br><span class="gray" style="font-size:44px">rende mais que</span><br><span class="gray">❌ 3 h só no domingo</span></div>
    <div class="w disc" style="top:1180px">Estudo espaçado: revisar em dias diferentes ajuda a memória a guardar</div>`)],
  ["06-metodo3", page(`${K("COMO ESTUDAR · 3/4")}${T(6)}
    <h1 class="w" style="top:180px;font-size:100px">Mistura os<br><span class="hit">tipos</span> 🔀</h1>
    <div class="w" style="top:480px;font-weight:700;font-size:42px;line-height:1.38">Depois de aprender cada assunto, treina com questões <b class="red">misturadas</b> (%, fração, regra de três…), como vem na prova.</div>
    <div class="w law" style="top:800px;border-radius:12px"><div class="big">72% × 38%</div><div style="font-weight:700;font-size:34px;margin-top:12px;line-height:1.35">Num estudo com alunos, quem treinou misturado acertou 72% na prova; quem treinou um tipo por vez, 38%.</div></div>
    <div class="w disc" style="top:1220px">Rohrer, Dedrick &amp; Burgess (2014) · prática intercalada</div>`)],
  ["07-metodo4", page(`${K("COMO ESTUDAR · 4/4")}${T(7)}
    <h1 class="w" style="top:180px;font-size:100px">Branco de<br><span class="hit">nervoso?</span> 😰</h1>
    <div style="position:absolute;left:80px;right:80px;top:500px;height:300px;background:#F7F5F0;color:#15151A;border-radius:14px;padding:28px 32px;background-image:repeating-linear-gradient(transparent 0 56px,#D9D4C8 56px 58px)"><div class="mono red" style="font-size:22px">2 MIN ANTES DO SIMULADO ⏱️</div><div style="font-weight:600;font-size:40px;margin-top:22px;line-height:1.4">"Tenho medo de travar na regra de três..."</div></div>
    <div class="w" style="top:850px;font-weight:700;font-size:40px;line-height:1.38">Escreve o que te preocupa antes de começar. Numa pesquisa, isso ajudou alunos ansiosos a irem melhor na prova ✍️</div>
    <div class="w disc" style="top:1210px">Ramirez &amp; Beilock, Science (2011). Outros estudos tiveram resultados mistos: vale testar e ver se funciona pra você.</div>`)],
  ["08-plano", page(`${K("SEU PLANO")}${T(8)}
    <h1 class="w" style="top:180px;font-size:96px">Começa <span class="hit">hoje</span> 💪</h1>
    <div class="w" style="top:400px">
      <div class="card"><b>20 min por dia</b><span>Exemplo resolvido → 5 questões sem olhar</span></div>
      <div class="card"><b>1 degrau por vez</b><span>Só sobe quando acertar a maioria sem consultar</span></div>
      <div class="card"><b>1 dia na semana: tudo misturado</b><span>Questões dos degraus que você já passou</span></div>
      <div class="card"><b>Errou? Anota o porquê</b><span>O erro mostra qual degrau ainda está fraco</span></div>
    </div>`)],
  ["09-cta", page(`<div style="position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center"><img src="${SELO}" style="width:200px"></div>
    <h1 class="w" style="top:420px;font-size:100px;text-align:center">Salva e começa<br>pelo <span class="hit">degrau 1</span></h1>
    <div class="w" style="top:700px;text-align:center;font-weight:700;font-size:42px;line-height:1.35">📌 Salva pra seguir o passo a passo<br>📲 Manda pra quem odeia matemática</div>
    <div class="btn" style="position:absolute;left:140px;right:140px;top:920px;height:140px;font-size:50px">QUESTÕES · LINK NA BIO 👆</div>
    <div class="w mono gray" style="top:1100px;text-align:center;font-size:24px">Comece pelo plano gratuito · @operacaoaprovacaoconcursos</div>`)],
];
const STORIES = [
  ["1-enquete", story(`${BD("SEXTA · 11/12 · ENQUETE")}${C(`
    <h1 style="font-size:110px">Matemática<br><span class="hit">te trava?</span> 😩</h1>
    <div class="txt">Sem vergonha, a maioria trava 😅<br>Vota aí 👇</div>
    ${SPACE("ENQUETE: SIM / UM POUCO / AMO")}`)}`)],
  ["2-teste", story(`${BD("TESTE RÁPIDO")}${C(`
    <h1 style="font-size:130px">30% de<br><span class="hit">200</span> = ? 🤔</h1>
    <div class="txt">Sem calculadora, hein! 😏</div>
    ${SPACE("FIGURINHA DE QUIZ: 40 · 60 · 66 · 70", 220)}
    <div class="dica">Resposta e truque no próximo story 👀</div>`)}`)],
  ["3-resposta", story(`${BD("RESPOSTA")}${C(`
    <h1 style="font-size:150px"><span style="color:#22B35E">✓</span> <span class="hit">60</span></h1>
    <div class="txt">Truque: acha os <b>10%</b> (é só tirar um zero: 200 → <b>20</b>)<br>e multiplica: 30% = 3 × 20 = <b class="red">60</b> 💡</div>
    <div class="card" style="margin:0"><b>🧱 Trava em matemática?</b><span>Vídeo novo no feed: a escada da base antes do edital</span></div>
    <div class="btn" style="height:140px;font-size:54px">VÊ NO FEED 👆</div>`)}`)],
  ["4-caixinha", story(`${BD("CAIXINHA")}${C(`
    <h1 style="font-size:104px">Qual conta<br><span class="hit">mais te trava?</span> 🧮</h1>
    <div class="txt">Fração? Porcentagem? Regra de três? Manda aqui 👇 As mais pedidas viram vídeo 📚</div>
    ${SPACE("CAIXINHA DE PERGUNTAS AQUI", 260)}`)}`)],
];
const browser = await chromium.launch();
const out1 = path.join(ROOT, "carrossel-base-matematica");
const out2 = path.join(ROOT, "stories-11-12");
fs.mkdirSync(out1, { recursive: true });
fs.mkdirSync(out2, { recursive: true });
let pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [nome, html] of CARROSSEL) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out1, `${nome}.png`) });
}
pg = await browser.newPage({ viewport: { width: W, height: SH } });
for (const [nome, html] of STORIES) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out2, `story-${nome}.png`) });
}
await browser.close();
console.log("ok");
