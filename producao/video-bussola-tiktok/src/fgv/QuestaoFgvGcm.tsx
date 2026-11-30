// Questão inédita no estilo FGV para a GCM Goiânia (Lei 13.022/2014), com gabarito no vídeo e CTA "link na bio".
// Base legal conferida: art. 7º (0,4% até 50 mil; 0,3% de 50 mil a 500 mil; 0,2% acima de 500 mil),
// art. 13, I e II (corregedoria: efetivo > 50 ou uso de arma de fogo; ouvidoria: qualquer número de servidores),
// art. 15 (cargos em comissão providos por membros efetivos da carreira), art. 22, p. único (denominações consagradas).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-fgv-gcm.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const VERDE = "#2FBF71";
const TIMER = 150; // 5 s para pausar e responder
const FAAA_EXTRA = 88; // espaço para o som do meme (≈2,75 s) depois da fala do gancho
const fr = (id: string, extra = 12) => Math.ceil(NARR.cenas[id].duracao * 30) + 3 + extra;
export const SCENES_FGV_GCM: Scene[] = [
  { id: "gancho", frames: fr("f1", 10) + FAAA_EXTRA, voz: "f1" },
  { id: "questao", frames: fr("f2", 8), voz: "f2" },
  { id: "pausa", frames: fr("f3", 0) + TIMER, voz: "f3" },
  { id: "gabarito", frames: fr("f4", 6), voz: "f4" },
  { id: "explica", frames: fr("f5", 14), voz: "f5" },
  { id: "pegadinhas", frames: fr("f6", 20), voz: "f6" },
  { id: "cta", frames: fr("f7", 75), voz: "f7" },
];
export const TOTAL_FGV_GCM = total(SCENES_FGV_GCM);
const KEYS = ["fgv", "guarda", "correta", "comentários", "corregedoria", "fogo", "pegadinhas", "bio"];

/** efeito sonoro original (public/sfx/memes), tocado a partir do frame `at` da cena */
const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.6, dur = 90 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} />
  </Sequence>
);

/** emoji que "pula" na tela e flutua */
const Emoji: React.FC<{ e: string; at: number; x: number; y: number; size?: number; rot?: number }> = ({ e, at, x, y, size = 150, rot = -12 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const flutua = Math.sin((f - at) / 9) * 8;
  return f < at ? null : (
    <div style={{ position: "absolute", left: x, top: y + flutua, fontSize: size, lineHeight: 1, transform: `scale(${s}) rotate(${(1 - s) * rot * 3 + rot * 0.3}deg)`, filter: "drop-shadow(0 10px 25px rgba(0,0,0,.5))", zIndex: 30 }}>{e}</div>
  );
};

const ENUNCIADO = "Considerando a Lei nº 13.022/2014 (Estatuto Geral das Guardas Municipais) e a Guarda Civil Metropolitana de Goiânia, assinale a afirmativa correta.";
const ALTS: [string, string][] = [
  ["A", "Por ter mais de 500 mil habitantes, Goiânia pode ter guarda com efetivo de até 0,4% da população."],
  ["B", "A ouvidoria só é obrigatória nas guardas com mais de 50 servidores."],
  ["C", "Cargos em comissão podem ser ocupados por quem não é da carreira, se tiver experiência em segurança pública."],
  ["D", "O nome “Guarda Civil Metropolitana” é vedado, pois a lei exige “guarda municipal”."],
  ["E", "A corregedoria é obrigatória em toda guarda que utiliza arma de fogo, qualquer que seja o efetivo."],
];

const Etiqueta: React.FC = () => (
  <div style={{ position: "absolute", left: 90, top: 228, display: "flex", gap: 10, alignItems: "center" }}>
    <span style={{ background: C.red, color: C.white, fontFamily: MONO, fontWeight: 700, fontSize: 22, padding: "5px 10px", borderRadius: 4 }}>ESTILO FGV</span>
    <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.gray }}>QUESTÃO INÉDITA · GCM GOIÂNIA</span>
  </div>
);

/** cartão da questão; `estado`: "normal" | "gabarito" (E verde, demais apagadas) */
const Cartao: React.FC<{ entra?: boolean; estado?: "normal" | "gabarito"; destaque?: number }> = ({ entra = false, estado = "normal" }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 90, right: 130, top: 290 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.3, color: C.white, opacity: entra ? interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" }) : 1 }}>{ENUNCIADO}</div>
      <div style={{ marginTop: 22 }}>
        {ALTS.map(([l, t], i) => {
          const a = entra ? interpolate(f, [6 + i * 5, 14 + i * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
          const certa = l === "E";
          const gab = estado === "gabarito";
          const cor = gab ? (certa ? VERDE : "rgba(227,25,43,.55)") : C.border;
          return (
            <div key={l} style={{ display: "flex", gap: 16, alignItems: "flex-start", padding: "14px 18px", marginBottom: 11, borderRadius: 10, background: gab && certa ? "rgba(47,191,113,.12)" : C.box, border: `2px solid ${cor}`, opacity: a * (gab && !certa ? 0.5 : 1), transform: `translateX(${(1 - a) * -30}px) scale(${gab && certa ? 1.02 : 1})` }}>
              <span style={{ flex: "none", width: 44, height: 44, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: gab && certa ? "#0b2414" : C.white, background: gab ? (certa ? VERDE : "rgba(227,25,43,.35)") : "#26262e" }}>{gab ? (certa ? "✓" : "✕") : l}</span>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, lineHeight: 1.28, color: C.white, textDecoration: gab && !certa ? "line-through" : "none", textDecorationColor: "rgba(227,25,43,.8)" }}>{t}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Gancho: React.FC<{ frames: number; semFaaa?: boolean }> = ({ frames, semFaaa }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const faaaAt = frames - FAAA_EXTRA - 4;
  const s = spring({ frame: f - 2, fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 100, top: 250 }}>// GCM GOIÂNIA</Mono>
      <Title size={96} parts={[{ t: "JÁ IMAGINOU", br: true }, { t: "SE A" }]} style={{ position: "absolute", left: 100, right: 120, top: 330 }} />
      <div style={{ position: "absolute", left: 100, top: 540, fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 260, letterSpacing: -10, color: C.red, lineHeight: 1, transform: `scale(${interpolate(s, [0, 1], [1.6, 1])})`, transformOrigin: "left center", opacity: s, textShadow: "0 0 70px rgba(227,25,43,.5)" }}>FGV</div>
      <Title size={84} delay={10} parts={[{ t: "FOSSE A", br: true }, { t: "BANCA?", hit: true }]} style={{ position: "absolute", left: 100, right: 120, top: 830 }} />
      <Sfx nome="boom" at={wordAt(NARR, "f1", "fgv", 40)} vol={0.4} />
      <Emoji e="😱" at={faaaAt} x={640} y={560} size={230} />
      {semFaaa ? null : <Sfx nome="faaa-meme" at={faaaAt} vol={0.32} dur={FAAA_EXTRA + 4} />}
    </AbsoluteFill>
  );
};

const Questao: React.FC = () => (
  <AbsoluteFill>
    <Etiqueta />
    <Cartao entra />
    <Sfx nome="whoosh" at={0} vol={0.45} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} nome="pop" at={6 + i * 5} vol={0.9} dur={20} />)}
  </AbsoluteFill>
);

const Pausa: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const ini = frames - TIMER;
  const resta = Math.max(1, Math.ceil((frames - f) / 30));
  const t = interpolate(f, [ini, frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const show = f >= ini - 10;
  return (
    <AbsoluteFill>
      <Etiqueta />
      <Cartao />
      {show ? (
        <div style={{ position: "absolute", right: 70, top: 150, width: 120, height: 120 }}>
          <svg width={120} height={120}><circle cx={60} cy={60} r={52} fill={C.bg} stroke="#2a2a32" strokeWidth={10} /><circle cx={60} cy={60} r={52} fill="none" stroke={C.red} strokeWidth={10} strokeDasharray={`${2 * Math.PI * 52 * t} 999`} transform="rotate(-90 60 60)" /></svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 54, color: C.white }}>{resta}</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, opacity: show ? 1 : 0 }}>⏸️ PAUSA E <span style={{ color: C.red }}>COMENTA A LETRA</span></div>
      <Sfx nome="tictac" at={ini} vol={0.5} dur={TIMER} />
      <Emoji e="🤔" at={ini + 4} x={70} y={1110} size={140} rot={10} />
    </AbsoluteFill>
  );
};

const Gabarito: React.FC = () => {
  const s = useSpring(2);
  return (
    <AbsoluteFill>
      <Etiqueta />
      <Cartao estado="gabarito" />
      <div style={{ position: "absolute", right: 70, top: 140, background: VERDE, color: "#0b2414", fontFamily: FONT, fontWeight: 900, fontSize: 48, padding: "10px 22px", borderRadius: 10, opacity: s, transform: `scale(${0.7 + s * 0.3})` }}>GABARITO: E</div>
      <Sfx nome="ding" at={0} vol={0.7} />
      <Emoji e="✅" at={2} x={820} y={1085} size={130} rot={8} />
    </AbsoluteFill>
  );
};

const Explica: React.FC = () => {
  const s = useSpring(4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 228, background: VERDE, color: "#0b2414", fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: "6px 12px", borderRadius: 4 }}>GABARITO: E</div>
      <div style={{ position: "absolute", left: 90, right: 130, top: 310, padding: "26px 30px", borderRadius: 12, background: "rgba(47,191,113,.10)", border: `3px solid ${VERDE}`, opacity: s }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: VERDE }}>LEI 13.022/2014 · ART. 13, I</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1.25, color: C.white, marginTop: 12 }}>Corregedoria (controle interno) é obrigatória:</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, lineHeight: 1.4, color: C.white, marginTop: 14 }}>✅ em <b style={{ color: VERDE }}>toda guarda que usa arma de fogo</b><br />✅ e nas que têm <b style={{ color: VERDE }}>mais de 50 servidores</b></div>
      </div>
      <Title size={64} delay={20} parts={[{ t: "NÃO IMPORTA O" }, { t: "TAMANHO", hit: true }]} style={{ position: "absolute", left: 90, right: 130, top: 850 }} />
      <Emoji e="🧠" at={22} x={780} y={960} size={150} />
    </AbsoluteFill>
  );
};

const PEG: [string, string, string, string][] = [
  ["A", "0,4% é para até 50 mil habitantes. Acima de 500 mil: 0,2%", "art. 7º", "quinhentos"],
  ["B", "Ouvidoria vale para qualquer guarda, de qualquer tamanho", "art. 13, II", "ouvidoria"],
  ["C", "Cargo em comissão: só membros efetivos da carreira", "art. 15", "cargo"],
  ["D", "“Guarda Civil Metropolitana” é denominação permitida", "art. 22, p. único", "nome"],
];
const Pegadinhas: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Title size={80} parts={[{ t: "AS" }, { t: "PEGADINHAS", hit: true }]} style={{ position: "absolute", left: 90, top: 230 }} />
      <Emoji e="🤡" at={4} x={800} y={200} size={140} rot={12} />
      {PEG.map(([l, , , w], i) => <Sfx key={l} nome="erro" at={wordAt(NARR, "f6", w, 20 + i * 80) - 6} vol={0.28} dur={30} />)}
      <div style={{ position: "absolute", left: 90, right: 130, top: 360 }}>
        {PEG.map(([l, t, art, w], i) => {
          const at = wordAt(NARR, "f6", w, 20 + i * 80) - 6;
          const a = interpolate(f, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={l} style={{ display: "flex", gap: 18, alignItems: "flex-start", padding: "18px 20px", marginBottom: 14, borderRadius: 10, background: C.box, border: `2px solid ${C.border}`, borderLeft: `8px solid ${C.red}`, opacity: a, transform: `translateX(${(1 - a) * -30}px)` }}>
              <span style={{ flex: "none", width: 48, height: 48, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.white, background: "rgba(227,25,43,.35)" }}>{l}</span>
              <span>
                <span style={{ display: "block", fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1.25, color: C.white }}>{t}</span>
                <span style={{ display: "block", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.gray, marginTop: 6 }}>{art}</span>
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = Math.min(frames - 50, wordAt(NARR, "f7", "link", 90) - 6);
  const s = spring({ frame: f - at, fps, config: { damping: 200, stiffness: 300 } });
  const bob = f > at ? Math.sin((f - at) / 5) * 14 : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${bob}px)` }}>
        <svg width={150} height={170} viewBox="0 0 150 170"><path d="M75 6 L140 80 H100 V164 H50 V80 H10 Z" fill={C.red} /></svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 100, letterSpacing: -4, color: C.white, marginTop: 10 }}>LINK NA <span style={{ color: C.red, fontStyle: "italic" }}>BIO</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 620, display: "flex", justifyContent: "center", opacity: useSpring(0) }}><Selo size={150} /></div>
      <Title size={76} delay={4} parts={[{ t: "QUESTÃO TODO DIA", br: true }, { t: "NO GRUPO GRÁTIS", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: 800, textAlign: "center" }} />
      <Mono size={30} color={C.white} style={{ position: "absolute", left: 0, width: 1080, top: 990, textAlign: "center", opacity: useSpring(10) }}>MISSÃO GCM GOIÂNIA · WHATSAPP</Mono>
      <Sfx nome="whoosh" at={at} vol={0.5} />
      <div style={{ position: "absolute", left: 80, top: 1440, width: 860, textAlign: "center", fontFamily: MONO, fontSize: 19, color: C.gray, lineHeight: 1.45 }}>
        Questão inédita no estilo FGV, elaborada pela Operação Aprovação. A banca do concurso ainda não foi definida.<br />Sem vínculo com a FGV, a Prefeitura de Goiânia ou a GCM.
      </div>
    </AbsoluteFill>
  );
};

/** semFaaa: deixa o momento do grito livre para colocar o som do meme pelo próprio app (TikTok/Instagram) */
export const QuestaoFgvGcmVideo: React.FC<{ semFaaa?: boolean }> = ({ semFaaa }) => (
  <ShortVideo
    scenes={SCENES_FGV_GCM}
    narr={NARR}
    keys={KEYS}
    musica="trilha-fgv-gcm.wav"
    render={(id, frames) => {
      switch (id) {
        case "gancho": return <Gancho frames={frames} semFaaa={semFaaa} />;
        case "questao": return <Questao />;
        case "pausa": return <Pausa frames={frames} />;
        case "gabarito": return <Gabarito />;
        case "explica": return <Explica />;
        case "pegadinhas": return <Pegadinhas />;
        default: return <Cta frames={frames} />;
      }
    }}
  />
);

export const QuestaoFgvGcmSemFaaa: React.FC = () => <QuestaoFgvGcmVideo semFaaa />;
