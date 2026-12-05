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
import { Skull, Trophy } from "lucide-react";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import nNac from "../data/narracao-anuncio-nacional.json";
import nPmsp from "../data/narracao-anuncio-pmsp.json";
import nPmal from "../data/narracao-anuncio-pmal.json";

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
export type Cena = { id: string; voz: string; frames: number; n: Narr };
const cena = (narr: Narr, id: string, voz: string, pad = 6): Cena => ({ id, voz, n: narr, frames: Math.ceil(narr.cenas[voz].duracao * 30) + VD + pad });
const inicios = (c: Cena[]) => c.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + c[i - 1].frames : 0], []);
export const soma = (c: Cena[]) => c.reduce((a, x) => a + x.frames, 0);
/** frame (na cena) em que a palavra começa; "palavra#2" = 2ª ocorrência */
const wf = (narr: Narr, voz: string, needle: string) => {
  const [p, nth] = needle.split("#");
  const ex = p.startsWith("=");
  const hits = narr.cenas[voz].palavras.filter((x) => (ex ? nz(x.text) === nz(p.slice(1)) : nz(x.text).startsWith(nz(p))));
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
const Fundo: React.FC<{ topo?: string }> = ({ topo = "Operação Aprovação // Simulados policiais" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(212,167,44,.09) 0%, rgba(20,21,24,0) 60%)" }} />
      <div style={{ position: "absolute", left: -600, right: -600, top: 1180, height: 1400, transform: "perspective(700px) rotateX(62deg)", transformOrigin: "50% 0%", backgroundImage: `linear-gradient(${T.line} 2px, transparent 2px), linear-gradient(90deg, ${T.line} 2px, transparent 2px)`, backgroundSize: "120px 120px", backgroundPosition: `0 ${(f * 2) % 120}px`, opacity: 0.55, maskImage: "linear-gradient(to bottom, rgba(0,0,0,.9), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 150, height: 2, background: `linear-gradient(90deg, transparent, ${T.line}, transparent)` }} />
      {[[40, 40, 0], [1040, 40, 90], [1040, 1880, 180], [40, 1880, 270]].map(([x, y, r]) => (
        <div key={`${x}${y}`} style={{ position: "absolute", left: x - 2, top: y - 2, width: 56, height: 56, borderTop: `3px solid ${T.gold}`, borderLeft: `3px solid ${T.gold}`, transform: `rotate(${r}deg)`, transformOrigin: "2px 2px", opacity: 0.8 }} />
      ))}
      <Mono size={20} color="rgba(212,167,44,.75)" style={{ position: "absolute", left: 90, top: 100 }}>{topo}</Mono>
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
const montaLegenda = (cenas: Cena[], trocas: Troca[], chaves: string[]): Tok[] => {
  const st = inicios(cenas);
  const kset = new Set(chaves.map(nz));
  const out: Tok[] = [];
  cenas.forEach((c, i) => {
    const ws = c.n.cenas[c.voz].palavras;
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
const TROCAS_NAC: Troca[] = [["éfe gê vê", "FGV"], ["á ó cê pê", "AOCP"], ["quarenta e cinco mil", "45 mil"], ["um simulado", "1 simulado"], ["um real", "R$ 1"], ["lançamento quinze", "LANCAMENTO15"], ["quinze por cento", "15%"]];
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
  const dois = wf(c.n, c.voz, g.quando) - 2;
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
  const cad = wf(c.n, c.voz, "caderno") - 3;
  const dom = wf(c.n, c.voz, "domina") - 2;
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
  const nomes: [string, string][] = [["cebraspe", "CEBRASPE"], ["vunesp", "VUNESP"], ["efe", "FGV"], ["=á", "AOCP"], ["instituto", "INST. AVALIA"]];
  const num = wf(c.n, c.voz, "são") - 2;
  return (
    <AbsoluteFill>
      <Titulo t="No padrão da *sua banca*" top={250} size={112} />
      {f < num ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 560, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22 }}>
          {nomes.map(([n, t]) => <Chip key={t} t={t} at={wf(c.n, c.voz, n) - 2} />)}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center" }}>
          <Conta ate={45} at={num} fmt={(n) => `+${Math.round(n)} MIL`} size={250} />
          <Mono size={40} color={T.white} style={{ marginTop: 18 }}>questões ativas · 15 bancas</Mono>
        </div>
      )}
      {nomes.map(([n]) => <Sfx key={n} nome="pop" at={wf(c.n, c.voz, n) - 2} vol={0.35} dur={15} />)}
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
      <Titulo t="O mais difícil que a banca *realmente cobra*" at={wf(c.n, c.voz, "difícil") - 2} top={1000} size={70} />
      <Sfx nome="boom" at={0} vol={0.35} dur={30} />
    </AbsoluteFill>
  );
};

const FlashcardsPrint: React.FC = () => {
  const f = useCurrentFrame();
  const linhas: [string, string, string][] = [["ERREI", "10 MIN", T.red], ["BOM", "AMANHÃ", T.white], ["FÁCIL", "4 DIAS", T.green]];
  return (
    <>
      <Tela src="anuncio/flashcard-resposta.jpg" top={470} h={600} foco="center 85%" zoom={0.04} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1095, display: "flex", justifyContent: "center", gap: 14 }}>
        {linhas.map(([a, b, cor], i) => {
          const s = spring({ frame: f - 6 - i * 5, fps: 30, config: { damping: 14, stiffness: 280 } });
          return <div key={a} style={{ opacity: s, transform: `scale(${0.7 + s * 0.3})`, fontFamily: BC, fontWeight: 700, fontSize: 44, color: T.white, border: `3px solid ${cor}`, borderRadius: 8, padding: "4px 14px", background: T.bg2 }}><span style={{ color: cor }}>{a}</span> → {b}</div>;
        })}
      </div>
    </>
  );
};
const RankingGrafico: React.FC = () => {
  const s = useIn(0, { damping: 12, stiffness: 220, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 470, height: 600, borderRadius: 14, background: T.bg2, border: `2px solid ${T.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
      <div style={{ transform: `scale(${s}) rotate(${(1 - s) * -20}deg)` }}><Trophy size={190} color={T.gold} strokeWidth={1.6} /></div>
      <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 52, color: T.white, letterSpacing: 2 }}>HISTÓRICO DE COMBATE</div>
      <Mono size={30} style={{ textAlign: "center", lineHeight: 1.5, letterSpacing: 1, opacity: s }}>Sua melhor nota<br />e sua posição entre os<br />alunos ranqueados</Mono>
    </div>
  );
};
const RECURSOS: { needle: string; t: string; render: () => React.ReactNode }[] = [
  { needle: "gabarito", t: "Gabarito *comentado*", render: () => <Tela src="anuncio/gabarito-comentado.jpg" top={470} h={640} foco="center top" /> },
  { needle: "flashcards", t: "*Flashcards*", render: () => <FlashcardsPrint /> },
  { needle: "raio", t: "*Raio-X* por matéria", render: () => <Tela src="anuncio/raio-x.jpg" top={470} h={640} foco="center top" /> },
  { needle: "ranking", t: "Ranking *nacional*", render: () => <RankingGrafico /> },
  { needle: "prova", t: "Corrigida pela *câmera*", render: () => <Tela src="footage/correcao-camera.mp4" video top={470} h={640} foco="center 40%" /> },
];
const Recursos: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const ats = RECURSOS.map((r) => Math.max(0, wf(c.n, c.voz, r.needle) - 3));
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
  const anual = wf(c.n, c.voz, "anual") - 6;
  const cupom = wf(c.n, c.voz, "cupom") - 3;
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
            <Conta ate={15} at={wf(c.n, c.voz, "quinze#2") - 2} fmt={(n) => `-${Math.round(n)}%`} size={230} />
          </div>
        </AbsoluteFill>
      )}
      <Sfx nome="ding" at={4} vol={0.35} />
      <Sfx nome="whoosh" at={anual} vol={0.3} dur={15} />
      <Sfx nome="carimbo" at={cupom} vol={0.45} dur={20} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ c: Cena; linha?: [string, string]; selo?: [string, string] }> = ({ c, linha = ["A sua farda *começa aqui*", "a#2"], selo }) => {
  const f = useCurrentFrame();
  const farda = wf(c.n, c.voz, linha[1]) - 2;
  const fim = Math.ceil(c.n.cenas[c.voz].duracao * 30) + VD + 4;
  const sb = useIn(2);
  const pulse = 1 + Math.sin(f / 5) * 0.025;
  const sl = useIn(fim);
  return (
    <AbsoluteFill>
      {f < fim ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 110, right: 110, top: 380, height: 150, background: T.gold, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BC, fontWeight: 700, fontSize: 70, color: T.bg, transform: `scale(${(0.8 + sb * 0.2) * pulse})`, boxShadow: `0 0 60px ${T.goldSoft}` }}>CRIE SUA CONTA GRÁTIS</div>
          <Titulo t={linha[0]} at={farda} top={640} size={selo ? 116 : 130} />
          {selo ? <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center" }}><Selo2 t={selo[0]} at={wf(c.n, c.voz, selo[1]) - 2} size={64} /></div> : null}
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
      {selo ? <Sfx nome="carimbo" at={wf(c.n, c.voz, selo[1]) - 2} vol={0.5} dur={20} /> : null}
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
  const toks = montaLegenda(cenas, TROCAS_NAC, CHAVES_NAC);
  const f = useCurrentFrame();
  const fimFala = st[st.length - 1] + Math.ceil(NN.cenas["n7"].duracao * 30) + VD + 4;
  return (
    <AbsoluteFill>
      <Fundo />
      {cenas.map((c, i) => (
        <Sequence key={c.id} from={st[i]} durationInFrames={c.frames} name={c.id}>
          {c.id === "gancho" ? <GanchoCena c={c} /> : c.id === "virada" ? <Virada c={c} /> : c.id === "banca" ? <Banca c={c} /> : c.id === "caveira" ? <Caveira c={c} /> : c.id === "recursos" ? <Recursos c={c} /> : c.id === "oferta" ? <Oferta c={c} /> : <Cta c={c} />}
          <Sequence from={VD} durationInFrames={Math.ceil(c.n.cenas[c.voz].duracao * 30) + 2} layout="none"><Audio src={staticFile(c.n.cenas[c.voz].arquivo)} /></Sequence>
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

// ================= MOLDE POR EDITAL =================
// Cenas: gancho (vagas/salário/prazo) → datas e local → questão no padrão da banca + matérias → Caderno + Caveira → oferta → CTA.
type Bloco =
  | { tipo: "num"; at: string; ate: number; fmt: (n: number) => string; rotulo: string; cor?: string }
  | { tipo: "selo"; at: string; t: string; cor?: string }
  | { tipo: "txt"; at: string; t: string };
type Data = { rotulo: string; dia: string; at: string; cor?: string };
type Prt = { src: string; at: string; foco?: string };
export type EditalDef = {
  id: string; narr: Narr; topo: string; banca: string;
  ganchos: Record<string, Bloco[]>;
  datas: Data[]; datasExtra: Bloco[];
  questaoTitulo: string; materias: [string, string][]; materiasNota: string; prints: Prt[];
  ctaLinha: [string, string]; ctaSelo: [string, string];
  trocas: Troca[]; chaves: string[];
  capa: { titulo: string; sub: string; selo: string };
  vozes: string[]; // [urgência, questão, caderno, oferta, cta]
};
const Pilha: React.FC<{ c: Cena; blocos: Bloco[]; top?: number }> = ({ c, blocos, top = 300 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
    {blocos.map((b, i) => {
      const at = Math.max(0, wf(c.n, c.voz, b.at) - 3);
      if (b.tipo === "num") return (
        <div key={i} style={{ textAlign: "center", minHeight: 260 }}>
          <Conta ate={b.ate} at={at} fmt={b.fmt} size={210} cor={b.cor} />
          <Mono size={38} color={T.white} style={{ marginTop: 10 }}>{useCurrentFrame() >= at ? b.rotulo : ""}</Mono>
        </div>
      );
      if (b.tipo === "selo") return <div key={i} style={{ minHeight: 90 }}><Selo2 t={b.t} at={at} cor={b.cor} size={62} /></div>;
      return <div key={i} style={{ minHeight: 90, position: "relative", width: "100%" }}><Titulo t={b.t} at={at} top={0} size={96} /></div>;
    })}
  </div>
);
const somPilha = (c: Cena, blocos: Bloco[]) => blocos.map((b, i) => <Sfx key={i} nome={b.tipo === "selo" ? "carimbo" : "boom"} at={Math.max(0, wf(c.n, c.voz, b.at) - 3)} vol={0.4} dur={25} />);

const Calendario: React.FC<{ d: Data; at: number }> = ({ d, at }) => {
  const s = useIn(at, { damping: 12, stiffness: 260, mass: 0.6 });
  if (useCurrentFrame() < at) return null;
  const cor = d.cor ?? T.gold;
  return (
    <div style={{ width: 420, borderRadius: 14, overflow: "hidden", border: `3px solid ${cor}`, background: T.bg2, transform: `scale(${0.6 + s * 0.4}) rotate(${(1 - s) * -8}deg)`, opacity: s, boxShadow: "0 24px 50px rgba(0,0,0,.55)" }}>
      <div style={{ background: cor, color: T.bg, fontFamily: BC, fontWeight: 700, fontSize: 40, textAlign: "center", padding: "8px 0" }}>{d.rotulo}</div>
      <div style={{ fontFamily: BC, fontWeight: 700, fontSize: d.dia.length > 6 ? 88 : 120, color: T.white, textAlign: "center", padding: "18px 0 22px" }}>{d.dia}</div>
    </div>
  );
};
const Urgencia: React.FC<{ c: Cena; e: EditalDef }> = ({ c, e }) => (
  <AbsoluteFill>
    <Titulo t={`Prova *${e.banca}*`} top={250} size={104} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 430, display: "flex", justifyContent: "center", gap: 40 }}>
      {e.datas.map((d) => <Calendario key={d.rotulo} d={d} at={Math.max(0, wf(c.n, c.voz, d.at) - 3)} />)}
    </div>
    <Pilha c={c} blocos={e.datasExtra} top={780} />
    {e.datas.map((d) => <Sfx key={d.rotulo} nome="carimbo" at={Math.max(0, wf(c.n, c.voz, d.at) - 3)} vol={0.4} dur={20} />)}
    {somPilha(c, e.datasExtra)}
  </AbsoluteFill>
);
const QuestaoBanca: React.FC<{ c: Cena; e: EditalDef }> = ({ c, e }) => {
  const f = useCurrentFrame();
  const atsM = e.materias.map(([n]) => Math.max(0, wf(c.n, c.voz, n) - 3));
  const atsP = e.prints.map((x) => Math.max(0, wf(c.n, c.voz, x.at) - 3));
  const iniM = atsM[0];
  // mostra o bloco que começou por último (matérias ou prints)
  let pk = -1;
  atsP.forEach((a, i) => { if (f >= a) pk = i; });
  const modoPrint = pk >= 0 && (f < iniM || atsP[pk] > iniM);
  return (
    <AbsoluteFill>
      <Titulo t={e.questaoTitulo} top={250} size={104} />
      {modoPrint ? (
        <Sequence key={pk} from={atsP[pk]} layout="none"><Tela src={e.prints[pk].src} top={440} h={680} foco={e.prints[pk].foco ?? "center top"} /></Sequence>
      ) : f >= iniM ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 460, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          {e.materias.map(([, t], i) => <Chip key={t} t={t} at={atsM[i]} />)}
          <Mono size={30} color={T.gray} style={{ marginTop: 14, opacity: f >= atsM[atsM.length - 1] ? 1 : 0 }}>{e.materiasNota}</Mono>
        </div>
      ) : null}
      {atsM.map((a, i) => <Sfx key={"m" + i} nome="pop" at={a} vol={0.35} dur={15} />)}
      {atsP.map((a, i) => <Sfx key={"p" + i} nome="whoosh" at={a} vol={0.3} dur={15} />)}
    </AbsoluteFill>
  );
};
const CadernoCaveira: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const cad = Math.max(0, wf(c.n, c.voz, "caderno") - 3);
  const dom = wf(c.n, c.voz, "domina") - 2;
  const cav = wf(c.n, c.voz, "caveira") - 6;
  const s = useIn(cav, { damping: 11, stiffness: 220, mass: 0.6 });
  return (
    <AbsoluteFill>
      {f < cav ? (
        <AbsoluteFill>
          <Titulo t="O erro *só sai* quando você domina" top={230} size={92} />
          <Tela src="anuncio/dominada.jpg" at={cad} top={460} h={520} foco="center top" />
          <LinhaRedencao at={cad + 8} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1115, textAlign: "center" }}><Selo2 t="DOMINADA" at={dom} size={58} cor={T.green} /></div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, transform: `scale(${0.8 + s * 0.2})`, opacity: s }}>
            <Skull size={110} color={T.gold} strokeWidth={2.2} />
            <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 124, color: T.white }}>NÍVEL <span style={{ color: T.gold }}>CAVEIRA</span></div>
          </div>
          <Tela src="anuncio/caveira.jpg" at={cav} top={440} h={500} foco="center center" zoom={0.05} />
        </AbsoluteFill>
      )}
      <Sfx nome="whoosh" at={cad} vol={0.3} />
      <Sfx nome="carimbo" at={dom} vol={0.5} />
      <Sfx nome="boom" at={cav} vol={0.35} dur={30} />
    </AbsoluteFill>
  );
};

export const cenasEdital = (e: EditalDef, g: string): Cena[] => {
  const [u, q, cd, of, ct] = e.vozes;
  return [cena(e.narr, "gancho", g, 6), cena(e.narr, "urgencia", u, 8), cena(e.narr, "questao", q, 8), cena(e.narr, "caderno", cd, 6), cena(e.narr, "oferta", of, 10), cena(e.narr, "cta", ct, 62)];
};
const gestosEdital = (cenas: Cena[]): Gesto[] => {
  const st = inicios(cenas);
  const g = (id: string) => cenas.findIndex((c) => c.id === id);
  const w = (id: string, needle: string) => st[g(id)] + wf(cenas[g(id)].n, cenas[g(id)].voz, needle);
  return [
    [0, "aponta"], [st[1], "pensa"], [st[2], "aponta"],
    [st[3], "aponta"], [w("caderno", "domina"), "comemora"], [w("caderno", "caveira"), "pensa"],
    [st[4], "comemora"], [w("oferta", "anual"), "aponta"], [w("oferta", "cupom"), "comemora"],
    [st[5], "aponta"], [w("cta", "esse"), "comemora"],
  ];
};
export const AnuncioEdital: React.FC<{ e: EditalDef; gancho: string }> = ({ e, gancho }) => {
  const cenas = cenasEdital(e, gancho);
  const st = inicios(cenas);
  const tot = soma(cenas);
  const toks = montaLegenda(cenas, [...e.trocas, ...TROCAS_NAC], [...e.chaves, ...CHAVES_NAC]);
  const f = useCurrentFrame();
  const ul = cenas[cenas.length - 1];
  const fimFala = st[st.length - 1] + Math.ceil(ul.n.cenas[ul.voz].duracao * 30) + VD + 4;
  return (
    <AbsoluteFill>
      <Fundo topo={e.topo} />
      {cenas.map((c, i) => (
        <Sequence key={c.id} from={st[i]} durationInFrames={c.frames} name={c.id}>
          {c.id === "gancho" ? <AbsoluteFill><Pilha c={c} blocos={e.ganchos[gancho]} top={260} />{somPilha(c, e.ganchos[gancho])}</AbsoluteFill>
            : c.id === "urgencia" ? <Urgencia c={c} e={e} />
            : c.id === "questao" ? <QuestaoBanca c={c} e={e} />
            : c.id === "caderno" ? <CadernoCaveira c={c} />
            : c.id === "oferta" ? <Oferta c={c} />
            : <Cta c={c} linha={e.ctaLinha} selo={e.ctaSelo} />}
          <Sequence from={VD} durationInFrames={Math.ceil(c.n.cenas[c.voz].duracao * 30) + 2} layout="none"><Audio src={staticFile(c.n.cenas[c.voz].arquivo)} /></Sequence>
        </Sequence>
      ))}
      {f < fimFala ? <Boneco gestos={gestosEdital(cenas)} x={790} y={1200} h={330} /> : null}
      <Legenda toks={toks} />
      <Audio src={staticFile(`trilha-anuncio-${e.id}-${gancho}.wav`)} volume={(fr) => 0.2 * interpolate(fr, [tot - 30, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
const CapaEdital: React.FC<{ e: EditalDef }> = ({ e }) => (
  <AbsoluteFill>
    <Fundo topo={e.topo} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 250, textAlign: "center", fontFamily: BC, fontWeight: 700, fontSize: 150, lineHeight: 0.95, color: T.white, textTransform: "uppercase" }}>{e.capa.titulo.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: T.gold } : undefined}>{p}</span>)}</div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 720, textAlign: "center", fontFamily: BC, fontWeight: 700, fontSize: 70, color: T.white }}>{e.capa.sub}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center" }}><Selo2 t={e.capa.selo} at={0} size={56} /></div>
    <Boneco gestos={[[0, "aponta"]]} x={420} y={1040} h={440} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={110} />
      <div style={{ fontFamily: BC, fontWeight: 700, fontSize: 60, color: T.white }}>OPERAÇÃO <span style={{ color: T.gold }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);

const mil = (n: number) => Math.round(n).toLocaleString("pt-BR");
const reais = (n: number) => `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const COMUM_TROCAS: Troca[] = [["Caderno de Erros", "Caderno de Erros"]];

export const PMSP: EditalDef = {
  id: "pmsp", narr: nPmsp as Narr, topo: "PM-SP // Aluno-Soldado // Vunesp", banca: "Vunesp",
  ganchos: {
    s1: [{ tipo: "num", at: "duas", ate: 2000, fmt: mil, rotulo: "vagas na PM-SP" }, { tipo: "num", at: "salário", ate: 5482.51, fmt: reais, rotulo: "salário inicial", cor: T.white }],
    s2: [{ tipo: "num", at: "duas", ate: 2000, fmt: mil, rotulo: "vagas na PM-SP" }, { tipo: "selo", at: "prova", t: "PROVA EM 14 CAPITAIS" }],
    s3: [{ tipo: "selo", at: "edital", t: "EDITAL PUBLICADO" }, { tipo: "num", at: "duas", ate: 2000, fmt: mil, rotulo: "vagas · Aluno-Soldado" }],
  },
  datas: [{ rotulo: "INSCRIÇÕES ATÉ", dia: "22/12", at: "inscrições", cor: T.red }, { rotulo: "PROVA", dia: "28/02", at: "prova" }],
  datasExtra: [{ tipo: "txt", at: "são", t: "SP + *14 capitais*" }],
  questaoTitulo: "Padrão *Vunesp*",
  materias: [["português", "PORTUGUÊS · 20"], ["matemática", "MATEMÁTICA · 15"], ["conhecimentos", "CONHEC. GERAIS · 15"], ["informática", "INFORMÁTICA · 5"], ["administração", "ADM. PÚBLICA · 5"]],
  materiasNota: "60 questões · 5 alternativas",
  prints: [{ src: "anuncio/prova-pmsp.jpg", at: "aqui" }, { src: "anuncio/gabarito-comentado.jpg", at: "gabarito" }],
  ctaLinha: ["Treine para a *PM-SP*", "treine"], ctaSelo: ["ESSE CONCURSO É NOSSO", "esse"],
  trocas: [["duas mil", "2.000"], ["cinco mil e quatrocentos reais", "R$ 5.400"], ["quatorze", "14"], ["vinte e dois de dezembro", "22/12"], ["vinte e oito de fevereiro", "28/02"], ["sessenta", "60"], ["PM de São Paulo", "PM-SP"], ...COMUM_TROCAS],
  chaves: ["vagas", "vunesp", "edital", "capitais", "inscrições", "salário", "nosso"],
  capa: { titulo: "PM-SP: *2.000* vagas", sub: "Prova 28/02 · Vunesp · SP + 14 capitais", selo: "TREINE NO PADRÃO VUNESP" },
  vozes: ["p2", "p3", "p4", "p5", "p6"],
};
export const PMAL: EditalDef = {
  id: "pmal", narr: nPmal as Narr, topo: "PM-AL // Soldado // Cebraspe", banca: "Cebraspe",
  ganchos: {
    a1: [{ tipo: "num", at: "quarenta", ate: 45, fmt: (n) => `${Math.round(n)} DIAS`, rotulo: "para a prova da PM-AL" }, { tipo: "selo", at: "certo", t: "CERTO OU ERRADO" }],
    a2: [{ tipo: "txt", at: "pm", t: "PM-AL · *Cebraspe*" }, { tipo: "selo", at: "errado", t: "1 ERRADO ANULA 1 CERTO", cor: T.red }],
    a3: [{ tipo: "txt", at: "inscrito", t: "Inscrito na *PM-AL*?" }, { tipo: "num", at: "cento", ate: 120, fmt: (n) => `${Math.round(n)}`, rotulo: "itens de Certo ou Errado" }],
  },
  datas: [{ rotulo: "PROVA", dia: "17/01", at: "prova" }],
  datasExtra: [{ tipo: "txt", at: "maceió", t: "Maceió · *Arapiraca*" }, { tipo: "selo", at: "errado", t: "1 ERRADO ANULA 1 CERTO", cor: T.red }],
  questaoTitulo: "Padrão *Cebraspe*",
  materias: [["português", "PORTUGUÊS"], ["constitucional", "CONSTITUCIONAL"], ["direitos", "DIREITOS HUMANOS"], ["penal", "PENAL MILITAR"], ["legislação", "LEGISLAÇÃO PM-AL"]],
  materiasNota: "120 itens · P1 50 + P2 70",
  prints: [{ src: "anuncio/gabarito-pmal.jpg", at: "aqui", foco: "center 20%" }, { src: "anuncio/gabarito-pmal.jpg", at: "pegadinha", foco: "center 85%" }],
  ctaLinha: ["Treine para a *PM-AL*", "treine"], ctaSelo: ["ESSE CONCURSO É NOSSO", "esse"],
  trocas: [["quarenta e cinco", "45"], ["cento e vinte", "120"], ["dezessete de janeiro", "17/01"], ["PM de Alagoas", "PM-AL"], ["Certo ou Errado", "CERTO OU ERRADO"], ...COMUM_TROCAS],
  chaves: ["cebraspe", "errado", "certo", "anula", "dias", "itens", "pegadinha", "nosso", "maceió", "arapiraca"],
  capa: { titulo: "PM-AL: prova *17/01*", sub: "120 itens de Certo ou Errado · Cebraspe", selo: "1 ERRADO ANULA 1 CERTO" },
  vozes: ["l2", "l3", "l4", "l5", "l6"],
};
export const EDITAIS: [EditalDef, string[]][] = [[PMSP, ["s1", "s2", "s3"]], [PMAL, ["a1", "a2", "a3"]]];
export const editalVideo = (e: EditalDef, g: string): React.FC => () => <AnuncioEdital e={e} gancho={g} />;
export const editalCapa = (e: EditalDef): React.FC => () => <CapaEdital e={e} />;
export const totalEdital = (e: EditalDef, g: string) => soma(cenasEdital(e, g));
