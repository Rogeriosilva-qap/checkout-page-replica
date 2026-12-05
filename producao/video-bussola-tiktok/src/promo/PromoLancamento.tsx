// Vídeo promocional de lançamento (parceiros): 60 s e 15 s, 9:16, sem narração (texto grande o tempo todo).
// Funcionalidades, números e preços SOMENTE os do briefing do Rogerio (02/12). Parceiro e cupom são props editáveis.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { BarChart3, BookOpenCheck, CalendarClock, Camera, Compass, Crosshair, Database, Dumbbell, FileUp, Layers, LayoutDashboard, PenLine, Printer, RotateCcw, Trophy, type LucideIcon } from "lucide-react";
import { MONO } from "../theme";
import narrJson from "../data/narracao-promo.json";
import type { Narr } from "../kit";

const N = narrJson as Narr;
const VD = 3; // atraso da voz (frames)
const normz = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9-]/g, "");
/** frame (relativo à cena) em que a palavra começa */
const w = (voz: string | undefined, needle: string, fb: number) => {
  const p = voz ? N.cenas[voz]?.palavras.find((x) => normz(x.text).startsWith(normz(needle))) : undefined;
  return p ? Math.round(p.start * 30) + VD : fb;
};
/** duração da cena pela fala */
const F = (voz: string, pad: number, min: number) => Math.max(min, Math.ceil(N.cenas[voz].duracao * 30) + VD + pad);
const Voz: React.FC<{ voz?: string }> = ({ voz }) => (voz && N.cenas[voz] ? <Sequence from={VD} durationInFrames={Math.ceil(N.cenas[voz].duracao * 30) + 2} layout="none"><Audio src={staticFile(N.cenas[voz].arquivo)} /></Sequence> : null);

const osw = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
export const OSW = osw.fontFamily;

export const K = {
  bg: "#0A0C08",
  olive: "#1B2415",
  oliveLine: "rgba(141,181,60,.12)",
  green: "#8DB53C",
  gold: "#D9A82E",
  white: "#EEF0E6",
  gray: "#9DA38F",
  red: "#D8402F",
  box: "rgba(20,26,16,.92)",
};

export type PromoProps = { parceiro: string; cupom: string };
export const PROMO_DEFAULT: PromoProps = { parceiro: "[@PARCEIRO]", cupom: "[CUPOM DO PARCEIRO]" };

// ---------------- dados ----------------
type Item = { icon: LucideIcon; t: string; sub?: string; midia?: { tipo: "video" | "img"; src: string; from?: number; pos?: string }; chips?: string[]; numero?: boolean };
const ARSENAL: Item[] = [
  { icon: Crosshair, t: "Simulados no estilo da *sua banca*", sub: "a banca do SEU edital", chips: ["CEBRASPE", "FGV", "AOCP", "IDECAN", "IBFC", "FCC", "VUNESP", "…"] },
  { icon: Database, t: "*+44 mil* questões", sub: "revisadas uma a uma", numero: true },
  { icon: BookOpenCheck, t: "Gabarito *comentado*", sub: "a lei, o porquê e a pegadinha de cada questão" },
  { icon: FileUp, t: "Cadastre o *seu edital*", sub: "em PDF" },
  { icon: Printer, t: "Prova *impressa*", sub: "com cartão-resposta e QR Code", midia: { tipo: "video", src: "footage/imprime.mp4" } },
  { icon: Camera, t: "Correção pela *câmera*", sub: "do celular, no gabarito impresso", midia: { tipo: "video", src: "footage/correcao-camera.mp4" } },
  { icon: RotateCcw, t: "Caderno de Erros + *Modo Redenção*", sub: "seus erros viram treino", midia: { tipo: "video", src: "footage/redencao.mp4" } },
  { icon: Layers, t: "*Flashcards*", sub: "repetição espaçada + missão do dia" },
  { icon: BarChart3, t: "*Raio-X* Tático", sub: "seu desempenho por matéria", midia: { tipo: "img", src: "site/raio-x.jpg", pos: "top" } },
  { icon: Compass, t: "*Bússola* Tática", sub: "o que a sua banca mais cobra", midia: { tipo: "video", src: "footage/bussola-tatica.mp4", from: 600, pos: "top" } },
  { icon: PenLine, t: "Correção de *redação*", sub: "por foto" },
  { icon: Trophy, t: "Ranking *Nacional*" },
  { icon: LayoutDashboard, t: "*QG*: Área do Combatente", sub: "tudo num só painel" },
];
const EM_BREVE: Item[] = [
  { icon: CalendarClock, t: "Cronograma *Tático*", sub: "plano de estudo automático pela data da sua prova e seus dias livres, com tempo por matéria na semana" },
  { icon: Dumbbell, t: "Planejamento do *TAF*", sub: "treinos físicos na semana, integrados ao seu cronograma" },
];
const RESUMO_15 = [0, 1, 2, 5]; // banca, +44 mil, gabarito comentado, câmera

// ---------------- cenas ----------------
type Cena = { id: string; frames: number; voz?: string; itens?: Item[]; vozes?: string[]; quadros?: number[] };
const ARS_V = ARSENAL.map((_, i) => `a${i + 1}`);
const ARS_Q = ARS_V.map((v) => F(v, 1, 46));
const EB_V = ["e1", "e2"];
const EB_Q = EB_V.map((v) => F(v, 3, 76));
const soma = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const CENAS_60: Cena[] = [
  { id: "gancho", frames: F("n1", 10, 72), voz: "n1" },
  { id: "problema", frames: F("n2", 8, 108), voz: "n2" },
  { id: "virada", frames: F("n3", 14, 110), voz: "n3" },
  { id: "arsenal", frames: soma(ARS_Q), itens: ARSENAL, vozes: ARS_V, quadros: ARS_Q },
  { id: "embreve", frames: soma(EB_Q), vozes: EB_V, quadros: EB_Q },
  { id: "planos", frames: F("p1", 10, 150), voz: "p1" },
  { id: "cta", frames: F("c1", 8, 170), voz: "c1" },
];
const R15_V = ["b1", "b2", "b3", "b4"];
const R15_Q = R15_V.map((v) => F(v, 4, 36));
export const CENAS_15: Cena[] = [
  { id: "gancho", frames: F("x1", 10, 50), voz: "x1" },
  { id: "virada", frames: F("x3", 12, 90), voz: "x3" },
  { id: "arsenal", frames: soma(R15_Q), itens: RESUMO_15.map((i) => ARSENAL[i]), vozes: R15_V, quadros: R15_Q },
  { id: "cta", frames: F("x7", 23, 90), voz: "x7" },
];
// versões "site": sem cupom de parceiro, encerramento com o domínio
const ARS_Q2 = ARS_V.map((v) => F(v, 0, 46));
export const CENAS_SITE_60: Cena[] = [
  ...CENAS_60.slice(0, 3),
  { id: "arsenal", frames: soma(ARS_Q2), itens: ARSENAL, vozes: ARS_V, quadros: ARS_Q2 },
  CENAS_60[4],
  { id: "planos", frames: F("p1", 4, 145), voz: "p1" },
  { id: "site", frames: F("c2", 4, 160), voz: "c2" },
];
const R15_Q2 = R15_V.map((v) => F(v, 2, 34));
export const CENAS_SITE_15: Cena[] = [
  { id: "gancho", frames: F("x1", 6, 50), voz: "x1" },
  { id: "virada", frames: F("x3", 6, 90), voz: "x3" },
  { id: "arsenal", frames: soma(R15_Q2), itens: RESUMO_15.map((i) => ARSENAL[i]), vozes: R15_V, quadros: R15_Q2 },
  { id: "site", frames: F("x8", 2, 110), voz: "x8" },
];
export const DOMINIO = "simuladosoperaçãoaprovação.com.br";
export const totalCenas = (c: Cena[]) => c.reduce((a, s) => a + s.frames, 0);
const inicio = (c: Cena[]) => c.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + c[i - 1].frames : 0], []);

// ---------------- utilitários ----------------
export const useIn = (at = 0, cfg = { damping: 200, stiffness: 280, mass: 0.6 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < at ? 0 : spring({ frame: f - at, fps, config: cfg });
};
export const Sfx: React.FC<{ nome: string; at?: number; vol?: number; dur?: number }> = ({ nome, at = 0, vol = 0.5, dur = 30 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} />
  </Sequence>
);
/** *destaque* em verde (ou dourado) */
export const Rich: React.FC<{ t: string; cor?: string }> = ({ t, cor = K.green }) => (
  <>{t.split("*").map((p, i) => (i % 2 ? <span key={i} style={{ color: cor }}>{p}</span> : <span key={i}>{p}</span>))}</>
);
export const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 26, color = K.gray, style }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, color, letterSpacing: 1, ...style }}>{children}</div>
);
export const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 110, color = K.white, style }) => (
  <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: size, lineHeight: 1.02, letterSpacing: -1, textTransform: "uppercase", color, textShadow: "0 6px 30px rgba(0,0,0,.6)", ...style }}>{children}</div>
);

/** carimbo: entra grande e "bate" com tremida */
export const Carimbo: React.FC<{ t: string; at?: number; cor?: string; rot?: number; size?: number; style?: React.CSSProperties }> = ({ t, at = 0, cor = K.gold, rot = -6, size = 64, style }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 14, stiffness: 420, mass: 0.7 });
  if (f < at) return null;
  return (
    <div style={{ display: "inline-block", fontFamily: OSW, fontWeight: 700, fontSize: size, letterSpacing: 4, color: cor, border: `6px solid ${cor}`, padding: "6px 26px", borderRadius: 8, transform: `rotate(${rot}deg) scale(${interpolate(s, [0, 1], [2.4, 1])})`, opacity: interpolate(s, [0, 0.3, 1], [0, 1, 0.92]), mixBlendMode: "screen", ...style }}>
      {t}
    </div>
  );
};

// ---------------- fundo HUD ----------------
export const Fundo: React.FC<{ total: number; quente?: boolean; rodape?: string; topo?: string; contagem?: boolean }> = ({ total, rodape = "LANÇAMENTO 03/12", topo = "OPERAÇÃO APROVAÇÃO // CANAL SEGURO ● REC", contagem = true }) => {
  const f = useCurrentFrame();
  const restam = Math.max(0, Math.ceil((total - f) / 30));
  const ang = (f * 2.2) % 360;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${K.olive} 0%, ${K.bg} 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${K.oliveLine} 1px, transparent 1px), linear-gradient(90deg, ${K.oliveLine} 1px, transparent 1px)`, backgroundSize: "60px 60px" }} />
      {/* radar */}
      <div style={{ position: "absolute", left: 540 - 520, top: 960 - 520, width: 1040, height: 1040, borderRadius: "50%", border: `2px solid rgba(141,181,60,.10)`, opacity: 0.9 }}>
        {[0.66, 0.33].map((k) => <div key={k} style={{ position: "absolute", inset: `${(1 - k) * 50}%`, borderRadius: "50%", border: "2px solid rgba(141,181,60,.08)" }} />)}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `conic-gradient(from ${ang}deg, rgba(141,181,60,.16), rgba(141,181,60,0) 18%, rgba(0,0,0,0) 100%)` }} />
      </div>
      {/* scanlines */}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 4px)", opacity: 0.5 }} />
      {/* cantos */}
      {[[40, 40, 0], [1040, 40, 90], [1040, 1880, 180], [40, 1880, 270]].map(([x, y, r]) => (
        <div key={`${x}${y}`} style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, transform: `rotate(${r}deg)`, transformOrigin: "40px 40px" }}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 60, height: 6, background: K.gold }} />
          <div style={{ position: "absolute", left: 40, top: 40, width: 6, height: 60, background: K.gold }} />
        </div>
      ))}
      {/* faixas HUD */}
      <Mono size={20} color="rgba(217,168,46,.75)" style={{ position: "absolute", left: 110, top: 96 }}>{topo}</Mono>
      <Mono size={20} color="rgba(141,181,60,.7)" style={{ position: "absolute", right: 110, top: 96, textAlign: "right" }}>LAT -15.79 · LON -47.88</Mono>
      <Mono size={22} color="rgba(217,168,46,.8)" style={{ position: "absolute", left: 110, bottom: 96 }}>{rodape}</Mono>
      {contagem ? <Mono size={22} color="rgba(141,181,60,.8)" style={{ position: "absolute", right: 110, bottom: 96 }}>T-00:{String(restam).padStart(2, "0")}</Mono> : null}
    </AbsoluteFill>
  );
};

/** barra de "scan" + separação RGB nos 8 primeiros frames de cada corte */
export const Scan: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 9) return null;
  const y = interpolate(f, [0, 9], [-100, 1960]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 90, background: "linear-gradient(rgba(141,181,60,0), rgba(141,181,60,.35), rgba(141,181,60,0))" }} />
      {f < 4 ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: random(at * 7 + f * 3 + i) * 1880, height: 8 + random(at + f + i) * 36, background: i === 1 ? "rgba(217,168,46,.35)" : "rgba(255,255,255,.12)", transform: `translateX(${(random(at + i * 9 + f) - 0.5) * 140}px)` }} />) : null}
    </AbsoluteFill>
  );
};

// ---------------- cenas ----------------
const Gancho: React.FC<{ voz?: string }> = ({ voz }) => {
  const f = useCurrentFrame();
  const l = [4, w(voz, "mas", 26) - 2, w(voz, "sua", 40) - 2, w(voz, "cobra", 54) - 2];
  const s = l.map((x) => useIn(x, { damping: 13, stiffness: 380, mass: 0.6 }));
  const shake = f >= l[2] && f < l[2] + 12 ? Math.sin(f * 2.4) * 9 : 0;
  return (
    <AbsoluteFill style={{ background: "#000", transform: `translateX(${shake}px)` }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 520 }}>
        <Big size={96} style={{ opacity: s[0], transform: `scale(${interpolate(s[0], [0, 1], [1.4, 1])})`, transformOrigin: "left" }}>Você estuda…</Big>
        <Big size={96} color={K.gray} style={{ marginTop: 30, opacity: s[1] }}>mas sabe o que a</Big>
        <Big size={190} color={K.gold} style={{ opacity: s[2], transform: `scale(${interpolate(s[2], [0, 1], [1.8, 1])})`, transformOrigin: "left" }}>sua banca</Big>
        <Big size={150} style={{ opacity: s[3] }}>cobra?</Big>
      </div>
      <Sfx nome="radio" at={2} vol={0.5} />
      <Sfx nome="boom" at={l[2]} vol={0.55} dur={40} />
    </AbsoluteFill>
  );
};

const Problema: React.FC<{ voz?: string }> = ({ voz }) => {
  const tb = w(voz, "nao", 28) - 1;
  const tc = w(voz, "pegadinha", 72) - 2;
  const td = w(voz, "derruba", 98) - 1;
  const a = useIn(2);
  const b = useIn(tb, { damping: 12, stiffness: 400, mass: 0.6 });
  const c = useIn(tc);
  const d = useIn(td, { damping: 12, stiffness: 400, mass: 0.6 });
  return (
    <AbsoluteFill>
      <Mono size={30} color={K.red} style={{ position: "absolute", left: 90, top: 330, opacity: a }}>⚠ ALERTA DE INTELIGÊNCIA</Mono>
      <div style={{ position: "absolute", left: 90, right: 90, top: 400 }}>
        <Big size={104} style={{ opacity: a }}>Questão genérica</Big>
        <Big size={130} color={K.red} style={{ opacity: b, transform: `scale(${interpolate(b, [0, 1], [1.6, 1])})`, transformOrigin: "left" }}>não aprova.</Big>
        <Big size={104} style={{ marginTop: 70, opacity: c }}>Pegadinha sem explicação</Big>
        <Big size={130} color={K.red} style={{ opacity: d, transform: `scale(${interpolate(d, [0, 1], [1.6, 1])})`, transformOrigin: "left" }}>derruba.</Big>
      </div>
      <Sfx nome="erro" at={tb} vol={0.25} />
      <Sfx nome="erro" at={td} vol={0.25} />
    </AbsoluteFill>
  );
};

const Virada: React.FC = () => {
  const selo = useIn(0, { damping: 12, stiffness: 300, mass: 0.7 });
  const f = useCurrentFrame();
  const sub = "SIMULADOS TÁTICOS PARA CONCURSO POLICIAL";
  const n = Math.max(0, Math.min(sub.length, Math.floor((f - 34) * 1.6)));
  const shake = f >= 12 && f < 22 ? Math.sin(f * 2.6) * 10 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", opacity: selo, transform: `scale(${selo})` }}>
        <Img src={staticFile("selo.png")} style={{ width: 260, height: 260 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center" }}>
        <Carimbo t="OPERAÇÃO APROVAÇÃO" at={10} size={88} rot={-4} cor={K.gold} style={{ letterSpacing: 2, whiteSpace: "nowrap" }} />
      </div>
      <Mono size={34} color={K.white} style={{ position: "absolute", left: 90, right: 90, top: 900, textAlign: "center", lineHeight: 1.4 }}>
        {sub.slice(0, n)}<span style={{ opacity: f % 16 < 8 ? 1 : 0, color: K.green }}>▌</span>
      </Mono>
      <div style={{ position: "absolute", right: 120, top: 1040 }}>
        <Carimbo t="CONFIDENCIAL" at={60} size={44} rot={8} cor={K.red} />
      </div>
      <Sfx nome="carimbo" at={10} vol={0.8} />
      <Sfx nome="carimbo" at={60} vol={0.5} />
    </AbsoluteFill>
  );
};

const Midia: React.FC<{ m: NonNullable<Item["midia"]> }> = ({ m }) => {
  const s = useIn(4);
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: m.pos ?? "center" };
  return (
    <div style={{ position: "absolute", left: 540 - 250, top: 700, width: 500, height: 780, borderRadius: 28, overflow: "hidden", border: `5px solid ${K.gold}`, boxShadow: "0 0 60px rgba(217,168,46,.25)", opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
      {m.tipo === "video" ? <OffthreadVideo src={staticFile(m.src)} startFrom={m.from ?? 0} muted style={st} /> : <Img src={staticFile(m.src)} style={st} />}
      <Mono size={18} color={K.bg} style={{ position: "absolute", left: 0, top: 0, background: K.gold, padding: "6px 12px", borderBottomRightRadius: 10 }}>IMAGEM REAL</Mono>
    </div>
  );
};

const IconeHud: React.FC<{ Icon: LucideIcon }> = ({ Icon }) => {
  const f = useCurrentFrame();
  const s = useIn(2, { damping: 12, stiffness: 300, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 540 - 230, top: 760, width: 460, height: 460, opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `4px solid ${K.gold}`, boxShadow: "0 0 60px rgba(217,168,46,.2) inset" }} />
      <div style={{ position: "absolute", inset: 30, borderRadius: "50%", border: `2px dashed rgba(141,181,60,.5)`, transform: `rotate(${f * 1.5}deg)` }} />
      {[0, 90, 180, 270].map((r) => <div key={r} style={{ position: "absolute", left: 226, top: -20, width: 8, height: 50, background: K.gold, transformOrigin: "4px 250px", transform: `rotate(${r}deg)` }} />)}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={210} color={K.gold} strokeWidth={1.6} />
      </div>
    </div>
  );
};

const Numero: React.FC = () => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [2, 18], [0, 44], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center" }}>
      <Big size={330} color={K.gold} style={{ lineHeight: 1 }}>+{v}</Big>
      <Big size={110} style={{ marginTop: -10 }}>mil</Big>
      <Mono size={30} color={K.green} style={{ marginTop: 20 }}>✓ REVISADAS UMA A UMA</Mono>
    </div>
  );
};

const Chips: React.FC<{ chips: string[] }> = ({ chips }) => (
  <div style={{ position: "absolute", left: 100, right: 100, top: 1250, display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
    {chips.map((c, i) => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const s = useIn(10 + i * 3);
      return <div key={c} style={{ fontFamily: OSW, fontWeight: 700, fontSize: 40, color: K.white, padding: "8px 22px", border: `3px solid ${K.green}`, borderRadius: 8, background: K.box, opacity: s, transform: `translateY(${(1 - s) * 20}px)` }}>{c}</div>;
    })}
  </div>
);

const ItemTela: React.FC<{ it: Item; idx: number; n: number; selo?: string }> = ({ it, idx, n, selo }) => {
  const s = useIn(0);
  const t = useIn(3, { damping: 14, stiffness: 360, mass: 0.6 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 210, display: "flex", justifyContent: "space-between", opacity: s }}>
        <Mono size={28} color={K.green}>{selo ?? "// ARSENAL"}</Mono>
        <Mono size={28} color={K.gold}>{String(idx + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}</Mono>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 268, opacity: t, transform: `translateX(${(1 - t) * -50}px)` }}>
        <Big size={it.t.length > 26 ? 84 : 100}><Rich t={it.t} /></Big>
        {it.sub && !it.numero ? <Mono size={30} color={K.white} style={{ marginTop: 18, lineHeight: 1.35, opacity: 0.92 }}>{it.sub}</Mono> : null}
      </div>
      {it.midia ? <Midia m={it.midia} /> : it.numero ? <Numero /> : <IconeHud Icon={it.icon} />}
      {it.chips ? <Chips chips={it.chips} /> : null}
      {/* barra de progresso */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1560, display: "flex", gap: 8 }}>
        {Array.from({ length: n }, (_, i) => <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i <= idx ? K.gold : "rgba(255,255,255,.14)" }} />)}
      </div>
    </AbsoluteFill>
  );
};

const Arsenal: React.FC<{ itens: Item[]; vozes: string[]; quadros: number[] }> = ({ itens, vozes, quadros }) => (
  <AbsoluteFill>
    {itens.map((it, i) => (
      <Sequence key={it.t} from={soma(quadros.slice(0, i))} durationInFrames={quadros[i]}>
        <Voz voz={vozes[i]} />
        <ItemTela it={it} idx={i} n={itens.length} />
        <Scan at={0} />
        <Sfx nome="scan" vol={0.35} dur={20} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

const EmBreve: React.FC<{ vozes: string[]; quadros: number[] }> = ({ vozes, quadros }) => {
  return (
    <AbsoluteFill>
      {EM_BREVE.map((it, i) => (
        <Sequence key={it.t} from={soma(quadros.slice(0, i))} durationInFrames={quadros[i]}>
          <Voz voz={vozes[i]} />
          <ItemTela it={{ ...it, sub: undefined }} idx={i} n={2} selo="// PRÓXIMA MISSÃO" />
          <Mono size={32} color={K.white} style={{ position: "absolute", left: 90, right: 90, top: 1280, textAlign: "center", lineHeight: 1.4 }}>{it.sub}</Mono>
          <div style={{ position: "absolute", right: 90, top: 700 }}><Carimbo t="EM BREVE" at={6} size={60} rot={10} cor={K.green} /></div>
          <Scan at={0} />
          <Sfx nome="carimbo" at={6} vol={0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Plano: React.FC<{ nome: string; preco: React.ReactNode; det?: string; at: number; top: number; destaque?: boolean; gratis?: boolean }> = ({ nome, preco, det, at, top, destaque, gratis }) => {
  const s = useIn(at, { damping: 14, stiffness: 320, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: destaque ? 70 : 100, right: destaque ? 70 : 100, top, padding: destaque ? "26px 34px" : "20px 30px", background: destaque ? "rgba(217,168,46,.12)" : K.box, border: `${destaque ? 6 : 3}px ${gratis ? "dashed" : "solid"} ${destaque ? K.gold : gratis ? K.green : "rgba(141,181,60,.5)"}`, borderRadius: 16, opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
      {destaque ? <div style={{ position: "absolute", right: 24, top: -26, background: K.gold, color: K.bg, fontFamily: OSW, fontWeight: 700, fontSize: 32, padding: "4px 16px", borderRadius: 8, letterSpacing: 2 }}>★ MAIS ESCOLHIDO</div> : null}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: destaque ? 56 : 46, color: destaque ? K.gold : K.white, textTransform: "uppercase" }}>{nome}</div>
        <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: destaque ? 76 : 56, color: K.white }}>{preco}</div>
      </div>
      {det ? <Mono size={24} color={destaque ? K.white : K.gray} style={{ marginTop: 4, textAlign: "right" }}>{det}</Mono> : null}
    </div>
  );
};

const Planos: React.FC<{ voz?: string }> = ({ voz }) => {
  const at = [w(voz, "gratuito", 6), w(voz, "mensal", 60), w(voz, "semestral", 80), w(voz, "anual", 100), w(voz, "avulso", 150)].map((x) => x - 3);
  return (
    <AbsoluteFill>
      <Mono size={30} color={K.green} style={{ position: "absolute", left: 90, top: 200 }}>// ESCOLHA SEU PLANO</Mono>
      <Big size={96} style={{ position: "absolute", left: 90, top: 245 }}>Planos</Big>
      <Plano nome="Gratuito" preco={<span style={{ color: K.green }}>R$ 0</span>} det="1 simulado por mês" at={at[0]} top={400} gratis />
      <Plano nome="Mensal" preco="R$ 77/mês" at={at[1]} top={592} />
      <Plano nome="Semestral" preco="R$ 197" det="ou 6x R$ 32,83" at={at[2]} top={740} />
      <Plano nome="Anual" preco={<>R$ 0,95<span style={{ fontSize: 40 }}>/dia</span></>} det="R$ 347 à vista ou 12x R$ 28,92" at={at[3]} top={930} destaque />
      <Plano nome="Simulado avulso" preco="R$ 19" det="ou 3 por R$ 45" at={at[4]} top={1160} />
      {at.map((a) => <Sfx key={a} nome="pop" at={a} vol={0.6} dur={20} />)}
    </AbsoluteFill>
  );
};

const Cta: React.FC<PromoProps & { frames: number; voz?: string }> = ({ parceiro, cupom, frames, voz }) => {
  const a = useIn(4);
  const box = useIn(16);
  const fim = w(voz, "sua", Math.round(frames * 0.5)) - 2;
  const z = useIn(fim, { damping: 14, stiffness: 300, mass: 0.6 });
  const vazio = !parceiro.trim() && !cupom.trim();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}>
        <Carimbo t="LANÇAMENTO 03/12" at={0} size={86} rot={-3} cor={K.gold} />
      </div>
      <Mono size={34} color={K.white} style={{ position: "absolute", left: 100, right: 100, top: 420, textAlign: "center", lineHeight: 1.4, opacity: a }}>
        Use o cupom do seu parceiro e garanta <span style={{ color: K.green }}>condição especial</span>.
      </Mono>
      <div style={{ position: "absolute", left: 110, right: 110, top: 580, padding: "34px 30px", border: `5px ${vazio ? "dashed" : "solid"} ${K.green}`, borderRadius: 20, background: K.box, textAlign: "center", opacity: box, transform: `scale(${0.9 + 0.1 * box})` }}>
        <Mono size={26} color={K.gray}>PARCEIRO</Mono>
        <Big size={64} style={{ marginTop: 6, textTransform: "none", minHeight: vazio ? 110 : undefined }}>{parceiro}</Big>
        <div style={{ height: 3, background: "rgba(141,181,60,.35)", margin: "22px 40px" }} />
        <Mono size={26} color={K.gray}>CUPOM</Mono>
        <Big size={cupom.length > 12 ? 62 : 86} color={K.gold} style={{ marginTop: 6, minHeight: vazio ? 130 : undefined }}>{cupom}</Big>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 1090, textAlign: "center", opacity: z, transform: `scale(${interpolate(z, [0, 1], [1.3, 1])})` }}>
        <Big size={84}>Sua aprovação é uma <span style={{ color: K.gold }}>operação</span>.</Big>
        <Big size={110} color={K.green} style={{ marginTop: 10 }}>Comece a sua.</Big>
      </div>
      <Sfx nome="carimbo" at={0} vol={0.8} />
      <Sfx nome="radio" at={fim} vol={0.5} />
    </AbsoluteFill>
  );
};

const CtaSite: React.FC<{ frames: number; voz?: string }> = ({ frames, voz }) => {
  const url = useIn(w(voz, "acesse", 20) - 2, { damping: 14, stiffness: 320, mass: 0.6 });
  const fim = w(voz, "sua", Math.round(frames * 0.62)) - 2;
  const z = useIn(fim, { damping: 14, stiffness: 300, mass: 0.6 });
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}>
        <Carimbo t="LANÇAMENTO 03/12" at={0} size={86} rot={-3} cor={K.gold} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", justifyContent: "center", opacity: url }}>
        <Img src={staticFile("selo.png")} style={{ width: 170, height: 170 }} />
      </div>
      <Mono size={30} color={K.green} style={{ position: "absolute", left: 0, right: 0, top: 650, textAlign: "center", opacity: url }}>ACESSE</Mono>
      <div style={{ position: "absolute", left: 60, right: 60, top: 705, padding: "30px 24px", border: `5px solid ${K.gold}`, borderRadius: 22, background: K.box, boxShadow: `0 0 ${50 + Math.sin(f / 6) * 16}px rgba(217,168,46,.35)`, textAlign: "center", opacity: url, transform: `scale(${interpolate(url, [0, 1], [0.85, 1])})` }}>
        <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 60, letterSpacing: -0.5, color: K.white, whiteSpace: "nowrap" }}>
          simuladosoperaçãoaprovação<span style={{ color: K.gold }}>.com.br</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", opacity: url }}>
        <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 40, letterSpacing: 1, color: K.bg, background: K.green, padding: "8px 26px", borderRadius: 10 }}>✓ PLANO GRATUITO: 1 SIMULADO/MÊS</div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 1010, textAlign: "center", opacity: z, transform: `scale(${interpolate(z, [0, 1], [1.3, 1])})` }}>
        <Big size={84}>Sua aprovação é uma <span style={{ color: K.gold }}>operação</span>.</Big>
        <Big size={110} color={K.green} style={{ marginTop: 10 }}>Comece a sua.</Big>
      </div>
      <Sfx nome="carimbo" at={0} vol={0.8} />
      <Sfx nome="ding" at={w(voz, "acesse", 20)} vol={0.4} />
      <Sfx nome="radio" at={fim} vol={0.5} />
    </AbsoluteFill>
  );
};

// ---------------- composição ----------------
const Promo: React.FC<PromoProps & { cenas: Cena[]; musica: string }> = ({ parceiro, cupom, cenas, musica }) => {
  const st = inicio(cenas);
  const tot = totalCenas(cenas);
  const f = useCurrentFrame();
  const vol = interpolate(f, [tot - 20, tot], [0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Fundo total={tot} />
      {cenas.map((c, i) => (
        <Sequence key={c.id + i} from={st[i]} durationInFrames={c.frames} name={c.id}>
          {c.id === "gancho" ? <Gancho voz={c.voz} /> : c.id === "problema" ? <Problema voz={c.voz} /> : c.id === "virada" ? <Virada /> : c.id === "arsenal" ? <Arsenal itens={c.itens!} vozes={c.vozes!} quadros={c.quadros!} /> : c.id === "embreve" ? <EmBreve vozes={c.vozes!} quadros={c.quadros!} /> : c.id === "planos" ? <Planos voz={c.voz} /> : c.id === "site" ? <CtaSite frames={c.frames} voz={c.voz} /> : <Cta parceiro={parceiro} cupom={cupom} frames={c.frames} voz={c.voz} />}
          {c.id !== "arsenal" ? <Scan at={0} /> : null}
          <Voz voz={c.voz} />
          {i > 0 && c.id !== "arsenal" ? <Sfx nome="radio" vol={0.35} dur={20} /> : null}
        </Sequence>
      ))}
      <Audio src={staticFile(musica)} volume={vol} />
    </AbsoluteFill>
  );
};

export const Promo60: React.FC<PromoProps> = (p) => <Promo {...p} cenas={CENAS_60} musica="trilha-promo-60.wav" />;
export const Promo15: React.FC<PromoProps> = (p) => <Promo {...p} cenas={CENAS_15} musica="trilha-promo-15.wav" />;
export const PromoSite60: React.FC<PromoProps> = (p) => <Promo {...p} cenas={CENAS_SITE_60} musica="trilha-promo-site-60.wav" />;
export const PromoSite15: React.FC<PromoProps> = (p) => <Promo {...p} cenas={CENAS_SITE_15} musica="trilha-promo-site-15.wav" />;
