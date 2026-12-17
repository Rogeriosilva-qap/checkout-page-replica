// Quiz de Direito Constitucional NÍVEL DIFÍCIL (concursos policiais): folha de prova, 7 perguntas, 4 alternativas, 6 s cada.
// CTA final: promoção de Natal "Operação Papai Noel", cupom OPERACAOPAPAINOEL (15% nos planos pagos, válido até 06/01/2027,
// conferido na tabela cupons da plataforma em 17/12/2026).
// Bases (CF/88): art. 5º, XLII (racismo inafiançável e imprescritível; tortura, tráfico e terrorismo inafiançáveis: XLIII);
// art. 5º, LXXII e LXIX (habeas data; mandado de segurança residual); art. 5º, LVIII (identificação criminal só nas hipóteses
// da lei); art. 142, § 3º, IV (militar: proibidas sindicalização e greve) e art. 14, § 8º (militar alistável é elegível);
// art. 5º, LXI (prisão sem flagrante nem ordem judicial: transgressão militar ou crime propriamente militar);
// art. 144 (rol; polícias penais pela EC 104/2019; Força Nacional não está no rol); art. 5º, LI (extradição do naturalizado).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nq from "../data/narracao-quiz-const-dificil.json";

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
  { id: 1, q: "Qual destes é inafiançável E imprescritível?", ops: ["Tortura", "Tráfico de drogas", "Racismo", "Terrorismo"], certa: 2 },
  { id: 2, q: "Para conhecer seus dados em registro de órgão público, o remédio é…", ops: ["Mandado de segurança", "Habeas data", "Ação popular", "Mandado de injunção"], certa: 1 },
  { id: 3, q: "Quem já é civilmente identificado pode passar por identificação criminal?", ops: ["Nunca", "Sempre que for preso", "Só com ordem do delegado", "Sim, nas hipóteses previstas em lei"], certa: 3 },
  { id: 4, q: "Ao militar das Forças Armadas, a CF proíbe…", ops: ["Sindicalização e greve", "Votar", "Ser eleito", "Casar sem autorização"], certa: 0 },
  { id: 5, q: "Sem flagrante e sem ordem judicial, a prisão é admitida em caso de…", ops: ["Crime hediondo", "Transgressão militar ou crime propriamente militar", "Tráfico de drogas", "Reincidência"], certa: 1 },
  { id: 6, q: "Qual destes NÃO está no rol do art. 144 da CF?", ops: ["Polícias penais", "Polícia ferroviária federal", "Polícias militares", "Força Nacional de Segurança Pública"], certa: 3 },
  { id: 7, q: "O brasileiro naturalizado pode ser extraditado por tráfico de drogas cometido…", ops: ["Antes ou depois da naturalização", "Só antes da naturalização", "Só depois da naturalização", "Nunca: brasileiro não é extraditado"], certa: 0 },
];

// ---------------- tempo ----------------
const HOOK = 4 + d("h") + 4;
const durQ = (q: Q) => ROLA + d(`q${q.id}`) + CONTA + 2 + d(`r${q.id}`) + 16;
const ini = QS.reduce<number[]>((a, q, i) => [...a, i ? a[i - 1] + durQ(QS[i - 1]) : HOOK], []);
const revela = (i: number) => ini[i] + ROLA + d(`q${QS[i].id}`) + CONTA;
const FIM = 4 + d("fim") + 24;
export const TOTAL_QUIZ_CONST_DIFICIL = ini[6] + durQ(QS[6]) + FIM;
export const timelineQuizConstDificil = () => ({ total: TOTAL_QUIZ_CONST_DIFICIL / 30, scenes: [{ id: "gancho", start: 0, frames: HOOK }, ...QS.map((q, i) => ({ id: `q${q.id}`, start: ini[i] / 30, frames: durQ(q) })), { id: "cta", start: (TOTAL_QUIZ_CONST_DIFICIL - FIM) / 30, frames: FIM }] });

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
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.red }}>DIREITO CONSTITUCIONAL · NÍVEL DIFÍCIL 🔥</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.02, letterSpacing: -2, color: TINTA, marginTop: 10, textTransform: "uppercase" }}>Quiz de <span style={{ color: C.red, fontStyle: "italic" }}>Constitucional</span></div>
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
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>// NÍVEL DIFÍCIL · 4 ALTERNATIVAS · 6 S</div>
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
const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  const promoEm = Math.round((N.cenas.fim.palavras.find((w) => /presente/i.test(w.text))?.start ?? 3) * 30) + 4;
  const p = spring({ frame: f - promoEm, fps, config: { damping: 13, stiffness: 200 } });
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3) * 0.03;
  return (
    <AbsoluteFill style={{ background: `rgba(14,14,17,${s})` }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 250, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 14 }}>// RESULTADO</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff" }}>Quantas você <span style={{ color: C.red, fontStyle: "italic" }}>acertou?</span></div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 520, height: 130, borderRadius: 22, background: "rgba(227,25,43,.08)", border: `5px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff", opacity: s }}>COMENTA: <span style={{ color: C.red, marginLeft: 18 }}>_/7</span> 👇</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 720, borderRadius: 28, background: C.box, border: `4px solid ${C.red}`, padding: "34px 40px 38px", boxShadow: "0 0 70px rgba(227,25,43,.35)", opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + 0.1 * p})` }}>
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p }}>
        <Selo size={80} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 14 }}>LINK NA BIO 👆</div>
      </div>
    </AbsoluteFill>
  );
};

export const QuizConstDificilVideo: React.FC = () => {
  const tot = TOTAL_QUIZ_CONST_DIFICIL;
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
      <Audio src={staticFile("trilha-quiz-const-dificil.wav")} volume={(fr) => 0.11 * interpolate(fr, [tot - 20, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

export const CapaQuizConstDificil: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 90, right: 90, top: 300, height: 1000, borderRadius: 28, background: PAPEL, transform: "rotate(-3deg)", boxShadow: "0 40px 100px rgba(0,0,0,.6)", padding: "70px 60px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red }}>DIREITO CONSTITUCIONAL · POLICIAL</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 0.98, letterSpacing: -3, color: TINTA, marginTop: 20, textTransform: "uppercase" }}>Quiz de Constitucional <span style={{ color: C.red, fontStyle: "italic" }}>nível difícil</span> 🔥</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.red, marginTop: 36 }}>"Tava fácil"? Então toma. 😏</div>
      <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: TINTA }}>Qual é inafiançável E imprescritível?</div>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        {["A) Tortura", "B) Tráfico de drogas", "C) Racismo", "D) Terrorismo"].map((t, i) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONT, fontWeight: 800, fontSize: 42, color: i === 0 ? TINTA : "#8A8A90" }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, border: `5px solid ${TINTA}`, opacity: i === 0 ? 1 : 0.4 }} />{t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 60, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: TINTA, opacity: 0.7 }}>7 QUESTÕES · 6 S CADA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={110} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
