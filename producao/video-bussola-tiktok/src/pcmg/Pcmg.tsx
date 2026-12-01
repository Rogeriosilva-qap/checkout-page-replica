// Reels/TikTok PCMG (45–60 s): grupo de estudos gratuito + método + plataforma (lançamento quinta, 03/12) + formatura.
// Sem dados do concurso (vagas, banca, datas, salário) e sem promessa de aprovação.
// Materiais do usuário: foto da viatura (public/pcmg/viatura.jpg) e trecho da formatura sem áudio (public/pcmg/formatura.mp4).
// Duas chamadas: "ig" (comenta PCMG / ManyChat) e "bio" (TikTok).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-pcmg.json";
import { C, FONT, MONO } from "../theme";
import { Mono } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const GOLD = "#D4A63A";
const VERDE = "#2FBF71";
const WA = "#25D366";
export type CtaPcmg = "ig" | "bio";
const fr = (id: string, extra = 10) => Math.ceil(NARR.cenas[id].duracao * 30) + 3 + extra;
const FECHA_EXTRA = 75; // música crescendo sobre a formatura
export type GanchoPcmg = "a" | "b";
export const scenesPcmg = (cta: CtaPcmg, g: GanchoPcmg = "a"): Scene[] => [
  g === "a" ? { id: "gancho", frames: fr("p1", 14), voz: "p1" } : { id: "ganchoB", frames: fr("p1c", 14), voz: "p1c" },
  { id: "problema", frames: fr("p2", 12), voz: "p2" },
  { id: "metodo", frames: fr("p3", 16), voz: "p3" },
  { id: "grupo", frames: fr("p4", 16), voz: "p4" },
  { id: "plataforma", frames: fr("p5", 22), voz: "p5" },
  { id: "fechamento", frames: fr("p6", FECHA_EXTRA), voz: "p6" },
  { id: "cta", frames: fr(cta === "ig" ? "p7" : "p7b", 70), voz: cta === "ig" ? "p7" : "p7b" },
];
export const totalPcmg = (cta: CtaPcmg, g: GanchoPcmg = "a") => total(scenesPcmg(cta, g));

const w = (voz: string, p: string, fb: number, d = -3) => Math.max(0, wordAt(NARR, voz, p, fb) + d);
const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.3, dur = 40 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
const useS = (at: number, cfg = { damping: 13, stiffness: 240, mass: 0.6 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: cfg });
};
/** texto grande; *trecho* em destaque */
const Big: React.FC<{ txt: string; size?: number; cor?: string; top: number; s: number }> = ({ txt, size = 100, cor = C.red, top, s }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.035, textTransform: "uppercase", color: C.white, opacity: s, transform: `translateY(${(1 - s) * 40}px)`, textShadow: "0 6px 30px rgba(0,0,0,.65)" }}>
    {txt.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: cor, fontStyle: "italic" } : undefined}>{p}</span>)}
  </div>
);

/* 1. GANCHO: viatura com zoom lento */
const Gancho: React.FC<{ frames: number; g?: GanchoPcmg }> = ({ frames, g = "a" }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, frames], [1, 1.14]);
  const s1 = useS(0), s2 = useS(g === "a" ? w("p1", "para", 30) : w("p1c", "pcmg", 30));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={staticFile("pcmg/viatura.jpg")} style={{ position: "absolute", left: "50%", top: "50%", height: 1920, transform: `translate(-50%,-50%) scale(${z * 1.05})`, filter: "blur(28px) brightness(.45)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 40, right: 40, top: 560, height: 560, borderRadius: 22, overflow: "hidden", boxShadow: "0 30px 90px rgba(0,0,0,.7), 0 0 0 3px rgba(255,255,255,.15)" }}>
        <Img src={staticFile("pcmg/viatura.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
      </div>
      {g === "a" ? <Big txt="Vai prestar *PCMG*?" size={104} top={260} s={s1} /> : <Big txt="O *erro* de quem estuda" size={92} top={250} s={s1} />}
      {g === "a" ? <Big txt="Para de estudar *sozinho*" size={84} top={1170} s={s2} /> : <Big txt="pra PCMG *sozinho* 😬" size={92} top={1170} s={s2} />}
      <Sfx nome="boom" at={2} vol={0.35} />
    </AbsoluteFill>
  );
};

/* 2. PROBLEMA */
type Beat = { at: number; emoji: string; txt: string };
const Beats: React.FC<{ beats: Beat[] }> = ({ beats }) => {
  const f = useCurrentFrame();
  let i = 0;
  beats.forEach((b, k) => { if (f >= b.at) i = k; });
  const b = beats[i];
  const s = useS(b.at);
  const fl = Math.sin((f - b.at) / 8) * 10;
  return (
    <>
      <div key={`e${i}`} style={{ position: "absolute", left: 0, right: 0, top: 430 + fl, textAlign: "center", fontSize: 220, transform: `scale(${0.4 + s * 0.6}) rotate(${(1 - s) * -20}deg)` }}>{b.emoji}</div>
      <Big key={`t${i}`} txt={b.txt} top={720} s={s} />
      {beats.map((x, k) => (k ? <Sfx key={k} nome="whoosh" at={x.at} vol={0.22} dur={25} /> : null))}
    </>
  );
};
const Problema: React.FC = () => (
  <AbsoluteFill>
    <Beats beats={[
      { at: 0, emoji: "🧭", txt: "Estuda *sem rumo*" },
      { at: w("p2", "assiste", 40), emoji: "😰", txt: "Assiste aula… e *trava*" },
      { at: w("p2", "nem", 90), emoji: "🤔", txt: "Tá no *nível da prova*?" },
    ]} />
  </AbsoluteFill>
);

/* 3. MÉTODO */
const PASSOS: [string, string, string, string][] = [["1", "🎯", "Faz questão", "faz"], ["2", "📝", "Anota só o erro", "anota"], ["3", "🔁", "Revisa o erro", "revisa"]];
const Metodo: React.FC = () => {
  const f = useCurrentFrame();
  const sT = useS(0);
  const reta = w("p3", "reta", 120);
  const sR = useS(reta);
  return (
    <AbsoluteFill>
      <Big txt="A *virada* é simples" size={80} top={290} s={sT} cor={VERDE} />
      <div style={{ position: "absolute", left: 80, right: 110, top: 460 }}>
        {PASSOS.map(([n, e, t, p], i) => {
          const at = w("p3", p, 30 + i * 30);
          const s = spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 240, mass: 0.6 } });
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 24, padding: "24px 28px", marginBottom: 20, borderRadius: 18, background: C.box, border: `3px solid ${C.border}`, opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
              <div style={{ flex: "none", width: 92, height: 92, borderRadius: 16, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 54, color: C.white }}>{n}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, letterSpacing: -1.5, color: C.white }}>{t} {e}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 110, top: 1020, padding: "24px 28px", borderRadius: 18, background: "rgba(212,166,58,.14)", border: `3px solid ${GOLD}`, opacity: sR, transform: `scale(${0.9 + sR * 0.1})`, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, textAlign: "center" }}>
        Reta final: <span style={{ color: GOLD }}>simulado ⏱️</span>
      </div>
      {PASSOS.map(([n, , , p], i) => <Sfx key={n} nome="pop" at={w("p3", p, 30 + i * 30)} vol={0.9} dur={20} />)}
      <Sfx nome="ding" at={reta} vol={0.3} />
    </AbsoluteFill>
  );
};

/* 4. GRUPO */
const ITENS_GRUPO: [string, string, string][] = [["✅", "Questão do dia comentada", "questão"], ["🧠", "Dicas de método", "dicas"], ["📢", "Avisos do concurso", "aviso"]];
const Grupo: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS(0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, right: 70, top: 260, padding: "26px 30px", borderRadius: 22, background: "rgba(37,211,102,.12)", border: `3px solid ${WA}`, opacity: s, transform: `scale(${0.92 + s * 0.08})` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: WA }}>💬 WHATSAPP · GRATUITO</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 82, letterSpacing: -2.5, color: C.white, lineHeight: 1, marginTop: 8 }}>GRUPO DE ESTUDOS <span style={{ color: WA, fontStyle: "italic" }}>PCMG</span></div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 590 }}>
        {ITENS_GRUPO.map(([e, t, p], i) => {
          const at = w("p4", p, 60 + i * 60);
          const a = spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 240, mass: 0.6 } });
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 22, padding: "26px 28px", marginBottom: 20, borderRadius: 18, background: "#1f2c34", opacity: a, transform: `translateX(${(1 - a) * 60}px)` }}>
              <span style={{ fontSize: 70 }}>{e}</span>
              <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1.05, letterSpacing: -1.5, color: C.white }}>{t}</span>
            </div>
          );
        })}
      </div>
      {ITENS_GRUPO.map(([, t, p], i) => <Sfx key={t} nome="pop" at={w("p4", p, 60 + i * 60)} vol={0.9} dur={20} />)}
    </AbsoluteFill>
  );
};

/* 5. PLATAFORMA */
const TelaReal: React.FC<{ src: string; y0: number; y1: number; dur: number; titulo: string; emoji: string }> = ({ src, y0, y1, dur, titulo, emoji }) => {
  const f = useCurrentFrame();
  const s = useS(0);
  const k = 860 / 1290;
  const y = interpolate(f, [4, dur], [y0, y1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.2, 1) });
  return (
    <>
      <Big txt={`${titulo} ${emoji}`} size={72} top={250} s={s} cor={GOLD} />
      <div style={{ position: "absolute", left: 102, top: 360, width: 876, height: 820, padding: 8, borderRadius: 24, background: "#0a0a0c", boxShadow: `0 30px 90px rgba(0,0,0,.6), 0 0 0 3px ${GOLD}`, opacity: s, transform: `scale(${0.94 + s * 0.06})` }}>
        <div style={{ width: 860, height: 804, borderRadius: 16, overflow: "hidden", position: "relative" }}>
          <Img src={staticFile(`site/${src}.jpg`)} style={{ position: "absolute", left: 0, top: -y * k, width: 860 }} />
        </div>
      </div>
    </>
  );
};
const QrCard: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS(0);
  const scan = interpolate(f % 50, [0, 50], [0, 1]);
  const cheio = [[0, 1], [1, 3], [2, 0], [3, 2], [4, 4], [5, 1], [6, 3]];
  return (
    <>
      <Big txt="Correção pelo *celular* 📱" size={72} top={250} s={s} cor={GOLD} />
      <div style={{ position: "absolute", left: 140, right: 140, top: 380, height: 780, borderRadius: 22, background: "#f3f1ea", padding: 40, opacity: s, transform: `rotate(-2deg) scale(${0.9 + s * 0.1})`, boxShadow: "0 30px 90px rgba(0,0,0,.6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#111" }}>CARTÃO-RESPOSTA</div>
          <svg width={130} height={130} viewBox="0 0 13 13">{Array.from({ length: 169 }).map((_, i) => { const x = i % 13, y = Math.floor(i / 13); const on = (x < 3 && y < 3) || (x > 9 && y < 3) || (x < 3 && y > 9) || ((x * 7 + y * 3) % 5 === 0); return on ? <rect key={i} x={x} y={y} width={1} height={1} fill="#111" /> : null; })}</svg>
        </div>
        <div style={{ marginTop: 26 }}>
          {cheio.map(([r, c]) => (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#333", width: 50 }}>{String(r + 1).padStart(2, "0")}</span>
              {["A", "B", "C", "D", "E"].map((l, i) => <span key={l} style={{ width: 52, height: 52, borderRadius: 26, border: "3px solid #333", background: i === c ? "#111" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 22, color: i === c ? "#fff" : "#333" }}>{l}</span>)}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 20 + scan * 720, height: 6, background: VERDE, boxShadow: `0 0 24px ${VERDE}`, opacity: s }} />
      </div>
    </>
  );
};
const Plataforma: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const tRaio = w("p5", "raio-x", 150, -6), tCad = w("p5", "caderno", 240, -6), tCor = w("p5", "correção", 300, -6), tGra = w("p5", "plano", 360, -6);
  const sL = useS(0);
  const sG = useS(tGra);
  const fase = f < tRaio ? 0 : f < tCad ? 1 : f < tCor ? 2 : f < tGra ? 3 : 4;
  return (
    <AbsoluteFill>
      {fase === 0 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontSize: 200, transform: `scale(${sL})` }}>🚀</div>
          <Big txt="Plataforma de *simulados*" size={88} top={650} s={sL} cor={GOLD} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: sL }}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: "#111", background: GOLD, padding: "14px 30px", borderRadius: 12 }}>QUINTA · 03/12</span>
          </div>
        </>
      ) : null}
      {fase === 1 ? <Sequence from={tRaio} layout="none"><TelaReal src="raio-x" y0={300} y1={700} dur={tCad - tRaio} titulo="Raio-X *Tático*" emoji="📊" /></Sequence> : null}
      {fase === 2 ? <Sequence from={tCad} layout="none"><TelaReal src="red-dominada" y0={1100} y1={1500} dur={tCor - tCad} titulo="Modo *Redenção*" emoji="🎯" /></Sequence> : null}
      {fase === 3 ? <Sequence from={tCor} layout="none"><QrCard /></Sequence> : null}
      {fase === 4 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontSize: 200, transform: `scale(${0.4 + sG * 0.6})` }}>✅</div>
          <Big txt="Plano *grátis*:" size={104} top={650} s={sG} cor={VERDE} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", opacity: sG, transform: `scale(${0.8 + sG * 0.2})` }}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#0b2414", background: VERDE, padding: "16px 34px", borderRadius: 14, boxShadow: "0 0 40px rgba(47,191,113,.5)" }}>1 SIMULADO POR MÊS</span>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 960, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray, opacity: sG }}>Recursos completos nos planos Mensal e Anual</div>
        </>
      ) : null}
      <Sfx nome="whoosh" at={tRaio} vol={0.25} dur={25} />
      <Sfx nome="whoosh" at={tCad} vol={0.25} dur={25} />
      <Sfx nome="whoosh" at={tCor} vol={0.25} dur={25} />
      <Sfx nome="ding" at={tGra} vol={0.35} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1450, textAlign: "center", fontFamily: MONO, fontSize: 18, color: C.gray, opacity: interpolate(f, [frames - 60, frames - 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>Telas reais da plataforma · conta de demonstração</div>
    </AbsoluteFill>
  );
};

/* 6–7. FORMATURA */
const Formatura: React.FC<{ desde: number }> = ({ desde }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile("pcmg/formatura.mp4")} startFrom={desde} muted style={{ width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.55), rgba(14,14,17,.15) 40%, rgba(14,14,17,.75))" }} />
  </AbsoluteFill>
);
const Fechamento: React.FC = () => {
  const s1 = useS(w("p6", "quem", 4));
  const s2 = useS(w("p6", "se", 20));
  return (
    <AbsoluteFill>
      <Formatura desde={0} />
      <Big txt="Quem treina *junto*," size={96} top={500} s={s1} />
      <Big txt="se forma *junto*" size={96} top={790} s={s2} />
    </AbsoluteFill>
  );
};
const Cta: React.FC<{ frames: number; cta: CtaPcmg; desde: number }> = ({ frames, cta, desde }) => {
  const f = useCurrentFrame();
  const voz = cta === "ig" ? "p7" : "p7b";
  const at = Math.min(frames - 50, cta === "ig" ? w(voz, "comenta", 2) : w(voz, "link", 15, -6));
  const s = useS(at, { damping: 200, stiffness: 300, mass: 1 });
  const pulse = f > at + 8 ? 1 + Math.sin((f - at) / 5) * 0.03 : 1;
  const bob = f > at ? Math.sin((f - at) / 5) * 14 : 0;
  return (
    <AbsoluteFill>
      <Formatura desde={desde} />
      <AbsoluteFill style={{ background: "rgba(14,14,17,.45)" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 300, display: "flex", justifyContent: "center", opacity: useS(0) }}><Selo size={170} /></div>
      {cta === "bio" ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${bob}px)` }}>
          <svg width={150} height={170} viewBox="0 0 150 170"><path d="M75 6 L140 80 H100 V164 H50 V80 H10 Z" fill={C.red} /></svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, letterSpacing: -4, color: C.white, marginTop: 10 }}>LINK NA <span style={{ color: C.red, fontStyle: "italic" }}>BIO</span></div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 80, right: 80, top: 620, height: 140, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 70, letterSpacing: -1.5, color: C.white, opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.6)" }}>COMENTE “PCMG”</div>
      )}
      <Mono size={32} color={C.white} style={{ position: "absolute", left: 0, right: 0, top: cta === "bio" ? 860 : 800, textAlign: "center", opacity: s }}>link do grupo de estudos gratuito</Mono>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1440, textAlign: "center", fontFamily: MONO, fontSize: 18, color: "#cfcfd4", lineHeight: 1.45 }}>
        Imagens de viatura e formatura: reprodução. Plataforma independente, sem vínculo com a PCMG.<br />Não garantimos aprovação: a plataforma ajuda você a treinar melhor.
      </div>
    </AbsoluteFill>
  );
};

const PcmgVideo: React.FC<{ cta: CtaPcmg; g?: GanchoPcmg }> = ({ cta, g = "a" }) => {
  const sc = scenesPcmg(cta, g);
  const fechaFrames = sc.find((s) => s.id === "fechamento")!.frames;
  return (
    <ShortVideo
      scenes={sc}
      narr={NARR}
      keys={[]}
      legenda={false}
      marcaY={1380}
      musica="trilha-pcmg.wav"
      render={(id, frames) => {
        switch (id) {
          case "gancho": return <Gancho frames={frames} />;
          case "ganchoB": return <Gancho frames={frames} g="b" />;
          case "problema": return <Problema />;
          case "metodo": return <Metodo />;
          case "grupo": return <Grupo />;
          case "plataforma": return <Plataforma frames={frames} />;
          case "fechamento": return <Fechamento />;
          default: return <Cta frames={frames} cta={cta} desde={fechaFrames} />;
        }
      }}
    />
  );
};
export const PcmgIg: React.FC = () => <PcmgVideo cta="ig" />;
export const PcmgBio: React.FC = () => <PcmgVideo cta="bio" />;
export const PcmgIgB: React.FC = () => <PcmgVideo cta="ig" g="b" />;
export const PcmgBioB: React.FC = () => <PcmgVideo cta="bio" g="b" />;
