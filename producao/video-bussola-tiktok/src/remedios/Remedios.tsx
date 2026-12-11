// Macetes dos 5 remédios constitucionais (CF, art. 5º): HC LXVIII, MS LXIX, MI LXXI, HD LXXII, AP LXXIII.
// Pegadinhas: HD só para informações da própria pessoa; ação popular só por cidadão (Súmula 365 STF: PJ não pode). Paleta do perfil.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-remedios.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
export const SCENES_REMEDIOS: Scene[] = [
  { id: "h", frames: 130, voz: "h" },
  { id: "hc", frames: 165, voz: "hc" },
  { id: "hd", frames: 210, voz: "hd" },
  { id: "mi", frames: 200, voz: "mi" },
  { id: "ap", frames: 225, voz: "ap" },
  { id: "ms", frames: 235, voz: "ms" },
  { id: "pg", frames: 265, voz: "pg" },
  { id: "fim", frames: 185, voz: "fim" },
];
export const TOTAL_REMEDIOS = total(SCENES_REMEDIOS);
const KEYS = ["remedios", "macete", "corpo", "prisao", "liberdade", "dados", "voce", "corrigir", "falta", "lei", "norma", "povo", "cidadao", "patrimonio", "sobra", "liquido", "certo", "pegadinha", "errado", "empresa", "salva", "bio"];

const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });

type R = { sigla: string; nome: string; inciso: string; emoji: string };
const RS: R[] = [
  { sigla: "HC", nome: "Habeas corpus", inciso: "LXVIII", emoji: "🚶" },
  { sigla: "HD", nome: "Habeas data", inciso: "LXXII", emoji: "🗂️" },
  { sigla: "MI", nome: "Mandado de injunção", inciso: "LXXI", emoji: "📜" },
  { sigla: "AP", nome: "Ação popular", inciso: "LXXIII", emoji: "🏛️" },
  { sigla: "MS", nome: "Mandado de segurança", inciso: "LXIX", emoji: "🛡️" },
];
const MACETE: Record<string, string> = { HC: "CORPO livre", HD: "DADOS sobre VOCÊ", MI: "FALTA a LEI", AP: "POVO defende o que é de todos", MS: "o que SOBRA" };

const Pilula: React.FC<{ r: R; s: number; on?: boolean; size?: number }> = ({ r, s, on, size = 1 }) => (
  <div style={{ width: 170 * size, height: 84 * size, borderRadius: 42 * size, display: "flex", overflow: "hidden", border: `3px solid ${on ? C.red : "rgba(255,255,255,.25)"}`, opacity: s, transform: `scale(${0.6 + s * 0.4})` }}>
    <div style={{ flex: 1, background: on ? C.red : C.box, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40 * size, color: C.white }}>{r.sigla}</div>
    <div style={{ flex: 1, background: "#F7F5F0" }} />
  </div>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = pop(f, wordAt(NARR, "h", "macete", 45), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 230, opacity: useSpring(0) }}>// CF · ART. 5º · CAI EM TODA PROVA</Mono>
      <Title size={98} parts={[{ t: "5 remédios", br: true }, { t: "constitucionais", hit: true }]} style={{ position: "absolute", left: 80, top: 300, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 640, width: 960, display: "flex", flexWrap: "nowrap", gap: 12 }}>
        {RS.map((r, i) => <Pilula key={r.sigla} r={r} s={pop(f, 8 + i * 6, fps)} on={i % 2 === 0} />)}
      </div>
      <div style={{ position: "absolute", left: 80, top: 880, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 64, textTransform: "uppercase", color: C.white, opacity: m, transform: `translateY(${(1 - m) * 30}px)` }}>1 macete pra <span style={{ color: C.red, fontStyle: "italic" }}>cada</span> 💊</div>
    </AbsoluteFill>
  );
};

const Remedio: React.FC<{ i: number; voz: string; chave: string; linhas: [string, string][] }> = ({ i, voz, chave, linhas }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = RS[i];
  const s = useSpring(0);
  const mc = pop(f, wordAt(NARR, voz, chave, 30) - 3, fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 210, opacity: s }}>{`// ${i + 1}/5 · ART. 5º, ${r.inciso}`}</Mono>
      <div style={{ position: "absolute", left: 80, top: 270, display: "flex", alignItems: "center", gap: 30, opacity: s }}>
        <Pilula r={r} s={1} on size={1.15} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, letterSpacing: -2, textTransform: "uppercase", color: C.white, lineHeight: 0.95, width: 680 }}>{r.nome}</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 470, width: 920, background: C.red, borderRadius: 18, padding: "26px 34px", display: "flex", alignItems: "center", gap: 26, opacity: mc, transform: `scale(${0.75 + mc * 0.25}) rotate(${(1 - mc) * -4}deg)`, boxShadow: "0 0 60px rgba(227,25,43,.45)" }}>
        <div style={{ fontSize: 110 }}>{r.emoji}</div>
        <div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,.8)", letterSpacing: 2 }}>MACETE</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 62, lineHeight: 1, textTransform: "uppercase", color: C.white }}>{MACETE[r.sigla]}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 760, width: 920, display: "flex", flexDirection: "column", gap: 18 }}>
        {linhas.map(([k, t]) => {
          const ls = pop(f, wordAt(NARR, voz, k, 60) - 2, fps);
          return <div key={t} style={{ display: "flex", gap: 18, alignItems: "baseline", fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: C.white, opacity: ls, transform: `translateX(${(1 - ls) * -40}px)` }}><span style={{ color: C.red, fontFamily: MONO }}>▸</span><span>{t}</span></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Pegadinha: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useSpring(0);
  const card = (at1: number, at2: number, top: number, errado: string, certo: string) => {
    const a = pop(f, at1, fps);
    const b = pop(f, at2, fps);
    return (
      <div style={{ position: "absolute", left: 80, top, width: 920, background: C.box, border: "3px solid rgba(255,255,255,.15)", borderRadius: 16, padding: "22px 30px", opacity: a }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.white, lineHeight: 1.2 }}><span style={{ color: C.red }}>✗ </span><span style={{ textDecoration: b > 0.5 ? `line-through ${C.red} 5px` : "none" }}>{errado}</span></div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white, marginTop: 12, opacity: b, transform: `translateY(${(1 - b) * 16}px)` }}><span style={{ color: "#22B35E" }}>✓ </span>{certo}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 230, opacity: t, transform: `scale(${0.8 + t * 0.2})`, transformOrigin: "left", fontFamily: FONT, fontWeight: 900, fontSize: 100, textTransform: "uppercase", color: C.white }}>⚠️ <span style={{ color: C.red, fontStyle: "italic" }}>Pegadinha</span></div>
      {card(wordAt(NARR, "pg", "hábeas", 28), wordAt(NARR, "pg", "Errado", 98), 430, "HD pra pegar dado de OUTRA pessoa", "HD é só sobre VOCÊ")}
      {card(wordAt(NARR, "pg", "ação", 160), wordAt(NARR, "pg", "só", 220), 800, "Empresa propõe ação popular", "Só o CIDADÃO")}
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bio = pop(f, wordAt(NARR, "fim", "link", 110), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200, opacity: useSpring(0) }}>// RESUMO · SALVA PRA REVISAR 📌</Mono>
      <div style={{ position: "absolute", left: 80, top: 260, width: 920, display: "flex", flexDirection: "column", gap: 14 }}>
        {RS.map((r, i) => {
          const s = pop(f, 4 + i * 6, fps);
          return (
            <div key={r.sigla} style={{ display: "flex", alignItems: "center", gap: 22, background: C.box, border: `3px solid ${C.red}`, borderRadius: 12, padding: "14px 22px", opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>
              <div style={{ width: 92, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.red }}>{r.sigla}</div>
              <div style={{ fontSize: 48 }}>{r.emoji}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, textTransform: "uppercase", color: C.white }}>{MACETE[r.sigla]}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 140, top: 900, width: 800, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>QUESTÕES · LINK NA BIO 👆</div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1060, display: "flex", justifyContent: "center", opacity: bio }}><Selo size={110} /></div>
    </AbsoluteFill>
  );
};

export const RemediosVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_REMEDIOS}
    narr={NARR}
    keys={KEYS}
    musica="trilha-remedios.wav"
    render={(id) => {
      switch (id) {
        case "h": return <Gancho />;
        case "hc": return <Remedio i={0} voz="hc" chave="pensa" linhas={[["Prisão", "Prisão ou ameaça de prisão"], ["liberdade", "Liberdade de ir e vir (locomoção)"]]} />;
        case "hd": return <Remedio i={1} voz="hd" chave="dados" linhas={[["conhecer", "Conhecer ou corrigir dados seus"], ["banco", "Em banco de dados do governo ou de caráter público"]]} />;
        case "mi": return <Remedio i={2} voz="mi" chave="falta" linhas={[["garante", "A CF garante o direito…"], ["norma", "…mas falta a norma que regulamenta"]]} />;
        case "ap": return <Remedio i={3} voz="ap" chave="povo" linhas={[["Qualquer", "Qualquer cidadão propõe"], ["patrimônio", "Anula ato lesivo: patrimônio público, moralidade, meio ambiente"]]} />;
        case "ms": return <Remedio i={4} voz="ms" chave="sobra" linhas={[["líquido", "Direito líquido e certo"], ["cabe", "Não cabe HC nem HD? → MS"]]} />;
        case "pg": return <Pegadinha />;
        case "fim": return <Fim />;
        default: return null;
      }
    }}
  />
);

export const CapaRemedios: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// MACETES · CF ART. 5º</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase", color: C.white }}>Remédios <span style={{ color: C.red, fontStyle: "italic" }}>constitucionais</span></div>
    <div style={{ position: "absolute", left: 80, top: 640, fontFamily: FONT, fontWeight: 900, fontSize: 60, textTransform: "uppercase", color: C.white }}>Nunca mais <span style={{ color: C.red }}>confunda</span> 💊</div>
    <div style={{ position: "absolute", left: 80, top: 780, width: 920, display: "flex", flexDirection: "column", gap: 16 }}>
      {RS.map((r) => (
        <div key={r.sigla} style={{ display: "flex", alignItems: "center", gap: 22, background: C.box, border: `3px solid ${C.red}`, borderRadius: 12, padding: "14px 22px" }}>
          <div style={{ width: 92, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.red }}>{r.sigla}</div>
          <div style={{ fontSize: 48 }}>{r.emoji}</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, textTransform: "uppercase", color: C.white }}>{MACETE[r.sigla]}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
