// Reel "Prova e confiança": QUEM TREINA COM ESTRATÉGIA, EVOLUI. Para fixar no perfil.
// Depoimentos: os mesmos prints reais já publicados na plataforma (src/lib/depoimentos.ts do site),
// com número de celular borrado. Nada de números de alunos ou aprovações.
// Paleta do perfil; o dourado aparece só dentro da tela real da plataforma (conta de demonstração).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-prova-confianca.json";
import { C, FONT, MONO } from "../theme";

const FPS = 30;
const NARR = narrJson as { cenas: Record<string, { arquivo: string; duracao: number }> };
const s2f = (s: number) => Math.round(s * FPS);
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 14, stiffness: 200 } });

// Início de cada fala (s). As cenas trocam um pouco antes da fala.
const V = { capa: 0.3, direcao: 2.6, problema: 4.8, virada: 11.4, dep0: 17.7, d1: 19.4, d2: 21.6, d3: 23.9, d4: 27.2, d5: 30.6, passos: 32.4, cta: 38.4 };
const FIM = 42;
export const TOTAL_PROVA_CONFIANCA = FIM * FPS;
const CENAS: [string, number, number][] = [
  ["capa", 0, 2.5], ["direcao", 2.5, 4.7], ["problema", 4.7, 11.3], ["virada", 11.3, 17.6],
  ["deps", 17.6, 32.2], ["passos", 32.2, 38.2], ["cta", 38.2, FIM],
];

type Dep = { k: keyof typeof V; img: string; w: number; h: number; destaque: string; legenda: string; crop?: [number, number] };
const DEPS: Dep[] = [
  { k: "d1", img: "dep-carlos.png", w: 554, h: 326, destaque: "Achei **muito semelhantes às questões de uma banca real**.", legenda: "Carlos · grupo de estudos GCM" },
  { k: "d2", img: "dep-aline.png", w: 554, h: 202, destaque: "**Ótimo simulado, direto ao ponto**… tá no caminho certo.", legenda: "Aline · grupo de estudos GCM" },
  { k: "d3", img: "dep-pmpe.png", w: 554, h: 554, crop: [0.62, 1], destaque: "Simulado **extremamente importante e bom para testar conhecimento**.", legenda: "Aluno · grupo de estudos PM-PE" },
  { k: "d4", img: "dep-aluna.png", w: 598, h: 580, crop: [0.357, 0.625], destaque: "Um material **mais dinâmico… que otimize nosso tempo** faz muita diferença.", legenda: "Aluna da plataforma" },
  { k: "d5", img: "dep-gcm-2.png", w: 598, h: 149, destaque: "**Material excelente, me ajudou muito.**", legenda: "Aluno · GCM" },
];

export const CUES: { from: number; to: number; text: string }[] = [
  { from: V.capa, to: V.direcao, text: "Quem treina com estratégia, evolui." },
  { from: V.direcao, to: V.problema, text: "Não é falta de estudo. É falta de direção." },
  { from: V.problema, to: V.problema + 3.6, text: "Você faz questões soltas, acerta umas, erra outras, e não sabe:" },
  { from: V.problema + 3.6, to: V.virada, text: "Estou melhorando? Em qual matéria estou perdendo a vaga?" },
  { from: V.virada, to: V.virada + 1.8, text: "Com simulado no padrão da banca," },
  { from: V.virada + 1.8, to: V.dep0, text: "você enxerga seu desempenho por matéria, seu ranking e exatamente onde perde ponto." },
  { from: V.dep0, to: V.d1, text: "Olha o que os alunos estão falando." },
  { from: V.d1, to: V.d2, text: "“Muito semelhantes às questões de uma banca real.”" },
  { from: V.d2, to: V.d3, text: "“Ótimo simulado, direto ao ponto.”" },
  { from: V.d3, to: V.d4, text: "“Simulado extremamente importante e bom para testar conhecimento.”" },
  { from: V.d4, to: V.d5, text: "“Um material mais dinâmico, que otimiza nosso tempo, faz muita diferença.”" },
  { from: V.d5, to: V.passos, text: "“Material excelente, me ajudou muito.”" },
  { from: V.passos, to: V.passos + 2.1, text: "Funciona assim: escolha o concurso e a banca." },
  { from: V.passos + 2.1, to: V.passos + 4.5, text: "Faça o simulado. Receba a correção comentada." },
  { from: V.passos + 4.5, to: V.cta, text: "E treine seus erros." },
  { from: V.cta, to: V.cta + 0.85, text: "Comece grátis." },
  { from: V.cta + 0.85, to: FIM, text: "Comenta SIMULADO, que eu te mando o link." },
];

const Fundo: React.FC<{ tag: string }> = ({ tag }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px", opacity: 0.6 }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(227,25,43,.15), transparent 55%)" }} />
    {[[40, 120, "tl"], [40, 120, "tr"], [40, 1500, "bl"], [40, 1500, "br"]].map(([x, y, k]) => {
      const right = String(k).includes("r"), bottom = String(k).includes("b");
      return <div key={k as string} style={{ position: "absolute", [right ? "right" : "left"]: x, top: y, width: 64, height: 64, [right ? "borderRight" : "borderLeft"]: "5px solid " + C.red, [bottom ? "borderBottom" : "borderTop"]: "5px solid " + C.red } as React.CSSProperties} />;
    })}
    <Img src={staticFile("depoimentos/selo.png")} style={{ position: "absolute", left: 120, top: 150, width: 84, height: 84 }} />
    <div style={{ position: "absolute", right: 120, top: 176, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.red }}>{tag}</div>
  </>
);

const H: React.FC<{ children: React.ReactNode; s: number; top: number; size?: number }> = ({ children, s, top, size = 120 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: s, transform: `scale(${0.8 + 0.2 * s})` }}>{children}</div>
);
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.red, fontStyle: "italic" }}>{children}</span>;
const Emoji: React.FC<{ e: string; s: number; top: number; size?: number }> = ({ e, s, top, size = 170 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontSize: size, lineHeight: 1, opacity: s, transform: `scale(${0.5 + 0.5 * s}) rotate(${(1 - s) * -20}deg)` }}>{e}</div>
);
const marca = (t: string) => t.split("**").map((p, i) => (i % 2 ? <span key={i} style={{ background: C.red, color: C.white, padding: "0 8px", borderRadius: 6, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{p}</span> : <span key={i}>{p}</span>));

const Capa: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return <AbsoluteFill>
    <Emoji e="📈" s={pop(f, 4, fps)} top={330} />
    <H s={pop(f, 0, fps)} top={560} size={124}>Quem treina<br />com <R>estratégia,</R><br />evolui.</H>
  </AbsoluteFill>;
};
const Direcao: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = V.direcao - 2.5;
  return <AbsoluteFill>
    <Emoji e="🧭" s={pop(f, 0, fps)} top={330} />
    <H s={pop(f, s2f(t0), fps)} top={580} size={112}>Não é falta<br />de estudo.</H>
    <H s={pop(f, s2f(t0 + 1.0), fps)} top={830} size={112}><R>É falta de<br />direção.</R></H>
  </AbsoluteFill>;
};
const Problema: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = V.problema - 4.7;
  const marcas = "✓✗✓✓✗✗✓✗✓✗✓✓✗✓✗✗";
  return <AbsoluteFill>
    <H s={pop(f, 0, fps)} top={300} size={92}>Questão <R>solta</R> 🎲</H>
    <div style={{ position: "absolute", left: 120, right: 120, top: 500, display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center" }}>
      {marcas.split("").map((x, i) => {
        const s = pop(f, s2f(t0 + 0.3 + i * 0.15), fps);
        return <div key={i} style={{ width: 96, height: 96, borderRadius: 16, display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, background: C.box, border: `4px solid ${x === "✓" ? "#2A2A32" : C.red}`, color: x === "✓" ? C.white : C.red, opacity: s, transform: `scale(${s})` }}>{x}</div>;
      })}
    </div>
    <div style={{ position: "absolute", left: 90, right: 90, top: 1000, display: "flex", flexDirection: "column", gap: 22 }}>
      {[["🤔", "Estou melhorando?", 3.66], ["😰", "Em qual matéria estou perdendo a vaga?", 4.52]].map(([e, t, at]) => {
        const s = pop(f, s2f(t0 + (at as number)), fps);
        return <div key={t as string} style={{ background: C.box, borderLeft: `10px solid ${C.red}`, borderRadius: 12, padding: "20px 28px", fontFamily: FONT, fontWeight: 800, fontSize: 50, color: C.white, opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>{e} {t}</div>;
      })}
    </div>
  </AbsoluteFill>;
};
const Virada: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = V.virada - 11.3;
  const t = f / FPS;
  const chips: [string, number][] = [["📊 Desempenho por matéria", 2.63], ["🏆 Seu ranking", 4.0], ["🎯 Onde perde ponto", 5.26]];
  const zoom = interpolate(t, [t0 + 2.4, t0 + 5.8], [1, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill>
    <H s={pop(f, 0, fps)} top={290} size={78}>Simulado no<br /><R>padrão da banca</R> 🎯</H>
    <div style={{ position: "absolute", left: 90, right: 90, top: 560, display: "flex", justifyContent: "center", opacity: pop(f, s2f(t0 + 1.8), fps) }}>
      <div style={{ border: "5px solid #2A2A32", borderRadius: 22, overflow: "hidden", boxShadow: "0 0 0 2px rgba(227,25,43,.45), 0 30px 90px rgba(0,0,0,.7)", transform: `scale(${zoom})` }}>
        <Img src={staticFile("depoimentos/desempenho.png")} style={{ display: "block", width: 900 }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 90, right: 90, top: 1060, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      {chips.map(([x, at]) => { const s = pop(f, s2f(t0 + at), fps); return <div key={x} style={{ background: C.red, borderRadius: 12, padding: "10px 26px", fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white, textTransform: "uppercase", opacity: s, transform: `scale(${0.7 + 0.3 * s})` }}>{x}</div>; })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.gray }}>Tela real da plataforma · conta de demonstração</div>
  </AbsoluteFill>;
};
const Deps: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / FPS + 17.6;
  const atual = [...DEPS].reverse().find((d) => t >= V[d.k] - 0.25);
  return <AbsoluteFill>
    <H s={pop(f, 0, fps)} top={290} size={88}>Quem usa, <R>fala</R> 💬</H>
    {!atual ? <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.white, opacity: pop(f, 6, fps) }}>PRINTS REAIS DE ALUNOS 📲</div> : null}
    {atual ? (() => {
      const at = s2f(V[atual.k] - 0.25 - 17.6);
      const s = pop(f, at, fps);
      const W = 900; const [c0, c1] = atual.crop ?? [0, 1]; const hFull = (atual.h * W) / atual.w; const hVis = hFull * (c1 - c0);
      const sc = Math.min(1, 640 / hVis);
      return <React.Fragment key={atual.k}>
        <div style={{ position: "absolute", left: 80, right: 80, top: 430, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.3, color: C.white, opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>“{marca(atual.destaque)}”</div>
        <div style={{ position: "absolute", left: (1080 - W * sc) / 2, top: 700, width: W * sc, height: hVis * sc, overflow: "hidden", borderRadius: 20, border: "4px solid #2A2A32", boxShadow: "0 30px 90px rgba(0,0,0,.7), 0 0 0 2px rgba(227,25,43,.4)", opacity: s, transform: `scale(${0.85 + 0.15 * s})` }}>
          <Img src={staticFile(`depoimentos/${atual.img}`)} style={{ position: "absolute", left: 0, top: -hFull * c0 * sc, width: W * sc, height: hFull * sc }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 700 + hVis * sc + 26, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: C.gray, textTransform: "uppercase", opacity: s }}>✅ {atual.legenda}</div>
      </React.Fragment>;
    })() : null}
  </AbsoluteFill>;
};
const Passos: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = V.passos - 32.2;
  const P: [string, string, string, number][] = [["Escolha", "concurso e banca", "🏛️", 0.8], ["Faça", "o simulado", "⏱️", 2.16], ["Receba", "a correção comentada", "📝", 3.13], ["Treine", "seus erros", "🔁", 4.55]];
  return <AbsoluteFill>
    <H s={pop(f, 0, fps)} top={290} size={104}>Em <R>4 passos</R> 🪖</H>
    <div style={{ position: "absolute", left: 80, right: 80, top: 480, display: "flex", flexDirection: "column", gap: 24 }}>
      {P.map(([a, b, e, at], i) => { const s = pop(f, s2f(t0 + at), fps); return (
        <div key={a} style={{ display: "flex", alignItems: "center", gap: 26, background: C.box, border: "3px solid #2A2A32", borderRadius: 16, padding: "26px 30px", opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
          <div style={{ width: 92, height: 92, flex: "none", borderRadius: 46, background: C.red, display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white }}>{i + 1}</div>
          <div style={{ flex: 1, fontFamily: FONT, fontWeight: 900, fontSize: 50, lineHeight: 1, textTransform: "uppercase", color: C.white }}>{a} <R>{b}</R></div>
          <div style={{ fontSize: 60 }}>{e}</div>
        </div>); })}
    </div>
  </AbsoluteFill>;
};
const Cta: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = V.cta - 38.2;
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3) * 0.035;
  return <AbsoluteFill>
    <Img src={staticFile("depoimentos/selo.png")} style={{ position: "absolute", left: 420, top: 290, width: 240, height: 240, opacity: pop(f, 0, fps) }} />
    <H s={pop(f, s2f(t0), fps)} top={600} size={130}>Comece<br /><R>grátis.</R></H>
    <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: pop(f, s2f(t0 + 0.85), fps) }}>
      <div style={{ background: C.red, borderRadius: 16, padding: "26px 44px", fontFamily: FONT, fontWeight: 900, fontSize: 62, color: C.white, textTransform: "uppercase", transform: `scale(${pulse})`, boxShadow: "0 0 60px rgba(227,25,43,.55)" }}>💬 Comenta SIMULADO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.white, opacity: pop(f, s2f(t0 + 1.7), fps) }}>e receba o link no Direct 📩</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray, opacity: pop(f, s2f(t0 + 1.7), fps) }}>1 simulado por mês no plano grátis</div>
  </AbsoluteFill>;
};

const COMP: Record<string, React.FC> = { capa: Capa, direcao: Direcao, problema: Problema, virada: Virada, deps: Deps, passos: Passos, cta: Cta };
const TAG: Record<string, string> = { capa: "// PROVA E CONFIANÇA", direcao: "// PROVA E CONFIANÇA", problema: "// O PROBLEMA", virada: "// A VIRADA", deps: "// DEPOIMENTOS REAIS", passos: "// COMO FUNCIONA", cta: "// COMECE AGORA" };

/** Legenda curta na base (para quem assiste sem som). */
const Legenda: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = CUES.find((x) => t >= x.from && t < x.to);
  if (!c || (t >= 17.6 && t < V.passos) || t >= V.cta) return null; // nos depoimentos e no CTA o texto já está na tela
  return <div style={{ position: "absolute", left: 70, right: 70, top: 1380, display: "flex", justifyContent: "center" }}>
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, lineHeight: 1.25, color: C.white, textAlign: "center", background: "rgba(14,14,17,.88)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 14, padding: "8px 22px" }}>{c.text}</span>
  </div>;
};

export const ProvaConfiancaVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const musica = 0.12 * interpolate(t, [FIM - 1, FIM], [1, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill>
    {CENAS.map(([k, a, b]) => <Sequence key={k} from={s2f(a)} durationInFrames={s2f(b - a)}><Fundo tag={TAG[k]} />{React.createElement(COMP[k])}</Sequence>)}
    <Legenda />
    <Audio src={staticFile("trilha-prova-confianca.wav")} volume={() => musica} />
    {(Object.keys(V) as (keyof typeof V)[]).map((k) => <Sequence key={k} from={s2f(V[k])} layout="none"><Audio src={staticFile(NARR.cenas[k].arquivo)} /></Sequence>)}
    {CENAS.slice(1).map(([k, a]) => <Sequence key={k} from={s2f(a)} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/memes/whoosh.mp3")} volume={0.18} /></Sequence>)}
    {DEPS.map((d) => <Sequence key={d.k} from={s2f(V[d.k] - 0.25)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.2} /></Sequence>)}
  </AbsoluteFill>;
};

export const CapaProvaConfianca: React.FC = () => (
  <AbsoluteFill>
    <Fundo tag="// DEPOIMENTOS REAIS" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 170 }}>📈</div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 560, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Quem treina<br />com <span style={{ color: C.red, fontStyle: "italic" }}>estratégia,</span><br />evolui.</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center" }}>
      <div style={{ background: C.red, borderRadius: 12, padding: "12px 30px", fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: C.white }}>💬 O QUE OS ALUNOS DIZEM</div>
    </div>
  </AbsoluteFill>
);
