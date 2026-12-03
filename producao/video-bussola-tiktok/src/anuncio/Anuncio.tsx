// Série de anúncios da Operação Aprovação (Reels/Stories/TikTok), identidade própria:
// grafite #141518, dourado #D4A72C (verde só "acertou", vermelho só "errou"), Barlow Condensed / Barlow / JetBrains Mono,
// visual tático (linhas finas, selos, grade no chão). Lema: "Constância vence intensidade".
// Boneco original reage a cada cena; telas reais da plataforma em moldura; legenda karaokê com palavra-chave em dourado.
// Regras: nada de número inventado (dados do Rogerio/edital) e só recursos que existem na plataforma.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Loop, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBC } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadB } from "@remotion/google-fonts/Barlow";
import { loadFont as loadJB } from "@remotion/google-fonts/JetBrainsMono";
import { Layers, Skull, Trophy } from "lucide-react";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import nNac from "../data/narracao-anuncio-nacional.json";

const BC = loadBC("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
const BA = loadB("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
const JB = loadJB("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

export const T = {
  bg: "#141518",
  bg2: "#1B1D21",
  gold: "#D4A72C",
  goldSoft: "rgba(212,167,44,.16)",
  line: "rgba(212,167,44,.22)",
  white: "#F2F2F0",
  gray: "#8B8F98",
  green: "#3FBF6A",
  red: "#E0483B",
};
export const SITE = "simuladosoperaçãoaprovação.com.br";
const VD = 3; // atraso da voz

// ---------------- tempo ----------------
const nz = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
export type Cena = { id: string; voz: string; frames: number };
const cena = (narr: Narr, id: string, voz: string, pad = 6): Cena => ({ id, voz, frames: Math.ceil(narr.cenas[voz].duracao * 30) + VD + pad });
const inicios = (c: Cena[]) => c.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + c[i - 1].frames : 0], []);
export const soma = (c: Cena[]) => c.reduce((a, x) => a + x.frames, 0);
/** frame (na cena) em que a palavra começa; "palavra#2" = 2ª ocorrência */
const wf = (narr: Narr, voz: string, needle: string) => {
  const [p, nth] = needle.split("#");
  const hits = narr.cenas[voz].palavras.filter((x) => nz(x.text).startsWith(nz(p)));
  const h = hits[(Number(nth) || 1) - 1];
  if (!h) throw new Error(`"${needle}" não está em ${voz}`);
  return Math.round(h.start * 30) + VD;
};

// ---------------- peças visuais ----------------
const useIn = (at = 0, cfg = { damping: 14, stiffness: 240, mass: 0.6 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < at ? 0 : spring({ frame: f - at, fps, config: cfg });
};
const Sfx: React.FC<{ nome: string; at?: number; vol?: number; dur?: number }> = ({ nome, at = 0, vol = 0.35, dur = 30 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
/** título em Barlow Condensed; trechos entre *asteriscos* em dourado (ou na cor dada) */
const Titulo: React.FC<{ t: string; size?: number; cor?: string; at?: number; top: number; align?: "center" | "left" }> = ({ t, size = 112, cor = T.gold, at = 0, top, align = "center" }) => {
  const s = useIn(at);
  if (useCurrentFrame() < at) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: align, fontFamily: BC, fontWeight: 700, fontSize: size, lineHeight: 0.98, textTransform: "uppercase", color: T.white, letterSpacing: 0.5, opacity: s, transform: `translateY(${(1 - s) * 36}px) scale(${0.94 + s * 0.06})`, textShadow: "0 6px 28px rgba(0,0,0,.55)" }}>
      {t.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: cor } : undefined}>{p}</span>)}
    </div>
  );
};
const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 26, color = T.gold, style }) => (
  <div style={{ fontFamily: JB, fontWeight: 700, fontSize: size, letterSpacing: 3, color, textTransform: "uppercase", ...style }}>{children}</div>
);
/** número grande contando para cima */
const Conta: React.FC<{ de?: number; ate: number; at: number; dur?: number; fmt: (n: number) => string; size?: number; cor?: string; style?: React.CSSProperties }> = ({ de = 0, ate, at, dur = 22, fmt, size = 220, cor = T.gold, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = 1 - Math.pow(1 - p, 3);
  const s = useIn(at, { damping: 12, stiffness: 220, mass: 0.6 });
  if (f < at) return null;
  return <div style={{ fontFamily: BC, fontWeight: 700, fontSize: size, lineHeight: 0.9, color: cor, transform: `scale(${0.8 + s * 0.2})`, textShadow: `0 0 40px ${T.goldSoft}`, ...style }}>{fmt(de + (ate - de) * e)}</div>;
};
/** selo tático (carimbo) */
const Selo2: React.FC<{ t: string; at: number; cor?: string; size?: number; rot?: number }> = ({ t, at, cor = T.gold, size = 60, rot = -5 }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 14, stiffness: 420, mass: 0.7 });
  if (f < at) return null;
  return <div style={{ display: "inline-block", fontFamily: BC, fontWeight: 700, fontSize: size, letterSpacing: 3, color: cor, border: `5px solid ${cor}`, padding: "4px 22px", borderRadius: 6, transform: `rotate(${rot}deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, opacity: interpolate(s, [0, 0.3, 1], [0, 1, 0.95]), background: "rgba(20,21,24,.75)", whiteSpace: "nowrap" }}>{t}</div>;
};
/** moldura com tela real (imagem ou vídeo) e zoom lento */
const Tela: React.FC<{ src: string; video?: boolean; at?: number; top?: number; h?: number; foco?: string; zoom?: number }> = ({ src, video, at = 0, top = 470, h = 640, foco = "center top", zoom = 0.08 }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 16, stiffness: 200, mass: 0.7 });
  if (f < at) return null;
  const z = 1 + interpolate(f - at, [0, 120], [0, zoom], { extrapolateRight: "clamp" });
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: foco, transform: `scale(${z})`, transformOrigin: foco };
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, height: h, opacity: s, transform: `translateY(${(1 - s) * 60}px) scale(${0.92 + s * 0.08})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, overflow: "hidden", border: `2px solid ${T.line}`, background: "#0d0e10", boxShadow: "0 30px 70px rgba(0,0,0,.6)" }}>
        {video ? <Loop durationInFrames={9999}><OffthreadVideo src={staticFile(src)} muted playbackRate={0.85} style={st} /></Loop> : <Img src={staticFile(src)} style={st} />}
      </div>
      {/* cantoneiras */}
      {[[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].map(([x, y, r]) => (
        <div key={`${x}${y}`} style={{ position: "absolute", left: x ? undefined : -10, right: x ? -10 : undefined, top: y ? undefined : -10, bottom: y ? -10 : undefined, width: 44, height: 44, borderTop: `4px solid ${T.gold}`, borderLeft: `4px solid ${T.gold}`, transform: `rotate(${r}deg)` }} />
      ))}
    </div>
  );
};
const Chip: React.FC<{ t: string; at: number; cor?: string }> = ({ t, at, cor = T.white }) => {
  const s = useIn(at, { damping: 12, stiffness: 300, mass: 0.5 });
  if (useCurrentFrame() < at) return null;
  return <div style={{ fontFamily: JB, fontWeight: 700, fontSize: 36, color: cor, border: `2px solid ${T.gold}`, background: T.bg2, borderRadius: 8, padding: "10px 20px", transform: `scale(${0.6 + s * 0.4})`, opacity: s }}>{t}</div>;
};

/** fundo: grafite, grade em perspectiva no chão, linhas finas, cantoneiras, faixas técnicas */
const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(212,167,44,.09) 0%, rgba(20,21,24,0) 60%)" }} />
      <div style={{ position: "absolute", left: -600, right: -600, top: 1180, height: 1400, transform: "perspective(700px) rotateX(62deg)", transformOrigin: "50% 0%", backgroundImage: `linear-gradient(${T.line} 2px, transparent 2px), linear-gradient(90deg, ${T.line} 2px, transparent 2px)`, backgroundSize: "120px 120px", backgroundPosition: `0 ${(f * 2) % 120}px`, opacity: 0.55, maskImage: "linear-gradient(to bottom, rgba(0,0,0,.9), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 150, height: 2, background: `linear-gradient(90deg, transparent, ${T.line}, transparent)` }} />
      {[[40, 40, 0], [1040, 40, 90], [1040, 1880, 180], [40, 1880, 270]].map(([x, y, r]) => (
        <div key={`${x}${y}`} style={{ position: "absolute", left: x - 2, top: y - 2, width: 56, height: 56, borderTop: `3px solid ${T.gold}`, borderLeft: `3px solid ${T.gold}`, transform: `rotate(${r}deg)`, transformOrigin: "2px 2px", opacity: 0.8 }} />
      ))}
      <Mono size={20} color="rgba(212,167,44,.75)" style={{ position: "absolute", left: 90, top: 100 }}>Operação Aprovação // Simulados policiais</Mono>
      <Mono size={20} color="rgba(139,143,152,.8)" style={{ position: "absolute", right: 90, top: 100 }}>● REC</Mono>
      <Mono size={20} color="rgba(139,143,152,.75)" style={{ position: "absolute", left: 0, right: 0, bottom: 92, textAlign: "center" }}>Constância vence intensidade</Mono>
    </AbsoluteFill>
  );
};

// ---------------- boneco ----------------
type Pose = "neutro" | "erra" | "comemora" | "aponta" | "pensa";
const POSES: Record<Pose, number[]> = {
  // cotovelo E (x,y), mão E, cotovelo D, mão D
  neutro: [76, 160, 70, 205, 124, 160, 130, 205],
  erra: [52, 100, 80, 50, 148, 100, 120, 50],
  comemora: [68, 82, 52, 30, 132, 82, 148, 30],
  aponta: [72, 152, 94, 178, 146, 98, 192, 60],
  pensa: [80, 162, 120, 160, 142, 150, 112, 96],
};
export type Gesto = [number, Pose];
const Boneco: React.FC<{ gestos: Gesto[]; x?: number; y?: number; h?: number }> = ({ gestos, x = 120, y = 1150, h = 340 }) => {
  const f = useCurrentFrame();
  let i = 0;
  gestos.forEach(([a], k) => { if (f >= a) i = k; });
  const [a, pose] = gestos[i];
  const prev = i > 0 ? gestos[i - 1][1] : pose;
  const k = spring({ frame: f - a, fps: 30, config: { damping: 13, stiffness: 220, mass: 0.5 } });
  const P = POSES[pose].map((v, j) => POSES[prev][j] + (v - POSES[prev][j]) * k);
  const pulo = pose === "comemora" ? -Math.abs(Math.sin((f - a) / 5)) * 26 : 0;
  const treme = pose === "erra" && f - a < 14 ? Math.sin(f * 2.2) * 6 : 0;
  const resp = Math.sin(f / 10) * 2;
  const L = { stroke: T.white, strokeWidth: 10, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const boca = pose === "erra" ? "M86 78 Q100 68 114 78" : pose === "comemora" ? "M84 70 Q100 90 116 70" : pose === "pensa" ? "M90 76 L110 74" : "M88 72 Q100 82 112 72";
  return (
    <div style={{ position: "absolute", left: x, top: y + pulo, width: (h * 200) / 320, height: h, transform: `translateX(${treme}px)` }}>
      <svg viewBox="0 0 200 320" width="100%" height="100%" style={{ overflow: "visible", filter: "drop-shadow(0 10px 24px rgba(0,0,0,.6))" }}>
        <ellipse cx="100" cy="312" rx="62" ry="8" fill="rgba(212,167,44,.18)" />
        <circle cx="100" cy={62 + resp * 0.3} r="34" {...L} fill={T.bg} />
        {/* boina tática */}
        <path d={`M64 ${48 + resp * 0.3} Q86 ${16 + resp * 0.3} 136 ${36 + resp * 0.3} Q140 ${46 + resp * 0.3} 132 ${50 + resp * 0.3} Z`} fill={T.gold} />
        <circle cx="90" cy={60 + resp * 0.3} r="4.5" fill={T.white} />
        <circle cx="110" cy={60 + resp * 0.3} r="4.5" fill={T.white} />
        <path d={boca} {...L} strokeWidth={6} transform={`translate(0 ${resp * 0.3})`} />
        <line x1="100" y1={96 + resp * 0.3} x2="100" y2="206" {...L} />
        <polyline points={`100,114 ${P[0]},${P[1]} ${P[2]},${P[3]}`} {...L} />
        <polyline points={`100,114 ${P[4]},${P[5]} ${P[6]},${P[7]}`} {...L} />
        <polyline points="100,206 74,256 66,302" {...L} />
        <polyline points="100,206 126,256 134,302" {...L} />
      </svg>
      {pose === "erra" ? <div style={{ position: "absolute", left: "62%", top: -46, fontFamily: BC, fontWeight: 700, fontSize: 110, color: T.red, transform: `scale(${k})` }}>✕</div> : null}
      {pose === "comemora" ? <div style={{ position: "absolute", left: "70%", top: -40, fontFamily: BC, fontWeight: 700, fontSize: 90, color: T.green, transform: `scale(${k})` }}>✓</div> : null}
    </div>
  );
};

// ---------------- legenda karaokê ----------------
type Tok = { t: string; a: number; b: number; key: boolean; fim: boolean };
/** troca de grafia só na legenda (ex.: "quarenta e cinco mil" → "45 MIL") */
export type Troca = [string, string];
const montaLegenda = (narr: Narr, cenas: Cena[], trocas: Troca[], chaves: string[]): Tok[] => {
  const st = inicios(cenas);
  const kset = new Set(chaves.map(nz));
  const out: Tok[] = [];
  cenas.forEach((c, i) => {
    const ws = narr.cenas[c.voz].palavras;
    let j = 0;
    while (j < ws.length) {
      let feito = false;
      for (const [de, para] of trocas) {
        const parts = de.split(" ").map(nz);
        if (parts.every((p, k) => ws[j + k] && nz(ws[j + k].text) === p)) {
          const last = ws[j + parts.length - 1];
          const pont = (last.text.match(/[.,:?!…]+$/) || [""])[0];
          out.push({ t: para + pont, a: st[i] + VD + Math.round(ws[j].start * 30), b: st[i] + VD + Math.round(last.end * 30), key: true, fim: !!pont.match(/[.?!:…]/) });
          j += parts.length; feito = true; break;
        }
      }
      if (feito) continue;
      const w = ws[j];
      out.push({ t: w.text, a: st[i] + VD + Math.round(w.start * 30), b: st[i] + VD + Math.round(w.end * 30), key: kset.has(nz(w.text)), fim: /[.?!:…]$/.test(w.text) || j === ws.length - 1 });
      j++;
    }
  });
  return out;
};
const Legenda: React.FC<{ toks: Tok[]; top?: number }> = ({ toks, top = 1560 }) => {
  const f = useCurrentFrame();
  // blocos de até 3 palavras, quebrando no fim de frase
  const blocos: Tok[][] = [];
  let cur: Tok[] = [];
  toks.forEach((t) => { cur.push(t); if (cur.length >= 3 || t.fim) { blocos.push(cur); cur = []; } });
  if (cur.length) blocos.push(cur);
  const bi = blocos.findIndex((b, i) => f >= b[0].a - 2 && (i === blocos.length - 1 || f < blocos[i + 1][0].a - 2) && f <= b[b.length - 1].b + 18);
  if (bi < 0) return null;
  const b = blocos[bi];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
      {b.map((t, i) => {
        const dito = f >= t.a;
        const atual = dito && f <= t.b + 2;
        return (
          <span key={i} style={{ fontFamily: BC, fontWeight: 700, fontSize: 84, lineHeight: 1.05, textTransform: "uppercase", color: t.key ? T.gold : T.white, opacity: dito ? 1 : 0.32, transform: `scale(${atual ? 1.08 : 1})`, display: "inline-block", WebkitTextStroke: "2px rgba(0,0,0,.35)", textShadow: "0 5px 18px rgba(0,0,0,.85)" }}>{t.t}</span>
        );
      })}
    </div>
  );
};

// ================= VÍDEO NACIONAL =================
const NN = nNac as Narr;
export type Gancho = "h1" | "h2" | "h3";
export const cenasNacional = (g: Gancho): Cena[] => [
  cena(NN, "gancho", g, 6),
  cena(NN, "virada", "n2", 8),
  cena(NN, "banca", "n3", 8),
  cena(NN, "caveira", "n4", 6),
  cena(NN, "recursos", "n5", 6),
  cena(NN, "oferta", "n6", 10),
  cena(NN, "cta", "n7", 62),
];
export const totalNacional = (g: Gancho) => soma(cenasNacional(g));
const TROCAS_NAC: Troca[] = [["quarenta e cinco mil", "45 mil"], ["um simulado", "1 simulado"], ["um real", "R$ 1"], ["lançamento quinze", "LANCAMENTO15"], ["quinze por cento", "15%"]];
const CHAVES_NAC = ["erra", "erro", "errou", "prova", "banca", "volta", "caderno", "erros", "domina", "cebraspe", "vunesp", "fgv", "aocp", "avalia", "caveira", "difícil", "gabarito", "flashcards", "raio-x", "ranking", "câmera", "grátis", "grátis:", "anual", "desconto", "farda", "esqueceu", "deixa"];

const GANCHOS: Record<Gancho, { titulo: string; quando: string }> = {
  h1: { titulo: "O *mesmo erro* volta", quando: "mesmo" },
  h2: { titulo: "A banca *não deixa*", quando: "banca" },
  h3: { titulo: "Ela volta *na prova*", quando: "volta" },
};
const CartaoErro: React.FC<{ rotulo: string; at: number; x: number }> = ({ rotulo, at, x }) => {
  const s = useIn(at, { damping: 13, stiffness: 260, mass: 0.6 });
  if (useCurrentFrame() < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 560, width: 400, height: 470, background: T.bg2, border: `2px solid ${T.line}`, borderRadius: 14, padding: 28, transform: `rotate(${x < 500 ? -4 : 4}deg) scale(${0.7 + s * 0.3})`, opacity: s, boxShadow: "0 24px 60px rgba(0,0,0,.6)" }}>
      <Mono size={26}>{rotulo}</Mono>
      <div style={{ fontFamily: BA, fontWeight: 600, fontSize: 32, color: T.white, marginTop: 18 }}>Questão 12</div>
      {["A", "B", "C", "D"].map((l, i) => (
        <div key={l} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, fontFamily: JB, fontSize: 28, color: i === 1 ? T.red : T.gray }}>
          <div style={{ width: 40, height: 40, borderRadius: 6, border: `2px solid ${i === 1 ? T.red : T.gray}`, display: "flex", alignItems: "center", justifyContent: "center", background: i === 1 ? "rgba(224,72,59,.18)" : undefined }}>{l}</div>
          <div style={{ height: 12, flex: 1, borderRadius: 6, background: i === 1 ? "rgba(224,72,59,.5)" : "rgba(139,143,152,.25)" }} />
        </div>
      ))}
      <div style={{ position: "absolute", right: 18, bottom: 6, fontFamily: BC, fontWeight: 700, fontSize: 170, color: T.red, lineHeight: 1, transform: `scale(${s})` }}>✕</div>
    </div>
  );
};

const GanchoCena: React.FC<{ c: Cena }> = ({ c }) => {
  const g = GANCHOS[c.voz as Gancho];
  const dois = wf(NN, c.voz, g.quando) - 2;
  return (
    <AbsoluteFill>
      <Titulo t={g.titulo} at={dois} top={250} size={120} />
      <CartaoErro rotulo="Simulado" at={0} x={90} />
      <CartaoErro rotulo="Prova" at={dois} x={590} />
      <Sfx nome="erro" at={2} vol={0.4} />
      <Sfx nome="erro" at={dois} vol={0.5} />
    </AbsoluteFill>
  );
};

const LinhaRedencao: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const passos: [string, string][] = [["ERROU", T.red], ["TREINA", T.white], ["ACERTOU", T.green], ["DOMINADA", T.gold]];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1030, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
      {passos.map(([t, cor], i) => {
        const s = useIn(at + i * 7, { damping: 14, stiffness: 280, mass: 0.5 });
        return (
          <React.Fragment key={t}>
            {i ? <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 44, color: T.gray, opacity: s }}>→</div> : null}
            <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 46, color: cor, border: `3px solid ${cor}`, borderRadius: 8, padding: "4px 14px", opacity: f >= at + i * 7 ? s : 0, transform: `scale(${0.7 + s * 0.3})` }}>{t}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Virada: React.FC<{ c: Cena }> = ({ c }) => {
  const cad = wf(NN, c.voz, "caderno") - 3;
  const dom = wf(NN, c.voz, "domina") - 2;
  return (
    <AbsoluteFill>
      <Titulo t="Aqui, o erro *volta*" top={250} at={0} size={116} />
      <Tela src="anuncio/dominada.jpg" at={cad} top={420} h={560} foco="center top" />
      <LinhaRedencao at={cad + 8} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1115, textAlign: "center" }}><Selo2 t="SÓ SAI QUANDO VOCÊ DOMINA" at={dom} size={58} /></div>
      <Sfx nome="whoosh" at={cad} vol={0.3} />
      <Sfx nome="carimbo" at={dom} vol={0.5} />
    </AbsoluteFill>
  );
};

const Banca: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const nomes: [string, string][] = [["cebraspe", "CEBRASPE"], ["vunesp", "VUNESP"], ["fgv", "FGV"], ["aocp", "AOCP"], ["instituto", "INST. AVALIA"]];
  const num = wf(NN, c.voz, "são") - 2;
  return (
    <AbsoluteFill>
      <Titulo t="No padrão da *sua banca*" top={250} size={112} />
      {f < num ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 560, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22 }}>
          {nomes.map(([n, t]) => <Chip key={t} t={t} at={wf(NN, c.voz, n) - 2} />)}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center" }}>
          <Conta ate={45} at={num} fmt={(n) => `+${Math.round(n)} MIL`} size={250} />
          <Mono size={40} color={T.white} style={{ marginTop: 18 }}>questões ativas · 15 bancas</Mono>
        </div>
      )}
      {nomes.map(([n]) => <Sfx key={n} nome="pop" at={wf(NN, c.voz, n) - 2} vol={0.35} dur={15} />)}
      <Sfx nome="boom" at={num} vol={0.4} dur={30} />
    </AbsoluteFill>
  );
};

const Caveira: React.FC<{ c: Cena }> = ({ c }) => {
  const s = useIn(0, { damping: 11, stiffness: 220, mass: 0.6 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, transform: `scale(${0.8 + s * 0.2})`, opacity: s }}>
        <Skull size={110} color={T.gold} strokeWidth={2.2} />
        <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 124, color: T.white }}>NÍVEL <span style={{ color: T.gold }}>CAVEIRA</span></div>
      </div>
      <Tela src="anuncio/caveira.jpg" at={6} top={440} h={500} foco="center center" zoom={0.05} />
      <Titulo t="O mais difícil que a banca *realmente cobra*" at={wf(NN, c.voz, "difícil") - 2} top={1000} size={70} />
      <Sfx nome="boom" at={0} vol={0.35} dur={30} />
    </AbsoluteFill>
  );
};

const FlashcardsGrafico: React.FC = () => {
  const f = useCurrentFrame();
  const linhas: [string, string, string][] = [["ERROU", "VOLTA HOJE", T.red], ["ACERTOU", "AMANHÃ", T.green], ["DE NOVO", "3 DIAS", T.green]];
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 470, height: 640, borderRadius: 14, background: T.bg2, border: `2px solid ${T.line}`, padding: "40px 46px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}><Layers size={56} color={T.gold} /><Mono size={34} color={T.white}>Repetição espaçada</Mono></div>
      {linhas.map(([a, b, cor], i) => {
        const s = spring({ frame: f - 4 - i * 6, fps: 30, config: { damping: 14, stiffness: 280 } });
        return (
          <div key={a} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 44, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
            <div style={{ width: 230, fontFamily: BC, fontWeight: 700, fontSize: 58, color: cor }}>{a}</div>
            <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 58, color: T.gray }}>→</div>
            <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 58, color: T.white }}>{b}</div>
          </div>
        );
      })}
      <Mono size={24} color={T.gray} style={{ marginTop: 44, letterSpacing: 1 }}>e o intervalo vai aumentando</Mono>
    </div>
  );
};
const RankingGrafico: React.FC = () => {
  const s = useIn(0, { damping: 12, stiffness: 220, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 470, height: 640, borderRadius: 14, background: T.bg2, border: `2px solid ${T.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
      <div style={{ transform: `scale(${s}) rotate(${(1 - s) * -20}deg)` }}><Trophy size={200} color={T.gold} strokeWidth={1.6} /></div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
        {[[2, 170], [1, 230], [3, 130]].map(([p, hh]) => <div key={p} style={{ width: 150, height: hh * s, background: p === 1 ? T.gold : "rgba(212,167,44,.35)", borderRadius: "8px 8px 0 0", display: "flex", justifyContent: "center", paddingTop: 10, fontFamily: BC, fontWeight: 700, fontSize: 56, color: p === 1 ? T.bg : T.white }}>{p}º</div>)}
      </div>
    </div>
  );
};
const RECURSOS: { needle: string; t: string; render: () => React.ReactNode }[] = [
  { needle: "gabarito", t: "Gabarito *comentado*", render: () => <Tela src="anuncio/gabarito-comentado.jpg" top={470} h={640} foco="center top" /> },
  { needle: "flashcards", t: "*Flashcards*", render: () => <FlashcardsGrafico /> },
  { needle: "raio", t: "*Raio-X* por matéria", render: () => <Tela src="anuncio/raio-x.jpg" top={470} h={640} foco="center top" /> },
  { needle: "ranking", t: "Ranking *nacional*", render: () => <RankingGrafico /> },
  { needle: "prova", t: "Corrigida pela *câmera*", render: () => <Tela src="footage/correcao-camera.mp4" video top={470} h={640} foco="center 40%" /> },
];
const Recursos: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const ats = RECURSOS.map((r) => Math.max(0, wf(NN, c.voz, r.needle) - 3));
  let k = 0;
  ats.forEach((a, i) => { if (f >= a) k = i; });
  const r = RECURSOS[k];
  return (
    <AbsoluteFill>
      <Mono size={28} style={{ position: "absolute", left: 90, top: 200 }}>Arsenal {k + 1}/{RECURSOS.length}</Mono>
      <Sequence key={k} from={ats[k]} layout="none">
        <Titulo t={r.t} top={250} size={104} align="left" />
        {r.render()}
      </Sequence>
      {ats.map((a, i) => (i ? <Sfx key={a} nome="whoosh" at={a} vol={0.25} dur={15} /> : null))}
    </AbsoluteFill>
  );
};

const Oferta: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const anual = wf(NN, c.voz, "anual") - 6;
  const cupom = wf(NN, c.voz, "cupom") - 3;
  const sc = useIn(cupom);
  return (
    <AbsoluteFill>
      {f < anual ? (
        <AbsoluteFill>
          <Titulo t="Comece *grátis*" top={300} size={150} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center" }}>
            <Conta de={1} ate={1} at={2} dur={8} fmt={() => "1"} size={300} />
            <Mono size={44} color={T.white}>simulado por mês</Mono>
          </div>
        </AbsoluteFill>
      ) : f < cupom ? (
        <AbsoluteFill>
          <Mono size={34} style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center" }}>Plano anual</Mono>
          <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center" }}>
            <Conta ate={0.95} at={anual + 4} fmt={(n) => `R$ ${n.toFixed(2).replace(".", ",")}`} size={210} />
            <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 80, color: T.white, marginTop: 6 }}>POR DIA</div>
            <div style={{ fontFamily: BA, fontWeight: 500, fontSize: 36, color: T.gray, marginTop: 24 }}>R$ 347 à vista no Pix ou 12x de R$ 28,92</div>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Mono size={34} style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center" }}>Cupom de lançamento</Mono>
          <div style={{ position: "absolute", left: 110, right: 110, top: 360, padding: "34px 0", border: `5px dashed ${T.gold}`, borderRadius: 18, background: T.bg2, textAlign: "center", transform: `scale(${0.85 + sc * 0.15})` }}>
            <div style={{ fontFamily: JB, fontWeight: 700, fontSize: 82, color: T.gold, letterSpacing: 4 }}>LANCAMENTO15</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center" }}>
            <Conta ate={15} at={wf(NN, c.voz, "quinze#2") - 2} fmt={(n) => `-${Math.round(n)}%`} size={230} />
          </div>
        </AbsoluteFill>
      )}
      <Sfx nome="ding" at={4} vol={0.35} />
      <Sfx nome="whoosh" at={anual} vol={0.3} dur={15} />
      <Sfx nome="carimbo" at={cupom} vol={0.45} dur={20} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const farda = wf(NN, c.voz, "a#2") - 2;
  const fim = Math.ceil(NN.cenas[c.voz].duracao * 30) + VD + 4;
  const sb = useIn(2);
  const pulse = 1 + Math.sin(f / 5) * 0.025;
  const sl = useIn(fim);
  return (
    <AbsoluteFill>
      {f < fim ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 110, right: 110, top: 380, height: 150, background: T.gold, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BC, fontWeight: 700, fontSize: 70, color: T.bg, transform: `scale(${(0.8 + sb * 0.2) * pulse})`, boxShadow: `0 0 60px ${T.goldSoft}` }}>CRIE SUA CONTA GRÁTIS</div>
          <Titulo t="A sua farda *começa aqui*" at={farda} top={640} size={130} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", transform: `scale(${sl})` }}><Selo size={300} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: BC, fontWeight: 700, fontSize: 96, color: T.white, opacity: sl }}>OPERAÇÃO <span style={{ color: T.gold }}>APROVAÇÃO</span></div>
          <div style={{ position: "absolute", left: 70, right: 70, top: 830, textAlign: "center", padding: "22px 0", border: `3px solid ${T.gold}`, borderRadius: 12, fontFamily: BC, fontWeight: 700, fontSize: 60, color: T.white, opacity: sl, whiteSpace: "nowrap" }}>{SITE.replace(".com.br", "")}<span style={{ color: T.gold }}>.com.br</span></div>
          <Mono size={30} color={T.gray} style={{ position: "absolute", left: 0, right: 0, top: 990, textAlign: "center", opacity: sl }}>Crie sua conta grátis · 1 simulado por mês</Mono>
        </AbsoluteFill>
      )}
      <Sfx nome="pop" at={2} vol={0.5} dur={20} />
      <Sfx nome="boom" at={fim} vol={0.4} dur={30} />
    </AbsoluteFill>
  );
};

const gestosNacional = (cenas: Cena[]): Gesto[] => {
  const st = inicios(cenas);
  const g = (id: string) => st[cenas.findIndex((c) => c.id === id)];
  const c0 = cenas[0];
  return [
    [0, "pensa"], [g("gancho") + wf(NN, c0.voz, GANCHOS[c0.voz as Gancho].quando) - 2, "erra"],
    [g("virada"), "aponta"], [g("virada") + wf(NN, "n2", "domina"), "comemora"],
    [g("banca"), "aponta"], [g("banca") + wf(NN, "n3", "são"), "comemora"],
    [g("caveira"), "pensa"],
    [g("recursos"), "aponta"],
    [g("oferta"), "comemora"], [g("oferta") + wf(NN, "n6", "anual"), "aponta"], [g("oferta") + wf(NN, "n6", "cupom"), "comemora"],
    [g("cta"), "aponta"], [g("cta") + wf(NN, "n7", "a#2"), "comemora"],
  ];
};

export const AnuncioNacional: React.FC<{ gancho?: Gancho }> = ({ gancho = "h1" }) => {
  const cenas = cenasNacional(gancho);
  const st = inicios(cenas);
  const tot = soma(cenas);
  const toks = montaLegenda(NN, cenas, TROCAS_NAC, CHAVES_NAC);
  const f = useCurrentFrame();
  const fimFala = st[st.length - 1] + Math.ceil(NN.cenas["n7"].duracao * 30) + VD + 4;
  return (
    <AbsoluteFill>
      <Fundo />
      {cenas.map((c, i) => (
        <Sequence key={c.id} from={st[i]} durationInFrames={c.frames} name={c.id}>
          {c.id === "gancho" ? <GanchoCena c={c} /> : c.id === "virada" ? <Virada c={c} /> : c.id === "banca" ? <Banca c={c} /> : c.id === "caveira" ? <Caveira c={c} /> : c.id === "recursos" ? <Recursos c={c} /> : c.id === "oferta" ? <Oferta c={c} /> : <Cta c={c} />}
          <Sequence from={VD} durationInFrames={Math.ceil(NN.cenas[c.voz].duracao * 30) + 2} layout="none"><Audio src={staticFile(NN.cenas[c.voz].arquivo)} /></Sequence>
        </Sequence>
      ))}
      {f < fimFala ? <Boneco gestos={gestosNacional(cenas)} x={790} y={1200} h={330} /> : null}
      <Legenda toks={toks} />
      <Audio src={staticFile(`trilha-anuncio-nacional-${gancho}.wav`)} volume={(fr) => 0.2 * interpolate(fr, [tot - 30, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
export const AnuncioNacionalH1: React.FC = () => <AnuncioNacional gancho="h1" />;
export const AnuncioNacionalH2: React.FC = () => <AnuncioNacional gancho="h2" />;
export const AnuncioNacionalH3: React.FC = () => <AnuncioNacional gancho="h3" />;

/** capa 1080×1920 */
export const CapaNacional: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 70, right: 70, top: 260, textAlign: "center", fontFamily: BC, fontWeight: 700, fontSize: 150, lineHeight: 0.95, color: T.white, textTransform: "uppercase" }}>O erro do simulado <span style={{ color: T.red }}>volta</span> na prova?</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center" }}><Selo2 t="AQUI, ELE VOLTA PRA VOCÊ TREINAR" at={0} size={52} /></div>
    <Boneco gestos={[[0, "erra"]]} x={390} y={1000} h={470} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={110} />
      <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 60, color: T.white }}>OPERAÇÃO <span style={{ color: T.gold }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
