// Posts de questão de múltipla escolha (5 alternativas) em 2 imagens 1080x1350: questão + gabarito comentado.
// Uso: node tools/questao-5alt-post.mjs [slug] → questoes-5alt/<slug>-1-questao.png e -2-gabarito.png
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SELO = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets/selo.png")).toString("base64");
const HANDLE = "@operacaoaprovacaoconcursos";
const GREEN = "#22B35E";

const POSTS = [
  {
    slug: "estatuto-desarmamento-aocp",
    materia: "LEGISLAÇÃO ESPECIAL",
    tema: "🔫 Estatuto do Desarmamento",
    titulo: ["Estatuto do", "Desarmamento"],
    enun: "Acerca dos crimes previstos na Lei nº 10.826/2003 (Estatuto do Desarmamento) e do entendimento do STF sobre o tema, assinale a alternativa correta.",
    alts: [
      ["A", "O empregado que mantém, no estabelecimento comercial em que trabalha, revólver de uso permitido sem registro pratica posse irregular (art. 12), punida com detenção."],
      ["B", "Quem mantém, no interior da própria residência, revólver de uso permitido com a numeração raspada responde pelo art. 12, pois o local afasta o crime mais grave."],
      ["C", "A posse ou o porte ilegal de arma de fogo de uso restrito é crime hediondo, conforme a Lei nº 8.072/1990."],
      ["D", "O porte ilegal de arma de fogo de uso permitido admite fiança, pois o STF declarou inconstitucional a regra de inafiançabilidade do art. 14, parágrafo único."],
      ["E", "A arma apreendida que não mais interessar à persecução penal será encaminhada pelo juiz à Polícia Federal, em até 48 horas, para destruição ou doação."],
    ],
    certa: "D",
    porque: {
      A: "Empregado não é titular nem responsável legal: é <b>porte ilegal</b> (art. 14), com reclusão.",
      B: "Numeração raspada leva à figura equiparada do <b>art. 16, § 1º, IV</b>, mesmo em casa e com calibre permitido.",
      C: "Hediondo é a arma de <b>uso proibido</b> (e comércio ilegal e tráfico internacional), não a de uso restrito.",
      D: "<b>ADI 3.112</b>: inafiançabilidade dos arts. 14 e 15 é inconstitucional. Admite fiança.",
      E: "O destino é o <b>Comando do Exército</b>, em até 48 horas (art. 25).",
    },
    fonte: "Base: Dossiê Tático Estatuto do Desarmamento · Lei 10.826/2003",
  },
  {
    slug: "direito-penal-militar-aocp",
    materia: "DIREITO PENAL MILITAR",
    tema: "🎖️ Crime militar e competência",
    titulo: ["Direito Penal", "Militar"],
    enun: "Considerando o Código Penal Militar (Decreto-Lei nº 1.001/1969), com as alterações da Lei nº 13.491/2017, a Constituição Federal e a jurisprudência do STJ, assinale a alternativa correta.",
    alts: [
      ["A", "Crimes previstos na legislação penal comum, como os da Lei de Drogas ou do Estatuto do Desarmamento, podem configurar crime militar quando praticados nas hipóteses do art. 9º, II, do CPM."],
      ["B", "O homicídio doloso praticado por policial militar em serviço contra civil é crime militar julgado pelo Conselho de Justiça da Justiça Militar estadual."],
      ["C", "O policial militar estadual que comete crime militar em outra unidade da Federação será julgado pela Justiça Militar da União."],
      ["D", "Compete à Justiça Militar estadual processar e julgar o civil acusado de crime contra instituição militar estadual."],
      ["E", "A deserção é exemplo de crime militar impróprio, pois também está prevista, com outro nome, no Código Penal comum."],
    ],
    certa: "A",
    porque: {
      A: "Lei 13.491/2017: o art. 9º, II, passou a abranger crimes do CPM <b>e da legislação penal</b>.",
      B: "Doloso contra a vida de civil por militar estadual vai ao <b>Tribunal do Júri</b> (CF, art. 125, § 4º; CPM, art. 9º, § 1º).",
      C: "Julga a <b>Justiça Militar do seu Estado</b>, ainda que o fato ocorra em outra UF (Súmula 78 do STJ).",
      D: "Justiça Militar estadual não julga civil: é a <b>Justiça comum estadual</b> (Súmula 53 do STJ).",
      E: "Deserção é crime <b>propriamente militar</b>: só o militar pratica e não há similar no CP.",
    },
    fonte: "CPM, art. 9º · CF, art. 125, § 4º · Súmulas 53 e 78 do STJ",
  },
];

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
.w{position:absolute;left:70px;right:70px}
.box{background:#16161B;border:2px solid #2A2A32;border-left:8px solid #E3192B;border-radius:8px}
.alt{display:flex;gap:16px;align-items:flex-start;padding:13px 18px;background:#16161B;border:3px solid #2A2A32;border-radius:10px;margin-bottom:10px}
.alt .l{width:44px;height:44px;flex:none;border-radius:22px;border:3px solid #E3192B;display:flex;align-items:center;justify-content:center;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:22px}
.alt .t{font-weight:600;line-height:1.3}
.alt.ok{background:${GREEN};border-color:${GREEN}}.alt.ok .l{border-color:#fff}
.alt.x{opacity:.92}
.alt .t b{font-weight:900}
.foot{position:absolute;left:0;right:0;bottom:56px;text-align:center}`;

const page = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="top"></div><div class="c tl"></div><div class="c tr"></div><div class="c br"></div><div class="c bl"></div>
<img src="${SELO}" style="position:absolute;left:70px;top:80px;width:92px">${inner}
<div class="foot mono gray" style="font-size:22px">${HANDLE}</div></body></html>`;

const questao = (P, fs) => page(`
<div class="mono red" style="position:absolute;right:70px;top:92px;font-size:24px;text-align:right">// ESTILO INSTITUTO AOCP<br><span class="gray">NÍVEL DIFÍCIL 💀 · INÉDITA</span></div>
<div class="w" style="top:206px"><h1 style="font-size:${P.titulo.join(" ").length > 22 ? 60 : 76}px">${P.titulo[0]} <span class="hit">${P.titulo[1]}</span></h1></div>
<div id="corpo" class="w" style="top:310px">
  <div class="box" style="padding:20px 24px;margin-bottom:16px"><div class="mono gray" style="font-size:18px">${P.materia} · ${P.tema}</div>
  <div style="font-weight:700;font-size:${fs + 2}px;line-height:1.35;margin-top:8px">${P.enun}</div></div>
  ${P.alts.map(([l, t]) => `<div class="alt"><span class="l">${l}</span><span class="t" style="font-size:${fs}px">${t}</span></div>`).join("")}
  <div style="text-align:center;font-weight:800;font-size:30px;margin-top:14px">Qual é a sua? Comenta a letra 👇 e arrasta pro gabarito ➡️</div>
</div>`);

const gabarito = (P, fs) => page(`
<div class="mono red" style="position:absolute;right:70px;top:92px;font-size:24px;text-align:right">// GABARITO<br><span class="gray">${P.materia}</span></div>
<div class="w" style="top:206px;display:flex;align-items:center;gap:22px">
  <div style="background:${GREEN};border-radius:14px;padding:8px 28px"><h1 style="font-size:84px">✅ Letra ${P.certa}</h1></div>
</div>
<div id="corpo" class="w" style="top:350px">
  ${P.alts.map(([l]) => `<div class="alt ${l === P.certa ? "ok" : "x"}"><span class="l">${l}</span><span class="t" style="font-size:${fs}px">${l === P.certa ? "✅ " : "❌ "}${P.porque[l]}</span></div>`).join("")}
  <div class="mono gray" style="font-size:19px;margin-top:10px">📚 ${P.fonte}</div>
</div>`);

const out = path.join(ROOT, "questoes-5alt");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const SO = process.argv.slice(2);
for (const P of POSTS.filter((p) => !SO.length || SO.includes(p.slug))) {
  for (const [nome, fn, fs0] of [["1-questao", questao, 27], ["2-gabarito", gabarito, 34]]) {
    const pg = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
    // Reduz a fonte até o conteúdo caber acima do @ do rodapé.
    let fsz = fs0;
    for (;;) {
      await pg.setContent(fn(P, fsz), { waitUntil: "load" });
      await pg.evaluate(() => document.fonts.ready);
      const bottom = await pg.evaluate(() => document.getElementById("corpo").getBoundingClientRect().bottom);
      if (bottom <= 1250 || fsz <= 20) { console.log(P.slug, nome, "fonte", fsz, "fim", Math.round(bottom)); break; }
      fsz -= 1;
    }
    await pg.screenshot({ path: path.join(out, `${P.slug}-${nome}.png`) });
    await pg.close();
  }
}
await browser.close();
