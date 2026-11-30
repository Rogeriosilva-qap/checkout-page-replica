// Mini simulados para grupos de WhatsApp: imagem da questão + imagem do gabarito comentado (1080×1350).
// Uso: node tools/mini-simulado.mjs [id ...]   (sem argumentos gera todos os de MINIS)
// Questões inéditas, elaboradas pela Operação Aprovação no estilo da banca indicada.
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SELO = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets/selo.png")).toString("base64");
const W = 1080, H = 1350;
const SITE = "simuladosoperaçãoaprovação.com.br";

const MINIS = [
  {
    id: "gcm-01", pasta: "grupos/gcm-goiania/mini-simulado-01", grupo: "GCM Goiânia", numero: "01", estilo: "ESTILO FGV", tags: ["LEI 13.022/2014"],
    enunciado: `O Município X instituiu sua guarda municipal com <b class="red">40 servidores</b>, que <b class="red">não utilizam arma de fogo</b>. À luz do Estatuto Geral das Guardas Municipais, sobre o controle das atividades dessa guarda, é correto afirmar que:`,
    alts: [
      ["A", "São obrigatórias tanto a corregedoria quanto a ouvidoria, independentemente do efetivo."],
      ["B", "É obrigatória apenas a corregedoria, por se tratar do controle interno da guarda."],
      ["C", "É obrigatória a ouvidoria; a corregedoria não, pois o efetivo não supera 50 servidores e a guarda não utiliza arma de fogo."],
      ["D", "Nenhuma das duas é obrigatória, pois ambas só se aplicam às guardas com mais de 50 servidores."],
      ["E", "A ouvidoria só passará a ser obrigatória se a guarda começar a utilizar arma de fogo."],
    ],
    gabarito: "C", base: "ART. 13 · LEI 13.022/2014",
    quadros: [
      ["green", "CONTROLE EXTERNO", "Ouvidoria", `Obrigatória em <b>qualquer guarda</b>, qualquer que seja o número de servidores.`],
      ["red", "CONTROLE INTERNO", "Corregedoria", `Obrigatória se o efetivo for <b>superior a 50</b> ou se a guarda <b>usar arma de fogo</b>.`],
    ],
    erros: [["A, B e D:", "erram porque tratam ouvidoria e corregedoria como se seguissem a mesma regra."], ["E:", "a arma de fogo muda a regra da corregedoria, não da ouvidoria."]],
    cta: ["Quer treinar com um simulado completo?", "Cronômetro, correção na hora, gabarito comentado e nota por matéria. <b>O 1º simulado é grátis.</b>"],
  },
  {
    id: "gcm-02", pasta: "grupos/gcm-goiania/mini-simulado-02", grupo: "GCM Goiânia", numero: "02", estilo: "ESTILO FGV", tags: ["LEI 13.022/2014"],
    enunciado: `Três municípios vão criar guardas municipais: <b class="red">X</b>, com 30 mil habitantes; <b class="red">Y</b>, com 200 mil; e <b class="red">Z</b>, com 1,4 milhão. Segundo o Estatuto Geral das Guardas Municipais, o efetivo de cada guarda <b>não poderá exceder</b>, respectivamente:`,
    alts: [
      ["A", "0,2%, 0,3% e 0,4% da população."],
      ["B", "0,4%, 0,4% e 0,2% da população."],
      ["C", "0,4%, 0,3% e 0,2% da população."],
      ["D", "0,3%, 0,3% e 0,2% da população."],
      ["E", "0,5%, 0,4% e 0,3% da população."],
    ],
    gabarito: "C", base: "ART. 7º · LEI 13.022/2014",
    quadros: [
      ["green", "ATÉ 50 MIL HAB.", "0,4%", `Teto do efetivo nos municípios <b>menores</b>.`],
      ["green", "50 MIL A 500 MIL", "0,3%", `Teto nos municípios de <b>porte médio</b>.`],
      ["green", "ACIMA DE 500 MIL", "0,2%", `Teto nos <b>grandes municípios</b>, como Goiânia.`],
    ],
    erros: [["A pegadinha:", "o percentual DIMINUI conforme a população aumenta. Quem inverte a lógica marca a A."], ["Detalhe:", "em cidade grande, o teto nunca fica abaixo do teto da faixa anterior (0,3% de 500 mil = 1.500 guardas)."]],
    cta: ["Quer treinar com um simulado completo?", "Cronômetro, correção na hora, gabarito comentado e nota por matéria. <b>O 1º simulado é grátis.</b>"],
  },
  {
    id: "pmsp-01", pasta: "grupos/pmsp/mini-simulado-01", grupo: "PM SP", numero: "01", estilo: "ESTILO VUNESP", tags: ["MATEMÁTICA", "PORCENTAGEM"],
    enunciado: `O preço de um par de coturnos teve um <b class="red">aumento de 20%</b> em novembro. Em dezembro, a loja deu um <b class="red">desconto de 20%</b> sobre o preço de novembro. Em relação ao preço inicial, o preço de dezembro é`,
    alts: [
      ["A", "igual ao preço inicial."],
      ["B", "4% maior."],
      ["C", "4% menor."],
      ["D", "2% menor."],
      ["E", "20% menor."],
    ],
    gabarito: "C", base: "PORCENTAGEM · AUMENTOS E DESCONTOS SUCESSIVOS",
    quadros: [
      ["red", "NOVEMBRO", "R$ 100 → R$ 120", `+20% sobre R$ 100 = <b>+ R$ 20</b>`],
      ["green", "DEZEMBRO", "R$ 120 → R$ 96", `−20% sobre R$ 120 = <b>− R$ 24</b>`],
    ],
    erros: [["A pegadinha:", "os 20% do desconto são calculados sobre um valor MAIOR (R$ 120), por isso tiram mais do que o aumento colocou."], ["Atalho:", "1,20 × 0,80 = 0,96 → o preço final é 96% do inicial, ou seja, 4% menor."]],
    cta: ["Faça o simulado PM SP completo", "60 questões no padrão Vunesp, com correção na hora e nota por matéria. <b>O 1º simulado é grátis.</b>"],
  },
];

const CSS = `*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
 background:radial-gradient(ellipse 75% 40% at 50% 30%,rgba(227,25,43,.14),rgba(227,25,43,0) 70%),
 linear-gradient(#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,linear-gradient(90deg,#1C1C22 2px,transparent 2px) -1px -1px/72px 72px,#0E0E11}
b{font-weight:800;color:#fff}.red,b.red{color:#E3192B}
.mono{font-family:"JetBrains Mono",monospace;font-weight:700;letter-spacing:1px}
.top{position:absolute;left:0;right:0;top:0;height:8px;background:#E3192B}
.hdr{position:absolute;left:56px;right:56px;top:40px;display:flex;align-items:center;gap:18px}
.hdr img{width:92px}
.hdr .t1{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:22px;color:#E3192B;letter-spacing:2px}
.hdr .t2{font-weight:900;font-size:40px;letter-spacing:-1px;line-height:1.05;text-transform:uppercase}
.tags{position:absolute;left:56px;right:56px;top:160px;display:flex;gap:10px;flex-wrap:wrap}
.tag{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:21px;padding:6px 12px;border-radius:6px;border:2px solid #E3192B}
.tag.fill{background:#E3192B}.tag.ok{background:#2FBF71;border-color:#2FBF71;color:#0b2414}
.w{position:absolute;left:56px;right:56px}
.enun{font-weight:600;font-size:31px;line-height:1.4}
.alt{display:flex;gap:16px;align-items:flex-start;background:#16161B;border:2px solid #2A2A32;border-radius:12px;padding:15px 18px;margin-bottom:12px}
.alt .l{flex:none;width:46px;height:46px;border-radius:8px;background:#26262e;display:flex;align-items:center;justify-content:center;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:26px}
.alt .x{font-weight:600;font-size:28px;line-height:1.32}
.foot{position:absolute;left:56px;right:56px;bottom:34px;display:flex;justify-content:space-between;align-items:center;font-family:"JetBrains Mono",monospace;font-size:20px;color:#A7A7AD}
.q{border-radius:12px;padding:18px 20px}.q.green{background:rgba(47,191,113,.10);border:3px solid #2FBF71}.q.red{background:rgba(227,25,43,.08);border:3px solid #E3192B}
.q .k{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:19px}.q.green .k{color:#2FBF71}.q.red .k{color:#E3192B}
.q .v{font-weight:900;font-size:34px;margin-top:6px;letter-spacing:-.5px}.q .d{font-size:24px;line-height:1.35;margin-top:6px;color:#cfcfd4}
.card{background:#16161B;border:2px solid #2A2A32;border-left:8px solid #E3192B;border-radius:10px;padding:16px 22px;margin-bottom:12px}
.card b{font-size:29px;font-weight:900}.card span{display:block;color:#cfcfd4;font-size:25px;line-height:1.35;margin-top:4px}`;

const page = (m, inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="top"></div>
<div class="hdr"><img src="${SELO}"><div><div class="t1">OPERAÇÃO APROVAÇÃO · SIMULADOS</div><div class="t2">Mini simulado · <span class="red">${m.grupo}</span></div></div></div>
${inner}
<div class="foot"><span>@operacaoaprovacaoconcursos</span><span>Questão inédita · ${m.estilo.toLowerCase()}</span></div></body></html>`;

const questao = (m) => page(m, `
<div class="tags"><span class="tag fill mono">Nº ${m.numero}</span><span class="tag mono">${m.estilo}</span>${m.tags.map((t) => `<span class="tag mono">${t}</span>`).join("")}</div>
<div class="w enun" style="top:235px">${m.enunciado}</div>
<div class="w" id="alts" style="top:470px">${m.alts.map(([l, t]) => `<div class="alt"><span class="l">${l}</span><span class="x">${t}</span></div>`).join("")}</div>
<div class="w" style="top:1175px;text-align:center;font-weight:900;font-size:34px">🤔 Responde aqui no grupo! <span class="red">Gabarito às 19h</span></div>`);

const gabarito = (m) => page(m, `
<div class="tags"><span class="tag ok mono">GABARITO: ${m.gabarito}</span><span class="tag mono">${m.base}</span></div>
<div class="w" style="top:235px;display:grid;grid-template-columns:repeat(${m.quadros.length},1fr);gap:14px">
${m.quadros.map(([c, k, v, d]) => `<div class="q ${c}"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join("")}
</div>
<div class="w" id="erros" style="top:540px">${m.erros.map(([t, x]) => `<div class="card"><b>${t}</b><span>${x}</span></div>`).join("")}</div>
<div class="w" id="cta" style="top:880px;background:linear-gradient(135deg,rgba(212,166,58,.18),rgba(212,166,58,.05));border:2px solid #D4A63A;border-radius:14px;padding:24px 26px">
  <div class="mono" style="font-size:21px;color:#D4A63A">PLATAFORMA DE SIMULADOS</div>
  <div style="font-weight:900;font-size:38px;line-height:1.15;margin-top:8px">${m.cta[0]}</div>
  <div style="font-size:26px;line-height:1.4;color:#e6e6ea;margin-top:8px">${m.cta[1].replace("<b>", '<b style="color:#D4A63A">')}</div>
  <div class="mono" style="font-size:24px;margin-top:12px">${SITE}</div>
</div>`);

const SO = process.argv.slice(2);
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
for (const m of MINIS.filter((x) => !SO.length || SO.includes(x.id))) {
  const out = path.join(ROOT, m.pasta);
  fs.mkdirSync(out, { recursive: true });
  for (const [nome, html] of [["01-questao", questao(m)], ["02-gabarito", gabarito(m)]]) {
    await pg.setContent(html, { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    // evita sobreposição: empurra blocos se o conteúdo acima crescer
    await pg.evaluate(() => {
      const gap = (a, b, m = 24) => { if (!a || !b) return; const r = a.getBoundingClientRect(); const t = b.getBoundingClientRect(); if (t.top < r.bottom + m) b.style.top = `${r.bottom + m}px`; };
      gap(document.querySelector(".enun"), document.getElementById("alts"));
      const grid = document.querySelector(".w[style*='grid']"); gap(grid, document.getElementById("erros"));
      gap(document.getElementById("erros"), document.getElementById("cta"), 18);
    });
    await pg.screenshot({ path: path.join(out, `${nome}.png`) });
  }
  console.log("ok", m.id);
}
await browser.close();
