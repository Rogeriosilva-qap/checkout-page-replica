// Esqueleto adaptável de redação, versão nacional de 30 linhas (base: PDF do esqueleto PMPE).
// Folha de redação 01–30 sobre o fundo do perfil; cada bloco é pintado na sua faixa de linhas.
// Intro 1–6 · D1 (causa) 7–14 · D2 (consequência) 15–22 · Conclusão 23–28 · margem 29–30.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nn from "../data/narracao-esqueleto.json";

const N = nn as Narr;
const PAPEL = "#F7F5F0";
const TINTA = "#15151A";
const VERDE = "#22B35E";
const d = (id: string) => Math.ceil(N.cenas[id].duracao * 30);

// ---------------- tempo ----------------
const ORDEM = ["h", "p", "b1", "b2", "b3", "b4", "m", "o", "fim"] as const;
const PAD: Record<string, number> = { h: 10, p: 8, b1: 10, b2: 10, b3: 10, b4: 10, m: 8, o: 10, fim: 30 };
const DUR = Object.fromEntries(ORDEM.map((id) => [id, 4 + d(id) + PAD[id]])) as Record<string, number>;
const INI = ORDEM.reduce<Record<string, number>>((a, id, i) => ({ ...a, [id]: i ? a[ORDEM[i - 1]] + DUR[ORDEM[i - 1]] : 0 }), {});
export const TOTAL_ESQUELETO = INI.fim + DUR.fim;
export const timelineEsqueleto = () => ({ total: TOTAL_ESQUELETO / 30, scenes: ORDEM.map((id) => ({ id, start: INI[id] / 30, frames: DUR[id] })) });

/** frame (absoluto) em que a palavra que contém `chave` é falada na cena `id` */
const quando = (id: string, chave: string) => {
  const p = N.cenas[id].palavras.find((w) => w.text.toLowerCase().includes(chave.toLowerCase()));
  return INI[id] + 4 + Math.round((p ? p.start : 0) * 30);
};

// ---------------- folha ----------------
const FOLHA = { x: 50, y: 440, w: 980, h: 1160 };
const TOPO_LINHAS = 62;
const LH = 36; // altura de cada linha
const yLinha = (n: number) => TOPO_LINHAS + (n - 1) * LH; // n = 1..30

type B = { id: string; de: number; ate: number; nome: string; sub: string; chips: [string, string][] };
const BLOCOS: B[] = [
  { id: "b1", de: 1, ate: 6, nome: "INTRODUÇÃO", sub: "linhas 1–6", chips: [["lei", "LEI, FATO OU DADO"], ["problema", "PROBLEMA"], ["motivos", "2 MOTIVOS"]] },
  { id: "b2", de: 7, ate: 14, nome: "D1 · CAUSA", sub: "linhas 7–14", chips: [["Tópico", "TÓPICO FRASAL"], ["prova", "PROVA"], ["análise", "ANÁLISE"], ["tese", "LIGA À TESE"]] },
  { id: "b3", de: 15, ate: 22, nome: "D2 · CONSEQUÊNCIA", sub: "linhas 15–22", chips: [["Muda", "OUTRA PROVA"], ["lei", "LEI → FATO"]] },
  { id: "b4", de: 23, ate: 28, nome: "CONCLUSÃO", sub: "linhas 23–28", chips: [["Quem", "QUEM"], ["quê", "O QUÊ"], ["como", "COMO"], ["pra", "PRA QUÊ"], ["motivos", "→ 2 MOTIVOS"]] },
];

const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.4, dur = 25 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
const Voz: React.FC<{ id: string }> = ({ id }) => (
  <Sequence from={INI[id] + 4} durationInFrames={d(id) + 2} layout="none"><Audio src={staticFile(N.cenas[id].arquivo)} /></Sequence>
);

const Check: React.FC<{ size: number; cor?: string }> = ({ size, cor = VERDE }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <circle cx="12" cy="12" r="12" fill={cor} />
    <path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// "rabiscos" de texto manuscrito (cinza) para a faixa já explicada
const comp = (n: number) => 0.55 + ((n * 37) % 41) / 100;

const Faixa: React.FC<{ b: B; f: number; fps: number }> = ({ b, f, fps }) => {
  const t0 = INI[b.id];
  if (f < t0) return null;
  const ativo = f < t0 + DUR[b.id];
  const s = spring({ frame: f - t0, fps, config: { damping: 16, stiffness: 160 } });
  const top = yLinha(b.de);
  const h = (b.ate - b.de + 1) * LH;
  const escrito = interpolate(f, [t0 + DUR[b.id] - 12, t0 + DUR[b.id] + 10], [0, 1], cl);
  const temaT = interpolate(f, [INI.o + 8 + BLOCOS.indexOf(b) * 9, INI.o + 20 + BLOCOS.indexOf(b) * 9], [0, 1], cl);
  return (
    <div style={{ position: "absolute", left: 74, right: 0, top, height: h * s, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: ativo ? "rgba(227,25,43,.14)" : "rgba(227,25,43,.06)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, background: C.red, opacity: ativo ? 1 : 0.55 }} />
      {/* texto "escrito" quando o bloco termina */}
      {Array.from({ length: b.ate - b.de + 1 }, (_, k) => k < 3 ? null : (
        <div key={k} style={{ position: "absolute", left: 26, top: k * LH + 16, height: 7, borderRadius: 4, background: TINTA, opacity: 0.13 * escrito, width: `${(k === b.ate - b.de ? 0.45 : comp(b.de + k)) * 86 * escrito}%` }} />
      ))}
      <div style={{ position: "absolute", left: 30, top: 10, right: 20 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: -1, color: ativo ? C.red : TINTA, opacity: ativo ? 1 : 0.55 }}>{b.nome}</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: TINTA, opacity: 0.5 }}>{b.sub}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
          {b.chips.map(([chave, txt]) => {
            const at = quando(b.id, chave);
            const c = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 240, mass: 0.6 } });
            if (f < at) return null;
            return (
              <div key={txt} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: ativo ? "#fff" : TINTA, background: ativo ? C.red : "rgba(21,21,26,.08)", padding: "6px 16px", borderRadius: 10, transform: `scale(${0.6 + 0.4 * c})`, opacity: c }}>{txt}</div>
            );
          })}
        </div>
      </div>
      {/* palavra do tema circulada (regra de ouro) */}
      {temaT > 0 && (
        <div style={{ position: "absolute", right: 28, top: 8, opacity: temaT }}>
          <div style={{ position: "relative", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 34, color: C.red, padding: "4px 22px" }}>
            tema
            <svg width="150" height="64" viewBox="0 0 150 64" style={{ position: "absolute", left: -12, top: -6 }}>
              <ellipse cx="75" cy="32" rx="70" ry="27" fill="none" stroke={C.red} strokeWidth="4" strokeDasharray="300" strokeDashoffset={300 * (1 - temaT)} transform="rotate(-4 75 32)" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};

const Folha: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f - 6, fps, config: { damping: 18, stiffness: 120 } });
  // margem (29–30) e fim na 28
  const mT = interpolate(f, [INI.m + 4, INI.m + 16], [0, 1], cl);
  const contaLinhas = Math.round(interpolate(f, [INI.b1, INI.b1 + 12, INI.b2, INI.b2 + 12, INI.b3, INI.b3 + 12, INI.b4, INI.b4 + 12], [0, 6, 6, 14, 14, 22, 22, 28], cl));
  return (
    <div style={{ position: "absolute", left: FOLHA.x, top: FOLHA.y, width: FOLHA.w, height: FOLHA.h, borderRadius: 24, overflow: "hidden", background: PAPEL, boxShadow: "0 40px 100px rgba(0,0,0,.6)", transform: `translateY(${(1 - entra) * 260}px)`, opacity: entra }}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 14, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: TINTA }}>
        <span style={{ opacity: 0.55 }}>FOLHA DE REDAÇÃO · VERSÃO DEFINITIVA</span>
        <span style={{ color: contaLinhas ? C.red : TINTA, opacity: contaLinhas ? 1 : 0.4 }}>LINHAS: {contaLinhas}/30</span>
      </div>
      {Array.from({ length: 30 }, (_, k) => {
        const n = k + 1;
        const ap = interpolate(f, [8 + k * 0.8, 14 + k * 0.8], [0, 1], cl);
        return (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: 0, width: 74, top: yLinha(n), height: LH, borderRight: `2px solid rgba(21,21,26,.25)`, fontFamily: MONO, fontWeight: 700, fontSize: 18, color: TINTA, opacity: 0.55 * ap, display: "flex", alignItems: "center", justifyContent: "center", background: n >= 29 && mT > 0 ? `rgba(21,21,26,${0.08 * mT})` : undefined }}>{String(n).padStart(2, "0")}</div>
            <div style={{ position: "absolute", left: 74, right: 0, top: yLinha(n) + LH - 1, height: 1, background: TINTA, opacity: 0.18 * ap }} />
          </React.Fragment>
        );
      })}
      {BLOCOS.map((b) => <Faixa key={b.id} b={b} f={f} fps={fps} />)}
      {/* margem */}
      {mT > 0 && (
        <>
          <div style={{ position: "absolute", left: 74, right: 0, top: yLinha(29), height: 2 * LH, opacity: mT, backgroundImage: "repeating-linear-gradient(135deg, rgba(21,21,26,.14) 0 8px, transparent 8px 18px)", display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: TINTA }}>
            <span style={{ background: PAPEL, padding: "2px 10px", opacity: 0.8 }}>MARGEM · NÃO ESCREVE</span>
          </div>
          <div style={{ position: "absolute", left: 74, right: 0, top: yLinha(29) - 3, height: 6, background: C.red, transformOrigin: "left", transform: `scaleX(${mT})` }} />
          <div style={{ position: "absolute", right: 24, top: yLinha(29) - 26, display: "flex", alignItems: "center", gap: 10, background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 28, padding: "6px 16px", borderRadius: 10, opacity: mT }}>
            <Check size={30} /> PARA NA 28
          </div>
        </>
      )}
    </div>
  );
};

const Titulo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 15, stiffness: 180 } });
  const salva = quando("h", "Salva");
  const sv = spring({ frame: f - salva, fps, config: { damping: 10, stiffness: 260, mass: 0.6 } });
  const ouro = INI.o;
  const o = interpolate(f, [ouro, ouro + 8], [0, 1], cl);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 220, opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>// REDAÇÃO · CONCURSOS POLICIAIS</div>
      <div style={{ position: "relative", height: 170 }}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - o, fontFamily: FONT, fontWeight: 900, fontSize: 86, lineHeight: 0.98, letterSpacing: -3, color: "#fff", marginTop: 8 }}>
          ESQUELETO DE<br /><span style={{ color: C.red, fontStyle: "italic" }}>30 LINHAS</span>
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1, letterSpacing: -2, color: "#fff", marginTop: 8 }}>
          REGRA DE OURO:<br /><span style={{ color: C.red, fontStyle: "italic" }}>TEMA NOS 4</span>
        </div>
      </div>
      {f >= salva && f < INI.o && (
        <div style={{ position: "absolute", right: 0, top: 70, transform: `rotate(-6deg) scale(${sv})`, border: `5px solid ${C.red}`, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "6px 18px", borderRadius: 12, background: "rgba(14,14,17,.7)" }}>🔖 SALVA</div>
      )}
    </div>
  );
};

/** "Não decora frase: decora a função" */
const Funcao: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = INI.p;
  if (f < t0 || f >= t0 + DUR.p) return null;
  const s = spring({ frame: f - t0, fps, config: { damping: 16, stiffness: 200 } });
  const sai = interpolate(f, [t0 + DUR.p - 8, t0 + DUR.p], [1, 0], cl);
  const risca = interpolate(f, [quando("p", "frase") + 4, quando("p", "frase") + 14], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const fn = spring({ frame: f - quando("p", "função"), fps, config: { damping: 12, stiffness: 220 } });
  const pega = f >= quando("p", "corretor");
  return (
    <AbsoluteFill style={{ background: `rgba(14,14,17,${0.82 * s * sai})` }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 620, opacity: s * sai, display: "flex", flexDirection: "column", gap: 40 }}>
        <div style={{ position: "relative", alignSelf: "flex-start", fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.gray, letterSpacing: -2 }}>
          FRASE DECORADA
          <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 12, background: C.red, transformOrigin: "left", transform: `scaleX(${risca}) rotate(-2deg)` }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: fn, transform: `scale(${0.7 + 0.3 * fn})`, transformOrigin: "left" }}>
          <Check size={80} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#fff", letterSpacing: -2 }}>FUNÇÃO DE CADA <span style={{ color: C.red, fontStyle: "italic" }}>PARÁGRAFO</span></div>
        </div>
        {pega && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red }}>// TEXTO PRONTO: O CORRETOR PEGA</div>}
      </div>
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ background: `rgba(14,14,17,${0.97 * s})` }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 380, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, marginBottom: 16 }}>// ANTES DA PROVA</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff" }}>Confere o limite no <span style={{ color: C.red, fontStyle: "italic" }}>seu edital</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: s }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Selo size={100} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.red }}>SEGUE {HANDLE}</div>
        <div style={{ marginTop: 20, fontFamily: FONT, fontWeight: 900, fontSize: 50, lineHeight: 1.1, textAlign: "center", color: "#fff", background: C.red, padding: "14px 38px", borderRadius: 14 }}>TREINA REDAÇÃO NOS SIMULADOS<br />LINK NA BIO 👆</div>
      </div>
    </AbsoluteFill>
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

export const EsqueletoRedacaoVideo: React.FC = () => {
  const tot = TOTAL_ESQUELETO;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      <Titulo />
      <Folha />
      <Funcao />
      {ORDEM.filter((id) => id !== "fim").map((id) => <Voz key={id} id={id} />)}
      <Sfx nome="whoosh" at={0} vol={0.25} dur={16} />
      <Sfx nome="pop" at={quando("h", "Salva")} vol={0.35} dur={15} />
      {BLOCOS.map((b) => <Sfx key={b.id} nome="whoosh" at={INI[b.id]} vol={0.16} dur={14} />)}
      <Sfx nome="carimbo" at={INI.m + 6} vol={0.3} dur={20} />
      <Sfx nome="ding" at={INI.o + 30} vol={0.3} dur={25} />
      <Sequence from={INI.fim}><Fim /><Sequence from={4} layout="none"><Audio src={staticFile(N.cenas.fim.arquivo)} /></Sequence><Sfx nome="pop" at={6} vol={0.35} dur={15} /></Sequence>
      <Audio src={staticFile("trilha-esqueleto.wav")} volume={(fr) => 0.11 * interpolate(fr, [tot - 20, tot], [1, 0], cl)} />
    </AbsoluteFill>
  );
};

export const CapaEsqueletoRedacao: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 60, right: 60, top: 250 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red }}>// REDAÇÃO · CONCURSOS POLICIAIS</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 128, lineHeight: 0.96, letterSpacing: -4, color: "#fff", marginTop: 14 }}>ESQUELETO DE <span style={{ color: C.red, fontStyle: "italic" }}>30 LINHAS</span></div>
    </div>
    <div style={{ position: "absolute", left: 90, right: 90, top: 720, height: 760, borderRadius: 24, background: PAPEL, transform: "rotate(-2.5deg)", boxShadow: "0 40px 100px rgba(0,0,0,.6)", overflow: "hidden" }}>
      {[["INTRODUÇÃO", "1–6", 6], ["D1 · CAUSA", "7–14", 8], ["D2 · CONSEQUÊNCIA", "15–22", 8], ["CONCLUSÃO", "23–28", 6]].map(([nome, li, n], i) => (
        <div key={nome as string} style={{ height: (n as number) * 25, borderLeft: `10px solid ${C.red}`, background: i % 2 ? "rgba(227,25,43,.06)" : "rgba(227,25,43,.13)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", fontFamily: FONT, fontWeight: 900, fontSize: 48, color: TINTA }}>
          {nome}<span style={{ fontFamily: MONO, fontSize: 34, color: C.red }}>{li}</span>
        </div>
      ))}
      <div style={{ height: 60, backgroundImage: "repeating-linear-gradient(135deg, rgba(21,21,26,.14) 0 8px, transparent 8px 18px)", display: "flex", alignItems: "center", padding: "0 44px", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: TINTA }}>29–30 · MARGEM</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1530, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff" }}>SERVE PRA <span style={{ color: C.red }}>QUALQUER TEMA</span></div>
  </AbsoluteFill>
);
