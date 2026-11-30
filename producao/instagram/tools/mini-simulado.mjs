// Mini simulado para grupos de WhatsApp (questão + gabarito comentado), 1080×1350.
// Nº 01 · GCM Goiânia · estilo FGV · Lei 13.022/2014, art. 13 (I: corregedoria se efetivo > 50 ou uso de arma de fogo;
// II: ouvidoria qualquer que seja o número de servidores). Questão inédita, elaborada pela Operação Aprovação.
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
 background:radial-gradient(ellipse 75% 40% at 50% 30%,rgba(227,25,43,.14),rgba(227,25,43,0) 70%),
 linear-gradient(#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,linear-gradient(90deg,#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,#0E0E11}
.mono{font-family:"JetBrains Mono",monospace;font-weight:700;letter-spacing:1px}
.red{color:#E3192B}.gray{color:#A7A7AD}.green{color:#2FBF71}
.top{position:absolute;left:0;right:0;top:0;height:8px;background:#E3192B}
.hdr{position:absolute;left:56px;right:56px;top:40px;display:flex;align-items:center;gap:18px}
.hdr img{width:92px}
.hdr .t1{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:22px;color:#E3192B;letter-spacing:2px}
.hdr .t2{font-weight:900;font-size:40px;letter-spacing:-1px;line-height:1.05;text-transform:uppercase}
.tags{position:absolute;left:56px;right:56px;top:160px;display:flex;gap:10px}
.tag{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:21px;padding:6px 12px;border-radius:6px;border:2px solid #E3192B}
.tag.fill{background:#E3192B}
.w{position:absolute;left:56px;right:56px}
.enun{font-weight:700;font-size:31px;line-height:1.4}
.alt{display:flex;gap:16px;align-items:flex-start;background:#16161B;border:2px solid #2A2A32;border-radius:12px;padding:15px 18px;margin-bottom:12px}
.alt .l{flex:none;width:46px;height:46px;border-radius:8px;background:#26262e;display:flex;align-items:center;justify-content:center;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:26px}
.alt .x{font-weight:600;font-size:27px;line-height:1.32}
.foot{position:absolute;left:56px;right:56px;bottom:34px;display:flex;justify-content:space-between;align-items:center;font-family:"JetBrains Mono",monospace;font-size:20px;color:#A7A7AD}
.card{background:#16161B;border:2px solid #2A2A32;border-left:8px solid #E3192B;border-radius:10px;padding:18px 22px;margin-bottom:12px}
.card b{font-size:30px;font-weight:900}.card span{display:block;color:#cfcfd4;font-size:25px;line-height:1.35;margin-top:4px}`;
const page = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="top"></div>
<div class="hdr"><img src="${SELO}"><div><div class="t1">OPERAÇÃO APROVAÇÃO · SIMULADOS</div><div class="t2">Mini simulado · <span class="red">GCM Goiânia</span></div></div></div>
${inner}
<div class="foot"><span>@operacaoaprovacaoconcursos</span><span>Questão inédita · estilo FGV</span></div></body></html>`;

const ALTS = [
  ["A", "São obrigatórias tanto a corregedoria quanto a ouvidoria, independentemente do efetivo."],
  ["B", "É obrigatória apenas a corregedoria, por se tratar do controle interno da guarda."],
  ["C", "É obrigatória a ouvidoria; a corregedoria não, pois o efetivo não supera 50 servidores e a guarda não utiliza arma de fogo."],
  ["D", "Nenhuma das duas é obrigatória, pois ambas só se aplicam às guardas com mais de 50 servidores."],
  ["E", "A ouvidoria só passará a ser obrigatória se a guarda começar a utilizar arma de fogo."],
];

const Q = page(`
<div class="tags"><span class="tag fill mono">Nº 01</span><span class="tag mono">ESTILO FGV</span><span class="tag mono">LEI 13.022/2014</span></div>
<div class="w enun" style="top:235px">O Município X instituiu sua guarda municipal com <b class="red">40 servidores</b>, que <b class="red">não utilizam arma de fogo</b>. À luz do Estatuto Geral das Guardas Municipais, sobre o controle das atividades dessa guarda, é correto afirmar que:</div>
<div class="w" style="top:470px">${ALTS.map(([l, t]) => `<div class="alt"><span class="l">${l}</span><span class="x">${t}</span></div>`).join("")}</div>
<div class="w" style="top:1175px;text-align:center;font-weight:900;font-size:34px">🤔 Responde aqui no grupo! <span class="red">Gabarito às 19h</span></div>`);

const G = page(`
<div class="tags"><span class="tag fill mono" style="background:#2FBF71;border-color:#2FBF71;color:#0b2414">GABARITO: C</span><span class="tag mono">ART. 13 · LEI 13.022/2014</span></div>
<div class="w" style="top:235px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
  <div style="background:rgba(47,191,113,.10);border:3px solid #2FBF71;border-radius:12px;padding:18px 20px"><div class="mono green" style="font-size:20px">CONTROLE EXTERNO</div><div style="font-weight:900;font-size:36px;margin-top:6px">Ouvidoria</div><div style="font-size:25px;line-height:1.35;margin-top:6px;color:#cfcfd4">Obrigatória em <b style="color:#fff">qualquer guarda</b>, qualquer que seja o número de servidores.</div></div>
  <div style="background:rgba(227,25,43,.08);border:3px solid #E3192B;border-radius:12px;padding:18px 20px"><div class="mono red" style="font-size:20px">CONTROLE INTERNO</div><div style="font-weight:900;font-size:36px;margin-top:6px">Corregedoria</div><div style="font-size:25px;line-height:1.35;margin-top:6px;color:#cfcfd4">Obrigatória se o efetivo for <b style="color:#fff">superior a 50</b> ou se a guarda <b style="color:#fff">usar arma de fogo</b>.</div></div>
</div>
<div class="w" style="top:510px">
  <div class="card"><b>A, B e D:</b><span>erram porque tratam ouvidoria e corregedoria como se seguissem a mesma regra.</span></div>
  <div class="card"><b>E:</b><span>a arma de fogo muda a regra da corregedoria, não da ouvidoria.</span></div>
</div>
<div class="w" style="top:830px;background:linear-gradient(135deg,rgba(212,166,58,.18),rgba(212,166,58,.05));border:2px solid #D4A63A;border-radius:14px;padding:24px 26px">
  <div class="mono" style="font-size:21px;color:#D4A63A">PLATAFORMA DE SIMULADOS</div>
  <div style="font-weight:900;font-size:38px;line-height:1.15;margin-top:8px">Quer treinar com um simulado completo?</div>
  <div style="font-size:26px;line-height:1.4;color:#e6e6ea;margin-top:8px">Cronômetro, correção na hora, gabarito comentado e nota por matéria. <b style="color:#D4A63A">O 1º simulado é grátis.</b></div>
  <div class="mono" style="font-size:24px;margin-top:12px">simuladosoperaçãoaprovação.com.br</div>
</div>`);

const out = path.join(ROOT, "grupos", "gcm-goiania", "mini-simulado-01");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const [nome, html] of [["01-questao", Q], ["02-gabarito", G]]) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `${nome}.png`) });
}
await browser.close();
console.log("2 imagens em grupos/gcm-goiania/mini-simulado-01/");
