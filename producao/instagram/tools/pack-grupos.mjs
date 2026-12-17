// Pack de questões para os grupos de WhatsApp (1080x1350): 2 questões por grupo, cada uma em 2 imagens (questão + gabarito).
// Grupos e bancas conferidos na plataforma (tabelas grupos_whatsapp e editais) em 17/12/2026.
// Uso: node tools/pack-grupos.mjs [grupo...] → grupos/<pasta>/pack-questoes/qN-1-questao.png e qN-2-gabarito.png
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

const GRUPOS = [
  {
    pasta: "policias-municipais-go", nome: "Missão Polícias Municipais GO", banca: "PADRÃO GCM",
    qs: [
      {
        tipo: "me", materia: "LEI 13.022/2014", tema: "🛡️ Estatuto Geral das Guardas Municipais", titulo: ["Princípios", "da guarda"],
        enun: "De acordo com a Lei nº 13.022/2014 (Estatuto Geral das Guardas Municipais), NÃO constitui princípio mínimo de atuação das guardas municipais:",
        alts: [["A", "a proteção dos direitos humanos fundamentais, do exercício da cidadania e das liberdades públicas."], ["B", "a preservação da vida, a redução do sofrimento e a diminuição das perdas."], ["C", "o patrulhamento preventivo."], ["D", "o uso progressivo da força."], ["E", "o policiamento ostensivo e a preservação da ordem pública."]],
        certa: "E",
        porque: { A: "Está no <b>art. 3º, I</b>.", B: "Está no <b>art. 3º, II</b>.", C: "Está no <b>art. 3º, III</b>.", D: "Está no <b>art. 3º, V</b>.", E: "Policiamento ostensivo e preservação da ordem pública são das <b>polícias militares</b> (CF, art. 144, § 5º), não estão no art. 3º." },
        fonte: "Lei 13.022/2014, art. 3º · CF, art. 144, § 5º",
      },
      {
        tipo: "me", materia: "LEI 13.022/2014", tema: "🧮 Efetivo da guarda", titulo: ["Efetivo", "máximo"],
        enun: "Um município com 300 mil habitantes vai criar sua guarda municipal. Segundo o art. 7º da Lei nº 13.022/2014, o efetivo da guarda NÃO pode exceder:",
        alts: [["A", "600 guardas (0,2% da população)."], ["B", "900 guardas (0,3% da população)."], ["C", "1.200 guardas (0,4% da população)."], ["D", "1.500 guardas (0,5% da população)."], ["E", "3.000 guardas (1% da população)."]],
        certa: "B",
        porque: { A: "0,2% é o limite para municípios com <b>mais de 500 mil</b> habitantes.", B: "Entre 50 mil e 500 mil habitantes: <b>0,3%</b> da população. 300.000 × 0,3% = <b>900</b>.", C: "0,4% é o limite para municípios com <b>até 50 mil</b> habitantes.", D: "Não há faixa de 0,5% na lei.", E: "Não há faixa de 1% na lei." },
        fonte: "Lei 13.022/2014, art. 7º, I a III",
      },
    ],
  },
  {
    pasta: "prf-pf", nome: "Missão PRF & PF", banca: "PADRÃO CEBRASPE",
    qs: [
      {
        tipo: "ce", materia: "DIREITO PENAL", tema: "⏱️ Tempo do crime",
        item: "Conforme o Código Penal, considera-se praticado o crime no momento do resultado, ainda que outro seja o momento da ação ou da omissão.",
        gabarito: "ERRADO",
        pontos: [["⏱️", "O CP adota a <b>teoria da atividade</b>: vale o momento da <b>ação ou omissão</b>.", "CP, art. 4º"], ["🔁", "O texto legal é o inverso do item: \"ainda que outro seja o momento do <b>resultado</b>\".", "CP, art. 4º"], ["🌎", "Para o <b>lugar</b> do crime, aí sim entra o resultado: teoria da <b>ubiquidade</b>.", "CP, art. 6º"]],
        pegadinha: "A banca inverteu ação e resultado. Macete <b>LUTA</b>: <b>L</b>ugar = <b>U</b>biquidade, <b>T</b>empo = <b>A</b>tividade.",
      },
      {
        tipo: "ce", materia: "LEGISLAÇÃO DE TRÂNSITO", tema: "🚓 Recusa ao bafômetro",
        item: "O condutor que se recusa a fazer o teste do etilômetro comete infração gravíssima, ainda que não apresente sinais de alteração da capacidade psicomotora, mas a recusa, por si só, não configura crime de trânsito.",
        gabarito: "CERTO",
        pontos: [["📋", "A recusa é infração <b>gravíssima</b> autônoma: multa × 10 e suspensão do direito de dirigir por 12 meses.", "CTB, art. 165-A"], ["🧪", "Não exige sinais de embriaguez: a infração é <b>recusar</b> o teste.", "CTB, art. 165-A"], ["⚖️", "Crime é <b>conduzir</b> com capacidade psicomotora alterada. Recusar, sozinho, não é crime.", "CTB, art. 306"]],
        pegadinha: "Item longo e todo certo assusta, mas cada parte bate com a lei. Não marque Errado só porque parece \"bom demais\".",
      },
    ],
  },
  {
    pasta: "pmgo-pcgo", nome: "Missão Goiás 2027 · PMGO e PCGO", banca: "ESTILO INSTITUTO AOCP",
    qs: [
      {
        tipo: "me", materia: "DIREITO PROCESSUAL PENAL", tema: "🚨 Espécies de flagrante", titulo: ["Qual", "flagrante?"],
        enun: "Após um roubo, a vítima aciona a PM. Duas horas depois, em patrulhamento, a guarnição encontra o suspeito com a arma usada e os objetos subtraídos, em situação que faz presumir ser ele o autor. Trata-se de flagrante:",
        alts: [["A", "próprio."], ["B", "impróprio."], ["C", "presumido."], ["D", "preparado."], ["E", "diferido."]],
        certa: "C",
        porque: { A: "Próprio é quem <b>está cometendo</b> ou <b>acaba de cometer</b> (art. 302, I e II).", B: "Impróprio é quem é <b>perseguido</b> logo após (art. 302, III). Não houve perseguição.", C: "<b>Encontrado, logo depois</b>, com instrumentos, armas ou objetos que façam presumir a autoria: art. 302, IV.", D: "Preparado é induzido pela polícia: <b>crime impossível</b> (Súmula 145 do STF).", E: "Diferido é a <b>ação controlada</b>, que retarda a prisão." },
        fonte: "CPP, art. 302 · Súmula 145 do STF",
      },
      {
        tipo: "me", materia: "DIREITO PENAL", tema: "🛡️ Legítima defesa", titulo: ["Legítima", "defesa"],
        enun: "Sobre a legítima defesa, conforme o Código Penal com a redação dada pela Lei nº 13.964/2019, assinale a alternativa correta.",
        alts: [["A", "Admite-se legítima defesa contra agressão futura, desde que certa."], ["B", "Só é possível defender direito próprio, nunca direito de terceiro."], ["C", "Considera-se em legítima defesa o agente de segurança pública que repele agressão ou risco de agressão a vítima mantida refém durante a prática de crimes."], ["D", "Reconhecida a legítima defesa, o excesso culposo não é punido."], ["E", "A legítima defesa exclui a culpabilidade do agente."]],
        certa: "C",
        porque: { A: "A agressão tem de ser <b>atual ou iminente</b>. Futura não serve.", B: "O art. 25 fala em direito <b>seu ou de outrem</b>.", C: "É o <b>parágrafo único do art. 25</b>, incluído pelo Pacote Anticrime.", D: "O agente responde pelo <b>excesso doloso ou culposo</b> (art. 23, parágrafo único).", E: "Exclui a <b>ilicitude</b> (art. 23, II), não a culpabilidade." },
        fonte: "CP, arts. 23 e 25 · Lei 13.964/2019",
      },
    ],
  },
  {
    pasta: "pmsp", nome: "Missão PM São Paulo", banca: "ESTILO VUNESP",
    qs: [
      {
        tipo: "me", materia: "NOÇÕES DE ADMINISTRAÇÃO PÚBLICA", tema: "🏛️ Princípios do art. 37", titulo: ["Princípios", "expressos"],
        enun: "Nos termos do caput do art. 37 da Constituição Federal, NÃO é princípio expresso da administração pública:",
        alts: [["A", "legalidade."], ["B", "impessoalidade."], ["C", "razoabilidade."], ["D", "publicidade."], ["E", "eficiência."]],
        certa: "C",
        porque: { A: "Expresso: o \"<b>L</b>\" do LIMPE.", B: "Expresso: o \"<b>I</b>\" do LIMPE.", C: "Razoabilidade é princípio <b>implícito</b> na CF (aparece expresso na Lei 9.784/99), fora do caput do art. 37.", D: "Expresso: o \"<b>P</b>\" do LIMPE.", E: "Expresso: o \"<b>E</b>\", incluído pela EC 19/1998." },
        fonte: "CF, art. 37, caput · LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade, Eficiência",
      },
      {
        tipo: "me", materia: "LÍNGUA PORTUGUESA", tema: "✍️ Crase", titulo: ["Crase", "certa"],
        enun: "Assinale a alternativa em que o acento indicativo de crase está empregado corretamente.",
        alts: [["A", "O suspeito ficou frente à frente com a vítima."], ["B", "O sargento se referiu à pessoas que estavam no local."], ["C", "Depois de horas, chegamos à uma conclusão."], ["D", "O turista voltou à Brasília de Juscelino Kubitschek."], ["E", "A guarnição começou à patrulhar o bairro."]],
        certa: "D",
        porque: { A: "Palavras repetidas não levam crase: <b>frente a frente</b>.", B: "\"a\" no singular antes de plural é só preposição: <b>a pessoas</b>.", C: "Não há crase antes de artigo indefinido: <b>a uma</b> conclusão.", D: "Cidade sem artigo ganha artigo quando vem <b>especificada</b>: \"a Brasília de JK\" → <b>à</b>.", E: "Não há crase antes de <b>verbo</b>: começou a patrulhar." },
        fonte: "Regra prática: \"volto DA Brasília de JK\" → crase. \"Volto DE Brasília\" → sem crase.",
      },
    ],
  },
  {
    pasta: "pcmg", nome: "Missão Polícia Civil Minas", banca: "ESTILO FGV",
    qs: [
      {
        tipo: "me", materia: "DIREITO PROCESSUAL PENAL", tema: "📁 Inquérito policial", titulo: ["Inquérito", "policial"],
        enun: "Sobre o inquérito policial, de acordo com o Código de Processo Penal, assinale a afirmativa correta.",
        alts: [["A", "A autoridade policial pode mandar arquivar os autos do inquérito quando concluir pela atipicidade do fato."], ["B", "O inquérito é peça indispensável ao oferecimento da denúncia."], ["C", "Nos crimes de ação penal privada, a autoridade policial só pode instaurar inquérito a requerimento de quem tenha qualidade para intentá-la."], ["D", "Estando o indiciado preso, o inquérito deve terminar em 30 dias."], ["E", "O inquérito é procedimento contraditório, com defesa técnica obrigatória em todos os atos."]],
        certa: "C",
        porque: { A: "A autoridade policial <b>não pode</b> mandar arquivar autos de inquérito (art. 17).", B: "O inquérito é <b>dispensável</b> quando já há elementos (arts. 12 e 39, § 5º).", C: "É o <b>art. 5º, § 5º</b>, do CPP.", D: "Indiciado preso: <b>10 dias</b>. Solto: 30 dias (art. 10).", E: "É procedimento <b>inquisitivo</b>: não há contraditório pleno." },
        fonte: "CPP, arts. 5º, 10, 12, 17 e 39",
      },
      {
        tipo: "me", materia: "DIREITO PENAL", tema: "↩️ Arrependimento", titulo: ["Devolveu", "o celular"],
        enun: "João furtou, sem violência ou grave ameaça, o celular de Maria. Dias depois, arrependido e por vontade própria, devolveu o aparelho intacto, antes do recebimento da denúncia. Nesse caso, ocorre:",
        alts: [["A", "desistência voluntária, e João responde só pelos atos já praticados."], ["B", "arrependimento eficaz, que afasta o crime de furto."], ["C", "arrependimento posterior, com redução da pena de um a dois terços."], ["D", "extinção da punibilidade, pela reparação do dano."], ["E", "crime impossível, porque a vítima não teve prejuízo."]],
        certa: "C",
        porque: { A: "Desistência voluntária ocorre <b>antes da consumação</b>. O furto já estava consumado.", B: "Arrependimento eficaz também é <b>antes da consumação</b>: o agente impede o resultado.", C: "Sem violência ou grave ameaça, coisa restituída <b>até o recebimento da denúncia</b>, por ato voluntário: <b>art. 16</b>.", D: "No furto, a reparação <b>não extingue</b> a punibilidade: só reduz a pena.", E: "Crime impossível exige meio ineficaz ou objeto impróprio (art. 17). Não é o caso." },
        fonte: "CP, arts. 15, 16 e 17",
      },
    ],
  },
  {
    pasta: "pcto", nome: "Missão Polícia Civil Tocantins", banca: "PADRÃO CEBRASPE",
    qs: [
      {
        tipo: "ce", materia: "LEGISLAÇÃO ESPECIAL", tema: "⛓️ Prisão temporária",
        item: "Nos crimes hediondos, a prisão temporária tem prazo de trinta dias, prorrogável por igual período em caso de extrema e comprovada necessidade.",
        gabarito: "CERTO",
        pontos: [["⛓️", "Hediondos e equiparados: <b>30 + 30 dias</b>, em extrema e comprovada necessidade.", "Lei 8.072/1990, art. 2º, § 4º"], ["📅", "Regra geral da temporária: <b>5 + 5 dias</b>.", "Lei 7.960/1989, art. 2º"], ["👨‍⚖️", "É decretada pelo juiz, mediante representação do delegado ou requerimento do MP: <b>nunca de ofício</b>.", "Lei 7.960/1989, art. 2º"]],
        pegadinha: "A banca costuma trocar os prazos: <b>5 + 5</b> (regra) × <b>30 + 30</b> (hediondos). Guarde os dois.",
      },
      {
        tipo: "ce", materia: "DIREITO CONSTITUCIONAL", tema: "📢 Comunicação da prisão",
        item: "A prisão de qualquer pessoa e o local onde se encontre devem ser comunicados ao juiz competente e à família do preso, ou à pessoa por ele indicada, no prazo de até vinte e quatro horas.",
        gabarito: "ERRADO",
        pontos: [["📢", "A Constituição manda comunicar <b>imediatamente</b>, não em 24 horas.", "CF, art. 5º, LXII"], ["⏳", "As <b>24 horas</b> são do CPP: prazo para enviar o <b>auto de prisão em flagrante</b> ao juiz.", "CPP, art. 306, § 1º"], ["🗣️", "O preso também deve ser informado dos seus direitos, entre eles o de <b>permanecer calado</b>.", "CF, art. 5º, LXIII"]],
        pegadinha: "A banca misturou a CF (<b>imediatamente</b>) com o prazo do CPP (<b>24 horas</b>). Prazo em item de CF? Desconfie.",
      },
    ],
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
.alt .t{font-weight:600;line-height:1.3}.alt .t b{font-weight:900}
.alt.ok{background:${GREEN};border-color:${GREEN}}.alt.ok .l{border-color:#fff}
.ce{flex:1;height:110px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:50px;background:#16161B;border:4px solid #2A2A32}
.p{display:flex;gap:20px;padding:20px 0;border-top:2px solid #2A2A32}.p:first-child{border-top:0}
.p .e{font-size:42px;line-height:1;flex:none;width:54px;text-align:center}
.p .t{line-height:1.33;font-weight:600}.p .t b{font-weight:900}
.p .f{font-family:"JetBrains Mono",monospace;font-weight:700;font-size:20px;color:#E3192B;margin-top:6px}
.chip{position:absolute;left:184px;top:96px;right:70px;display:flex;justify-content:space-between;align-items:flex-start}
.chip>div:first-child{white-space:nowrap}.chip>div:last-child{max-width:330px}
.cta{position:absolute;left:70px;right:70px;bottom:40px;height:74px;border-radius:12px;background:#16161B;border:2px solid #2A2A32;display:flex;align-items:center;justify-content:space-between;padding:0 26px}`;

const page = (G, dir, inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="top"></div><div class="c tl"></div><div class="c tr"></div><div class="c br"></div><div class="c bl"></div>
<img src="${SELO}" style="position:absolute;left:70px;top:80px;width:92px">
<div class="chip"><div><div class="mono gray" style="font-size:20px">GRUPO DE ESTUDOS</div><div style="font-weight:900;font-size:28px;margin-top:4px;text-transform:uppercase;letter-spacing:-.5px">${G.nome}</div></div>
<div class="mono red" style="font-size:22px;text-align:right">${dir}</div></div>
${inner}
<div class="cta" style="justify-content:center"><span style="font-weight:800;font-size:27px">🎯 Treine no padrão da banca: <span class="red">1 simulado grátis por mês</span></span></div></body></html>`;

const LIM = 1200; // o conteúdo tem de acabar acima da faixa do rodapé

const questao = (G, Q, n, fs) => Q.tipo === "me" ? page(G, `// QUESTÃO ${n}<br><span class="gray">${G.banca}</span>`, `
<div id="corpo" class="w" style="top:212px">
  <div class="box" style="padding:20px 24px;margin-bottom:14px"><div class="mono gray" style="font-size:18px">${Q.materia} · ${Q.tema}</div>
  <div style="font-weight:700;font-size:${fs + 3}px;line-height:1.35;margin-top:8px">${Q.enun}</div></div>
  ${Q.alts.map(([l, t]) => `<div class="alt"><span class="l">${l}</span><span class="t" style="font-size:${fs}px">${t}</span></div>`).join("")}
  <div style="text-align:center;font-weight:800;font-size:30px;margin-top:16px">Responde aqui no grupo: <span class="red">qual letra?</span> 👇</div>
</div>`) : page(G, `// QUESTÃO ${n}<br><span class="gray">${G.banca}</span>`, `
<div id="corpo" class="w" style="top:212px">
  <h1 style="font-size:84px">Certo <span class="hit">ou errado?</span> 🧐</h1>
  <div class="box" style="padding:28px 30px;margin-top:30px"><div class="mono gray" style="font-size:20px">${Q.materia} · ${Q.tema}</div>
  <div style="font-weight:700;font-size:${fs + 9}px;line-height:1.4;margin-top:12px">${Q.item}</div></div>
  <div style="display:flex;gap:24px;margin-top:30px"><div class="ce">✅ CERTO</div><div class="ce">❌ ERRADO</div></div>
  <div style="text-align:center;font-weight:800;font-size:32px;margin-top:30px">Responde aqui no grupo: <span class="red">C</span> ou <span class="red">E</span>? 👇</div>
</div>`);

const gabarito = (G, Q, n, fs) => Q.tipo === "me" ? page(G, `// GABARITO ${n}<br><span class="gray">${Q.materia}</span>`, `
<div id="corpo" class="w" style="top:212px">
  <div style="display:inline-block;background:${GREEN};border-radius:14px;padding:8px 28px;margin-bottom:22px"><h1 style="font-size:80px">✅ Letra ${Q.certa}</h1></div>
  ${Q.alts.map(([l]) => `<div class="alt ${l === Q.certa ? "ok" : ""}"><span class="l">${l}</span><span class="t" style="font-size:${fs}px">${l === Q.certa ? "✅ " : "❌ "}${Q.porque[l]}</span></div>`).join("")}
  <div class="mono gray" style="font-size:19px;margin-top:10px">📚 ${Q.fonte}</div>
</div>`) : page(G, `// GABARITO ${n}<br><span class="gray">${Q.materia}</span>`, `
<div id="corpo" class="w" style="top:212px">
  <div style="display:inline-block;${Q.gabarito === "CERTO" ? `background:${GREEN};border:5px solid ${GREEN}` : "background:#16161B;border:5px solid #E3192B;box-shadow:0 0 50px rgba(227,25,43,.45)"};border-radius:14px;padding:10px 32px"><h1 style="font-size:96px">${Q.gabarito === "CERTO" ? "✅ CERTO" : `❌ <span class="hit">ERRADO</span>`}</h1></div>
  <div class="box" style="padding:10px 30px;margin-top:26px">${Q.pontos.map(([e, t, f]) => `<div class="p"><div class="e">${e}</div><div><div class="t" style="font-size:${fs}px">${t}</div><div class="f">${f}</div></div></div>`).join("")}</div>
  <div style="background:rgba(227,25,43,.14);border:3px solid #E3192B;border-radius:12px;padding:22px 28px;margin-top:22px">
    <div class="mono red" style="font-size:21px">🎯 PEGADINHA DA BANCA</div>
    <div style="font-size:${fs - 1}px;line-height:1.35;font-weight:600;margin-top:8px">${Q.pegadinha}</div>
  </div>
</div>`);

const browser = await chromium.launch();
const SO = process.argv.slice(2);
for (const G of GRUPOS.filter((g) => !SO.length || SO.includes(g.pasta))) {
  const out = path.join(ROOT, "grupos", G.pasta, "pack-questoes");
  fs.mkdirSync(out, { recursive: true });
  for (const [i, Q] of G.qs.entries()) {
    for (const [nome, fn, fs0] of [["1-questao", questao, Q.tipo === "me" ? 34 : 37], ["2-gabarito", gabarito, Q.tipo === "me" ? 37 : 36]]) {
      const pg = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
      let fsz = fs0;
      for (;;) {
        await pg.setContent(fn(G, Q, i + 1, fsz), { waitUntil: "load" });
        await pg.evaluate(() => document.fonts.ready);
        const bottom = await pg.evaluate(() => document.getElementById("corpo").getBoundingClientRect().bottom);
        if (bottom <= LIM || fsz <= 20) { console.log(G.pasta, `q${i + 1}`, nome, "fonte", fsz, "fim", Math.round(bottom)); break; }
        fsz -= 1;
      }
      await pg.screenshot({ path: path.join(out, `q${i + 1}-${nome}.png`) });
      await pg.close();
    }
  }
}
await browser.close();
