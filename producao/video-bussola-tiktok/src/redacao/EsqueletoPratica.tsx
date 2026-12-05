// Parte 2 do esqueleto de 30 linhas: uma redação inteira sendo "digitada" na folha, bloco a bloco.
// Tema fictício: a importância da polícia comunitária para a confiança da população no Brasil.
// Quebras de linha calculadas com as métricas da Inter 500 a 26 px (src/data/redacao-comunitaria.json): 28 linhas.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nn from "../data/narracao-esqueleto-pratica.json";
import red from "../data/redacao-comunitaria.json";

loadFont("normal", { weights: ["500"], subsets: ["latin"] });

const N = nn as Narr;
const R = red as { linhas: { p: number; t: string; ind: boolean }[]; circulos: { linha: number; x: number; w: number }[] };
const PAPEL = "#F7F5F0";
const TINTA = "#15151A";
const VERDE = "#22B35E";
const TEMA = "A importância da polícia comunitária para a confiança da população no Brasil";
const d = (id: string) => Math.ceil(N.cenas[id].duracao * 30);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------- tempo ----------------
const CPS = 1.8; // caracteres por frame
const BL = ["b1", "b2", "b3", "b4"] as const;
const NOME: Record<string, string> = { b1: "INTRODUÇÃO", b2: "D1 · CAUSA", b3: "D2 · AGRAVANTE", b4: "CONCLUSÃO" };
const linhasDo = (pi: number) => R.linhas.map((l, n) => ({ ...l, n: n + 1 })).filter((l) => l.p === pi);
const chars = (pi: number) => linhasDo(pi).reduce((a, l) => a + l.t.length, 0);
const ORDEM = ["h", "t", ...BL, "o", "fim"];
const DUR: Record<string, number> = {};
ORDEM.forEach((id) => {
  const base = 4 + d(id) + (id === "fim" ? 75 : 8);
  DUR[id] = BL.includes(id as never) ? Math.max(base, Math.ceil(chars(BL.indexOf(id as never)) / CPS) + 4 + 18) : base;
});
const INI = ORDEM.reduce<Record<string, number>>((a, id, i) => ({ ...a, [id]: i ? a[ORDEM[i - 1]] + DUR[ORDEM[i - 1]] : 0 }), {});
export const TOTAL_ESQ_PRATICA = INI.fim + DUR.fim;
export const timelineEsqPratica = () => ({ total: TOTAL_ESQ_PRATICA / 30, scenes: ORDEM.map((id) => ({ id, start: INI[id] / 30, frames: DUR[id] })) });

/** quantos caracteres de cada linha já apareceram no frame f */
const digitado = (f: number) => {
  const out: number[] = R.linhas.map(() => 0);
  BL.forEach((b, pi) => {
    let resto = Math.max(0, Math.floor((f - INI[b] - 4) * CPS));
    linhasDo(pi).forEach((l) => { const k = Math.min(l.t.length, resto); out[l.n - 1] = k; resto -= k; });
  });
  return out;
};
const blocoAtivo = (f: number) => { let a = -1; BL.forEach((b, i) => { if (f >= INI[b] && f < INI.o) a = i; }); return a; };

// ---------------- folha ----------------
const FOLHA = { x: 30, y: 430, w: 1020, h: 1170 };
const TOPO = 54;
const LH = 37;
const yL = (n: number) => TOPO + (n - 1) * LH;
const XT = 92; // início do texto
const IND = 43;

const Voz: React.FC<{ id: string }> = ({ id }) => (
  <Sequence from={INI[id] + 4} durationInFrames={d(id) + 2} layout="none"><Audio src={staticFile(N.cenas[id].arquivo)} /></Sequence>
);
const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.4, dur = 25 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
const Check: React.FC<{ size: number; cor?: string }> = ({ size, cor = VERDE }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <circle cx="12" cy="12" r="12" fill={cor} />
    <path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cursor: React.FC<{ f: number; h: number }> = ({ f, h }) => (
  <span style={{ display: "inline-block", width: 3, height: h, marginLeft: 2, verticalAlign: "middle", background: C.red, opacity: Math.floor(f / 8) % 2 ? 0.25 : 1 }} />
);

const Folha: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f - 4, fps, config: { damping: 18, stiffness: 120 } });
  const dig = digitado(f);
  const a = blocoAtivo(f);
  const escritas = dig.filter((k) => k > 0).length;
  const atual = dig.reduce((acc, k, i) => (k > 0 ? i : acc), -1);
  const temaHeader = interpolate(f, [INI.t + 4, INI.t + 14], [0, 1], cl);
  const mT = interpolate(f, [INI.o + 4, INI.o + 14], [0, 1], cl);
  return (
    <div style={{ position: "absolute", left: FOLHA.x, top: FOLHA.y, width: FOLHA.w, height: FOLHA.h, borderRadius: 22, overflow: "hidden", background: PAPEL, boxShadow: "0 40px 100px rgba(0,0,0,.6)", transform: `translateY(${(1 - entra) * 260}px)`, opacity: entra }}>
      <div style={{ position: "absolute", left: 24, right: 24, top: 14, display: "flex", justifyContent: "space-between", gap: 20, fontFamily: MONO, fontWeight: 700, fontSize: 19, color: TINTA, whiteSpace: "nowrap" }}>
        <span style={{ opacity: 0.6, overflow: "hidden", textOverflow: "ellipsis" }}>{temaHeader > 0 ? <span style={{ opacity: temaHeader }}>TEMA: {TEMA}</span> : "FOLHA DE REDAÇÃO · VERSÃO DEFINITIVA"}</span>
        <span style={{ color: escritas ? C.red : TINTA, opacity: escritas ? 1 : 0.4 }}>{escritas}/30</span>
      </div>
      {/* faixa do bloco ativo */}
      {a >= 0 && (() => {
        const ls = linhasDo(a);
        return <div style={{ position: "absolute", left: 0, right: 0, top: yL(ls[0].n), height: ls.length * LH, background: "rgba(227,25,43,.09)", borderLeft: `8px solid ${C.red}` }} />;
      })()}
      {Array.from({ length: 30 }, (_, k) => {
        const n = k + 1;
        const ap = interpolate(f, [6 + k * 0.7, 12 + k * 0.7], [0, 1], cl);
        const l = R.linhas[k];
        const vis = l ? dig[k] : 0;
        return (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 0, width: 70, top: yL(n), height: LH, borderRight: "2px solid rgba(21,21,26,.22)", fontFamily: MONO, fontWeight: 700, fontSize: 17, color: vis ? C.red : TINTA, opacity: (vis ? 0.9 : 0.5) * ap, display: "flex", alignItems: "center", justifyContent: "center" }}>{String(n).padStart(2, "0")}</div>
            <div style={{ position: "absolute", left: 70, right: 0, top: yL(n) + LH - 1, height: 1, background: TINTA, opacity: 0.16 * ap }} />
            {l && vis > 0 && (
              <div style={{ position: "absolute", left: XT + (l.ind ? IND : 0), top: yL(n), height: LH, display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 500, fontSize: 26, color: TINTA }}>
                {l.t.slice(0, vis)}
                {k === atual && f < INI.o && <Cursor f={f} h={28} />}
              </div>
            )}
          </React.Fragment>
        );
      })}
      {/* margem 29–30 */}
      {mT > 0 && (
        <>
          <div style={{ position: "absolute", left: 70, right: 0, top: yL(29), height: 2 * LH, opacity: mT, backgroundImage: "repeating-linear-gradient(135deg, rgba(21,21,26,.14) 0 8px, transparent 8px 18px)" }} />
          <div style={{ position: "absolute", left: 70, right: 0, top: yL(29) - 2, height: 5, background: C.red, transformOrigin: "left", transform: `scaleX(${mT})` }} />
          <div style={{ position: "absolute", right: 22, top: yL(29) + 6, display: "flex", alignItems: "center", gap: 10, background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 26, padding: "5px 14px", borderRadius: 10, opacity: mT }}>
            <Check size={28} /> TERMINOU NA 28
          </div>
        </>
      )}
      {/* palavra do tema circulada em cada parágrafo */}
      {R.circulos.map((c, i) => {
        const t = interpolate(f, [INI.o + 10 + i * 10, INI.o + 22 + i * 10], [0, 1], cl);
        if (t <= 0) return null;
        const l = R.linhas[c.linha - 1];
        const w = c.w + 34;
        return (
          <svg key={i} width={w} height={LH + 14} viewBox={`0 0 ${w} ${LH + 14}`} style={{ position: "absolute", left: XT + c.x - 17, top: yL(c.linha) - 7 }}>
            <ellipse cx={w / 2} cy={(LH + 14) / 2} rx={w / 2 - 3} ry={(LH + 14) / 2 - 3} fill="none" stroke={C.red} strokeWidth="4" strokeDasharray="1200" strokeDashoffset={1200 * (1 - t)} transform={`rotate(-2 ${w / 2} ${(LH + 14) / 2})`} />
          </svg>
        );
      })}
    </div>
  );
};

/** caixa de cima: título → tema → lupa da linha sendo escrita → resultado/CTA */
const Lupa: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 15, stiffness: 180 } });
  const box = { position: "absolute" as const, left: 30, right: 30, top: 250, height: 160 };
  let conteudo: React.ReactNode;
  if (f < INI.t) {
    const salva = spring({ frame: f - (INI.h + 4 + Math.round((N.cenas.h.palavras.find((w) => w.text.startsWith("Salva"))?.start ?? 3) * 30)), fps, config: { damping: 10, stiffness: 260, mass: 0.6 } });
    conteudo = (
      <div style={{ position: "relative", fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1, letterSpacing: -2, color: "#fff", paddingTop: 6 }}>
        REDAÇÃO INTEIRA COM<br />O <span style={{ color: C.red, fontStyle: "italic" }}>ESQUELETO</span>
        {salva > 0.01 && <div style={{ position: "absolute", right: 10, top: 70, transform: `rotate(-6deg) scale(${salva})`, border: `5px solid ${C.red}`, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "4px 16px", borderRadius: 12, background: "rgba(14,14,17,.8)" }}>🔖 SALVA</div>}
      </div>
    );
  } else if (f < INI.b1) {
    const t = spring({ frame: f - INI.t, fps, config: { damping: 16, stiffness: 200 } });
    conteudo = (
      <div style={{ opacity: t, background: C.box, border: `3px solid ${C.red}`, borderRadius: 18, padding: "14px 24px", height: "100%", boxSizing: "border-box" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red }}>TEMA DA REDAÇÃO (FICTÍCIO)</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.12, color: "#fff", marginTop: 6 }}>{TEMA}</div>
      </div>
    );
  } else if (f < INI.o) {
    const dig = digitado(f);
    const atual = dig.reduce((acc, k, i) => (k > 0 ? i : acc), 0);
    const a = blocoAtivo(f);
    conteudo = (
      <div style={{ background: C.box, borderLeft: `8px solid ${C.red}`, borderRadius: 14, padding: "12px 22px", height: "100%", boxSizing: "border-box" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red }}>{NOME[BL[a]]} · LINHA {String(atual + 1).padStart(2, "0")}/30</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.15, color: "#fff", marginTop: 6 }}>
          {R.linhas[atual].t.slice(0, dig[atual])}<Cursor f={f} h={38} />
        </div>
      </div>
    );
  } else if (f < INI.fim) {
    const t = spring({ frame: f - INI.o, fps, config: { damping: 14, stiffness: 220 } });
    conteudo = (
      <div style={{ opacity: t, display: "flex", flexDirection: "column", gap: 12, paddingTop: 8 }}>
        {[["28 LINHAS", "sobrou margem"], ["TEMA NOS 4", "parágrafos"]].map(([a, b], i) => (
          <div key={a} style={{ display: "flex", alignItems: "center", gap: 18, opacity: interpolate(f, [INI.o + 6 + i * 14, INI.o + 14 + i * 14], [0, 1], cl) }}>
            <Check size={54} />
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", letterSpacing: -1 }}>{a} <span style={{ color: C.red, fontStyle: "italic", fontSize: 44 }}>{b}</span></div>
          </div>
        ))}
      </div>
    );
  } else {
    const t = spring({ frame: f - INI.fim, fps, config: { damping: 14, stiffness: 220 } });
    conteudo = (
      <div style={{ opacity: t, transform: `scale(${0.9 + 0.1 * t})`, background: C.red, borderRadius: 18, height: "100%", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", boxSizing: "border-box" }}>
        <Selo size={110} />
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, lineHeight: 1.05, color: "#fff" }}>⏸️ PAUSA E LÊ · SEGUE PRA MAIS</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", marginTop: 6 }}>REDAÇÃO NOS SIMULADOS · LINK NA BIO 👆</div>
        </div>
      </div>
    );
  }
  return (
    <>
      <div style={{ position: "absolute", left: 40, right: 40, top: 196, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.red, opacity: s }}>// ESQUELETO DE 30 LINHAS · PARTE 2</div>
      <div style={{ ...box, opacity: s }}>{conteudo}</div>
    </>
  );
};

const Fundo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.glow} 0%, rgba(14,14,17,0) 60%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: C.red }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1650, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray }}>{HANDLE}</div>
  </AbsoluteFill>
);

export const EsqueletoPraticaVideo: React.FC = () => {
  const tot = TOTAL_ESQ_PRATICA;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      <Lupa />
      <Folha />
      {ORDEM.map((id) => <Voz key={id} id={id} />)}
      <Sfx nome="whoosh" at={0} vol={0.25} dur={16} />
      <Sfx nome="pop" at={INI.t} vol={0.3} dur={15} />
      {BL.map((b) => <Sfx key={b} nome="whoosh" at={INI[b]} vol={0.14} dur={14} />)}
      <Sfx nome="ding" at={INI.o + 8} vol={0.3} dur={25} />
      <Sfx nome="pop" at={INI.fim + 2} vol={0.3} dur={15} />
      <Audio src={staticFile("trilha-esqueleto-pratica.wav")} volume={(fr) => 0.1 * interpolate(fr, [tot - 30, tot], [1, 0], cl)} />
    </AbsoluteFill>
  );
};

export const CapaEsqueletoPratica: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 60, right: 60, top: 250 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red }}>// ESQUELETO DE 30 LINHAS · PARTE 2</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.96, letterSpacing: -4, color: "#fff", marginTop: 14 }}>ESCREVI UMA <span style={{ color: C.red, fontStyle: "italic" }}>REDAÇÃO INTEIRA</span></div>
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 720, height: 720, borderRadius: 22, background: PAPEL, transform: "rotate(-2.5deg)", boxShadow: "0 40px 100px rgba(0,0,0,.6)", overflow: "hidden", padding: "26px 34px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.red }}>TEMA: POLÍCIA COMUNITÁRIA E CONFIANÇA</div>
      {R.linhas.slice(0, 12).map((l, i) => (
        <div key={i} style={{ borderBottom: "1px solid rgba(21,21,26,.15)", height: 50, display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "hidden", fontFamily: FONT, fontWeight: 500, fontSize: 24, color: TINTA, paddingLeft: l.ind ? 36 : 0 }}>{l.t}</div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff" }}>28 LINHAS · <span style={{ color: C.red }}>TEMA NOS 4</span></div>
  </AbsoluteFill>
);
