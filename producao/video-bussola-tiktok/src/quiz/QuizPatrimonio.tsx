// Quiz de Direito Penal: Crimes contra o Patrimônio (7 perguntas, 4 alternativas, 6 s), todas tiradas da Ficha Tática
// "Crimes contra o patrimônio" da plataforma. A nº 1 é a do Desafio do Dia que o usuário mandou nos grupos (só 1 aluno acertou).
// Conferido no Planalto (CP compilado) em 23/12/2026: arts. 155, 157, 171 e 180 com penas da Lei 15.397/2026; arts. 181-183.
// Bases: art. 183, III (Q1); STJ Tema 934 (Q2); art. 157, § 1º (Q3); Súmula 96 STJ (Q4); art. 171 (Q5); art. 180, § 3º (Q6); art. 182, II (Q7).
// Gancho: só a nº 1 foi mandada nos grupos; as outras são inéditas. Não é questão de prova real (origem IA na plataforma):
// dizemos só que o assunto cai em prova de Polícia Civil (está nos editais PCMG/PCPR cadastrados).
// CTA: cadastro grátis + cupom OPERACAOPAPAINOEL (15%, planos pagos, até 06/01/2027).
import React from "react";
import { AbsoluteFill, Audio, Img, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nq from "../data/narracao-quiz-patrimonio.json";

const N = nq as Narr;
const VERDE = "#22B35E";
const PAPEL = "#F7F5F0";
const TINTA = "#15151A";
const d = (id: string) => Math.ceil(N.cenas[id].duracao * 30);
const SEG = 6;
const CONTA = SEG * 30;
const ROLA = 14;

type Q = { id: number; q: string; ops: [string, string, string, string]; certa: 0 | 1 | 2 | 3 };
const QS: Q[] = [
  { id: 1, q: "Gustavo, 30 anos, furtou sem violência joias do pai, de 67 anos, com quem não mora. Gustavo…", ops: ["responde pelo furto", "só responde se houver representação", "é isento: não houve violência", "é isento: crime contra ascendente"], certa: 0 },
  { id: 2, q: "Pega o celular, corre e é preso 2 minutos depois, ainda com ele. O furto foi…", ops: ["tentado: faltou posse mansa e pacífica", "consumado: houve inversão da posse", "crime impossível", "tentado: a coisa foi recuperada"], certa: 1 },
  { id: 3, q: "Subtraiu escondido e, flagrado, ameaçou o vigia para fugir com a coisa. É…", ops: ["furto e ameaça", "roubo próprio", "roubo impróprio", "extorsão"], certa: 2 },
  { id: 4, q: "Sob ameaça, exige um PIX, mas a vítima não paga. A extorsão…", ops: ["é tentada", "está consumada", "é fato atípico", "vira roubo tentado"], certa: 1 },
  { id: 5, q: "Vende um carro que não existe e a vítima faz o PIX, enganada. É…", ops: ["furto mediante fraude", "estelionato", "extorsão", "receptação"], certa: 1 },
  { id: 6, q: "Compra celular novo por R$ 300 de um desconhecido na rua. Em tese, é…", ops: ["receptação dolosa (caput)", "receptação culposa (§ 3º)", "fato atípico", "furto"], certa: 1 },
  { id: 7, q: "Furtou, sem violência, do próprio irmão. Nesse caso…", ops: ["é isento de pena", "só se procede mediante representação", "a ação é privada", "nada muda: irmão não tem regra especial"], certa: 1 },
];

// ---------------- tempo ----------------
const HOOK = 4 + d("h") + 4;
const durQ = (q: Q) => ROLA + d(`q${q.id}`) + CONTA + 2 + d(`r${q.id}`) + 16;
const ini = QS.reduce<number[]>((a, q, i) => [...a, i ? a[i - 1] + durQ(QS[i - 1]) : HOOK], []);
const revela = (i: number) => ini[i] + ROLA + d(`q${QS[i].id}`) + CONTA;
const FIM = 4 + d("fim") + 24;
export const TOTAL_QUIZ_PATRIMONIO = ini[6] + durQ(QS[6]) + FIM;
export const timelineQuizPatrimonio = () => ({ total: TOTAL_QUIZ_PATRIMONIO / 30, scenes: [{ id: "gancho", start: 0, frames: HOOK }, ...QS.map((q, i) => ({ id: `q${q.id}`, start: ini[i] / 30, frames: durQ(q) })), { id: "cta", start: (TOTAL_QUIZ_PATRIMONIO - FIM) / 30, frames: FIM }] });

// ---------------- folha ----------------
const JANELA = { x: 50, y: 250, w: 980, h: 1330 };
const CAB = 250; // cabeçalho da folha
const BLOCO = 640;
const topoBloco = (i: number) => CAB + i * BLOCO;

const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.4, dur = 25 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
const Voz: React.FC<{ id: string; at: number }> = ({ id, at }) => (
  <Sequence from={at} durationInFrames={d(id) + 2} layout="none"><Audio src={staticFile(N.cenas[id].arquivo)} /></Sequence>
);

const Check: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <circle cx="12" cy="12" r="12" fill={C.red} />
    <path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** índice da pergunta ativa (0..6) ou -1 no gancho */
const ativa = (f: number) => { let a = -1; ini.forEach((s, i) => { if (f >= s) a = i; }); return a; };

const Bloco: React.FC<{ q: Q; i: number; f: number }> = ({ q, i, f }) => {
  const a = ativa(f);
  const respondida = f >= revela(i);
  const atual = a === i;
  const s = respondida ? Math.min(1, (f - revela(i)) / 6) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: topoBloco(i), height: BLOCO, padding: "0 170px 0 56px", opacity: a >= 0 && i < a && !atual ? 0.55 : 1 }}>
      <div style={{ display: "flex", gap: 22, alignItems: "flex-start" }}>
        <div style={{ width: 62, height: 62, borderRadius: "50%", background: atual ? C.red : TINTA, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 36, flexShrink: 0 }}>{q.id}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1.12, color: TINTA, paddingTop: 4, background: atual && !respondida ? "linear-gradient(transparent 55%, rgba(227,25,43,.18) 55%)" : "none" }}>{q.q}</div>
      </div>
      <div style={{ marginTop: 22, marginLeft: 84, display: "flex", flexDirection: "column", gap: 10 }}>
        {q.ops.map((o, k) => {
          const certa = respondida && k === q.certa;
          const apagada = respondida && k !== q.certa;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, padding: "8px 16px", borderRadius: 12, background: certa ? `rgba(227,25,43,${0.14 * s})` : "transparent", opacity: apagada ? 0.4 : 1 }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#8A8A93", width: 26 }}>{"ABCD"[k]}</div>
              {certa ? <div style={{ transform: `scale(${0.6 + 0.4 * s})` }}><Check size={46} /></div> : <div style={{ width: 46, height: 46, borderRadius: "50%", border: `4px solid ${TINTA}`, boxSizing: "border-box", opacity: 0.85 }} />}
              <div style={{ fontFamily: FONT, fontWeight: certa ? 900 : 600, fontSize: 38, color: certa ? C.red : TINTA, lineHeight: 1.1 }}>{o}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** relógio-despertador com contagem 5…1 */
const Relogio: React.FC<{ n: number; pulso: number }> = ({ n, pulso }) => (
  <div style={{ width: 130, height: 130, position: "relative", transform: `scale(${1 + pulso * 0.12}) rotate(${Math.sin(pulso * 8) * 6}deg)` }}>
    <div style={{ position: "absolute", left: 6, top: 0, width: 40, height: 40, borderRadius: "50%", background: C.red }} />
    <div style={{ position: "absolute", right: 6, top: 0, width: 40, height: 40, borderRadius: "50%", background: C.red }} />
    <div style={{ position: "absolute", left: 10, top: 14, width: 110, height: 110, borderRadius: "50%", background: "#fff", border: `9px solid ${C.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: TINTA }}>{n}</div>
  </div>
);

/** caneta vermelha */
const Caneta: React.FC = () => (
  <svg width="150" height="150" viewBox="0 0 100 100" style={{ display: "block", filter: "drop-shadow(4px 8px 10px rgba(0,0,0,.35))" }}>
    <g transform="rotate(-40 50 50)">
      <rect x="40" y="2" width="20" height="62" rx="5" fill={C.red} />
      <rect x="40" y="2" width="20" height="14" rx="5" fill={C.redDark} />
      <rect x="40" y="50" width="20" height="8" fill="#2A2A32" />
      <polygon points="40,64 60,64 50,90" fill="#E9D9C0" />
      <polygon points="46,80 54,80 50,90" fill={TINTA} />
    </g>
  </svg>
);

const Folha: React.FC = () => {
  const f = useCurrentFrame();
  const a = ativa(f);
  // rolagem: cada pergunta sobe para o topo da janela
  const alvo = (i: number) => (i < 0 ? 0 : Math.max(0, topoBloco(i) - 190));
  let rol = 0;
  if (a >= 0) {
    const de = alvo(a - 1 < 0 ? -1 : a - 1);
    rol = interpolate(f, [ini[a], ini[a] + ROLA], [a === 0 ? 0 : de, alvo(a)], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  }
  if (a === 0) rol = interpolate(f, [ini[0], ini[0] + ROLA], [0, alvo(0)], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f, fps, config: { damping: 16, stiffness: 160, mass: 0.7 } });

  // relógio e caneta da pergunta ativa
  let relogio: React.ReactNode = null;
  let caneta: React.ReactNode = null;
  if (a >= 0) {
    const q = QS[a];
    const ct = ini[a] + ROLA + d(`q${q.id}`);
    const yQ = topoBloco(a) - rol; // topo do bloco dentro da janela
    if (f >= ct && f < revela(a)) {
      const passado = f - ct;
      const n = SEG - Math.floor(passado / 30);
      const pulso = 1 - (passado % 30) / 30;
      relogio = <div style={{ position: "absolute", right: 40, top: yQ + 40 }}><Relogio n={n} pulso={pulso * pulso} /></div>;
    }
    // caneta: passeia sobre a pergunta e, na revelação, desce até a alternativa certa
    const rv = revela(a);
    // altura estimada (quebra de linha) para a caneta achar a alternativa certa
    const qLin = Math.ceil(q.q.length / 25);
    const opH = (o: string) => Math.max(46, Math.ceil(o.length / 26) * 42) + 16 + 10;
    const yOp = (k: number) => yQ + Math.max(62, qLin * 49 + 4) + 22 + q.ops.slice(0, k).reduce((acc, o) => acc + opH(o), 0) + 8;
    const base = { x: 800 + Math.sin(f / 9) * 14, y: yQ + 200 + Math.cos(f / 11) * 10 };
    const t = interpolate(f, [rv - 10, rv], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const x = base.x + (120 - base.x) * t;
    const y = base.y + (yOp(q.certa) - 70 - base.y) * t;
    caneta = <div style={{ position: "absolute", left: x, top: y }}><Caneta /></div>;
  }

  return (
    <div style={{ position: "absolute", left: JANELA.x, top: JANELA.y, width: JANELA.w, height: JANELA.h, borderRadius: 28, overflow: "hidden", background: PAPEL, boxShadow: "0 40px 100px rgba(0,0,0,.6)", transform: `translateY(${(1 - entra) * 300}px)`, opacity: entra }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: -rol }}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 50 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.red }}>DIREITO PENAL · FICHA TÁTICA</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.02, letterSpacing: -2, color: TINTA, marginTop: 10, textTransform: "uppercase" }}>Crimes contra o <span style={{ color: C.red, fontStyle: "italic" }}>patrimônio</span></div>
          <div style={{ height: 4, background: TINTA, marginTop: 22, opacity: 0.15 }} />
        </div>
        {QS.map((q, i) => <Bloco key={q.id} q={q} i={i} f={f} />)}
      </div>
      {relogio}
      {caneta}
    </div>
  );
};

const Topo: React.FC = () => {
  const f = useCurrentFrame();
  const a = ativa(f);
  const resp = QS.filter((_, i) => f >= revela(i)).length;
  return (
    <>
      <div style={{ position: "absolute", left: 60, right: 60, top: 120, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>// PATRIMÔNIO · 4 ALTERNATIVAS · 6 S</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff" }}>{a < 0 ? "0" : a + 1}<span style={{ color: C.gray }}>/7</span></div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 182, display: "flex", gap: 10 }}>
        {QS.map((q, i) => <div key={q.id} style={{ flex: 1, height: 12, borderRadius: 6, background: i < resp ? C.red : i === a ? "rgba(227,25,43,.45)" : C.border }} />)}
      </div>
    </>
  );
};

const Fundo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.glow} 0%, rgba(14,14,17,0) 60%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: C.red }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1660, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray }}>{HANDLE}</div>
  </AbsoluteFill>
);

const CUPOM = "OPERACAOPAPAINOEL";
const NOEL_EM = Math.round((N.cenas.fim.palavras.find((w) => /^papai/i.test(w.text))?.start ?? 11) * 30) + 4;
const PapaiNoel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < NOEL_EM - 4) return null;
  const s = spring({ frame: f - NOEL_EM + 4, fps, config: { damping: 8, stiffness: 200 } });
  const balanca = Math.sin(((f - NOEL_EM) / fps) * Math.PI * 4) * 8;
  return <div style={{ position: "absolute", right: 40, top: 560, fontSize: 190, lineHeight: 1, transform: `scale(${s}) rotate(${balanca}deg)`, transformOrigin: "50% 90%", filter: "drop-shadow(0 10px 30px rgba(0,0,0,.6))", zIndex: 5 }}>🎅</div>;
};
const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  const em = (re: RegExp, pad: number) => Math.round((N.cenas.fim.palavras.find((w) => re.test(w.text))?.start ?? pad) * 30) + 4;
  const fichaEm = em(/^todas/i, 2.5);
  const promoEm = em(/^presente/i, 9);
  const fi = spring({ frame: f - fichaEm, fps, config: { damping: 15, stiffness: 160 } });
  const p = spring({ frame: f - promoEm, fps, config: { damping: 13, stiffness: 200 } });
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3) * 0.03;
  const sai = interpolate(f, [promoEm - 4, promoEm + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `rgba(14,14,17,${s})` }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 230, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 14 }}>// RESULTADO</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff" }}>Quantas você <span style={{ color: C.red, fontStyle: "italic" }}>acertou?</span></div>
        <div style={{ display: "inline-block", marginTop: 22, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", border: `5px solid ${C.red}`, borderRadius: 18, padding: "8px 26px", background: "rgba(227,25,43,.1)" }}>COMENTA: <span style={{ color: C.red }}>_/7</span> 👇</div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 660, height: 720, display: "flex", gap: 34, alignItems: "center", opacity: fi * sai, transform: `translateY(${(1 - fi) * 80}px)` }}>
        <div style={{ position: "relative", width: 400, height: 720, flex: "none", transform: "rotate(-4deg)" }}>
          <Img src={staticFile("quiz-patrimonio/ficha-5.png")} style={{ position: "absolute", left: 40, top: 30, width: 360, borderRadius: 14, boxShadow: "0 20px 60px rgba(0,0,0,.7)", opacity: 0.85 }} />
          <Img src={staticFile("quiz-patrimonio/ficha-1.png")} style={{ position: "absolute", left: 0, top: 0, width: 360, borderRadius: 14, border: `4px solid ${C.red}`, boxShadow: "0 24px 70px rgba(0,0,0,.8)" }} />
        </div>
        <div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.red, letterSpacing: 1 }}>// FICHA TÁTICA</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1, textTransform: "uppercase", color: "#fff", marginTop: 12 }}>Todas as respostas <span style={{ color: C.red, fontStyle: "italic" }}>estão aqui</span></div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1.2, color: C.gray, marginTop: 18 }}>Furto, roubo, extorsão, estelionato, receptação e imunidades, com as penas atuais.</div>
          <div style={{ display: "inline-block", marginTop: 26, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", background: C.red, padding: "10px 22px", borderRadius: 14 }}>CADASTRE-SE GRÁTIS</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 680, borderRadius: 28, background: C.box, border: `4px solid ${C.red}`, padding: "34px 40px 38px", boxShadow: "0 0 70px rgba(227,25,43,.35)", opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + 0.1 * p})` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.red, letterSpacing: 2 }}>🎅 PRESENTE DE NATAL</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 0.98, letterSpacing: -2, textTransform: "uppercase", color: "#fff", marginTop: 12 }}>Operação <span style={{ color: C.red, fontStyle: "italic" }}>Papai Noel</span></div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 18 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 130, lineHeight: 1, color: C.red }}>15%</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: "#fff", textTransform: "uppercase" }}>de desconto<br />nos planos pagos</div>
        </div>
        <div style={{ marginTop: 22, display: "flex", justifyContent: "center" }}>
          <div style={{ border: "4px dashed #fff", borderRadius: 14, padding: "12px 26px", fontFamily: MONO, fontWeight: 700, fontSize: 48, color: "#fff", letterSpacing: 2, background: C.red, transform: `scale(${pulse})` }}>{CUPOM}</div>
        </div>
        <div style={{ marginTop: 18, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray }}>CUPOM VÁLIDO ATÉ 06/01</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: fi }}>
        <Selo size={80} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 14 }}>LINK NA BIO 👆</div>
      </div>
    </AbsoluteFill>
  );
};

/** carimbo do gancho: a questão 1 foi mandada nos grupos e só 1 aluno acertou */
const Carimbo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 10, fps, config: { damping: 9, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", left: 120, right: 200, top: 760, transform: `rotate(-8deg) scale(${2 - s})`, opacity: s, border: `8px solid ${C.red}`, borderRadius: 18, padding: "22px 26px", background: "rgba(247,245,240,.94)", textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>A Nº 1 FOI PARA OS NOSSOS GRUPOS</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 86, lineHeight: 1, color: C.red, textTransform: "uppercase", marginTop: 6 }}>Só 1 aluno acertou 😳</div>
    </div>
  );
};

export const QuizPatrimonioVideo: React.FC = () => {
  const tot = TOTAL_QUIZ_PATRIMONIO;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      <Topo />
      <Folha />
      <Voz id="h" at={4} />
      <Sequence from={0} durationInFrames={HOOK + 6}><Carimbo /></Sequence>
      <Sfx nome="whoosh" at={0} vol={0.25} dur={16} />
      {QS.map((q, i) => {
        const ct = ini[i] + ROLA + d(`q${q.id}`);
        return (
          <React.Fragment key={q.id}>
            <Sfx nome="whoosh" at={ini[i]} vol={0.16} dur={14} />
            <Voz id={`q${q.id}`} at={ini[i] + ROLA} />
            <Sequence from={Math.max(0, ct)} durationInFrames={CONTA} layout="none"><Audio src={staticFile("sfx/memes/relogio.wav")} volume={0.35} /></Sequence>
            <Sfx nome="ding" at={revela(i)} vol={0.45} dur={25} />
            <Voz id={`r${q.id}`} at={revela(i) + 2} />
          </React.Fragment>
        );
      })}
      <Sequence from={tot - FIM}><Fim /><PapaiNoel /><Voz id="fim" at={4} /><Sfx nome="hohoho" at={NOEL_EM - 6} vol={0.16} dur={66} /><Sfx nome="pop" at={6} vol={0.4} dur={15} /></Sequence>
      <Audio src={staticFile("trilha-quiz-patrimonio.wav")} volume={(fr) => 0.11 * interpolate(fr, [tot - 20, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

export const CapaQuizPatrimonio: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 90, right: 90, top: 300, height: 1000, borderRadius: 28, background: PAPEL, transform: "rotate(-3deg)", boxShadow: "0 40px 100px rgba(0,0,0,.6)", padding: "70px 60px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red }}>DIREITO PENAL · PATRIMÔNIO</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 0.98, letterSpacing: -3, color: TINTA, marginTop: 20, textTransform: "uppercase" }}>Só 1 aluno <span style={{ color: C.red, fontStyle: "italic" }}>acertou</span> essa 😳</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.red, marginTop: 36 }}>Você acerta? Comenta a letra 👇</div>
      <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: TINTA }}>Filho de 30 anos furta, sem violência, joias do pai de 67. Ele…</div>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        {["A) responde pelo furto", "B) depende de representação", "C) é isento: sem violência", "D) é isento: pai é ascendente"].map((t, i) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONT, fontWeight: 800, fontSize: 42, color: i === 0 ? TINTA : "#8A8A90" }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, border: `5px solid ${TINTA}`, opacity: i === 0 ? 1 : 0.4 }} />{t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 60, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: TINTA, opacity: 0.7 }}>CAI EM PROVA DE POLÍCIA CIVIL · 7 QUESTÕES</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={110} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
