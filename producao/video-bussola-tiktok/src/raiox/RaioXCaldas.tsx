// Raio-X GCM Caldas Novas (prova de 06/12/2026, Instituto Avalia), refeito na paleta do perfil e mais rápido.
// Prova real: texto das questões 48 e 31 copiado da prova redigitada (PDF enviado pelo usuário).
// Plataforma: questões reais do banco (questoes_banco 010cc4d8…, criada em 17/11; 53f468f9…, criada em 03/12).
// Números 16/60, 39/60 e 60/60 conferidos pelo usuário. Caldas Novas nunca teve GCM: o simulado se baseou nos últimos editais de GCM do
// Instituto Avalia, em fontes reais e leis/história locais. Simulado ranqueado do grupo: recurso da plataforma informado pelo usuário. Dourado só nos cards da plataforma. CTA: grupo Missão Polícias Municipais GO.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-raiox-caldas.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
export const SCENES_RAIOX_CALDAS: Scene[] = [
  { id: "h", frames: 130, voz: "h" },
  { id: "q48", frames: 178, voz: "q48" },
  { id: "q31", frames: 128, voz: "q31" },
  { id: "n", frames: 190, voz: "n" },
  { id: "x", frames: 272, voz: "x" },
  { id: "cta", frames: 335, voz: "cta" },
];
export const TOTAL_RAIOX_CALDAS = total(SCENES_RAIOX_CALDAS);
const KEYS = ["caldas", "novas", "dezesseis", "iguais", "plataforma", "consorcio", "publico", "treinou", "novembro", "historia", "ouro", "termais", "trinta", "exato", "gabarito", "oficial", "sessenta", "sorte", "avalia", "editais", "fontes", "reais", "seca", "locais", "goias", "grupo", "gratuito", "ranqueado", "primeiro", "bio"];
const GOLD = "#E2B53E";
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = wordAt(NARR, "h", "dezesseis", 40);
  const n = Math.round(interpolate(f, [at, at + 22], [0, 16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const s = pop(f, at, fps);
  const ig = pop(f, wordAt(NARR, "h", "iguais", 75), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 230, opacity: useSpring(0) }}>// GCM CALDAS NOVAS · PROVA DE 06/12</Mono>
      <Title size={92} parts={[{ t: "Olha o que", br: true }, { t: "caiu na prova", hit: true }]} style={{ position: "absolute", left: 80, top: 290, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 540, display: "flex", alignItems: "baseline", opacity: s, transform: `scale(${0.7 + s * 0.3})`, transformOrigin: "left" }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 300, color: C.red, lineHeight: 1 }}>{n}</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 110, color: C.white }}>/60</span>
      </div>
      <div style={{ position: "absolute", left: 80, top: 880, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.05, textTransform: "uppercase", color: C.white, opacity: ig, transform: `translateY(${(1 - ig) * 30}px)` }}>questões <span style={{ color: C.red, fontStyle: "italic" }}>praticamente iguais</span> às da nossa plataforma</div>
    </AbsoluteFill>
  );
};

const Prova: React.FC<{ s: number; top: number; cab: string; enun: string; resp: string }> = ({ s, top, cab, enun, resp }) => (
  <div style={{ position: "absolute", left: 60, top, width: 960, background: "#F7F5F0", borderRadius: 16, padding: "22px 30px", opacity: s, transform: `translateX(${(1 - s) * -120}px) rotate(${(1 - s) * -3}deg)`, boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.red, letterSpacing: 1 }}>{cab}</div>
    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 37, lineHeight: 1.28, color: "#15151A", marginTop: 8 }}>{enun}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 37, lineHeight: 1.28, color: "#15151A", marginTop: 10 }}><span style={{ color: "#22B35E" }}>✓ </span>{resp}</div>
  </div>
);
const Plataforma: React.FC<{ s: number; top: number; cab: string; enun: string; resp: string }> = ({ s, top, cab, enun, resp }) => (
  <div style={{ position: "absolute", left: 60, top, width: 960, background: "#22201A", border: `3px solid ${GOLD}`, borderRadius: 16, padding: "22px 30px", opacity: s, transform: `translateX(${(1 - s) * 120}px) rotate(${(1 - s) * 3}deg)`, boxShadow: `0 0 50px ${GOLD}33` }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: GOLD, letterSpacing: 1 }}>{cab}</div>
    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 37, lineHeight: 1.28, color: "#EDE7D8", marginTop: 8 }}>{enun}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 37, lineHeight: 1.28, color: "#FFFFFF", marginTop: 10 }}><span style={{ color: "#22B35E" }}>✓ </span>{resp}</div>
  </div>
);
const Carimbo: React.FC<{ s: number; top: number; t: string }> = ({ s, top, t }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: s }}>
    <span style={{ display: "inline-block", fontFamily: FONT, fontWeight: 900, fontSize: 52, textTransform: "uppercase", color: C.white, background: C.red, padding: "8px 28px", borderRadius: 12, transform: `scale(${1.7 - s * 0.7}) rotate(-3deg)`, boxShadow: "0 10px 40px rgba(227,25,43,.6)" }}>{t}</span>
  </div>
);

const Q48: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = useSpring(0);
  const b = pop(f, wordAt(NARR, "q48", "gente", 80), fps);
  const c = pop(f, wordAt(NARR, "q48", "dezessete", 110), fps);
  return (
    <AbsoluteFill>
      <Prova s={a} top={190} cab="PROVA REAL · QUESTÃO 48 · LEI 13.022/2014" enun="“(…) os municípios limítrofes podem utilizar os serviços da guarda municipal de maneira compartilhada?”" resp="Sim, mediante consórcio público (…)" />
      <Plataforma s={b} top={520} cab="NOSSA PLATAFORMA · CRIADA EM 17/11" enun="“Dois municípios limítrofes pretendem utilizar reciprocamente os serviços de suas guardas municipais. Qual instrumento é expressamente previsto (…)?”" resp="Consórcio público." />
      <Carimbo s={c} top={960} t="✓ Treinado 19 dias antes" />
      <Sequence from={wordAt(NARR, "q48", "dezessete", 110)} layout="none"><Audio src={staticFile("sfx/memes/carimbo.mp3")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

const Q31: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = useSpring(0);
  const b = pop(f, wordAt(NARR, "q31", "ouro", 40), fps);
  const c = pop(f, wordAt(NARR, "q31", "tava", 85), fps);
  return (
    <AbsoluteFill>
      <Prova s={a} top={190} cab="PROVA REAL · QUESTÃO 31 · HISTÓRIA DE CALDAS NOVAS" enun="“(…) De acordo com a história oficial do município, esse processo esteve relacionado”" resp="à atração exercida tanto pela exploração do ouro quanto pelas fontes termais (…)" />
      <Plataforma s={b} top={520} cab="NOSSA PLATAFORMA · CRIADA EM 03/12" enun="“(…) o primeiro povoado surgiu ao redor da Fazenda das Caldas. Qual grupo é mencionado como formador desse povoado inicial?”" resp="Garimpeiros e enfermos atraídos pelas águas termais." />
      <Carimbo s={c} top={960} t="✓ Já estava lá" />
      <Sequence from={wordAt(NARR, "q31", "tava", 85)} layout="none"><Audio src={staticFile("sfx/memes/carimbo.mp3")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

const Numeros: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = [0, wordAt(NARR, "n", "Trinta", 3), wordAt(NARR, "n", "sessenta", 140) - 4];
  const linhas: [string, React.ReactNode][] = [
    ["16", <>questões <b style={{ color: C.white }}>praticamente iguais</b></>],
    ["39", <>com o <b style={{ color: C.white }}>ponto exato</b> já treinado</>],
    ["60", <>gabarito <b style={{ color: C.white }}>bateu com o oficial</b></>],
  ];
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 220, opacity: useSpring(0) }}>// O RAIO-X DAS 60 QUESTÕES</Mono>
      {linhas.map(([n, t], i) => {
        const s = pop(f, ats[i], fps);
        const top = 290 + i * 250;
        const destaque = i === 2;
        return (
          <div key={n} style={{ position: "absolute", left: 60, top, width: 960, height: 220, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", background: destaque ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 18, opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 130, color: destaque ? C.white : C.red, lineHeight: 1, width: 360 }}>{n}<span style={{ fontSize: 54, color: C.white }}>/60</span></div>
            <div style={{ flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1.15, color: destaque ? "rgba(255,255,255,.85)" : C.gray, textTransform: "uppercase" }}>{t}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, top: 1050, width: 960, fontFamily: MONO, fontSize: 22, lineHeight: 1.5, color: C.gray, opacity: pop(f, ats[2] + 10, fps) }}>Prova do Instituto Avalia (06/12) comparada às questões, simulados e fichas da plataforma criados antes da prova.</div>
      {ats.map((a, i) => <Sequence key={i} from={Math.max(0, a)} layout="none"><Audio src={staticFile(i === 2 ? "sfx/memes/impacto.mp3" : "sfx/memes/pop.mp3")} volume={0.45} /></Sequence>)}
    </AbsoluteFill>
  );
};

const NaoESorte: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(0);
  const itens: [string, string, string][] = [
    ["avalia", "🎯", "Banca Avalia · últimos editais de guarda"],
    ["fontes", "📚", "Fontes reais · lei seca"],
    ["locais", "📍", "História e leis locais da cidade"],
  ];
  return (
    <AbsoluteFill>
      <Title size={110} parts={[{ t: "Não é", br: true }, { t: "sorte.", hit: true }]} style={{ position: "absolute", left: 80, top: 220, width: 940, opacity: s, transform: `scale(${0.85 + s * 0.15})`, transformOrigin: "left" }} />
      <div style={{ position: "absolute", left: 60, top: 500, width: 960, display: "flex", flexDirection: "column", gap: 22 }}>
        {itens.map(([k, e, txt], i) => {
          const a = pop(f, wordAt(NARR, "x", k, 60 + i * 60) - 3, fps);
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 26, background: C.box, border: `3px solid ${C.red}`, borderRadius: 16, padding: "22px 30px", opacity: a, transform: `translateX(${(1 - a) * -80}px)` }}>
              <div style={{ fontSize: 70 }}>{e}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1.08, textTransform: "uppercase", color: C.white }}>{txt}</div>
            </div>
          );
        })}
      </div>
      {["avalia", "fontes", "locais"].map((k, i) => <Sequence key={k} from={Math.max(0, wordAt(NARR, "x", k, 60 + i * 60) - 3)} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(0);
  const g = pop(f, wordAt(NARR, "cta", "grupo", 50), fps);
  const tr = wordAt(NARR, "cta", "ranqueado", 150);
  const r = pop(f, tr - 8, fps);
  const bio = pop(f, wordAt(NARR, "cta", "Link", 280), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  const pos: [string, number][] = [["🥇 1º", 0.92], ["🥈 2º", 0.84], ["🥉 3º", 0.77]];
  return (
    <AbsoluteFill>
      <Title size={84} parts={[{ t: "Prova de guarda", br: true }, { t: "em Goiás?", hit: true }]} style={{ position: "absolute", left: 80, top: 200, width: 940, opacity: s }} />
      <div style={{ position: "absolute", left: 80, top: 410, width: 920, display: "flex", alignItems: "center", gap: 30, opacity: g, transform: `scale(${0.8 + g * 0.2})`, transformOrigin: "left" }}>
        <Img src={staticFile("trindade/grupo.png")} style={{ width: 190, height: 190, borderRadius: 95, border: `5px solid ${C.red}`, objectFit: "cover" }} />
        <div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#22B35E" }}>GRUPO GRATUITO · WHATSAPP</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1, textTransform: "uppercase", color: C.white, marginTop: 8 }}>Missão Polícias<br /><span style={{ color: C.red, fontStyle: "italic" }}>Municipais GO</span></div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 650, width: 920, background: C.box, border: "3px solid rgba(255,255,255,.18)", borderRadius: 18, padding: "20px 28px", opacity: r, transform: `translateY(${(1 - r) * 40}px)` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.red, letterSpacing: 1 }}>🏆 SIMULADO RANQUEADO · RANKING DO GRUPO</div>
        {pos.map(([l, w], i) => {
          const b = interpolate(f, [tr + i * 8, tr + 30 + i * 8], [0, w], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
              <div style={{ width: 120, fontFamily: FONT, fontWeight: 900, fontSize: 38, color: C.white }}>{l}</div>
              <div style={{ flex: 1, height: 34, borderRadius: 8, background: "rgba(255,255,255,.08)", overflow: "hidden" }}><div style={{ width: `${b * 100}%`, height: "100%", background: i === 0 ? C.red : "rgba(255,255,255,.35)" }} /></div>
            </div>
          );
        })}
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, marginTop: 14, textTransform: "uppercase" }}>E você, fica em qual? 👀</div>
      </div>
      <div style={{ position: "absolute", left: 140, top: 1060, width: 800, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>ENTRA · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const RaioXCaldasVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_RAIOX_CALDAS}
    narr={NARR}
    keys={KEYS}
    musica="trilha-raiox-caldas.wav"
    render={(id) => {
      switch (id) {
        case "h": return <Gancho />;
        case "q48": return <Q48 />;
        case "q31": return <Q31 />;
        case "n": return <Numeros />;
        case "x": return <NaoESorte />;
        case "cta": return <Cta />;
        default: return null;
      }
    }}
  />
);

export const CapaRaioXCaldas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// RAIO-X · GCM CALDAS NOVAS</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase", color: C.white }}>Olha o que <span style={{ color: C.red, fontStyle: "italic" }}>caiu na prova</span></div>
    <div style={{ position: "absolute", left: 80, top: 640, display: "flex", alignItems: "baseline" }}>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 300, color: C.red, lineHeight: 1 }}>16</span>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 110, color: C.white }}>/60</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 980, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.05, textTransform: "uppercase", color: C.white }}>questões <span style={{ color: C.red }}>praticamente iguais</span> às nossas</div>
  </AbsoluteFill>
);
