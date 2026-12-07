// Carrossel "Começando a estudar pra GCM" (8 slides, 1080×1350) com a Trilha Recruta da plataforma.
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
const P = (inner, n) => page(`${inner}${MARCA}${n ? `<div class="pg">${n}/08</div>` : ""}`);
const lbl = (t) => `<div class="w mono red" style="top:104px;font-size:28px">${t}</div>`;



const BLOCO = (tag, cor, itens) => `<div style="margin-bottom:26px"><div class="tag" style="background:${cor}">${tag}</div><div class="law" style="border-color:${cor};font-weight:800;font-size:40px;line-height:1.35">${itens}</div></div>`;
const LEI = (n, nome, x, top = false) => `<div class="card" style="padding:18px 26px;margin-bottom:12px;${top ? "border:3px solid #E3192B;border-left:10px solid #E3192B" : ""}"><b style="font-size:38px">${n} <i style="display:inline;color:#A7A7AD;font-weight:700;font-style:normal">· ${nome}</i></b><span style="font-size:28px;margin-top:4px">${x}</span></div>`;
const PASSO = (n, t, x) => `<div style="display:flex;gap:24px;align-items:flex-start;margin-bottom:56px"><div style="flex:none;width:80px;height:80px;border-radius:50%;background:#E3192B;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px">${n}</div><div><div style="font-weight:900;font-size:52px;line-height:1.1;letter-spacing:-.5px">${t}</div><div style="font-weight:600;font-size:37px;line-height:1.3;color:#A7A7AD;margin-top:6px">${x}</div></div></div>`;
const LUZ = (cor, t, x) => `<div style="display:flex;align-items:center;gap:18px;margin-bottom:12px"><div style="width:40px;height:40px;border-radius:50%;background:${cor};flex:none"></div><div style="font-weight:800;font-size:34px">${t} <i style="color:#A7A7AD;font-weight:600;font-style:normal">${x}</i></div></div>`;
const SLIDES = [
  P(`${lbl("// GUARDA CIVIL MUNICIPAL")}
    <div class="w" style="top:180px"><h1 style="font-size:96px">Começando a<br>estudar pra</h1></div>
    <div class="w" style="top:390px"><h1 style="font-size:230px"><span class="hit">GCM?</span></h1></div>
    <div class="w" style="top:700px;font-weight:800;font-size:52px;line-height:1.25">Veja <span class="red">o que estudar</span> e<br><span class="red">por onde começar</span><br>sem se perder.</div>
    <div class="w" style="top:1060px;display:flex;gap:12px;flex-wrap:wrap">${["MATÉRIAS", "LEIS DA GUARDA", "1ª SEMANA", "MÉTODO"].map((t) => `<span class="mono" style="font-size:28px;border:3px solid #E3192B;border-radius:8px;padding:10px 16px">${t}</span>`).join("")}</div>
    <div class="w mono" style="top:1170px;font-size:30px">SALVA E ARRASTA →</div>`),
  P(`${lbl("// O QUE CAI")}
    <div class="w" style="top:160px"><h1 style="font-size:80px">Matérias de<br><span class="hit">quase toda GCM</span></h1></div>
    <div class="w" style="top:420px">
      ${BLOCO("BASE", "#E3192B", "Português · Matemática e Raciocínio Lógico · Informática")}
      ${BLOCO("DIREITO", "#E3192B", "Constitucional (art. 5º e 144) · Penal · Administrativo · Processo Penal · Direitos Humanos")}
      ${BLOCO("LEGISLAÇÃO DAS GUARDAS", "#A7A7AD", "O diferencial da GCM: no próximo slide →")}</div>
    <div class="w disc" style="top:1170px;font-size:22px">Cada GCM tem edital próprio. Confira o do seu município.</div>`, "02"),
  P(`${lbl("// O DIFERENCIAL DA GCM")}
    <div class="w" style="top:160px"><h1 style="font-size:80px">Legislação<br><span class="hit">das guardas</span></h1></div>
    <div class="w" style="top:400px">
      ${LEI("Lei 13.022/2014", "Estatuto Geral", "A lei da sua carreira: princípios, competências e efetivo. Comece por ela.", true)}
      ${LEI("Lei 13.060/2014", "Uso da força", "Instrumentos de menor potencial ofensivo.")}
      ${LEI("Lei 10.826/2003", "Desarmamento", "Porte e registro de arma de fogo.")}
      ${LEI("Lei 13.675/2018", "SUSP", "Sistema Único de Segurança Pública.")}
      ${LEI("Lei 13.869/2019", "Abuso de autoridade", "Condutas que viram crime do agente.")}</div>
    <div class="w" style="top:1140px;font-weight:700;font-size:32px;color:#A7A7AD">+ noções de CTB, Maria da Penha e ECA</div>`, "03"),
  P(`${lbl("// COMEÇANDO DO ZERO")}
    <div class="w" style="top:160px"><h1 style="font-size:84px">Sua 1ª semana:<br><span class="hit">comece por aqui</span></h1></div>
    <div class="w" style="top:440px">
      ${PASSO(1, "Português: interpretação", "Cai em quase toda prova e destrava as outras matérias.")}
      ${PASSO(2, "Lei 13.022", "A lei que define o que a guarda faz.")}
      ${PASSO(3, "Constituição, art. 144", "Onde a guarda municipal aparece na Constituição.")}
      ${PASSO(4, "Matemática: porcentagem", "Aparece em quase toda prova de Matemática.")}</div>`, "04"),
  P(`${lbl("// COMO ESTUDAR")}
    <div class="w" style="top:160px"><h1 style="font-size:84px">Cada assunto<br>em <span class="hit">3 passos</span></h1></div>
    <div class="w" style="top:450px">
      <div class="card" style="padding:36px 34px;margin-bottom:28px"><b style="font-size:56px">1 · Teoria curta</b><span style="font-size:38px">Um assunto só, sem ler 40 páginas.</span></div>
      <div class="card" style="padding:36px 34px;margin-bottom:28px"><b style="font-size:56px">2 · Questões</b><span style="font-size:38px">No estilo da banca. É aqui que você aprende de verdade.</span></div>
      <div class="card" style="padding:36px 34px;margin-bottom:28px"><b style="font-size:56px">3 · Revisar os erros</b><span style="font-size:38px">Anote o que errou e por quê. Erro revisado não se repete.</span></div></div>`, "05"),
  P(`${lbl("// NA OPERAÇÃO APROVAÇÃO")}
    <div class="w" style="top:160px"><h1 style="font-size:96px">Trilha<br><span class="hit">Recruta</span></h1></div>
    <div class="w" style="top:400px;font-weight:700;font-size:36px;line-height:1.35">30 dias pra quem está começando. A plataforma te leva pela mão:</div>
    <div class="w" style="top:520px">
      <div class="card" style="padding:22px 28px"><b style="font-size:40px">Dia 0 · Teste de nivelamento</b><span style="font-size:30px;margin-bottom:14px">Mostra como você está em cada matéria:</span>
        ${LUZ("#22B35E", "Verde", "tá dominando")}${LUZ("#E8B11E", "Amarelo", "precisa reforçar")}${LUZ("#E3192B", "Vermelho", "comece por aqui")}</div>
      <div class="card" style="padding:22px 28px"><b style="font-size:40px">Dias 1 a 29 · Uma matéria por dia</b><span style="font-size:30px">Ficha curta + questões fáceis + revisão dos erros.</span></div>
      <div class="card" style="padding:22px 28px"><b style="font-size:40px">Dia 30 · Simulado de fechamento</b><span style="font-size:30px">Compare com o nivelamento e veja sua evolução.</span></div></div>`, "06"),
  P(`${lbl("// ESCOLHA SUA TRILHA")}
    <div class="w" style="top:160px"><h1 style="font-size:84px">Uma trilha pro<br><span class="hit">seu concurso</span></h1></div>
    <div class="w" style="top:440px">
      <div class="card" style="border:3px solid #E3192B;border-left:10px solid #E3192B;padding:30px"><b style="font-size:56px">🛡️ GCM</b><span>Lei 13.022, uso da força, desarmamento, SUSP e a base comum. Serve pra qualquer guarda.</span></div>
      <div class="card" style="padding:26px 30px"><b>Base comum policial</b><span>O que cai em quase todo concurso policial: PM, PC, Polícia Penal e PRF.</span></div>
      <div class="card" style="padding:26px 30px"><b>PM SP · PM AL · PM PR</b><span>Trilhas no formato da banca de cada edital.</span></div></div>`, "07"),
  P(`<div style="position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center"><img src="${SELO}" style="width:150px"></div>
    <div class="w" style="top:290px;text-align:center"><h1 style="font-size:84px">Salva e manda<br>pra quem vai<br><span class="hit">fazer GCM</span></h1></div>
    <div class="w" style="top:700px"><div class="btn" style="height:150px;font-size:52px;flex-direction:column;line-height:1.15">Comece a Trilha Recruta<span style="font-size:36px;font-weight:800">link na bio 👆</span></div></div>
    <div class="w" style="top:920px;text-align:center;font-weight:700;font-size:36px;color:#A7A7AD">Segue o perfil pra mais conteúdo de GCM.</div>
    <div class="w disc" style="top:1190px;text-align:center">Plataforma independente, sem vínculo com bancas ou órgãos públicos. Não garantimos aprovação.</div>`, "08"),
];
const out = path.join(ROOT, "carrossel-comecando-gcm");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [i, html] of SLIDES.entries()) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `comecando-gcm-${String(i + 1).padStart(2, "0")}.png`) });
}
await browser.close();
console.log(`${SLIDES.length} slides em carrossel-comecando-gcm/`);
