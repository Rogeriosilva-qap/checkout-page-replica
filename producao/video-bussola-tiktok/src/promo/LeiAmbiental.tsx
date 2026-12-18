// Reel "A lei mudou": questão de crime ambiental (Lei 9.605/1998, art. 29).
// Pena conferida no Planalto (planalto.gov.br/ccivil_03/leis/l9605.htm) em 18/12/2026:
// "Pena - reclusão, de 2 (dois) a 5 (cinco) anos, e multa. (Redação dada pela Lei nº 15.587, de 2026)";
// a pena antiga era "detenção de seis meses a um ano, e multa".
import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-lei-ambiental.json";
import { C, FONT, MONO } from "../theme";
import { f, fim, Fundo, Handle, Legenda, linhaDoTempo, Narr, Punch, SeloNatal, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const CONTA = 5; // cronômetro (s)
const base = linhaDoTempo([{ id: "c1", base: 3 }, { id: "c2", base: 12 }, { id: "c3", base: 5 }, { id: "c4", base: 8 }, { id: "c5", base: 8.3 }], N);
// a cena 2 ganha os 5 s do cronômetro depois da fala
const fala2 = (N.cenas.c2?.duracao ?? 6) + 0.25;
const extra2 = Math.max(0, fala2 + 0.4 + CONTA + 0.6 - base[1].dur);
const TLA = base.map((c, i) => (i === 1 ? { ...c, dur: c.dur + extra2 } : i > 1 ? { ...c, ini: c.ini + extra2, fala: c.fala + extra2 } : c));
const S = Object.fromEntries(TLA.map((c) => [c.id, c])) as Record<string, (typeof TLA)[number]>;
const CRONO = S.c2.ini + fala2 + 0.4;
export const TOTAL_LEI_AMBIENTAL = f(fim(TLA));
export const timelineLeiAmbiental = () => ({ total: fim(TLA), scenes: [{ id: "gancho", start: 0 }, ...TLA.slice(1).map((c) => ({ id: c.id === "c5" ? "cta" : c.id, start: c.ini }))] });

const ALTS: [string, string][] = [
  ["A", "Reclusão, de 1 a 4 anos, e multa."],
  ["B", "Detenção, de 6 meses a 1 ano, e multa."],
  ["C", "Detenção, de 1 a 3 anos, e multa."],
  ["D", "Reclusão, de 2 a 5 anos, e multa."],
  ["E", "Multa, apenas."],
];

const Card: React.FC<{ modo: "q" | "b" | "d"; at: number }> = ({ modo, at }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: fr - at, fps, config: { damping: 16, stiffness: 200 } });
  const marca = spring({ frame: fr - at - 4, fps, config: { damping: 9, stiffness: 220 } });
  const compacto = modo !== "q";
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top: compacto ? 560 : 300, opacity: modo === "q" ? s : 1, transform: `translateY(${modo === "q" ? (1 - s) * 60 : 0}px)`, background: C.bg, border: `5px solid ${C.red}`, borderRadius: 22, padding: compacto ? "22px 26px" : "30px 30px", boxShadow: "0 0 60px rgba(227,25,43,.25)" }}>
      {!compacto && (
        <>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, letterSpacing: 1 }}>DIREITO AMBIENTAL · LEI 9.605/98</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.28, color: C.white, marginTop: 14 }}>Uma pessoa mata animal da fauna silvestre sem a devida permissão da autoridade competente. Qual é a pena prevista em abstrato para essa conduta?</div>
        </>
      )}
      <div style={{ marginTop: compacto ? 0 : 22, display: "flex", flexDirection: "column", gap: 12 }}>
        {ALTS.map(([l, t]) => {
          const b = modo === "b" && l === "B", d = modo === "d" && l === "D";
          const apaga = (modo === "b" && !b) || (modo === "d" && !d);
          return (
            <div key={l} style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, padding: "14px 18px", borderRadius: 14, background: d ? "#22B35E" : b ? "rgba(227,25,43,.22)" : C.box, border: `3px solid ${d ? "#22B35E" : b ? C.red : C.border}`, opacity: apaga ? 0.35 : 1, transform: `scale(${b || d ? 1 + 0.04 * marca : 1})` }}>
              <div style={{ width: 52, height: 52, flex: "none", borderRadius: 26, border: `4px solid ${d ? "#fff" : C.red}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#fff" }}>{l}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.15, color: "#fff" }}>{t}</div>
              {b && <div style={{ position: "absolute", right: 18, fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1, color: C.red, transform: `scale(${marca}) rotate(${(1 - marca) * 40}deg)`, textShadow: "0 0 30px rgba(0,0,0,.8)" }}>✕</div>}
              {d && <div style={{ position: "absolute", right: 22, fontSize: 70, transform: `scale(${marca})` }}>✅</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Cronometro: React.FC = () => {
  const fr = useCurrentFrame();
  const at = f(CRONO);
  if (fr < at) return null;
  const p = Math.min(1, (fr - at) / f(CONTA));
  const n = Math.max(0, CONTA - Math.floor((fr - at) / 30));
  const R = 64, L = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top: 1330, display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={160} height={160} style={{ flex: "none" }}>
        <circle cx={80} cy={80} r={R} stroke={C.border} strokeWidth={12} fill="none" />
        <circle cx={80} cy={80} r={R} stroke={C.red} strokeWidth={12} fill="none" strokeDasharray={L} strokeDashoffset={L * p} transform="rotate(-90 80 80)" strokeLinecap="round" />
        <text x={80} y={104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff">{n}</text>
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1, textTransform: "uppercase", color: "#fff" }}>Comenta a letra <span style={{ color: C.red, fontStyle: "italic" }}>antes de ver a resposta</span> 👇</div>
    </div>
  );
};

export const LeiAmbientalVideo: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  const cena = [...TLA].reverse().find((c) => t >= c.ini)!.id;
  const c5 = S.c5;
  const passo = (k: number) => f(c5.ini + c5.dur * k);
  const tot = TOTAL_LEI_AMBIENTAL;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      {cena === "c1" && (
        <Punch at={0}>
          <AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 200px 60px" }}>
            <Titulo t="Muita gente *erra* essa questão" size={140} />
            <Titulo t="e a culpa *não é deles*" size={62} at={14} style={{ marginTop: 34, fontWeight: 800 }} />
          </AbsoluteFill>
        </Punch>
      )}
      {cena === "c2" && <Punch at={f(S.c2.ini)}><Card modo="q" at={f(S.c2.ini)} /><Cronometro /></Punch>}
      {cena === "c3" && (
        <Punch at={f(S.c3.ini)}>
          <div style={{ position: "absolute", left: 60, right: 140, top: 260 }}><Titulo t="Quem marcou B… estudou pela *lei antiga*" size={84} at={f(S.c3.ini)} /></div>
          <Card modo="b" at={f(S.c3.ini)} />
        </Punch>
      )}
      {cena === "c4" && (
        <Punch at={f(S.c4.ini)}>
          <div style={{ position: "absolute", left: 60, right: 140, top: 230 }}><Titulo t="Gabarito: D · *reclusão de 2 a 5 anos e multa*" size={78} at={f(S.c4.ini)} /></div>
          <Card modo="d" at={f(S.c4.ini)} />
          <div style={{ position: "absolute", left: 60, right: 140, top: 1215, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray, lineHeight: 1.4 }}>📚 Art. 29 da Lei 9.605/98, com redação da Lei 15.587/2026</div>
        </Punch>
      )}
      {cena === "c5" && (
        <>
          <Sequence from={passo(0)} durationInFrames={passo(0.22) - passo(0)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 240px 60px" }}><Titulo t="Seu material está *atualizado?*" size={130} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={passo(0.22)} durationInFrames={passo(0.47) - passo(0.22)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 240px 60px" }}><Titulo t="Na Operação Aprovação as questões são *revisadas uma a uma* e atualizadas quando a lei muda." size={64} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={passo(0.47)} durationInFrames={passo(0.68) - passo(0.47)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 240px 60px" }}><Titulo t="Simulado no estilo da banca do *seu edital*." size={88} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={passo(0.68)} layout="none">
            <Punch at={0}>
              <div style={{ position: "absolute", left: 60, right: 140, top: 330 }}><Titulo t="Faça um simulado *grátis*" size={110} at={0} /></div>
              <div style={{ position: "absolute", left: 0, right: 80, top: 720, textAlign: "center" }}><span style={{ display: "inline-block", background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: "12px 34px", borderRadius: 16 }}>LINK NA BIO 👆</span></div>
              <SeloNatal at={passo(0.76) - passo(0.68)} top={880} />
            </Punch>
          </Sequence>
        </>
      )}
      <Handle />
      <Legenda N={N} tl={TLA} y={(id) => (id === "c2" ? 1610 : id === "c1" || id === "c5" ? 1460 : 1560)} />
      {TLA.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
      {TLA.slice(1).map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={0.3} dur={20} />)}
      <Sfx nome="impacto.mp3" at={0.05} vol={0.4} />
      <Sequence from={f(CRONO)} durationInFrames={f(CONTA)} layout="none"><Sfx nome="relogio.wav" at={0} vol={0.35} dur={f(CONTA)} /></Sequence>
      <Sfx nome="erro.mp3" at={S.c3.ini + 0.15} vol={0.5} dur={40} />
      <Sfx nome="ding.mp3" at={S.c4.ini + 0.15} vol={0.5} dur={40} />
      <Sfx nome="pop.mp3" at={c5.ini + c5.dur * 0.76} vol={0.45} />
      <Trilha arquivo="trilha-lei-ambiental.wav" total={tot} />
    </AbsoluteFill>
  );
};
