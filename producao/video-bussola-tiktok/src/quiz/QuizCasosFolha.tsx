// Quiz "Casos práticos estilo FGV" — 5 casos (situação + pergunta), 4 alternativas, 5 s. Bases: CP art. 24 (estado de necessidade:
// perigo atual sem agressão humana); CPP art. 302, III (flagrante impróprio) e art. 301 (qualquer do povo pode prender); CP art. 157
// (arma de brinquedo = grave ameaça, sem majorante de arma de fogo do §2º-A, I); Lei 11.343 art. 48, §2º (consumo: TCO, sem flagrante);
// poder de polícia: autoexecutoriedade. Questões inéditas, não são de prova oficial.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nq from "../data/narracao-quiz-casos-fgv.json";

const N = nq as Narr;
const VERDE = "#22B35E";
const PAPEL = "#F7F5F0";
const TINTA = "#15151A";
const d = (id: string) => Math.ceil(N.cenas[id].duracao * 30);
const CONTA = 150; // 5 segundos
const ROLA = 14;

type Q = { id: number; caso: string; q: string; ops: [string, string, string, string]; certa: 0 | 1 | 2 | 3 };
const QS: Q[] = [
  { id: 1, caso: "Durante um incêndio no prédio, Ana arromba a porta do apartamento vizinho, vazio, para fugir das chamas com a filha.", q: "A conduta de Ana está amparada por:", ops: ["legítima defesa", "estado de necessidade", "estrito cumprimento do dever legal", "exercício regular de direito"], certa: 1 },
  { id: 2, caso: "Logo após furtar uma loja, Lucas foge. Um guarda municipal o persegue sem perdê-lo de vista e o detém 20 minutos depois.", q: "Trata-se de flagrante:", ops: ["próprio", "impróprio (quase-flagrante)", "presumido", "ilegal: guarda não pode prender"], certa: 1 },
  { id: 3, caso: "Tiago aponta uma arma de brinquedo para a vítima, que acredita ser verdadeira, e leva o celular dela.", q: "Tiago cometeu:", ops: ["furto", "roubo com aumento por arma de fogo", "roubo simples", "extorsão"], certa: 2 },
  { id: 4, caso: "Em abordagem, a polícia encontra com Rafael pequena quantidade de cocaína, que ele diz ser para consumo próprio. Nada indica tráfico.", q: "O procedimento correto é:", ops: ["prisão em flagrante por tráfico", "termo circunstanciado, sem prisão em flagrante", "prisão preventiva imediata", "advertência verbal, sem registro"], certa: 1 },
  { id: 5, caso: "Um fiscal da prefeitura encontra alimentos estragados à venda e os apreende na hora, sem ordem judicial.", q: "Esse ato se baseia no atributo do poder de polícia chamado:", ops: ["discricionariedade", "autoexecutoriedade", "presunção de legitimidade", "tipicidade"], certa: 1 },
];

// ---------------- tempo ----------------
const HOOK = 4 + d("h") + 4;
const durQ = (q: Q) => ROLA + d(`q${q.id}`) + CONTA + 2 + d(`r${q.id}`) + 16;
const ini = QS.reduce<number[]>((a, q, i) => [...a, i ? a[i - 1] + durQ(QS[i - 1]) : HOOK], []);
const revela = (i: number) => ini[i] + ROLA + d(`q${QS[i].id}`) + CONTA;
const FIM = 4 + d("fim") + 24;
export const TOTAL_QUIZ_CASOS = ini[QS.length - 1] + durQ(QS[QS.length - 1]) + FIM;
export const timelineQuizCasos = () => ({ total: TOTAL_QUIZ_CASOS / 30, scenes: [{ id: "gancho", start: 0, frames: HOOK }, ...QS.map((q, i) => ({ id: `q${q.id}`, start: ini[i] / 30, frames: durQ(q) })), { id: "cta", start: (TOTAL_QUIZ_CASOS - FIM) / 30, frames: FIM }] });

// ---------------- folha ----------------
const JANELA = { x: 50, y: 250, w: 980, h: 1330 };
const CAB = 250; // cabeçalho da folha
const BLOCO = 1000;
const casoH = (q: Q) => Math.ceil(q.caso.length / 38) * 45 + 40 + 20;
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
      <div style={{ marginLeft: 84, marginBottom: 20, background: "#ECE8DF", borderLeft: `6px solid ${C.red}`, borderRadius: 10, padding: "18px 22px", fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.3, color: TINTA }}><span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, display: "block", marginBottom: 6 }}>CASO {q.id}</span>{q.caso}</div>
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
      const n = 5 - Math.floor(passado / 30);
      const pulso = 1 - (passado % 30) / 30;
      relogio = <div style={{ position: "absolute", right: 40, top: yQ + 40 }}><Relogio n={n} pulso={pulso * pulso} /></div>;
    }
    // caneta: passeia sobre a pergunta e, na revelação, desce até a alternativa certa
    const rv = revela(a);
    // altura estimada (quebra de linha) para a caneta achar a alternativa certa
    const qLin = Math.ceil(q.q.length / 25);
    const opH = (o: string) => Math.max(46, Math.ceil(o.length / 26) * 42) + 16 + 10;
    const yOp = (k: number) => yQ + casoH(q) + Math.max(62, qLin * 49 + 4) + 22 + q.ops.slice(0, k).reduce((acc, o) => acc + opH(o), 0) + 8;
    const base = { x: 800 + Math.sin(f / 9) * 14, y: yQ + casoH(q) + 200 + Math.cos(f / 11) * 10 };
    const t = interpolate(f, [rv - 10, rv], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const x = base.x + (120 - base.x) * t;
    const y = base.y + (yOp(q.certa) - 70 - base.y) * t;
    caneta = <div style={{ position: "absolute", left: x, top: y }}><Caneta /></div>;
  }

  return (
    <div style={{ position: "absolute", left: JANELA.x, top: JANELA.y, width: JANELA.w, height: JANELA.h, borderRadius: 28, overflow: "hidden", background: PAPEL, boxShadow: "0 40px 100px rgba(0,0,0,.6)", transform: `translateY(${(1 - entra) * 300}px)`, opacity: entra }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: -rol }}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 50 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.red }}>CASOS PRÁTICOS · ESTILO FGV</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1.02, letterSpacing: -2, color: TINTA, marginTop: 10, textTransform: "uppercase" }}>Você resolve <span style={{ color: C.red, fontStyle: "italic" }}>esses casos?</span></div>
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
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>// 5 CASOS PRÁTICOS · ESTILO FGV · 5 S</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff" }}>{a < 0 ? "0" : a + 1}<span style={{ color: C.gray }}>/{QS.length}</span></div>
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

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ background: `rgba(14,14,17,${0.98 * s})` }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 380, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 16 }}>// RESULTADO</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 116, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff" }}>Quantas você <span style={{ color: C.red, fontStyle: "italic" }}>acertou?</span></div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 760, height: 180, borderRadius: 24, background: "rgba(227,25,43,.08)", border: `5px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 72, color: "#fff", opacity: s }}>COMENTA: <span style={{ color: C.red, marginLeft: 20 }}>_/5</span> 👇</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: s }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Selo size={100} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.red }}>SEGUE {HANDLE}</div>
        <div style={{ marginTop: 20, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", background: C.red, padding: "12px 34px", borderRadius: 14 }}>SIMULADOS NO LINK DA BIO 👆</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "#fff", marginTop: 6 }}>COMECE PELO PLANO GRATUITO</div>
      </div>
    </AbsoluteFill>
  );
};

export const QuizCasosFolhaVideo: React.FC = () => {
  const tot = TOTAL_QUIZ_CASOS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      <Topo />
      <Folha />
      <Voz id="h" at={4} />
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
      <Sequence from={tot - FIM}><Fim /><Voz id="fim" at={4} /><Sfx nome="pop" at={6} vol={0.4} dur={15} /></Sequence>
      <Audio src={staticFile("trilha-quiz-casos-fgv.wav")} volume={(fr) => 0.11 * interpolate(fr, [tot - 20, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

export const CapaQuizCasosFolha: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 90, right: 90, top: 300, height: 1000, borderRadius: 28, background: PAPEL, transform: "rotate(-3deg)", boxShadow: "0 40px 100px rgba(0,0,0,.6)", padding: "70px 60px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red }}>CASOS PRÁTICOS · ESTILO FGV</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 0.98, letterSpacing: -3, color: TINTA, marginTop: 20, textTransform: "uppercase" }}>Você resolve <span style={{ color: C.red, fontStyle: "italic" }}>esses casos?</span></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.red, marginTop: 40 }}>⏱️ 5 CASOS · 5 S CADA</div>
      <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 900, fontSize: 44, color: TINTA }}>Assalto com arma de brinquedo. Qual é o crime?</div>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        {["A) furto", "B) roubo com aumento", "C) roubo simples", "D) extorsão"].map((t, i) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: TINTA }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, border: `5px solid ${TINTA}`, opacity: 1 }} />{t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 60, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: TINTA, opacity: 0.7 }}>PENAL · PROCESSO PENAL · DROGAS · ADMINISTRATIVO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={110} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
