// Quiz rápido: 7 questões da Lei 13.022/2014 (Estatuto Geral das Guardas Municipais) — vale para qualquer GCM do país.
// Paleta do perfil (preto + vermelho, Inter 900 + JetBrains Mono). Voz do Eduardo sem filtro. Sons originais.
// Fontes conferidas: art. 2º (caráter civil), 3º III (patrulhamento preventivo), 10 IV e V (nível médio, 18 anos),
// 13 II (controle externo = ouvidoria), 7º III (0,2% acima de 500 mil hab.), 19 (sem denominação militar).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nq from "../data/narracao-quiz-gcm.json";

const N = nq as Narr;
const VERDE = "#22B35E";
const d = (id: string) => Math.ceil(N.cenas[id].duracao * 30);
const PENSA = 40; // cronômetro depois da pergunta
const PAD = 4;

type Q = { id: number; art: string; q: string; a: string; b: string; certa: "a" | "b" };
const QS: Q[] = [
  { id: 1, art: "ART. 2º", q: "A guarda municipal tem caráter…", a: "CIVIL", b: "MILITAR", certa: "a" },
  { id: 2, art: "ART. 3º", q: "Pela lei, o patrulhamento da guarda é…", a: "OSTENSIVO", b: "PREVENTIVO", certa: "b" },
  { id: 3, art: "ART. 10", q: "Idade mínima pra ser guarda:", a: "18 ANOS", b: "21 ANOS", certa: "a" },
  { id: 4, art: "ART. 10", q: "Escolaridade mínima exigida:", a: "SUPERIOR", b: "NÍVEL MÉDIO", certa: "b" },
  { id: 5, art: "ART. 13", q: "Quem faz o controle EXTERNO da guarda?", a: "OUVIDORIA", b: "CORREGEDORIA", certa: "a" },
  { id: 6, art: "ART. 7º", q: "Cidade com +500 mil habitantes: efetivo de até…", a: "0,4% DA POP.", b: "0,2% DA POP.", certa: "b" },
  { id: 7, art: "ART. 19", q: "Pode usar patente igual à militar (ex.: sargento)?", a: "NÃO PODE", b: "PODE", certa: "a" },
];

// ---------------- tempo ----------------
const HOOK = PAD + d("h") + 6;
const durQ = (i: number) => PAD + d(`q${i}`) + PENSA + 2 + d(`r${i}`) + 16;
const FIM = PAD + d("fim") + 20;
const inicioQ = (i: number) => HOOK + QS.slice(0, i - 1).reduce((s, q) => s + durQ(q.id), 0);
export const TOTAL_QUIZ_GCM = HOOK + QS.reduce((s, q) => s + durQ(q.id), 0) + FIM;

const useIn = (at = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < at ? 0 : spring({ frame: f - at, fps, config: { damping: 14, stiffness: 260, mass: 0.6 } });
};
const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.4, dur = 25 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
const Voz: React.FC<{ id: string; at: number }> = ({ id, at }) => (
  <Sequence from={at} durationInFrames={d(id) + 2} layout="none"><Audio src={staticFile(N.cenas[id].arquivo)} /></Sequence>
);
const Rich: React.FC<{ t: string }> = ({ t }) => <>{t.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: C.red, fontStyle: "italic" } : undefined}>{p}</span>)}</>;
const Check: React.FC<{ size: number; ok: boolean }> = ({ size, ok }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <circle cx="12" cy="12" r="12" fill={ok ? VERDE : C.red} />
    {ok ? <path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />}
  </svg>
);

const Fundo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.glow} 0%, rgba(14,14,17,0) 60%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: C.red }} />
    {[[40, 40, 0], [1040, 40, 90], [1040, 1880, 180], [40, 1880, 270]].map(([x, y, r]) => (
      <div key={`${x}${y}`} style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${r}deg)` }}>
        <div style={{ position: "absolute", width: 64, height: 6, background: C.red }} />
        <div style={{ position: "absolute", width: 6, height: 64, background: C.red }} />
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1690, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray }}>{HANDLE}</div>
  </AbsoluteFill>
);

/** placar de progresso: 7 casas, a atual pulsa */
const Progresso: React.FC<{ atual: number }> = ({ atual }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 130, display: "flex", gap: 12 }}>
      {QS.map((q) => (
        <div key={q.id} style={{ flex: 1, height: 14, borderRadius: 7, background: q.id < atual ? C.red : q.id === atual ? `rgba(227,25,43,${0.55 + Math.sin(f / 4) * 0.35})` : C.border }} />
      ))}
    </div>
  );
};

const Opcao: React.FC<{ letra: string; t: string; top: number; at: number; estado: "neutro" | "certa" | "errada" }> = ({ letra, t, top, at, estado }) => {
  const s = useIn(at);
  if (useCurrentFrame() < at) return null;
  const cor = estado === "certa" ? VERDE : estado === "errada" ? "#3A3A42" : C.red;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, height: 190, borderRadius: 24, background: estado === "certa" ? "rgba(34,179,94,.14)" : estado === "errada" ? "rgba(22,22,27,.9)" : "rgba(227,25,43,.08)", border: `5px solid ${cor}`, display: "flex", alignItems: "center", gap: 34, padding: "0 40px", opacity: s * (estado === "errada" ? 0.55 : 1), transform: `translateX(${(1 - s) * (letra === "A" ? -260 : 260)}px) scale(${estado === "certa" ? 1.04 : 1})` }}>
      <div style={{ width: 100, height: 100, borderRadius: 18, background: cor, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", lineHeight: 1 }}>{letra}</div>
      <div style={{ flex: 1, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: estado === "errada" ? C.gray : "#fff", lineHeight: 1, textDecoration: estado === "errada" ? "line-through" : "none" }}>{t}</div>
      {estado !== "neutro" ? <Check size={84} ok={estado === "certa"} /> : null}
    </div>
  );
};

const Cronometro: React.FC<{ de: number }> = ({ de }) => {
  const f = useCurrentFrame() - de;
  if (f < 0 || f > PENSA) return null;
  const p = f / PENSA;
  const seg = Math.max(1, 3 - Math.floor(p * 3));
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1240 }}>
      <div style={{ height: 22, borderRadius: 11, background: C.border, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(1 - p) * 100}%`, background: C.red }} />
      </div>
      <div style={{ marginTop: 18, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff" }}>⏱️ {seg}</div>
    </div>
  );
};

const Questao: React.FC<{ q: Q }> = ({ q }) => {
  const f = useCurrentFrame();
  const fimQ = PAD + d(`q${q.id}`);
  const revela = fimQ + PENSA;
  const s = useIn(0);
  const est = (l: "a" | "b") => (f < revela ? "neutro" : q.certa === l ? "certa" : "errada");
  return (
    <AbsoluteFill>
      <Progresso atual={q.id} />
      <div style={{ position: "absolute", left: 70, right: 90, top: 210, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 16 }}>// QUESTÃO {q.id}/7 · LEI 13.022 · {q.art}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.02, letterSpacing: -2, textTransform: "uppercase", color: "#fff" }}>{q.q}</div>
      </div>
      <Opcao letra="A" t={q.a} top={720} at={6} estado={est("a")} />
      <Opcao letra="B" t={q.b} top={950} at={10} estado={est("b")} />
      <Cronometro de={fimQ} />
      <Voz id={`q${q.id}`} at={PAD} />
      <Voz id={`r${q.id}`} at={revela + 2} />
      <Sfx nome="whoosh" at={0} vol={0.18} dur={14} />
      <Sfx nome="tictac" at={fimQ} vol={0.3} dur={PENSA} />
      <Sfx nome="ding" at={revela} vol={0.45} dur={25} />
    </AbsoluteFill>
  );
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const s = useIn(0);
  const n = Math.min(7, Math.floor(interpolate(f, [8, 40], [0, 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, right: 90, top: 230, opacity: s }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 16 }}>// GUARDA MUNICIPAL · LEI 13.022/2014</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff" }}><Rich t="Cai em *toda* GCM" /></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 400, lineHeight: 1, color: C.red, textShadow: "0 12px 60px rgba(227,25,43,.4)" }}>{n}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#fff" }}>QUESTÕES</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, color: C.gray }}>QUANTAS VOCÊ ACERTA? 👀</div>
      <Voz id="h" at={PAD} />
      <Sfx nome="impacto" at={2} vol={0.3} />
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const s = useIn(0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, right: 90, top: 230, opacity: s }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 16 }}>// RESULTADO</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 110, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff" }}><Rich t="Quantas você *acertou?*" /></div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 640, height: 190, borderRadius: 24, background: "rgba(227,25,43,.08)", border: `5px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#fff", transform: `scale(${s})` }}>COMENTA: <span style={{ color: C.red, marginLeft: 20 }}>_/7</span> 👇</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: s }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Selo size={100} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.red }}>{HANDLE}</div>
        <div style={{ marginTop: 20, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", background: C.red, padding: "12px 34px", borderRadius: 14 }}>SIMULADOS NO LINK DA BIO 👆</div>
      </div>
      <Voz id="fim" at={PAD} />
      <Sfx nome="pop" at={6} vol={0.4} dur={15} />
    </AbsoluteFill>
  );
};

export const QuizGcmVideo: React.FC = () => {
  const tot = TOTAL_QUIZ_GCM;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      <Sequence durationInFrames={HOOK}><Gancho /></Sequence>
      {QS.map((q) => <Sequence key={q.id} from={inicioQ(q.id)} durationInFrames={durQ(q.id)}><Questao q={q} /></Sequence>)}
      <Sequence from={tot - FIM}><Fim /></Sequence>
      <Audio src={staticFile("trilha-quiz-gcm.wav")} volume={(fr) => 0.12 * interpolate(fr, [tot - 20, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
export const quizGcmTimeline = () => ({
  total: TOTAL_QUIZ_GCM / 30,
  scenes: [{ id: "gancho", start: 0, frames: HOOK }, ...QS.map((q) => ({ id: `q${q.id}`, start: inicioQ(q.id) / 30, frames: durQ(q.id) })), { id: "cta", start: (TOTAL_QUIZ_GCM - FIM) / 30, frames: FIM }],
});

export const CapaQuizGcm: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 70, right: 70, top: 360, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 0.98, letterSpacing: -4, textTransform: "uppercase", color: "#fff" }}>
      <Rich t="Quiz *GCM*: 7 questões" />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.red }}>// LEI 13.022/2014</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={120} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
