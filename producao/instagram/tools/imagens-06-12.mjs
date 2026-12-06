// Imagens de 06/12: story de bom dia + boa sorte na prova da GCM Caldas Novas (1080×1920, stories/status/grupos).
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SELO = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets/selo.png")).toString("base64");
const W = 1080, H = 1920;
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
<body><div class="top"></div><div class="c tl" style="top:120px"></div><div class="c tr" style="top:120px"></div><div class="c br" style="bottom:120px"></div><div class="c bl" style="bottom:120px"></div>${inner}
<div style="position:absolute;left:0;right:0;bottom:200px;display:flex;justify-content:center;align-items:center;gap:16px"><img src="${SELO}" style="width:70px"><span class="mono" style="font-size:26px;color:rgba(255,255,255,.7)">@operacaoaprovacaoconcursos</span></div></body></html>`;
const CK = `<svg width="46" height="46" viewBox="0 0 24 24" style="flex:none"><circle cx="12" cy="12" r="12" fill="#22B35E"/><path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const item = (t) => `<div style="display:flex;align-items:center;gap:20px;font-weight:800;font-size:40px;margin-bottom:22px">${CK}<span>${t}</span></div>`;
const IMGS = {
  "bom-dia": page(`
    <div class="w mono red" style="top:300px;font-size:32px">// MISSÃO DO DIA</div>
    <div class="w" style="top:370px"><h1 style="font-size:150px">Bom dia,<br><span class="hit">guerreiro!</span></h1></div>
    <div class="w" style="top:760px;font-weight:800;font-size:56px;line-height:1.2">A farda que você quer<br>não vem de sorte.<br><span class="red">Vem do que você faz hoje.</span></div>
    <div class="w" style="top:1120px">
      <div class="card" style="padding:28px 32px"><b style="font-size:46px">🎯 Meta de hoje</b><span style="font-size:36px">1 bloco de questões + revisar os erros. Pouco, mas todo dia.</span></div></div>
    <div class="w mono" style="top:1460px;font-size:30px;text-align:center;color:#A7A7AD">BORA PRA CIMA 💪</div>`),
  "boa-sorte-gcm-caldas-novas": page(`
    <div class="w mono red" style="top:250px;font-size:30px">// HOJE À TARDE · GCM CALDAS NOVAS</div>
    <div class="w" style="top:310px"><h1 style="font-size:132px">Boa sorte,<br><span class="hit">guerreiro!</span></h1></div>
    <div class="w" style="top:640px;font-weight:800;font-size:50px;line-height:1.22">A guerra se vence<br><span class="red">questão por questão.</span><br>Foco até a última.</div>
    <div class="w" style="top:930px">
      ${item("Leia o comando duas vezes")}
      ${item("Travou? Pula e volta depois")}
      ${item("Confere o gabarito antes do fim")}
      ${item("Documento com foto e chegue cedo")}</div>
    <div class="w" style="top:1330px"><div class="trap" style="text-align:center;font-size:40px">Você treinou pra isso. <b>Confia no seu preparo.</b> 🛡️</div></div>`),
};
const FOTO = "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "assets/viatura-gcm-caldas-novas.jpg")).toString("base64");
const DICA = (n, t, x) => `<div style="display:flex;gap:22px;align-items:flex-start;margin-bottom:30px"><div style="flex:none;width:58px;height:58px;border-radius:50%;background:#E3192B;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:32px">${n}</div><div><div style="font-weight:900;font-size:42px;line-height:1.1;letter-spacing:-.5px">${t}</div><div style="font-weight:600;font-size:32px;line-height:1.3;color:#A7A7AD;margin-top:6px">${x}</div></div></div>`;
IMGS["boa-sorte-gcm-caldas-novas-viatura"] = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
  <div style="position:absolute;left:0;right:0;top:0;height:760px;background:url(${FOTO}) right center/cover no-repeat"></div>
  <div style="position:absolute;left:0;right:0;top:380px;height:390px;background:linear-gradient(rgba(14,14,17,0),#0E0E11 92%)"></div>
  <div style="position:absolute;left:0;right:0;top:0;height:260px;background:linear-gradient(rgba(14,14,17,.75),rgba(14,14,17,0))"></div>
  <div class="top"></div>
  <div style="position:absolute;left:60px;top:200px"><span class="mono" style="font-size:28px;background:#E3192B;color:#fff;padding:10px 18px;border-radius:8px">HOJE · PROVA GCM CALDAS NOVAS</span></div>
  <div class="w" style="top:610px;font-weight:800;font-size:40px;color:#fff">Pra você que vai fazer a prova hoje:</div>
  <div class="w" style="top:665px"><h1 style="font-size:112px">Boa prova,<br><span class="hit">guerreiro!</span> ❤️</h1></div>
  <div class="w" style="top:970px">
    ${DICA(1, "Comece pelo que você sabe", "Garante os pontos e ganha confiança.")}
    ${DICA(2, "Deixe as difíceis pra depois", "Não brigue com a questão na primeira volta.")}
    ${DICA(3, "Matemática em 2 voltas", "Passou de 3 minutos? Pula e volta no fim.")}
    ${DICA(4, "Reserve 20 min pro gabarito", "Passe com calma, sem rasura.")}</div>
  <div class="w" style="top:1560px;font-weight:700;font-size:38px;line-height:1.3;text-align:center">Respira. Você treinou pra isso.<br><span class="red">A gente tá torcendo por você.</span></div>
  <div style="position:absolute;left:0;right:0;bottom:150px;display:flex;justify-content:center;align-items:center;gap:16px"><img src="${SELO}" style="width:64px"><span class="mono" style="font-size:24px;color:rgba(255,255,255,.7)">Operação Aprovação · @operacaoaprovacaoconcursos</span></div>
</body></html>`;
const out = path.join(ROOT, "imagens-06-12");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [nome, html] of Object.entries(IMGS)) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `${nome}.png`) });
}
await browser.close();
console.log("ok");
