// Aula-relâmpago: verbo HAVER (roteiro do Rogerio). Regra, auxiliar, existir, tempo e "há × a", com sons de meme.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-haver-aula.json";
import { C, FONT, MONO } from "../theme";
import { Mono, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const N = narrJson as Narr;
const VERDE = "#22B35E";
const FAAA = 52; // trecho do meme (≈2 s)
const fr = (id: string, extra = 12) => Math.ceil(N.cenas[id].duracao * 30) + 3 + extra;

export const SCENES_HAVER_AULA: Scene[] = [
  { id: "gancho", frames: fr("h1", 4) + FAAA, voz: "h1" },
  { id: "regra", frames: fr("h2", 14), voz: "h2" },
  { id: "aux1", frames: fr("h3", 2) + FAAA, voz: "h3" },
  { id: "aux2", frames: fr("h4", 22), voz: "h4" },
  { id: "existir", frames: fr("h5", 12), voz: "h5" },
  { id: "tempo", frames: fr("h6", 8) + FAAA + 6, voz: "h6" },
  { id: "bonus", frames: fr("h7", 30), voz: "h7" },
  { id: "cta", frames: fr("h8", 50), voz: "h8" },
];
export const TOTAL_HAVER_AULA = total(SCENES_HAVER_AULA);

const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.6, dur = 40 }) => {
  const a = Math.max(0, Math.round(at));
  return (
    <Sequence from={a} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={(x) => vol * interpolate(x, [dur - 12, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </Sequence>
  );
};

const Emoji: React.FC<{ e: string; at: number; x: number; y: number; size?: number; rot?: number }> = ({ e, at, x, y, size = 170, rot = -12 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const flutua = Math.sin((f - at) / 9) * 8;
  return f < at ? null : (
    <div style={{ position: "absolute", left: x, top: y + flutua, fontSize: size, lineHeight: 1, transform: `scale(${s}) rotate(${(1 - s) * rot * 3 + rot * 0.3}deg)`, filter: "drop-shadow(0 10px 25px rgba(0,0,0,.5))", zIndex: 30 }}>{e}</div>
  );
};

/** texto com *destaque* em maiúsculas coloridas */
const Rich: React.FC<{ t: string; cor: string }> = ({ t, cor }) => (
  <>
    {t.split("*").map((p, i) => (i % 2 ? <span key={i} style={{ color: cor, fontWeight: 900 }}>{p}</span> : <span key={i}>{p}</span>))}
  </>
);

type Tipo = "ok" | "x" | "passado" | "futuro";
const ICON: Record<Tipo, string> = { ok: "✅", x: "❌", passado: "⏪", futuro: "⏩" };
const COR: Record<Tipo, string> = { ok: VERDE, x: C.red, passado: "#F5B301", futuro: "#4FC3F7" };

const Linha: React.FC<{ t: string; tipo: Tipo; at: number; top: number; risca?: boolean; size?: number; nota?: string }> = ({ t, tipo, at, top, risca = false, size = 54, nota }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 260 } });
  const cor = COR[tipo];
  return (
    <div style={{ position: "absolute", left: 70, width: 940, top, opacity: f < at ? 0 : s, transform: `translateX(${(1 - s) * 60}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 28px", background: tipo === "x" ? "rgba(227,25,43,.14)" : C.box, border: `4px solid ${cor}`, borderRadius: 16 }}>
        <span style={{ fontSize: 60, lineHeight: 1, flex: "none" }}>{ICON[tipo]}</span>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: -1.5, color: C.white, textDecoration: risca ? "line-through" : "none", textDecorationColor: C.red, textDecorationThickness: 6 }}>
            <Rich t={t} cor={cor} />
          </div>
          {nota ? <Mono size={24} color={cor} style={{ marginTop: 6 }}>{nota}</Mono> : null}
        </div>
      </div>
    </div>
  );
};

const Titulo: React.FC<{ tag: string; a: string; b?: string; top?: number; size?: number }> = ({ tag, a, b, top = 200, size = 92 }) => (
  <div style={{ position: "absolute", left: 70, top, width: 940, opacity: useSpring(0) }}>
    <Mono size={28} color={C.red}>{tag}</Mono>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -3.5, color: C.white, marginTop: 10 }}>
      {a}
      {b ? <><br /><span style={{ color: C.red, fontStyle: "italic" }}>{b}</span></> : null}
    </div>
  </div>
);

const w = (voz: string, needle: string, fb: number, d = 0) => wordAt(N, voz, needle, fb) + d;

// ---------- cenas ----------
const Gancho: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const pegou = w("h1", "pegou", 70);
  const fa = frames - FAAA - 2;
  const shake = f > fa && f < fa + 18 ? Math.sin(f * 2.2) * 10 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Titulo tag="// PORTUGUÊS · VERBO HAVER" a="A BANCA" b="JÁ TE PEGOU" top={240} size={110} />
      <Linha t="*HAVIAM* MUITOS CANDIDATOS" tipo="x" at={w("h1", "haviam", 20)} top={640} risca={f >= pegou} size={58} />
      <Emoji e="💀" at={fa} x={700} y={860} size={230} />
      <Sfx nome="faaa-meme" at={fa} vol={0.32} dur={FAAA} />
    </AbsoluteFill>
  );
};

const Regra: React.FC = () => {
  const a1 = w("h2", "plural", 60);
  return (
    <AbsoluteFill>
      <Titulo tag="// REGRA 1" a="HAVER = EXISTIR" b="SEMPRE NO SINGULAR" size={80} />
      <Linha t="*HAVIA* muitos candidatos" tipo="ok" at={a1} top={560} />
      <Linha t="*HOUVE* problemas na prova" tipo="ok" at={w("h2", "nunca", a1 + 20)} top={740} />
      <Emoji e="👆" at={a1 + 4} x={820} y={900} size={150} rot={8} />
      <Sfx nome="pop" at={a1} vol={0.8} dur={20} />
      <Sfx nome="pop" at={w("h2", "nunca", a1 + 20)} vol={0.8} dur={20} />
    </AbsoluteFill>
  );
};

const Aux1: React.FC<{ frames: number }> = ({ frames }) => {
  const fa = frames - FAAA - 2;
  return (
    <AbsoluteFill>
      <Titulo tag="// PEGADINHA DO AUXILIAR" a="A BANCA" b="ADORA ESSA" size={100} />
      <Linha t="*DEVEM HAVER* vagas" tipo="x" at={w("h3", "devem", 40)} top={600} risca={useCurrentFrame() >= fa} size={62} />
      <Emoji e="😵" at={fa} x={720} y={820} size={220} />
      <Sfx nome="faaa-meme" at={fa} vol={0.32} dur={FAAA} />
    </AbsoluteFill>
  );
};

const Aux2: React.FC = () => {
  const s = w("h4", "singular", 50);
  return (
    <AbsoluteFill>
      <Titulo tag="// ERRADO!" a="O AUXILIAR TAMBÉM" b="FICA NO SINGULAR" size={80} />
      <Linha t="*DEVE HAVER* vagas" tipo="ok" at={s} top={560} />
      <Linha t="*PODE HAVER* recursos" tipo="ok" at={s + 16} top={740} />
      <Sfx nome="ding" at={s} vol={0.5} dur={30} />
    </AbsoluteFill>
  );
};

const Existir: React.FC = () => {
  const f = useCurrentFrame();
  const a = w("h5", "plural", 60);
  const tim = w("h5", "timido", 130);
  const todo = w("h5", "todo", 190);
  const s1 = useSpring(tim);
  const s2 = useSpring(todo);
  return (
    <AbsoluteFill>
      <Titulo tag="// O PRIMO" a="EXISTIR" b="VAI PRO PLURAL" size={92} />
      <Linha t="*EXISTEM* vagas" tipo="ok" at={a} top={540} />
      <Linha t="*DEVEM EXISTIR* vagas" tipo="ok" at={a + 16} top={720} />
      <div style={{ position: "absolute", left: 70, width: 940, top: 920, display: "flex", gap: 20 }}>
        <div style={{ flex: 1, background: C.box, border: `3px solid ${C.border}`, borderRadius: 16, padding: "22px 20px", textAlign: "center", opacity: f >= tim ? s1 : 0, transform: `scale(${0.8 + 0.2 * s1})` }}>
          <div style={{ fontSize: 80 }}>🙈</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white }}>HAVER</div>
          <Mono size={24} color={C.gray}>tímido: sempre singular</Mono>
        </div>
        <div style={{ flex: 1, background: C.box, border: `3px solid ${VERDE}`, borderRadius: 16, padding: "22px 20px", textAlign: "center", opacity: f >= todo ? s2 : 0, transform: `scale(${0.8 + 0.2 * s2})` }}>
          <div style={{ fontSize: 80 }}>😎</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: VERDE }}>EXISTIR</div>
          <Mono size={24} color={C.gray}>concorda com todo mundo</Mono>
        </div>
      </div>
      <Sfx nome="pop" at={tim} vol={0.8} dur={20} />
      <Sfx nome="pop" at={todo} vol={0.8} dur={20} />
    </AbsoluteFill>
  );
};

const Tempo: React.FC<{ frames: number }> = ({ frames }) => {
  const fa = frames - FAAA - 4;
  return (
    <AbsoluteFill>
      <Titulo tag="// TEMPO QUE PASSOU" a="HÁ e FAZ" b="NO SINGULAR" size={96} />
      <Linha t="*HÁ* dois anos estudo para a PM" tipo="ok" at={w("h6", "dois", 70)} top={520} size={46} />
      <Linha t="*FAZ* dois anos" tipo="ok" at={w("h6", "faz", 130)} top={690} nota="singular também!" />
      <Linha t="*FAZEM* dois anos" tipo="x" at={fa - 6} top={880} risca />
      <Emoji e="🤡" at={fa} x={760} y={1020} size={200} />
      <Sfx nome="faaa-meme" at={fa} vol={0.32} dur={FAAA} />
    </AbsoluteFill>
  );
};

const Bonus: React.FC = () => {
  const p = w("h7", "passado", 50);
  const fu = w("h7", "futuro", 90);
  return (
    <AbsoluteFill>
      <Titulo tag="// BÔNUS" a="HÁ × A" size={140} />
      <Linha t="Estudo *HÁ* 3 meses" tipo="passado" at={p} top={500} nota="com H = PASSADO" />
      <Linha t="A prova é daqui *A* 4 dias" tipo="futuro" at={fu} top={720} nota="sem H = FUTURO" />
      <Sfx nome="whoosh" at={p} vol={0.4} dur={25} />
      <Sfx nome="whoosh" at={fu} vol={0.4} dur={25} />
    </AbsoluteFill>
  );
};

const Btn: React.FC<{ e: string; t: string; at: number; top: number; cor?: string }> = ({ e, t, at, top, cor = C.box }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 260 } });
  const pulse = f > at + 8 ? 1 + Math.sin(((f - at) / fps) * Math.PI * 3) * 0.025 : 1;
  return (
    <div style={{ position: "absolute", left: 120, width: 840, top, height: 130, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, background: cor, border: `4px solid ${cor === C.box ? C.red : cor}`, borderRadius: 16, opacity: f < at ? 0 : s, transform: `scale(${(0.7 + 0.3 * s) * pulse})`, fontFamily: FONT, fontWeight: 900, fontSize: 60, letterSpacing: -1.5, color: C.white }}>
      <span style={{ fontSize: 66 }}>{e}</span>{t}
    </div>
  );
};

const Cta: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", opacity: useSpring(0) }}><Selo size={170} /></div>
    <Btn e="✍️" t={'COMENTA “HAVIA”'} at={w("h8", "comenta", 4)} top={430} />
    <Btn e="💾" t="SALVA PRA REVISAR" at={w("h8", "salva", 50)} top={600} />
    <Btn e="➕" t="SEGUE O PERFIL" at={w("h8", "segue", 100)} top={770} cor={C.red} />
    <Mono size={30} color={C.white} style={{ position: "absolute", left: 0, right: 0, top: 940, textAlign: "center" }}>@operacaoaprovacaoconcursos 🚔📚</Mono>
    <Sfx nome="pop" at={w("h8", "comenta", 4)} vol={0.8} dur={20} />
    <Sfx nome="pop" at={w("h8", "salva", 50)} vol={0.8} dur={20} />
    <Sfx nome="ding" at={w("h8", "segue", 100)} vol={0.5} dur={30} />
  </AbsoluteFill>
);

export const HaverAulaVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_HAVER_AULA}
    narr={N}
    keys={[]}
    legenda={false}
    marcaY={1560}
    musica="trilha-haver-aula.wav"
    render={(id, frames) =>
      id === "gancho" ? <Gancho frames={frames} /> : id === "regra" ? <Regra /> : id === "aux1" ? <Aux1 frames={frames} /> : id === "aux2" ? <Aux2 /> : id === "existir" ? <Existir /> : id === "tempo" ? <Tempo frames={frames} /> : id === "bonus" ? <Bonus /> : <Cta />
    }
  />
);
