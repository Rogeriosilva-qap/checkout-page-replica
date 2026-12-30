// Peças comuns dos Reels "alerta" (Lei ambiental e Compara concursos): paleta do perfil, Inter 900,
// @ discreto no canto, legenda grande queimada sincronizada com a narração, selo do cupom de Natal.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";

export const FPS = 30;
export type Palavra = { text: string; start: number; end: number };
export type Narr = { cenas: Record<string, { arquivo: string; duracao: number; palavras: Palavra[] }> };
export type Cena = { id: string; base: number }; // base = duração mínima (s) pedida no roteiro

/** Monta a linha do tempo: cada cena dura o que o roteiro pede ou a fala + folga, o que for maior. */
export const linhaDoTempo = (cenas: Cena[], N: Narr, fala0 = 0.25, folga = 0.55) => {
  let t = 0;
  return cenas.map((c) => {
    const voz = N.cenas[c.id];
    const dur = Math.max(c.base, voz ? fala0 + voz.duracao + folga : c.base);
    const r = { id: c.id, ini: t, dur, fala: t + fala0 };
    t += dur;
    return r;
  });
};
export type TL = ReturnType<typeof linhaDoTempo>;
export const fim = (tl: TL) => tl[tl.length - 1].ini + tl[tl.length - 1].dur;
export const f = (s: number) => Math.round(s * FPS);

/** Fala o trecho de `id`; `de`/`ate` (s, dentro do áudio) recortam só em silêncio. */
export const Voz: React.FC<{ N: Narr; id: string; at: number }> = ({ N, id, at }) => {
  const c = N.cenas[id];
  if (!c?.arquivo) return null;
  return <Sequence from={f(at)} durationInFrames={f(c.duracao) + 4} layout="none"><Audio src={staticFile(c.arquivo)} /></Sequence>;
};

export const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.45, dur = 30 }) => (
  <Sequence from={Math.max(0, f(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}`)} volume={vol} /></Sequence>
);

export const Fundo: React.FC = () => (
  <>
    <AbsoluteFill style={{ backgroundColor: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px", opacity: 0.55 }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(227,25,43,.16), transparent 58%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
  </>
);

export const Handle: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 168, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,.55)", letterSpacing: 1 }}>@operacaoaprovacaoconcursos</div>
);

/** Título Inter 900 em caixa alta; trechos entre *asteriscos* saem em vermelho itálico. */
export const Titulo: React.FC<{ t: string; size?: number; at?: number; style?: React.CSSProperties; center?: boolean; destaque?: string }> = ({ t, size = 110, at = 0, style, center = true, destaque = C.red }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: fr - at, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -size * 0.035, textTransform: "uppercase", color: C.white, textAlign: center ? "center" : "left", opacity: s, transform: `translateY(${(1 - s) * 50}px) scale(${0.9 + 0.1 * s})`, ...style }}>
      {t.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color: destaque, fontStyle: "italic", paddingRight: "0.05em" }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
    </div>
  );
};

/** Legenda grande queimada: blocos de até 4 palavras, palavra falada em vermelho. */
export const Legenda: React.FC<{ N: Narr; tl: TL; y?: number | ((id: string) => number); destaque?: string }> = ({ N, tl, y = 1400, destaque = C.red }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const blocos: { id: string; from: number; to: number; ws: Palavra[] }[] = [];
  for (const c of tl) {
    const ws = (N.cenas[c.id]?.palavras ?? []).map((w) => ({ ...w, start: w.start + c.fala, end: w.end + c.fala }));
    for (let i = 0; i < ws.length; ) {
      let j = i + 1;
      while (j < ws.length && j - i < 4 && !/[.,!?:…]$/.test(ws[j - 1].text)) j++;
      blocos.push({ id: c.id, from: ws[i].start, to: ws[j - 1].end + 0.25, ws: ws.slice(i, j) });
      i = j;
    }
  }
  blocos.forEach((b, i) => { if (blocos[i + 1]) b.to = Math.min(b.to, blocos[i + 1].from); });
  const b = blocos.find((x) => t >= x.from - 0.03 && t < x.to);
  if (!b) return null;
  const yy = typeof y === "function" ? y(b.id) : y;
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: yy, transform: "translateY(-50%)", display: "flex", justifyContent: "center", zIndex: 60 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.04, letterSpacing: -1.5, textAlign: "center", textTransform: "uppercase", color: C.white, WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>
        {b.ws.map((w, i) => (
          <span key={i} style={{ color: t >= w.start - 0.02 && t < (b.ws[i + 1]?.start ?? b.to) ? destaque : C.white }}>{w.text.replace(/[,.:…!]+$/, "")}{i < b.ws.length - 1 ? " " : ""}</span>
        ))}
      </div>
    </div>
  );
};

/** Selo do cupom de Natal (OPERACAOPAPAINOEL: 15%, válido até 06/01/2027, conferido na tabela cupons). */
export const SeloNatal: React.FC<{ at: number; top?: number }> = ({ at, top = 1080 }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: fr - at, fps, config: { damping: 11, stiffness: 180 } });
  const pulso = 1 + Math.sin(((fr - at) / fps) * Math.PI * 2.4) * 0.025;
  if (fr < at) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top, transform: `scale(${s * pulso}) rotate(${(1 - s) * -8 - 2}deg)`, background: C.red, borderRadius: 26, border: "5px dashed rgba(255,255,255,.85)", padding: "26px 30px", textAlign: "center", boxShadow: "0 0 80px rgba(227,25,43,.55)" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#fff", letterSpacing: 2 }}>🎅 OPERAÇÃO PAPAI NOEL</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1, color: "#fff", marginTop: 8, letterSpacing: -3 }}>15% OFF</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#fff", marginTop: 8 }}>com o cupom</div>
      <div style={{ display: "inline-block", marginTop: 10, background: C.bg, borderRadius: 12, padding: "10px 22px", fontFamily: MONO, fontWeight: 700, fontSize: 44, color: "#fff", letterSpacing: 2 }}>OPERACAOPAPAINOEL</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#fff", marginTop: 12 }}>ATÉ 06/01 · PLANOS PAGOS</div>
    </div>
  );
};

/** Entrada com pancada: escala de 1.12 para 1 nos primeiros quadros (dá sensação de corte). */
export const Punch: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const fr = useCurrentFrame();
  const k = interpolate(fr - at, [0, 6], [1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `scale(${k})` }}>{children}</AbsoluteFill>;
};

/** Trilha com fade no fim e abaixando quando há fala. */
export const Trilha: React.FC<{ arquivo: string; total: number; vol?: number }> = ({ arquivo, total, vol = 0.1 }) => (
  <Audio src={staticFile(arquivo)} volume={(fr) => vol * interpolate(fr, [total - 20, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
);
