// Carrossel "Prova e confiança": QUEM TREINA COM ESTRATÉGIA, EVOLUI. 1080x1350, paleta do perfil.
// Depoimentos: só reais e autorizados, só primeiro nome. O slide 4 entra quando DEPOIMENTO_1 for preenchido.
// Uso: node tools/carrossel-prova-confianca.mjs → carrossel-prova-confianca/NN-*.png
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets", f)).toString("base64");
const SELO = b64("selo.png");
const DESEMPENHO = b64("plataforma-desempenho.png"); // conta de teste, painel "Meu desempenho" em /questoes
const HANDLE = "@operacaoaprovacaoconcursos";

// Depoimento real 1: preencher com o texto fiel (pode cortar com […]) e o primeiro nome, só depois da autorização.
const DEPOIMENTO_1 = null; // ex.: { nome: "Fulano", rotulo: "Aluno – concurseiro", texto: "…", destaque: "trecho" }
// Depoimento real 2 (Direct): Tiago. Publicar só depois da autorização dele.
const DEPOIMENTO_2 = {
  nome: "Tiago",
  rotulo: "Aluno – concurseiro",
  texto: "Gostaria de **parabenizar e agradecer** a vocês pela iniciativa, pelo trabalho e pela dedicação na construção dessa plataforma. É muito bom ver um projeto que busca **ajudar os candidatos a se prepararem melhor** para os concursos públicos. […] Sucesso no projeto e obrigado pelo excelente trabalho!",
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
.hl{background:#E3192B;color:#fff;padding:0 6px;border-radius:4px;font-weight:800;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.chat{background:#16161B;border:2px solid #2A2A32;border-radius:28px;padding:28px 30px 32px;box-shadow:0 30px 90px rgba(0,0,0,.6)}
.cab{display:flex;align-items:center;gap:20px;padding-bottom:20px;border-bottom:2px solid #2A2A32}
.av{width:80px;height:80px;border-radius:40px;background:#2A2A32;border:3px solid #E3192B;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px}
.balao{background:#24242B;border-radius:8px 26px 26px 26px;padding:22px 28px;font-size:38px;line-height:1.38;font-weight:500;margin-top:24px}
.passo{display:flex;align-items:center;gap:28px;background:#16161B;border:3px solid #2A2A32;border-radius:14px;padding:26px 30px;margin-bottom:22px}
.passo .n{width:84px;height:84px;flex:none;border-radius:42px;background:#E3192B;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:46px}
.passo .t{font-weight:900;font-size:44px;text-transform:uppercase;letter-spacing:-1px;line-height:1}
.passo .s{font-size:28px;color:#A7A7AD;margin-top:8px;font-weight:600}
.pg{position:absolute;right:80px;top:104px;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:24px;color:#A7A7AD}
.foot{position:absolute;left:0;right:0;bottom:58px;text-align:center}
.arr{position:absolute;right:80px;bottom:110px;font-weight:800;font-size:30px}`;

const page = (inner, pg, { arrasta = true } = {}) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="top"></div><div class="c tl"></div><div class="c tr"></div><div class="c br"></div><div class="c bl"></div>
<img src="${SELO}" style="position:absolute;left:80px;top:86px;width:96px">${pg ? `<div class="pg">${pg}</div>` : ""}${inner}
${arrasta ? `<div class="arr">arrasta ➡️</div>` : ""}<div class="foot mono gray" style="font-size:24px">${HANDLE}</div></body></html>`;

const destaca = (t) => t.replace(/\*\*(.+?)\*\*/g, '<span class="hl">$1</span>');
const depo = (d, pg, tag) => page(`
<div class="mono red" style="position:absolute;left:200px;top:118px;font-size:26px">// ${tag}</div>
<div class="w" style="top:250px"><h1 style="font-size:84px">Quem usa, <span class="hit">fala</span> 💬</h1></div>
<div class="w chat" style="top:400px">
  <div class="cab"><div class="av">${d.nome[0]}</div><div><div style="font-weight:800;font-size:42px">${d.nome}</div>
  <div class="mono gray" style="font-size:22px;letter-spacing:2px;text-transform:uppercase">${d.rotulo}</div></div>
  <div class="mono gray" style="margin-left:auto;font-size:22px">📩 DIRECT</div></div>
  <div class="balao">${destaca(d.texto)}</div>
</div>`, pg);

const SLIDES = [
  ["00-capa", (pg) => page(`
<div class="mono red" style="position:absolute;right:80px;top:110px;font-size:26px">// PROVA E CONFIANÇA</div>
<div class="w" style="top:330px"><h1 style="font-size:138px">Quem treina<br>com <span class="hit">estratégia,</span><br>evolui. 📈</h1></div>
<div class="w" style="top:900px;font-size:38px;font-weight:700;line-height:1.35">Estudar muito não basta. <span class="red">Treinar certo</span> faz a diferença. 🎯</div>`, pg)],
  ["01-direcao", (pg) => page(`
<div class="w" style="top:330px;font-size:150px;line-height:1">🧭</div>
<div class="w" style="top:530px"><h1 style="font-size:104px">Não é falta<br>de estudo.</h1><h1 style="font-size:104px;margin-top:26px"><span class="hit">É falta<br>de direção.</span></h1></div>`, pg)],
  ["02-problema", (pg) => page(`
<div class="mono red" style="position:absolute;left:200px;top:118px;font-size:26px">// O PROBLEMA</div>
<div class="w" style="top:250px"><h1 style="font-size:84px">Questão <span class="hit">solta</span> 🎲</h1></div>
<div class="w" style="top:380px;font-size:40px;font-weight:600;line-height:1.4">Você faz questões soltas, acerta umas, erra outras… e não sabe:</div>
<div class="w" style="top:560px;display:flex;gap:14px;flex-wrap:wrap">${"✓✗✓✓✗✗✓✗✓✗✓✓✗✓✗".split("").map((x) => `<span style="width:72px;height:72px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px;background:#16161B;border:3px solid ${x === "✓" ? "#2A2A32" : "#E3192B"};color:${x === "✓" ? "#fff" : "#E3192B"}">${x}</span>`).join("")}</div>
<div class="w box" style="top:800px;padding:26px 30px;font-size:42px;font-weight:800;line-height:1.35">🤔 Estou melhorando?<br>😰 Em qual matéria estou <span class="red">perdendo a vaga?</span></div>`, pg)],
  ["03-virada", (pg) => page(`
<div class="mono red" style="position:absolute;left:200px;top:118px;font-size:26px">// A VIRADA</div>
<div class="w" style="top:250px"><h1 style="font-size:72px">Simulado no<br><span class="hit">padrão da banca</span> 🎯</h1></div>
<div class="w" style="top:440px;font-size:36px;font-weight:600;line-height:1.4">Você enxerga <b>seu desempenho por matéria</b>, <b>seu ranking</b> e <span class="red" style="font-weight:800">exatamente onde perde ponto.</span></div>
<div class="w" style="top:700px;display:flex;justify-content:center"><div style="border:4px solid #2A2A32;border-radius:18px;overflow:hidden;box-shadow:0 0 0 2px rgba(227,25,43,.4),0 30px 80px rgba(0,0,0,.7)"><img src="${DESEMPENHO}" style="display:block;width:860px"></div></div>
<div class="w mono gray" style="top:1150px;font-size:20px;text-align:center">Tela real da plataforma (conta de demonstração)</div>`, pg)],
  ...(DEPOIMENTO_1 ? [["04-depoimento-1", (pg) => depo(DEPOIMENTO_1, pg, "DEPOIMENTO REAL")]] : []),
  ["05-depoimento-tiago", (pg) => depo(DEPOIMENTO_2, pg, "DEPOIMENTO REAL")],
  ["06-como-funciona", (pg) => page(`
<div class="mono red" style="position:absolute;left:200px;top:118px;font-size:26px">// COMO FUNCIONA</div>
<div class="w" style="top:250px"><h1 style="font-size:84px">Em <span class="hit">4 passos</span> 🪖</h1></div>
<div class="w" style="top:400px">
  ${[["Escolha", "concurso e banca 🏛️"], ["Faça", "o simulado ⏱️"], ["Receba", "a correção comentada 📝"], ["Treine", "seus erros 🔁"]].map(([a, b], i) => `<div class="passo"><div class="n">${i + 1}</div><div class="t" style="flex:1">${a} <span class="hit">${b.replace(/ \S+$/, "")}</span></div><div style="font-size:52px">${b.match(/\S+$/)[0]}</div></div>`).join("")}
</div>`, pg)],
  ["07-cta", (pg) => page(`
<div class="w" style="top:290px;display:flex;justify-content:center"><img src="${SELO}" style="width:260px"></div>
<div class="w" style="top:600px;text-align:center"><h1 style="font-size:120px">Comece<br><span class="hit">grátis.</span></h1></div>
<div class="w" style="top:870px;display:flex;justify-content:center"><div style="background:#E3192B;border-radius:16px;padding:26px 44px;font-weight:900;font-size:58px;text-transform:uppercase;box-shadow:0 0 60px rgba(227,25,43,.55)">💬 Comenta SIMULADO</div></div>
<div class="w" style="top:1050px;text-align:center;font-size:34px;font-weight:700;line-height:1.4">e receba o link no Direct 📩<br><span class="gray" style="font-size:28px">1 simulado por mês no plano grátis</span></div>`, pg, { arrasta: false })],
];

const out = path.join(ROOT, "carrossel-prova-confianca");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [i, [nome, fn]] of SLIDES.entries()) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  await pg.setContent(fn(i ? `${i + 1}/${SLIDES.length}` : ""), { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const bottom = await pg.evaluate(() => Math.max(...[...document.querySelectorAll(".w")].map((e) => e.getBoundingClientRect().bottom)));
  console.log(nome, "fim", Math.round(bottom));
  await pg.screenshot({ path: path.join(out, `${nome}.png`) });
  await pg.close();
}
await browser.close();
