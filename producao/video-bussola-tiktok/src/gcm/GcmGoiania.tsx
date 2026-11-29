// "Concurso em 1 minuto" · Ep. 01: GCM Goiânia (20+ anos sem concurso, comissão formada, 700 vagas previstas).
// Fontes: notícias de 2026 (comissão em 01/09/2026; previsão 200 imediatas + 500 CR); último concurso em 2005.
// STF, ADPF 995 (ago/2023): guardas municipais integram o Sistema de Segurança Pública.
// Três chamadas: "ig" (comenta GCM / ManyChat), "bio" (link na bio) e "ad" (botão do anúncio).
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-gcm.json";
import { C, FONT, MONO } from "../theme";
import { Mono, TermBox, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
export type CtaGcm = "ig" | "bio" | "ad";
const VOZ_CTA: Record<CtaGcm, string> = { ig: "a6", bio: "a6b", ad: "a6c" };
const fr = (id: string, extra = 12) => Math.ceil(NARR.cenas[id].duracao * 30) + 3 + extra;
export const scenesGcm = (cta: CtaGcm): Scene[] => [
  { id: "gancho", frames: fr("a1", 14), voz: "a1" },
  { id: "linha", frames: fr("a2", 14), voz: "a2" },
  { id: "vagas", frames: fr("a3", 16), voz: "a3" },
  { id: "falta", frames: fr("a4", 8), voz: "a4" },
  { id: "base", frames: fr("a5", 18), voz: "a5" },
  { id: "cta", frames: fr(VOZ_CTA[cta], 75), voz: VOZ_CTA[cta] },
];
export const totalGcm = (cta: CtaGcm) => total(scenesGcm(cta));
const KEYS = ["vinte", "2005", "comissão", "setecentas", "duzentas", "quinhentas", "edital", "estatuto", "gcm", "bio", "botão"];

const Serie: React.FC = () => (
  <div style={{ position: "absolute", left: 100, top: 240, display: "flex", gap: 12, alignItems: "center", opacity: useSpring(0) }}>
    <span style={{ background: C.red, color: C.white, fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: "6px 12px", borderRadius: 4 }}>CONCURSO EM 1 MINUTO</span>
    <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.gray }}>EP. 01</span>
  </div>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 6) * 0.015;
  return (
    <AbsoluteFill>
      <Serie />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 300, letterSpacing: -14, color: C.red, lineHeight: 1, transform: `scale(${pulse})`, textShadow: "0 0 80px rgba(227,25,43,.45)" }}>20+</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 96, letterSpacing: -3, color: C.white, lineHeight: 1 }}>ANOS SEM<br />CONCURSO</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", opacity: useSpring(10) }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.white, border: `4px solid ${C.red}`, borderRadius: 10, padding: "12px 26px" }}>GCM GOIÂNIA</span>
      </div>
    </AbsoluteFill>
  );
};

const Linha: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [6, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const com = useSpring(wordAt(NARR, "a2", "comissão", 80) - 4);
  return (
    <AbsoluteFill>
      <Serie />
      <Title size={84} parts={[{ t: "A LINHA DO", br: true }, { t: "TEMPO", hit: true }]} style={{ position: "absolute", left: 100, top: 320 }} />
      <div style={{ position: "absolute", left: 120, right: 160, top: 650, height: 10, background: "#2a2a32", borderRadius: 5 }}>
        <div style={{ width: `${w * 100}%`, height: "100%", background: C.red, borderRadius: 5 }} />
      </div>
      {[["2005", "último concurso", 0, 0], ["2026", "comissão formada", 1, com]].map(([ano, txt, pos, op]) => (
        <div key={ano as string} style={{ position: "absolute", top: 600, left: pos ? undefined : 90, right: pos ? 130 : undefined, textAlign: pos ? "right" : "left", opacity: pos ? (op as number) : 1 }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: pos ? C.red : C.white, border: `6px solid ${C.bg}`, marginLeft: pos ? "auto" : 6 }} />
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 64, color: C.white, marginTop: 18 }}>{ano}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: pos ? C.red : C.gray }}>{txt}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Vagas: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [4, 30], [0, 700], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const a = interpolate(f, [wordAt(NARR, "a3", "duzentas", 70) - 4, wordAt(NARR, "a3", "duzentas", 70) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = interpolate(f, [wordAt(NARR, "a3", "quinhentas", 100) - 4, wordAt(NARR, "a3", "quinhentas", 100) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Serie />
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 230, color: C.white, letterSpacing: -8, lineHeight: 1 }}>{n}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 570, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, color: C.white }}>VAGAS <span style={{ color: C.red, fontStyle: "italic" }}>PREVISTAS</span></div>
      <div style={{ position: "absolute", left: 100, right: 160, top: 720, height: 90, display: "flex", borderRadius: 10, overflow: "hidden", background: "#1f1f26" }}>
        <div style={{ width: `${(200 / 700) * 100 * a}%`, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.white }}>{a > 0.6 ? "200" : ""}</div>
        <div style={{ width: `${(500 / 700) * 100 * b}%`, background: "#5b5b66", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.white }}>{b > 0.6 ? "500" : ""}</div>
      </div>
      <div style={{ position: "absolute", left: 100, right: 160, top: 830, display: "flex", justifyContent: "space-between", fontFamily: FONT, fontWeight: 800, fontSize: 32 }}>
        <span style={{ color: C.red, opacity: a }}>imediatas</span><span style={{ color: C.gray, opacity: b }}>cadastro reserva</span>
      </div>
      <Mono size={22} color={C.gray} style={{ position: "absolute", left: 100, right: 160, top: 950 }}>previsão divulgada · confirmação só no edital</Mono>
    </AbsoluteFill>
  );
};

const Falta: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Serie />
      <div style={{ position: "absolute", left: 100, right: 160, top: 340 }}>
        {["EDITAL", "BANCA"].map((t, i) => {
          const s = interpolate(f, [2 + i * 6, 10 + i * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <TermBox key={t} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 34px", marginBottom: 20, opacity: s }}>
              <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: C.white }}>{t}</span>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.gray }}>AINDA NÃO</span>
            </TermBox>
          );
        })}
      </div>
      <Title size={92} delay={wordAt(NARR, "a4", "mas", 50)} parts={[{ t: "MAS DÁ PRA", br: true }, { t: "COMEÇAR", hit: true }]} style={{ position: "absolute", left: 100, top: 720 }} />
    </AbsoluteFill>
  );
};

const BASE: [string, string, string][] = [["Estatuto Geral das Guardas", "Lei 13.022/2014", "estatuto"], ["Constituição", "art. 144 · direitos fundamentais", "constituição"], ["Direito Administrativo", "atos, poderes, agentes públicos", "direito"], ["Português", "interpretação de texto", "português"]];
const Base: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 100, top: 240 }}>// A BASE QUE SEMPRE CAI</Mono>
      <div style={{ position: "absolute", left: 100, right: 150, top: 310 }}>
        {BASE.map(([t, s, w], i) => {
          const at = wordAt(NARR, "a5", w, 10 + i * 25) - 4;
          const a = interpolate(f, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={t} style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 20, opacity: a, transform: `translateX(${(1 - a) * -30}px)` }}>
              <div style={{ width: 62, height: 62, flex: "none", borderRadius: 8, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.white }}>{i + 1}</div>
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white, lineHeight: 1.05, letterSpacing: -1 }}>{t}</div>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.gray, marginTop: 4 }}>{s}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 100, right: 150, top: 1000, padding: "18px 22px", border: `2px dashed ${C.red}`, borderRadius: 10, opacity: interpolate(f, [70, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.red }}>🔥 ASSUNTO QUENTE</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.white, lineHeight: 1.25, marginTop: 4 }}>STF (ADPF 995, 2023): guardas municipais integram o Sistema de Segurança Pública</div>
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ frames: number; cta: CtaGcm }> = ({ frames, cta }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const voz = VOZ_CTA[cta];
  const at = Math.min(frames - 50, cta === "ig" ? wordAt(NARR, voz, "comenta", 2) : cta === "bio" ? wordAt(NARR, voz, "link", 50) - 6 : wordAt(NARR, voz, "toque", 2));
  const s = spring({ frame: f - at, fps, config: { damping: 200, stiffness: 300 } });
  const pulse = f > at + 8 ? 1 + Math.sin(((f - at) / fps) * Math.PI * 3.2) * 0.035 : 1;
  const bob = f > at ? Math.sin((f - at) / 5) * 14 : 0;
  const btn = cta === "ig" ? "COMENTE “GCM”" : "ENTRAR NO GRUPO";
  return (
    <AbsoluteFill>
      {cta === "bio" ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${bob}px)` }}>
          <svg width={150} height={170} viewBox="0 0 150 170"><path d="M75 6 L140 80 H100 V164 H50 V80 H10 Z" fill={C.red} /></svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 100, letterSpacing: -4, color: C.white, marginTop: 10 }}>LINK NA <span style={{ color: C.red, fontStyle: "italic" }}>BIO</span></div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, width: 1080, top: cta === "bio" ? 620 : 220, display: "flex", justifyContent: "center", opacity: useSpring(0) }}><Selo size={cta === "bio" ? 150 : 180} /></div>
      <Title size={cta === "bio" ? 76 : 92} delay={4} parts={[{ t: "MISSÃO", br: true }, { t: "GCM GOIÂNIA", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: cta === "bio" ? 800 : 440, textAlign: "center" }} />
      {cta !== "bio" ? (
        <div style={{ position: "absolute", left: 80, top: 700, width: 860, height: 130, background: C.red, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 66, letterSpacing: -1.5, color: C.white, opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${pulse})`, boxShadow: `0 0 ${30 + (pulse - 1) * 800}px rgba(227,25,43,.55)` }}>{btn}</div>
      ) : null}
      <Mono size={30} color={C.white} style={{ position: "absolute", left: 0, width: 1080, top: cta === "bio" ? 990 : 870, textAlign: "center", opacity: useSpring(10) }}>grupo de estudos gratuito no WhatsApp</Mono>
      <div style={{ position: "absolute", left: 80, top: 1440, width: 860, textAlign: "center", fontFamily: MONO, fontSize: 19, color: C.gray, lineHeight: 1.45 }}>
        Sem edital publicado. Vagas: previsão divulgada, a confirmar no edital.<br />Conteúdo educativo, sem vínculo com a Prefeitura de Goiânia, a GCM ou bancas.
      </div>
    </AbsoluteFill>
  );
};

const GcmVideo: React.FC<{ cta: CtaGcm }> = ({ cta }) => (
  <ShortVideo
    scenes={scenesGcm(cta)}
    narr={NARR}
    keys={KEYS}
    musica="trilha-gcm.wav"
    render={(id, frames) => {
      switch (id) {
        case "gancho": return <Gancho />;
        case "linha": return <Linha />;
        case "vagas": return <Vagas />;
        case "falta": return <Falta />;
        case "base": return <Base />;
        default: return <Cta frames={frames} cta={cta} />;
      }
    }}
  />
);
export const GcmIg: React.FC = () => <GcmVideo cta="ig" />;
export const GcmBio: React.FC = () => <GcmVideo cta="bio" />;
export const GcmAd: React.FC = () => <GcmVideo cta="ad" />;
