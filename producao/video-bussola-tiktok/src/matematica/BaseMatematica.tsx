// "Trava em matemática? Monte a base antes do edital." Escada da base (consenso de professores de concursos: operações → frações →
// porcentagem → razão/proporção → regra de três → equação 1º grau) + 4 métodos com base em pesquisa: exemplo resolvido + prática
// sem consulta (recuperação), estudo espaçado, prática intercalada (Rohrer et al.) e escrita expressiva antes da prova
// (Ramirez & Beilock, Science 2011; resultados de replicação mistos, por isso "numa pesquisa"). Paleta do perfil.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-base-matematica.json";
import { C, FONT, MONO, TACTICAL } from "../theme";
import { Check, Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
export const SCENES_BASE_MAT: Scene[] = [
  { id: "h", frames: 144, voz: "h" },
  { id: "b1", frames: 330, voz: "b1" },
  { id: "b2", frames: 180, voz: "b2" },
  { id: "m1", frames: 210, voz: "m1" },
  { id: "m2", frames: 160, voz: "m2" },
  { id: "m3", frames: 212, voz: "m3" },
  { id: "m4", frames: 228, voz: "m4" },
  { id: "fim", frames: 180, voz: "fim" },
];
export const TOTAL_BASE_MAT = total(SCENES_BASE_MAT);
const KEYS = ["matematica", "base", "edital", "tabuada", "fracoes", "porcentagem", "proporcao", "regra", "equacao", "degrau", "trava", "exemplo", "olhar", "todo", "dia", "vinte", "mistura", "ansiosos", "salva", "bio"];

const Label: React.FC<{ t: string }> = ({ t }) => <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200, opacity: useSpring(0) }}>{t}</Mono>;
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = pop(f, wordAt(NARR, "h", "base", 80), fps);
  const simb = ["%", "÷", "⅔", "x²", "×", "="];
  return (
    <AbsoluteFill>
      {simb.map((s, i) => (
        <div key={s} style={{ position: "absolute", left: 90 + i * 160, top: 260 + ((f * (2 + i * 0.6) + i * 90) % 260), fontFamily: FONT, fontWeight: 900, fontSize: 80, color: "rgba(255,255,255,.10)" }}>{s}</div>
      ))}
      <Title size={128} parts={[{ t: "Trava em", br: true }, { t: "matemática?", hit: true }]} style={{ position: "absolute", left: 80, top: 330, width: 920 }} />
      <div style={{ position: "absolute", left: 80, top: 700, width: 920, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, textTransform: "uppercase", color: C.white, lineHeight: 1.05 }}>O problema é a <span style={{ color: C.red, fontStyle: "italic" }}>base</span> 🧱</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.gray, marginTop: 14 }}>não você.</div>
      </div>
    </AbsoluteFill>
  );
};

const DEGRAUS: [string, string][] = [["tabuada", "Tabuada + 4 operações"], ["fra", "Frações"], ["porcentagem", "Porcentagem"], ["raz", "Razão e proporção"], ["regra", "Regra de três"], ["equa", "Equação do 1º grau"]];
const Escada: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = DEGRAUS.map(([k], i) => wordAt(NARR, "b1", k, 40 + i * 35));
  const ed = pop(f, ats[5] + 25, fps);
  return (
    <AbsoluteFill>
      <Label t="// A ESCADA DA BASE · ANTES DO EDITAL" />
      {DEGRAUS.map(([, t], i) => {
        const s = pop(f, ats[i], fps);
        const top = 1080 - i * 135;
        const left = 80 + i * 40;
        return (
          <div key={t} style={{ position: "absolute", left, top, width: 920 - i * 40, height: 118, background: i === 5 ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 12, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: i === 5 ? C.white : C.red }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, letterSpacing: -1, textTransform: "uppercase", color: C.white }}>{t}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 80, top: 260, opacity: ed, transform: `scale(${0.7 + ed * 0.3})`, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.white, background: "rgba(34,179,94,.15)", border: "3px solid #22B35E", borderRadius: 12, padding: "10px 24px" }}>🎯 AÍ SIM: EDITAL</div>
    </AbsoluteFill>
  );
};

const Corrente: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "b2", "porcentagem", 30), fps);
  const b = pop(f, wordAt(NARR, "b2", "regra", 70), fps);
  const c = pop(f, wordAt(NARR, "b2", "pulou", 110), fps);
  const linha = (txt: React.ReactNode, s: number, top: number) => (
    <div style={{ position: "absolute", left: 80, top, width: 920, height: 170, background: C.box, border: `3px solid ${C.border}`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, opacity: s, transform: `scale(${0.85 + s * 0.15})` }}>{txt}</div>
  );
  return (
    <AbsoluteFill>
      <Label t="// UM DEGRAU DEPENDE DO OUTRO" />
      {linha(<>15% = <span style={{ color: C.red, marginLeft: 18 }}>15/100</span></>, a, 300)}
      {linha(<>REGRA DE 3 = <span style={{ color: C.red, marginLeft: 18 }}>PROPORÇÃO</span></>, b, 520)}
      <div style={{ position: "absolute", left: 80, top: 780, width: 920, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84, textTransform: "uppercase", color: C.white, opacity: c, transform: `scale(${0.8 + c * 0.2})` }}>Pulou degrau = <span style={{ color: C.red, fontStyle: "italic" }}>trava</span> ❌</div>
    </AbsoluteFill>
  );
};

const Metodo: React.FC<{ n: number; titulo: [string, string]; children: React.ReactNode }> = ({ n, titulo, children }) => (
  <AbsoluteFill>
    <Label t={`// COMO ESTUDAR · ${n}/4`} />
    <Title size={92} parts={[{ t: titulo[0], br: true }, { t: titulo[1], hit: true }]} style={{ position: "absolute", left: 80, top: 260, width: 920 }} />
    {children}
  </AbsoluteFill>
);

const M1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ex = pop(f, wordAt(NARR, "m1", "exemplo", 30), fps);
  const se = pop(f, wordAt(NARR, "m1", "fecha", 110), fps);
  return (
    <Metodo n={1} titulo={["Vê resolvido,", "refaz sem olhar"]}>
      <div style={{ position: "absolute", left: 80, top: 560, width: 440, height: 520, background: "#F7F5F0", borderRadius: 16, padding: 28, opacity: ex, transform: `rotate(-2deg) translateY(${(1 - ex) * 40}px)`, fontFamily: FONT, color: "#15151A" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red }}>EXEMPLO RESOLVIDO</div>
        <div style={{ fontWeight: 900, fontSize: 40, marginTop: 14 }}>20% de 150</div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 14, lineHeight: 1.4 }}>= 20/100 × 150<br />= 0,2 × 150<br />= <b style={{ color: C.red }}>30</b></div>
      </div>
      <div style={{ position: "absolute", left: 560, top: 560, width: 440, height: 520, background: C.box, border: `3px dashed ${C.red}`, borderRadius: 16, padding: 28, opacity: se, transform: `rotate(2deg) translateY(${(1 - se) * 40}px)`, fontFamily: FONT, color: C.white }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red }}>AGORA SEM OLHAR</div>
        <div style={{ fontWeight: 900, fontSize: 40, marginTop: 14 }}>30% de 200</div>
        <div style={{ fontWeight: 600, fontSize: 36, marginTop: 14, lineHeight: 1.4 }}>= ? 🤔</div>
        <div style={{ position: "absolute", bottom: 28, left: 28, fontSize: 30, fontWeight: 700, color: C.gray }}>(é 60 ✓)</div>
      </div>
    </Metodo>
  );
};

const M2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dias = ["S", "T", "Q", "Q", "S", "S", "D"];
  const vs = pop(f, wordAt(NARR, "m2", "mais", 60), fps);
  return (
    <Metodo n={2} titulo={["Pouco,", "todo dia"]}>
      <div style={{ position: "absolute", left: 80, top: 600, width: 920, display: "flex", alignItems: "flex-end", gap: 18, height: 360 }}>
        {dias.map((d, i) => {
          const s = pop(f, 10 + i * 5, fps);
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ width: "100%", height: 90 * s, background: C.red, borderRadius: 8 }} />
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.white }}>{d}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, top: 1010, width: 920, display: "flex", justifyContent: "space-between", opacity: vs, fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white }}>
        <span>✅ 20 MIN/DIA</span><span style={{ color: C.gray }}>&gt;</span><span style={{ color: C.gray }}>3 H SÓ DOMINGO ❌</span>
      </div>
    </Metodo>
  );
};

const M3: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mix = interpolate(f, [wordAt(NARR, "m3", "mistura", 60), wordAt(NARR, "m3", "mistura", 60) + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tipos = [["%", "PORCENTAGEM"], ["⅔", "FRAÇÃO"], ["3", "REGRA DE 3"], ["x", "EQUAÇÃO"]];
  const ordem = [0, 0, 1, 1, 2, 2, 3, 3];
  const mist = [0, 2, 1, 3, 2, 0, 3, 1];
  const st = pop(f, wordAt(NARR, "m3", "estudos", 120), fps);
  return (
    <Metodo n={3} titulo={["Mistura os", "tipos"]}>
      <div style={{ position: "absolute", left: 80, top: 580, width: 920, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {ordem.map((o, i) => {
          const t = tipos[mix > 0.5 ? mist[i] : o];
          return (
            <div key={i} style={{ height: 150, background: C.box, border: `3px solid ${C.red}`, borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(mix * Math.PI) * (i % 2 ? 8 : -8)}deg)` }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.red }}>{t[0]}</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, color: C.white }}>{t[1]}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, top: 960, width: 920, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, opacity: st, lineHeight: 1.25 }}>🧠 Na prova vem tudo misturado: treinar misturado ensina a <span style={{ color: C.red }}>escolher o método</span></div>
    </Metodo>
  );
};

const M4: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = wordAt(NARR, "m4", "escreve", 60);
  const txt = "Tenho medo de travar na regra de três...";
  const n = Math.round(interpolate(f, [at, at + 70], [0, txt.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const s = pop(f, at - 5, fps);
  return (
    <Metodo n={4} titulo={["Branco de", "nervoso?"]}>
      <div style={{ position: "absolute", left: 80, top: 580, width: 920, height: 330, background: "#F7F5F0", borderRadius: 16, padding: "30px 36px", opacity: s, backgroundImage: "repeating-linear-gradient(transparent 0 58px, #D9D4C8 58px 60px)", backgroundPosition: "0 40px" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red }}>2 MIN ANTES DO SIMULADO ⏱️</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 42, color: "#15151A", marginTop: 20, lineHeight: 1.4 }}>{txt.slice(0, n)}{f % 30 < 15 ? "|" : ""}</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 960, width: 920, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, lineHeight: 1.25 }}>✍️ Escreve o que te preocupa e <span style={{ color: C.red }}>tira da cabeça</span></div>
    </Metodo>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(0);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  const bio = pop(f, wordAt(NARR, "fim", "link", 100), fps);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 220, display: "flex", justifyContent: "center", opacity: s }}><Selo size={160} /></div>
      <Title size={100} parts={[{ t: "Salva e começa", br: true }, { t: "pelo degrau 1", hit: true }]} style={{ position: "absolute", left: 80, top: 440, width: 920, textAlign: "center" }} />
      <div style={{ position: "absolute", left: 140, top: 760, width: 800, height: 140, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>QUESTÕES · LINK NA BIO 👆</div>
      <div style={{ position: "absolute", left: 80, top: 960, width: 920, textAlign: "center", opacity: bio }}><Mono size={28} color={C.gray}>📌 SALVA · 📲 MANDA PRA QUEM ODEIA MATEMÁTICA</Mono></div>
    </AbsoluteFill>
  );
};

export const BaseMatematicaVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_BASE_MAT}
    narr={NARR}
    keys={KEYS}
    musica="trilha-base-matematica.wav"
    render={(id) => {
      switch (id) {
        case "h": return <Gancho />;
        case "b1": return <Escada />;
        case "b2": return <Corrente />;
        case "m1": return <M1 />;
        case "m2": return <M2 />;
        case "m3": return <M3 />;
        case "m4": return <M4 />;
        case "fim": return <Fim />;
        default: return null;
      }
    }}
  />
);

export const CapaBaseMatematica: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// MATEMÁTICA DO ZERO</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 0.95, letterSpacing: -5, textTransform: "uppercase", color: C.white }}>Trava em <span style={{ color: C.red, fontStyle: "italic" }}>matemática?</span></div>
    {DEGRAUS.map(([, t], i) => (
      <div key={t} style={{ position: "absolute", left: 80 + i * 50, top: 1500 - i * 95, width: 920 - i * 50, height: 82, background: i === 5 ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 10, display: "flex", alignItems: "center", padding: "0 22px", fontFamily: FONT, fontWeight: 900, fontSize: 36, textTransform: "uppercase", color: C.white }}>{String(i + 1).padStart(2, "0")} · {t}</div>
    ))}
    <div style={{ position: "absolute", left: 80, top: 860, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, textTransform: "uppercase" }}>Monta a base <span style={{ color: C.red }}>antes do edital</span></div>
  </AbsoluteFill>
);
