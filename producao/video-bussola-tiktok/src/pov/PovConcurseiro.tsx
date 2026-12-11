// Série "POV: concurseiro" — Reels curtos de humor/identificação (formato que mais alcança em #concurseiro), só texto + sfx,
// sem narração. Paleta do perfil. Cada vídeo: POV digitado → virada (tremida + sfx + reação) → "marca quem é assim".
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { HANDLE } from "../kit";

type Pov = {
  id: string;
  frames: number;
  pov: { t: string; hit?: boolean }[];
  virada: number;
  sfx: { nome: string; at: number; vol?: number; dur?: number }[];
  reacao: React.FC<{ f: number }>;
};

const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 11, stiffness: 260 } });

const Fundo: React.FC<{ flash: number }> = ({ flash }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${C.glow} 0%, rgba(14,14,17,0) 60%)` }} />
    <AbsoluteFill style={{ background: C.red, opacity: flash }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: C.red }} />
  </AbsoluteFill>
);

const PovVideo: React.FC<{ p: Pov }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texto = p.pov.map((x) => x.t).join("");
  const n = Math.round(interpolate(f, [6, 6 + texto.length * 1.1], [0, texto.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  let rest = n;
  const partes = p.pov.map((x, i) => {
    const vis = x.t.slice(0, Math.max(0, rest));
    rest -= x.t.length;
    return <span key={i} style={x.hit ? { color: C.red, fontStyle: "italic" } : undefined}>{vis}</span>;
  });
  const shake = f >= p.virada && f < p.virada + 14 ? Math.sin(f * 3) * 18 * (1 - (f - p.virada) / 14) : 0;
  const flash = interpolate(f, [p.virada, p.virada + 8], [0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (f >= p.virada ? 1 : 0);
  const sobe = interpolate(f, [p.virada, p.virada + 10], [0, -110], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const marca = pop(f, p.frames - 75, fps);
  const R = p.reacao;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Fundo flash={flash} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 330 + sobe }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.red, letterSpacing: 2 }}>POV:</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1.08, letterSpacing: -2, color: C.white, marginTop: 10 }}>
          {partes}
          {n < texto.length && f % 16 < 8 ? <span style={{ color: C.red }}>|</span> : null}
        </div>
      </div>
      {f >= p.virada ? <R f={f - p.virada} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center", opacity: marca, transform: `scale(${0.8 + marca * 0.2})` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, background: C.red, padding: "12px 30px", borderRadius: 12 }}>MARCA QUEM É ASSIM 👇</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray }}>{HANDLE}</div>
      <Sequence from={0} durationInFrames={14} layout="none"><Audio src={staticFile("sfx/memes/whoosh.mp3")} volume={0.25} /></Sequence>
      {p.sfx.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.dur ?? 60} layout="none"><Audio src={staticFile(`sfx/memes/${s.nome}.mp3`)} volume={s.vol ?? 0.5} /></Sequence>
      ))}
      <Audio src={staticFile("trilha-pov.wav")} volume={(fr) => 0.14 * interpolate(fr, [p.frames - 15, p.frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

const Emoji: React.FC<{ f: number; e: string; top?: number; size?: number }> = ({ f, e, top = 760, size = 300 }) => {
  const { fps } = useVideoConfig();
  const s = pop(f, 0, fps);
  return <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontSize: size, transform: `scale(${s}) rotate(${(1 - s) * -20}deg)` }}>{e}</div>;
};
const Faixa: React.FC<{ f: number; at: number; children: React.ReactNode; top: number; red?: boolean }> = ({ f, at, children, top, red }) => {
  const { fps } = useVideoConfig();
  const s = pop(f, at, fps);
  return <div style={{ position: "absolute", left: 80, right: 80, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, textTransform: "uppercase", color: C.white, background: red ? C.red : C.box, border: `4px solid ${C.red}`, borderRadius: 14, padding: "16px 20px", opacity: s, transform: `scale(${0.7 + s * 0.3})` }}>{children}</div>;
};

export const POVS: Pov[] = [
  {
    id: "PovPulou", frames: 300, virada: 115,
    pov: [{ t: "você estudou 3 meses e a prova cobrou " }, { t: "justamente", hit: true }, { t: " o assunto que você pulou" }],
    sfx: [{ nome: "faaa-meme", at: 115, vol: 0.6, dur: 85 }],
    reacao: ({ f }) => (<><Emoji f={f} e="💀" top={720} /><Faixa f={f} at={30} top={1110}>A banca: 😏</Faixa></>),
  },
  {
    id: "PovIncorreto", frames: 300, virada: 125,
    pov: [{ t: "você erra a questão e descobre que o enunciado pedia a " }, { t: "INCORRETA", hit: true }],
    sfx: [{ nome: "erro", at: 125, vol: 0.5, dur: 30 }, { nome: "boom", at: 150, vol: 0.45, dur: 40 }],
    reacao: ({ f }) => {
      const { fps } = useVideoConfig();
      const s = pop(f, 0, fps);
      const c = interpolate(f, [8, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <>
          <div style={{ position: "absolute", left: 100, right: 100, top: 700, height: 300, background: "#F7F5F0", borderRadius: 18, padding: "34px 40px", fontFamily: FONT, color: "#15151A", opacity: s, transform: `rotate(-2deg) scale(${0.8 + s * 0.2})` }}>
            <div style={{ fontWeight: 700, fontSize: 40, lineHeight: 1.35 }}>Assinale a alternativa</div>
            <div style={{ position: "relative", display: "inline-block", fontWeight: 900, fontSize: 84, marginTop: 6 }}>
              INCORRETA:
              <svg width="520" height="150" viewBox="0 0 520 150" style={{ position: "absolute", left: -30, top: -25 }}><ellipse cx="260" cy="75" rx="245" ry="62" fill="none" stroke={C.red} strokeWidth="9" strokeDasharray="1600" strokeDashoffset={1600 * (1 - c)} /></svg>
            </div>
          </div>
          <Emoji f={f - 25} e="🤡" top={1060} size={240} />
        </>
      );
    },
  },
  {
    id: "PovCelular", frames: 300, virada: 110,
    pov: [{ t: "“só mais " }, { t: "5 minutinhos", hit: true }, { t: " no celular e eu vou estudar”" }],
    sfx: [{ nome: "tictac", at: 110, vol: 0.4, dur: 45 }, { nome: "impacto", at: 155, vol: 0.55, dur: 30 }],
    reacao: ({ f }) => {
      const h = Math.min(2, Math.floor(f / 18));
      const m = Math.floor((f * 7) % 60);
      return (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 190, color: C.white }}>{f < 45 ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}` : "02:07"}</div>
          {f >= 45 ? <Faixa f={f} at={45} top={1000} red>2 horas depois 📱😵</Faixa> : null}
        </>
      );
    },
  },
  {
    id: "PovFamilia", frames: 330, virada: 105,
    pov: [{ t: "sua família achando que concurso é " }, { t: "“só fazer uma provinha”", hit: true }],
    sfx: [0, 1, 2, 3, 4, 5].map((i) => ({ nome: "bipe", at: 115 + i * 16, vol: 0.35, dur: 15 })).concat([{ nome: "carimbo", at: 215, vol: 0.5, dur: 30 }]),
    reacao: ({ f }) => {
      const { fps } = useVideoConfig();
      const itens = ["Prova objetiva", "Redação", "TAF", "Exame médico", "Psicológico", "Investigação social"];
      return (
        <>
          <div style={{ position: "absolute", left: 120, right: 120, top: 640, display: "flex", flexDirection: "column", gap: 14 }}>
            {itens.map((t, i) => {
              const s = pop(f, 10 + i * 16, fps);
              return <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: FONT, fontWeight: 900, fontSize: 54, textTransform: "uppercase", color: C.white, opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}><span style={{ color: "#22B35E" }}>✓</span>{t}</div>;
            })}
          </div>
          {f >= 110 ? <Emoji f={f - 110} e="🫠" top={1150} size={220} /> : null}
        </>
      );
    },
  },
  {
    id: "PovEdital", frames: 300, virada: 110,
    pov: [{ t: "o edital saiu e você ainda tá no " }, { t: "PDF 1", hit: true }, { t: " de português" }],
    sfx: [{ nome: "sirene", at: 110, vol: 0.45, dur: 46 }],
    reacao: ({ f }) => (
      <>
        <Faixa f={f} at={0} top={720} red>🚨 Modo desespero ativado</Faixa>
        <Emoji f={f - 20} e="😱" top={900} size={240} />
        <div style={{ position: "absolute", left: 80, right: 80, top: 1200, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.gray, opacity: interpolate(f, [60, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>(spoiler: o melhor dia pra começar é hoje 😉)</div>
      </>
    ),
  },
];

export const povComponent = (id: string): React.FC => {
  const p = POVS.find((x) => x.id === id)!;
  const Comp: React.FC = () => <PovVideo p={p} />;
  return Comp;
};
