// Reel "Seu simulado no padrão da banca": explica o produto para quem chega frio, em menos de 1 minuto.
// Telas: gravações reais da plataforma (conta de demonstração, simulado PRF · Cebraspe de 15 questões).
// Paleta do perfil; o dourado aparece só dentro das telas da plataforma.
// Caderno de Erros (e os flashcards criados dele) é recurso dos planos pagos: etiqueta na tela.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-padrao-banca.json";
import { C, FONT, MONO } from "../theme";

const FPS = 30;
const NARR = narrJson as { cenas: Record<string, { arquivo: string; duracao: number }> };
const s2f = (s: number) => Math.round(s * FPS);
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 14, stiffness: 200 } });

// Narração: 6 falas inteiras (uma por bloco), com as pausas naturais. A fala "c" é dividida
// só nos silêncios entre frases, para as telas acompanharem.
// [take, início no take (s), fim no take (s), posição no vídeo (s)]
const FALAS: [string, number, number, number][] = [
  ["g", 0, 99, 0.3], ["e", 0, 99, 3.9], ["r", 0, 99, 11.2],
  ["c", 0, 1.82, 18.6], ["c", 1.82, 3.8, 23.3], ["c", 3.8, 99, 26.1],
  ["x", 0, 99, 30.7], ["cta", 0, 99, 38.2],
];
const GANCHO = 3.6, PDF = [16.3, 17.9], CTA = 38.0;
const FIM = 45;
export const TOTAL_PADRAO_BANCA = s2f(FIM);

// Telas: [arquivo, início no vídeo (s), fim (s), início dentro da gravação (s), toques [t na gravação, x, y, w, h] em px CSS (390 de largura)]
type Toque = [number, number, number, number, number];
type Tela = { src: string; a: number; b: number; de: number; toques?: Toque[]; rotulo?: string };
const TELAS: Tela[] = [
  { src: "novo", a: GANCHO, b: 10.9, de: 0.9, toques: [[2.87, 37, 271, 316, 44]], rotulo: "CONCURSO · CARGO · BANCA" },
  { src: "resolvendo", a: 10.9, b: 14.5, de: 0.6, toques: [[1.5, 16, 476, 358, 58], [2.89, 16, 610, 91, 44], [4.34, 16, 408, 358, 58]], rotulo: "ONLINE · COM CRONÔMETRO ⏱️" },
  { src: "impressao", a: 14.5, b: PDF[0], de: 0.4, toques: [[1.3, 240, 125, 134, 58]], rotulo: "OU EM PDF PARA IMPRIMIR 🖨️" },
  { src: "entrega", a: PDF[1], b: 20.1, de: 1.2, toques: [[2.63, 42, 480, 307, 44]] },
  { src: "resultado", a: 20.1, b: 23.3, de: 0.3 },
  { src: "gabarito", a: 23.3, b: 26.5, de: 1.9, rotulo: "GABARITO COMENTADO 📝" },
  { src: "raiox", a: 26.5, b: 30.4, de: 0.4, rotulo: "RAIO-X POR MATÉRIA" },
  { src: "caderno", a: 30.4, b: 33.3, de: 2.4, toques: [[4.5, 214, 304, 139, 47]], rotulo: "CADERNO DE ERROS · PLANOS PAGOS" },
  { src: "flashcards", a: 33.3, b: CTA, de: 2.1, toques: [[2.47, 33, 424, 324, 36], [5.9, 37, 382, 316, 30]], rotulo: "FLASHCARDS DOS SEUS ERROS · PLANOS PAGOS" },
];
// Textos grandes pedidos, em sequência
const BANNERS: [string, number, number][] = [["Padrão da sua banca", 8.6, 10.9], ["Correção na hora", 20.1, 23.3], ["Onde você perde ponto", 27.4, 30.4]];

// Legendas pelos tempos das palavras na narração
export const CUES: { from: number; to: number; text: string }[] = [
  { from: 0.3, to: 3.6, text: "Você estuda todo dia… mas sabe se está pronto pra prova de verdade?" },
  { from: 3.9, to: 7.8, text: "Na Operação Aprovação, você escolhe seu concurso, seu cargo e sua banca." },
  { from: 7.8, to: 11.2, text: "E a plataforma monta o simulado no padrão do seu edital." },
  { from: 11.2, to: 14.5, text: "Você resolve como na prova: online, com cronômetro…" },
  { from: 14.5, to: 18.6, text: "ou em PDF, para imprimir." },
  { from: 18.6, to: 23.3, text: "Terminou? A correção é na hora." },
  { from: 23.3, to: 26.1, text: "Gabarito comentado, questão por questão," },
  { from: 26.1, to: 30.7, text: "e o raio-x de onde você perde ponto, matéria por matéria." },
  { from: 30.7, to: 33.2, text: "E os seus erros viram treino: caderno de erros" },
  { from: 33.2, to: 38.2, text: "e flashcards daquilo que você mais erra." },
  { from: 38.2, to: 40.3, text: "Comece seu simulado no plano grátis." },
  { from: 40.3, to: FIM, text: "Link na bio, ou comenta SIMULADO, que eu te mando." },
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
    <Img src={staticFile("padrao-banca/selo.png")} style={{ position: "absolute", left: 120, top: 140, width: 84, height: 84 }} />
    <div style={{ position: "absolute", right: 120, top: 166, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.red }}>{tag}</div>
  </>
);
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.red, fontStyle: "italic" }}>{children}</span>;

// Janela do celular com a gravação
const PW = 760, PH = 1090, PX = (1080 - PW) / 2, PY = 262, K = PW / 390;
const Celular: React.FC<{ t: Tela }> = ({ t }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = pop(f, 0, fps);
  const tg = f / FPS + t.de; // tempo dentro da gravação
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 34, overflow: "hidden", border: "5px solid #2A2A32", boxShadow: "0 0 0 2px rgba(227,25,43,.45), 0 40px 110px rgba(0,0,0,.75)", opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 40}px)` }}>
      <OffthreadVideo src={staticFile(`padrao-banca/${t.src}.mp4`)} startFrom={s2f(t.de)} muted style={{ width: PW, display: "block" }} />
      {(t.toques ?? []).map(([at, x, y, w, h], i) => {
        const d = tg - at; if (d < -0.25 || d > 0.6) return null;
        const p = Math.max(0, d) / 0.6;
        const cx = (x + w / 2) * K, cy = (y + h / 2) * K;
        const r = 34 + p * 50;
        return <div key={i} style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, border: `6px solid ${C.red}`, background: d < 0 ? "rgba(227,25,43,.25)" : "rgba(227,25,43,.18)", opacity: d < 0 ? 0.9 : 1 - p }} />;
      })}
    </div>
    {t.rotulo ? <div style={{ position: "absolute", left: 0, right: 0, top: PY - 50, display: "flex", justifyContent: "center", opacity: pop(f, 4, fps) }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: C.white, background: C.box, border: `2px solid ${C.red}`, borderRadius: 10, padding: "6px 18px" }}>{t.rotulo}</div>
    </div> : null}
  </AbsoluteFill>;
};

const Banner: React.FC<{ texto: string }> = ({ texto }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = pop(f, 0, fps);
  return <div style={{ position: "absolute", left: 0, right: 0, top: PY + PH - 150, display: "flex", justifyContent: "center" }}>
    <div style={{ background: C.red, borderRadius: 14, padding: "14px 34px", fontFamily: FONT, fontWeight: 900, fontSize: 66, color: C.white, textTransform: "uppercase", letterSpacing: -1, boxShadow: "0 10px 50px rgba(0,0,0,.6), 0 0 50px rgba(227,25,43,.5)", opacity: s, transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -4}deg)` }}>{texto}</div>
  </div>;
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 170, opacity: pop(f, 6, fps), transform: `scale(${0.5 + 0.5 * pop(f, 6, fps)})` }}>📚</div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 560, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.98, textTransform: "uppercase", color: C.white, opacity: pop(f, 0, fps) }}>Estuda<br />todo dia?</div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 800, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.98, textTransform: "uppercase", color: C.white, opacity: pop(f, s2f(1.3), fps), transform: `scale(${0.8 + 0.2 * pop(f, s2f(1.3), fps)})` }}>Mas está <R>pronto<br />pra prova?</R> 🤔</div>
  </AbsoluteFill>;
};

const Pdf: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = pop(f, 0, fps), b = pop(f, 8, fps);
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: PY - 50, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: C.white, background: C.box, border: `2px solid ${C.red}`, borderRadius: 10, padding: "6px 18px" }}>OU EM PDF PARA IMPRIMIR 🖨️</div>
    </div>
    <Img src={staticFile("padrao-banca/pdf-1.png")} style={{ position: "absolute", left: 90, top: 330, width: 560, borderRadius: 6, boxShadow: "0 30px 80px rgba(0,0,0,.7)", opacity: a, transform: `rotate(${-6 * a}deg) translateY(${(1 - a) * 120}px)` }} />
    <Img src={staticFile("padrao-banca/pdf-2.png")} style={{ position: "absolute", left: 430, top: 400, width: 560, borderRadius: 6, boxShadow: "0 30px 80px rgba(0,0,0,.7)", opacity: b, transform: `rotate(${5 * b}deg) translateY(${(1 - b) * 120}px)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray, opacity: b }}>Caderno + cartão-resposta · PDF real gerado na plataforma</div>
  </AbsoluteFill>;
};

const Cta: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = 38.2 - CTA;
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3) * 0.035;
  return <AbsoluteFill>
    <Img src={staticFile("padrao-banca/selo.png")} style={{ position: "absolute", left: 430, top: 280, width: 220, height: 220, opacity: pop(f, 0, fps) }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 560, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: pop(f, s2f(t0), fps), transform: `scale(${0.8 + 0.2 * pop(f, s2f(t0), fps)})` }}>Simulado<br /><R>grátis.</R></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 850, display: "flex", justifyContent: "center", opacity: pop(f, s2f(t0 + 2.0), fps) }}>
      <div style={{ background: C.red, borderRadius: 16, padding: "24px 40px", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, textTransform: "uppercase", transform: `scale(${pulse})`, boxShadow: "0 0 60px rgba(227,25,43,.55)" }}>💬 Comenta SIMULADO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1030, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, opacity: pop(f, s2f(t0 + 1.9), fps) }}>🔗 ou pelo link na bio</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1100, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray, opacity: pop(f, s2f(t0 + 1.9), fps) }}>1 simulado por mês no plano grátis</div>
  </AbsoluteFill>;
};

const tagDe = (t: number) => t < GANCHO ? "// PADRÃO DA BANCA" : t < PDF[1] ? "// MONTA E RESOLVE" : t < 30.4 ? "// CORREÇÃO" : t < CTA ? "// TREINO DOS ERROS" : "// COMECE AGORA";

const Legenda: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = CUES.find((x) => t >= x.from && t < x.to);
  if (!c || t < GANCHO || t >= CTA) return null; // no gancho e no CTA o texto já está na tela
  return <div style={{ position: "absolute", left: 70, right: 70, top: PY + PH + 30, display: "flex", justifyContent: "center" }}>
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.25, color: C.white, textAlign: "center", background: "rgba(14,14,17,.88)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 14, padding: "8px 22px" }}>{c.text}</span>
  </div>;
};

const Tag: React.FC = () => { const t = useCurrentFrame() / FPS; return <Fundo tag={tagDe(t)} />; };

export const PadraoBancaVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const musica = 0.12 * interpolate(t, [FIM - 1, FIM], [1, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cortes = [GANCHO, ...TELAS.map((x) => x.a).slice(1), PDF[0], CTA];
  return <AbsoluteFill>
    <Tag />
    <Sequence from={0} durationInFrames={s2f(GANCHO)}><Gancho /></Sequence>
    {TELAS.map((x) => <Sequence key={x.src} from={s2f(x.a)} durationInFrames={s2f(x.b - x.a)}><Celular t={x} /></Sequence>)}
    <Sequence from={s2f(PDF[0])} durationInFrames={s2f(PDF[1] - PDF[0])}><Pdf /></Sequence>
    {BANNERS.map(([txt, a, b]) => <Sequence key={txt} from={s2f(a)} durationInFrames={s2f(b - a)}><Banner texto={txt} /></Sequence>)}
    <Sequence from={s2f(CTA)} durationInFrames={s2f(FIM - CTA)}><Cta /></Sequence>
    <Legenda />
    <Audio src={staticFile("trilha-padrao-banca.wav")} volume={() => musica} />
    {FALAS.map(([k, de, ate, em], i) => { const dur = Math.min(ate, NARR.cenas[k].duracao) - de; return <Sequence key={i} from={s2f(em)} durationInFrames={Math.ceil(dur * FPS) + 1} layout="none"><Audio src={staticFile(NARR.cenas[k].arquivo)} startFrom={s2f(de)} /></Sequence>; })}
    {cortes.map((a) => <Sequence key={a} from={s2f(a)} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/memes/whoosh.mp3")} volume={0.15} /></Sequence>)}
    {TELAS.flatMap((x) => (x.toques ?? []).map(([at]) => x.a + at - x.de).filter((s) => s > x.a && s < x.b).map((s) => <Sequence key={`${x.src}-${s}`} from={s2f(s)} durationInFrames={15} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.16} /></Sequence>))}
    {BANNERS.map(([txt, a]) => <Sequence key={"b" + txt} from={s2f(a)} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/memes/impacto.mp3")} volume={0.14} /></Sequence>)}
  </AbsoluteFill>;
};

export const CapaPadraoBanca: React.FC = () => (
  <AbsoluteFill>
    <Fundo tag="// COMO FUNCIONA" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontSize: 160 }}>🎯</div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 520, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Seu simulado<br />no <span style={{ color: C.red, fontStyle: "italic" }}>padrão<br />da banca</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center" }}>
      <div style={{ background: C.red, borderRadius: 12, padding: "12px 30px", fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: C.white }}>⏱️ EM MENOS DE 1 MINUTO</div>
    </div>
  </AbsoluteFill>
);
