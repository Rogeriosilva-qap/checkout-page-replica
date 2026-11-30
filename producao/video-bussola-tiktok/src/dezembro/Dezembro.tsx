// TikTok "3 concursos policiais pra olhar AGORA em dezembro" (CTA: grupos no link da bio).
// Fatos (conferidos em 30/11/2026): PM SP DP-4/321/26 (Vunesp) 2.000 vagas, nível médio, inscrições até 22/12;
// PC PE (Cebraspe) 1.315 vagas, inscrições até 16/12; PC TO: Cebraspe contratado (DOE 16/11), 452 vagas previstas, edital anunciado.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-dezembro.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const fr = (id: string, extra = 12) => Math.ceil(NARR.cenas[id].duracao * 30) + 3 + extra;
export const SCENES_DEZEMBRO: Scene[] = [
  { id: "gancho", frames: fr("d1", 12), voz: "d1" },
  { id: "pmsp", frames: fr("d2", 14), voz: "d2" },
  { id: "pcpe", frames: fr("d3", 14), voz: "d3" },
  { id: "pcto", frames: fr("d4", 14), voz: "d4" },
  { id: "marca", frames: fr("d5", 14), voz: "d5" },
  { id: "cta", frames: fr("d6", 75), voz: "d6" },
];
export const TOTAL_DEZEMBRO = total(SCENES_DEZEMBRO);
const KEYS = ["três", "agora", "vinte", "dezembro", "dezesseis", "cebraspe", "contratado", "marca", "bio"];

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 6) * 0.015;
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 100, top: 250 }}>// RADAR DE DEZEMBRO</Mono>
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 340, letterSpacing: -12, color: C.red, lineHeight: 1, transform: `scale(${pulse})`, textShadow: "0 0 80px rgba(227,25,43,.45)" }}>3</div>
      <Title size={84} delay={4} parts={[{ t: "CONCURSOS", br: true }, { t: "POLICIAIS PRA", br: true }, { t: "OLHAR" }, { t: "AGORA", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: 680, textAlign: "center" }} />
    </AbsoluteFill>
  );
};

type Dados = { n: string; sigla: string; nome: string; vagas: number; vagasTxt: string; chips: string[]; selo: string; seloCor: string; voz: string; at: string };
const Concurso: React.FC<{ d: Dados }> = ({ d }) => {
  const f = useCurrentFrame();
  const s = useSpring(2);
  const vt = wordAt(NARR, d.voz, d.at, 40) - 4;
  const n = Math.round(interpolate(f, [vt, vt + 22], [0, d.vagas], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const selo = useSpring(Math.max(10, vt + 30));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 100, top: 240, display: "flex", alignItems: "center", gap: 18, opacity: s }}>
        <span style={{ width: 70, height: 70, borderRadius: 12, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.white }}>{d.n}</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray }}>{d.nome}</span>
      </div>
      <div style={{ position: "absolute", left: 100, top: 340, fontFamily: FONT, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: C.white, lineHeight: 1, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>{d.sigla}</div>
      <div style={{ position: "absolute", left: 100, top: 520, fontFamily: MONO, fontWeight: 700, fontSize: 170, letterSpacing: -6, color: C.red, lineHeight: 1 }}>{n.toLocaleString("pt-BR")}</div>
      <div style={{ position: "absolute", left: 100, top: 700, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white }}>{d.vagasTxt}</div>
      <div style={{ position: "absolute", left: 100, right: 150, top: 800, display: "flex", flexWrap: "wrap", gap: 14 }}>
        {d.chips.map((c, i) => {
          const a = interpolate(f, [vt + 10 + i * 5, vt + 18 + i * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <span key={c} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.white, border: `3px solid ${C.red}`, borderRadius: 8, padding: "10px 18px", opacity: a }}>{c}</span>;
        })}
      </div>
      <div style={{ position: "absolute", left: 100, top: 960, opacity: selo, transform: `scale(${0.8 + selo * 0.2}) rotate(-2deg)`, transformOrigin: "left center" }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: d.seloCor === "red" ? C.white : "#111", background: d.seloCor === "red" ? C.red : "#F2C94C", padding: "12px 26px", borderRadius: 10, boxShadow: "0 10px 40px rgba(0,0,0,.4)" }}>{d.selo}</span>
      </div>
    </AbsoluteFill>
  );
};

const Marca: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: { damping: 10, stiffness: 220, mass: 0.6 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 220, transform: `scale(${s})` }}>👥</div>
      <Title size={100} delay={4} parts={[{ t: "MARCA QUEM", br: true }, { t: "VAI PRESTAR", hit: true, br: true }, { t: "COM VOCÊ" }]} style={{ position: "absolute", left: 0, width: 1080, top: 640, textAlign: "center" }} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = Math.min(frames - 50, wordAt(NARR, "d6", "link", 40) - 6);
  const s = spring({ frame: f - at, fps, config: { damping: 200, stiffness: 300 } });
  const bob = f > at ? Math.sin((f - at) / 5) * 14 : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${bob}px)` }}>
        <svg width={150} height={170} viewBox="0 0 150 170"><path d="M75 6 L140 80 H100 V164 H50 V80 H10 Z" fill={C.red} /></svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 100, letterSpacing: -4, color: C.white, marginTop: 10 }}>LINK NA <span style={{ color: C.red, fontStyle: "italic" }}>BIO</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 620, display: "flex", justifyContent: "center", opacity: useSpring(0) }}><Selo size={150} /></div>
      <Title size={76} delay={4} parts={[{ t: "GRUPOS DE ESTUDO", br: true }, { t: "GRATUITOS", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: 800, textAlign: "center" }} />
      <Mono size={28} color={C.white} style={{ position: "absolute", left: 0, width: 1080, top: 990, textAlign: "center", opacity: useSpring(10) }}>PM SP · PC TO · PMGO · PCMG · GCM GOIÂNIA</Mono>
      <div style={{ position: "absolute", left: 80, top: 1440, width: 860, textAlign: "center", fontFamily: MONO, fontSize: 19, color: C.gray, lineHeight: 1.45 }}>
        Informações de 30/11/2026: confira prazos nos editais e nos sites da Vunesp e do Cebraspe.<br />Conteúdo educativo, sem vínculo com as corporações ou bancas.
      </div>
    </AbsoluteFill>
  );
};

const D: Record<string, Dados> = {
  pmsp: { n: "1", sigla: "PM SP", nome: "ALUNO-SOLDADO · VUNESP", vagas: 2000, vagasTxt: "VAGAS · NÍVEL MÉDIO", chips: ["EDITAL ABERTO", "VUNESP"], selo: "INSCRIÇÕES ATÉ 22/12", seloCor: "red", voz: "d2", at: "duas" },
  pcpe: { n: "2", sigla: "PC PE", nome: "AGENTE · ESCRIVÃO · DELEGADO", vagas: 1315, vagasTxt: "VAGAS", chips: ["EDITAL ABERTO", "CEBRASPE"], selo: "INSCRIÇÕES ATÉ 16/12", seloCor: "red", voz: "d3", at: "mil" },
  pcto: { n: "3", sigla: "PC TO", nome: "DELEGADO · INVESTIGADOR · PERITO", vagas: 452, vagasTxt: "VAGAS PREVISTAS", chips: ["CEBRASPE CONTRATADO"], selo: "EDITAL ANUNCIADO", seloCor: "yellow", voz: "d4", at: "452" },
};

export const DezembroVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_DEZEMBRO}
    narr={NARR}
    keys={KEYS}
    musica="trilha-dezembro.wav"
    render={(id, frames) => {
      switch (id) {
        case "gancho": return <Gancho />;
        case "pmsp": case "pcpe": case "pcto": return <Concurso d={D[id]} />;
        case "marca": return <Marca />;
        default: return <Cta frames={frames} />;
      }
    }}
  />
);
