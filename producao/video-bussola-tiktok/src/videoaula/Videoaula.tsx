// Reels/TikTok "Você assiste videoaula e depois não consegue resolver nenhuma questão?"
// Caso real (sem nome) de aluno na reta final da GCM de Caldas Novas. Textos de tela com no máximo 6 palavras,
// trocando a cada 2–3 s no ritmo da fala; emojis e efeitos sonoros originais discretos. CTA: salvar e seguir.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-videoaula.json";
import { C, FONT, MONO } from "../theme";
import { Mono } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const VERDE = "#2FBF71";
const fr = (id: string, extra = 10) => Math.ceil(NARR.cenas[id].duracao * 30) + 3 + extra;
/** gancho "a" = "Assistiu 2h de aula e errou tudo?"; gancho "b" = "Você entende a aula… e trava na questão?" */
export type GanchoVideoaula = "a" | "b";
export const scenesVideoaula = (g: GanchoVideoaula): Scene[] => [
  g === "a" ? { id: "gancho", frames: fr("v1", 12), voz: "v1" } : { id: "ganchoB", frames: fr("v1b", 12), voz: "v1b" },
  { id: "aluno", frames: fr("v2", 10), voz: "v2" },
  { id: "metodo", frames: fr("v3", 10), voz: "v3" },
  { id: "ilusao", frames: fr("v4", 10), voz: "v4" },
  { id: "prova", frames: fr("v5", 12), voz: "v5" },
  { id: "passos", frames: fr("v6", 24), voz: "v6" },
  { id: "cta", frames: fr("v7", 70), voz: "v7" },
];
export const SCENES_VIDEOAULA = scenesVideoaula("a");
export const TOTAL_VIDEOAULA = total(SCENES_VIDEOAULA);
export const TOTAL_VIDEOAULA_B = total(scenesVideoaula("b"));

const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.35, dur = 45 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);

/** uma "tela": emoji grande + frase curta, com entrada rápida; partes entre *asteriscos* ficam em vermelho */
type Beat = { at: number; emoji: string; txt: string; cor?: string; sfx?: string };
const Tela: React.FC<{ b: Beat; local: number }> = ({ b, local }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: local, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const partes = b.txt.split("*");
  const flutua = Math.sin(local / 8) * 10;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420 + flutua, textAlign: "center", fontSize: 230, lineHeight: 1, transform: `scale(${0.4 + s * 0.6}) rotate(${(1 - s) * -20}deg)`, filter: "drop-shadow(0 14px 30px rgba(0,0,0,.5))" }}>{b.emoji}</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 730, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.0, letterSpacing: -3.5, textTransform: "uppercase", color: C.white, opacity: s, transform: `translateY(${(1 - s) * 40}px) scale(${0.92 + s * 0.08})`, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>
        {partes.map((p, i) => <span key={i} style={i % 2 ? { color: b.cor ?? C.red, fontStyle: "italic" } : undefined}>{p}</span>)}
      </div>
    </AbsoluteFill>
  );
};
/** troca de tela conforme o tempo da fala */
const Beats: React.FC<{ beats: Beat[] }> = ({ beats }) => {
  const f = useCurrentFrame();
  let i = 0;
  beats.forEach((b, k) => { if (f >= b.at) i = k; });
  const b = beats[i];
  return (
    <>
      <Tela key={i} b={b} local={f - b.at} />
      {beats.map((x, k) => (k > 0 ? <Sfx key={k} nome={x.sfx ?? "whoosh"} at={x.at} vol={x.sfx ? 0.35 : 0.25} dur={30} /> : null))}
    </>
  );
};
const w = (voz: string, palavra: string, fb: number, d = -3) => Math.max(0, wordAt(NARR, voz, palavra, fb) + d);

/** player de vídeo com 2h de aula (gancho) */
const Player: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 40], [0.05, 1], { extrapolateRight: "clamp" });
  const t = Math.floor(p * 7200);
  const hh = String(Math.floor(t / 3600)).padStart(2, "0"), mm = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 1060, background: "#16161B", border: `2px solid ${C.border}`, borderRadius: 16, padding: "18px 22px" }}>
      <div style={{ height: 12, background: "#2a2a32", borderRadius: 6, overflow: "hidden" }}><div style={{ width: `${p * 100}%`, height: "100%", background: C.red }} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.white }}><span>▶ {hh}:{mm}</span><span style={{ color: C.gray }}>02:00:00</span></div>
    </div>
  );
};

const GanchoB: React.FC = () => (
  <Beats beats={[
    { at: 0, emoji: "😌", txt: "Você *entende* a aula…", cor: "#2FBF71" },
    { at: w("v1b", "trava", 40), emoji: "😰", txt: "e *trava* na questão?", sfx: "erro" },
  ]} />
);

const Gancho: React.FC = () => (
  <AbsoluteFill>
    <Beats beats={[
      { at: 0, emoji: "📺", txt: "2 horas *de aula*…" },
      { at: w("v1", "errou", 30), emoji: "😩", txt: "e *errou tudo?*", sfx: "erro" },
    ]} />
    <Player />
  </AbsoluteFill>
);

const Aluno: React.FC = () => {
  const f = useCurrentFrame();
  const at = w("v2", "assisto", 120);
  const s = spring({ frame: f - at, fps: 30, config: { damping: 14, stiffness: 240 } });
  return (
    <AbsoluteFill>
      {f < at ? (
        <Beats beats={[{ at: 0, emoji: "🎯", txt: "Reta final · *GCM*" }, { at: w("v2", "caldas", 60), emoji: "📍", txt: "*Caldas Novas*" }]} />
      ) : (
        <AbsoluteFill>
          <Mono size={28} color={C.gray} style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center" }}>MENSAGEM DE UM ALUNO</Mono>
          <div style={{ position: "absolute", left: 110, right: 150, top: 550, background: "#1f2c34", borderRadius: "28px 28px 28px 6px", padding: "34px 38px", opacity: s, transform: `scale(${0.8 + s * 0.2})`, transformOrigin: "left bottom", boxShadow: "0 20px 50px rgba(0,0,0,.45)" }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 72, lineHeight: 1.1, color: C.white }}>“Assisto, entendo…<br />e <span style={{ color: C.red }}>travo</span> na questão” 😰</div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: "#8fa3ad", marginTop: 16, textAlign: "right" }}>✓✓</div>
          </div>
          <Sfx nome="pop" at={at} vol={0.9} dur={20} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Metodo: React.FC = () => (
  <Beats beats={[
    { at: 0, emoji: "🙅‍♂️", txt: "Não é falta de *capacidade*" },
    { at: w("v3", "método", 50), emoji: "✅", txt: "É o *método*", cor: VERDE, sfx: "ding" },
  ]} />
);

const Ilusao: React.FC = () => (
  <Beats beats={[
    { at: 0, emoji: "📺", txt: "Videoaula = *aprender*", cor: VERDE },
    { at: w("v4", "revisar", 50), emoji: "❌", txt: "Não é *revisar*" },
    { at: w("v4", "assistindo", 75), emoji: "😌", txt: "Assistindo, parece *fácil*" },
    { at: w("v4", "ilusão", 110), emoji: "🫠", txt: "Ilusão de que *já sabe*" },
  ]} />
);

const Prova: React.FC = () => (
  <Beats beats={[
    { at: 0, emoji: "🚫", txt: "Na prova *ninguém assiste*" },
    { at: w("v5", "resolve", 40), emoji: "✍️", txt: "Você *resolve*", cor: VERDE, sfx: "boom" },
  ]} />
);

const PASSOS: [string, string, string, string][] = [
  ["1", "🎯", "Questões da banca", "um"],
  ["2", "📝", "Comentário → anota só o erro", "dois"],
  ["3", "⏩", "Aula só no erro, 1,5x", "três"],
];
const Passos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 74, letterSpacing: -2.5, color: C.white, textTransform: "uppercase" }}>Reta final: <span style={{ color: C.red, fontStyle: "italic" }}>faz assim</span> 👇</div>
      <div style={{ position: "absolute", left: 80, right: 120, top: 470 }}>
        {PASSOS.map(([n, e, t, pal], i) => {
          const at = w("v6", pal, 40 + i * 70);
          const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 240, mass: 0.6 } });
          const ativo = f >= at && (i === PASSOS.length - 1 || f < w("v6", PASSOS[i + 1][3], 40 + (i + 1) * 70));
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 26, padding: "28px 30px", marginBottom: 24, borderRadius: 18, background: ativo ? "rgba(47,191,113,.12)" : C.box, border: `3px solid ${ativo ? VERDE : C.border}`, opacity: s, transform: `translateX(${(1 - s) * -60}px) scale(${ativo ? 1.03 : 1})` }}>
              <div style={{ flex: "none", width: 100, height: 100, borderRadius: 18, background: ativo ? VERDE : C.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 58, color: ativo ? "#0b2414" : C.white }}>{n}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1.05, letterSpacing: -1.5, color: C.white }}>{t} <span>{e}</span></div>
            </div>
          );
        })}
      </div>
      {PASSOS.map(([n, , , pal], i) => <Sfx key={n} nome="ding" at={w("v6", pal, 40 + i * 70)} vol={0.3} dur={30} />)}
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const segue = w("v7", "segue", 50);
  const s1 = spring({ frame: f - 2, fps, config: { damping: 11, stiffness: 240, mass: 0.6 } });
  const s2 = spring({ frame: f - segue, fps, config: { damping: 200, stiffness: 300 } });
  const pulse = f > segue + 8 ? 1 + Math.sin((f - segue) / 5) * 0.03 : 1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 200, transform: `scale(${s1}) rotate(${(1 - s1) * -25}deg)` }}>🔖</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 570, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: -3.5, color: C.white, textTransform: "uppercase", opacity: s1 }}>Salva pra <span style={{ color: C.red, fontStyle: "italic" }}>não esquecer</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 840, display: "flex", justifyContent: "center", opacity: s2 }}><Selo size={130} /></div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1000, height: 120, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: -0.5, color: C.white, opacity: s2, transform: `translateY(${(1 - s2) * 30}px) scale(${pulse})`, boxShadow: "0 0 40px rgba(227,25,43,.5)" }}>SEGUE A OPERAÇÃO APROVAÇÃO 👉</div>
      <Sfx nome="pop" at={2} vol={0.9} dur={20} />
      <Sfx nome="whoosh" at={segue} vol={0.4} />
    </AbsoluteFill>
  );
};

export const VideoaulaVideo: React.FC<{ gancho?: GanchoVideoaula }> = ({ gancho = "a" }) => (
  <ShortVideo
    scenes={scenesVideoaula(gancho)}
    narr={NARR}
    keys={[]}
    legenda={false}
    musica={gancho === "a" ? "trilha-videoaula.wav" : "trilha-videoaula-b.wav"}
    render={(id) => {
      switch (id) {
        case "gancho": return <Gancho />;
        case "ganchoB": return <GanchoB />;
        case "aluno": return <Aluno />;
        case "metodo": return <Metodo />;
        case "ilusao": return <Ilusao />;
        case "prova": return <Prova />;
        case "passos": return <Passos />;
        default: return <Cta />;
      }
    }}
  />
);

export const VideoaulaGanchoB: React.FC = () => <VideoaulaVideo gancho="b" />;
