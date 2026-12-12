// Questão de Língua Portuguesa (verbos irregulares: trazer × tragar), gabarito B, comentada alternativa por alternativa.
// Texto da questão e comentários fornecidos pelo usuário. Na narração, "trague" e "trazesse" foram escritos como "trágui"/"trazésse"
// só para a voz pronunciar certo; a legenda mostra a grafia correta (ajuste no narracao-verbos-trazer.json).
import React from "react";
import { AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-verbos-trazer.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { HANDLE, Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const CONTA = 120;
export const SCENES_VERBOS_TRAZER: Scene[] = [
  { id: "h", frames: 128, voz: "h" },
  { id: "q", frames: 398, voz: "q" },
  { id: "ct", frames: CONTA },
  { id: "ra", frames: 165, voz: "ra" },
  { id: "rb", frames: 172, voz: "rb" },
  { id: "rc", frames: 215, voz: "rc" },
  { id: "rd", frames: 120, voz: "rd" },
  { id: "dica", frames: 275, voz: "dica" },
  { id: "fim", frames: 225, voz: "fim" },
];
export const TOTAL_VERBOS_TRAZER = total(SCENES_VERBOS_TRAZER);
const KEYS = ["verbos", "trazer", "tragou", "trouxessem", "trague", "trazesse", "errada", "correta", "pegadinha", "trouxer", "tragar", "traga", "trouxesse", "trouxe", "dica", "acertou", "comenta", "segue", "bio"];
const VERDE = "#22B35E";
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });

type Alt = { l: string; partes: [string, boolean][]; ok: boolean };
const ALTS: Alt[] = [
  { l: "A", ok: false, partes: [["Quando o soldado ", false], ["trazer", true], [" o relatório, o comandante assinará a ocorrência.", false]] },
  { l: "B", ok: true, partes: [["O detido ", false], ["tragou", true], [" a fumaça do cigarro e pediu que lhe ", false], ["trouxessem", true], [" um copo d'água.", false]] },
  { l: "C", ok: false, partes: [["O sargento espera que o cabo ", false], ["trague", true], [" as viaturas até o pátio antes das 18h.", false]] },
  { l: "D", ok: false, partes: [["Se o candidato ", false], ["trazesse", true], [" o documento original, teria feito a prova.", false]] },
];
const ORDEM = ["ra", "rb", "rc", "rd"];

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "h", "verbos", 70), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 240, opacity: useSpring(0) }}>// LÍNGUA PORTUGUESA · VERBOS IRREGULARES</Mono>
      <Title size={118} parts={[{ t: "Trazer", br: true }, { t: "ou tragar?", hit: true }]} style={{ position: "absolute", left: 80, top: 310, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 600, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.05, textTransform: "uppercase", color: C.white }}>Essa derruba <span style={{ color: C.red, fontStyle: "italic" }}>muita gente</span> 👀</div>
      <div style={{ position: "absolute", left: 80, top: 800, display: "flex", gap: 18, opacity: a, transform: `scale(${0.7 + a * 0.3})`, transformOrigin: "left" }}>
        {["trouxer", "trague", "traga", "trazesse"].map((v, i) => <span key={v} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.white, background: i % 2 ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 10, padding: "8px 18px" }}>{v}?</span>)}
      </div>
    </AbsoluteFill>
  );
};

/** fase: 0 lendo · 1 contagem · 2+ comentando (idx = alternativa em foco) */
const Questao: React.FC<{ fase: 0 | 1 | 2; idx?: number; compacta?: boolean }> = ({ fase, idx = -1, compacta }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = fase === 0 ? ["quando", "detido", "sargento", "candidato"].map((k, i) => wordAt(NARR, "q", k, 60 + i * 80) - 6) : [0, 0, 0, 0];
  const card = fase === 0 ? useSpring(0) : 1;
  const n = Math.max(1, 4 - Math.floor(f / 30));
  const fs = compacta ? 31 : 36;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 50, top: 190, width: 980, background: "#F7F5F0", borderRadius: 18, padding: compacta ? "20px 28px" : "28px 32px", opacity: card, transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.red, letterSpacing: 1 }}>QUESTÃO · LÍNGUA PORTUGUESA</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: fs, lineHeight: 1.25, color: "#15151A", marginTop: 8 }}>Assinale a alternativa em que os verbos estão empregados corretamente, de acordo com a norma-padrão:</div>
        <div style={{ marginTop: compacta ? 10 : 16, display: "flex", flexDirection: "column", gap: compacta ? 8 : 12 }}>
          {ALTS.map((a, i) => {
            const s = fase === 0 ? pop(f, ats[i], fps) : 1;
            const visto = fase === 2 && i <= idx;
            const foco = fase === 2 && i === idx;
            const mark = visto ? (i === idx ? pop(f, 4, fps) : 1) : 0;
            const bd = foco ? (a.ok ? VERDE : C.red) : visto ? (a.ok ? VERDE : "rgba(227,25,43,.45)") : "#D9D4C8";
            const bg = foco ? (a.ok ? "rgba(34,179,94,.14)" : "rgba(227,25,43,.10)") : "transparent";
            return (
              <div key={a.l} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: compacta ? "8px 12px" : "10px 14px", borderRadius: 12, border: `3px solid ${bd}`, background: bg, opacity: fase === 2 && !foco ? 0.55 : s, transform: `translateX(${(1 - s) * -40}px)` }}>
                <div style={{ minWidth: 46, height: 46, borderRadius: 23, border: "3px solid #15151A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#15151A" }}>{a.l}</div>
                <div style={{ flex: 1, fontFamily: FONT, fontWeight: 600, fontSize: fs, lineHeight: 1.25, color: "#15151A" }}>
                  {a.partes.map(([t, v], j) => <span key={j} style={v ? { fontWeight: 900, color: C.red } : undefined}>{t}</span>)}
                </div>
                {visto ? <div style={{ fontSize: 40, fontWeight: 900, color: a.ok ? VERDE : C.red, opacity: mark, transform: `scale(${mark})` }}>{a.ok ? "✓" : "✗"}</div> : null}
              </div>
            );
          })}
        </div>
      </div>
      {fase === 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}>
          <span style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 96, color: C.white, background: C.red, borderRadius: 24, padding: "0 38px", transform: `scale(${1 + 0.12 * Math.max(0, 1 - (f % 30) / 10)})` }}>{n}</span>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, marginTop: 8, textTransform: "uppercase" }}>Comenta a letra 👇</div>
        </div>
      ) : null}
      {fase === 1 ? <Audio src={staticFile("sfx/memes/relogio.wav")} volume={0.35} /> : null}
    </AbsoluteFill>
  );
};

/** painel de comentário embaixo da questão compacta */
const Comenta: React.FC<{ idx: number; selo: string; errado: string; certo: React.ReactNode; nota: string; tNota: string }> = ({ idx, selo, errado, certo, nota, tNota }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const voz = ORDEM[idx];
  const a = ALTS[idx];
  const s = pop(f, 3, fps);
  const c = pop(f, wordAt(NARR, voz, tNota, 50), fps);
  return (
    <AbsoluteFill>
      <Questao fase={2} idx={idx} compacta />
      <div style={{ position: "absolute", left: 50, top: 880, width: 980, background: C.box, border: `4px solid ${a.ok ? VERDE : C.red}`, borderRadius: 18, padding: "18px 28px", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, textTransform: "uppercase", color: a.ok ? VERDE : C.red }}>{a.l} · {selo}</div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, marginTop: 8, whiteSpace: "nowrap" }}>
          {errado ? <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.gray, textDecoration: c > 0.3 ? `line-through ${C.red} 5px` : "none" }}>{errado}</span> : null}
          {errado ? <span style={{ fontSize: 40, color: C.white, opacity: c }}>→</span> : null}
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white, opacity: c, display: "inline-block", transform: `scale(${0.8 + c * 0.2})` }}>{certo}</span>
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.gray, marginTop: 8, opacity: c }}>{nota}</div>
      </div>
    </AbsoluteFill>
  );
};

const Dica: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useSpring(0);
  const formas: [string, string, string][] = [["trouxe", "passado", "trouxe"], ["trouxer", "futuro do subj.", "trouxer"], ["trouxesse", "imperf. do subj.", "trouxesse"], ["traga", "pres. do subj.", "traga"]];
  const tg = pop(f, wordAt(NARR, "dica", "tragar", 200), fps);
  return (
    <AbsoluteFill>
      <Title size={92} parts={[{ t: "💡 Dica ", br: false }, { t: "de prova", hit: true }]} style={{ position: "absolute", left: 80, top: 210, width: 940, opacity: t }} />
      <div style={{ position: "absolute", left: 60, top: 350, width: 960, background: C.box, border: `3px solid ${VERDE}`, borderRadius: 18, padding: "20px 28px" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: VERDE }}>TRAZER →</div>
        {formas.map(([k, tempo, forma], i) => {
          const s = pop(f, wordAt(NARR, "dica", k, 40 + i * 25) - 2, fps);
          return (
            <div key={tempo} style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 10, opacity: s, transform: `translateX(${(1 - s) * -50}px)` }}>
              <span style={{ width: 330, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white }}>{forma}</span>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray, textTransform: "uppercase" }}>{tempo}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, top: 860, width: 960, background: "rgba(227,25,43,.12)", border: `3px solid ${C.red}`, borderRadius: 18, padding: "20px 28px", opacity: tg, transform: `scale(${0.8 + tg * 0.2})` }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>TRAGAR (aspirar, engolir) →</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, marginTop: 8 }}>trague · tragou 🚬</div>
      </div>
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 2, fps);
  const b = pop(f, wordAt(NARR, "fim", "Segue", 70), fps);
  const bio = pop(f, wordAt(NARR, "fim", "link", 160), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 220, width: 920, opacity: a, transform: `scale(${0.8 + a * 0.2})`, transformOrigin: "left" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Acertou? <span style={{ color: C.red, fontStyle: "italic" }}>Comenta</span></div>
        <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
          {["A", "B", "C", "D"].map((l) => <span key={l} style={{ width: 110, height: 110, borderRadius: 55, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, background: C.box, border: `4px solid ${C.red}` }}>{l}</span>)}
          <span style={{ fontSize: 80 }}>👇</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 640, width: 920, display: "flex", alignItems: "center", gap: 20, background: C.box, border: "3px solid rgba(255,255,255,.2)", borderRadius: 16, padding: "18px 26px", opacity: b, transform: `translateX(${(1 - b) * 60}px)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, background: C.red, borderRadius: 10, padding: "6px 18px" }}>+ SEGUIR</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.white }}>{HANDLE}</span>
      </div>
      <div style={{ position: "absolute", left: 140, top: 860, width: 800, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>TREINA · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const VerbosTrazerVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_VERBOS_TRAZER}
    narr={NARR}
    keys={KEYS}
    musica="trilha-verbos-trazer.wav"
    render={(id) => {
      switch (id) {
        case "h": return <Gancho />;
        case "q": return <Questao fase={0} />;
        case "ct": return <Questao fase={1} />;
        case "ra": return <><Comenta idx={0} selo="Errada ✗" errado="quando ele trazer" certo={<>quando ele <span style={{ color: VERDE }}>trouxer</span></>} nota="FUTURO DO SUBJUNTIVO · ERRO CLÁSSICO" tNota="trouxer" /><Sequence from={wordAt(NARR, "ra", "errada", 15)} layout="none"><Audio src={staticFile("sfx/memes/erro.mp3")} volume={0.35} /></Sequence></>;
        case "rb": return <><Comenta idx={1} selo="Correta ✓" errado="" certo={<><span style={{ color: VERDE }}>tragou</span> ← tragar · <span style={{ color: VERDE }}>trouxessem</span> ← trazer</>} nota="PRET. PERFEITO · IMPERF. DO SUBJUNTIVO" tNota="Tragou" /><Sequence from={wordAt(NARR, "rb", "correta", 15)} layout="none"><Audio src={staticFile("sfx/memes/ding.mp3")} volume={0.4} /></Sequence></>;
        case "rc": return <><Comenta idx={2} selo="Errada · a pegadinha 🪤" errado="que o cabo trague" certo={<>que o cabo <span style={{ color: VERDE }}>traga</span></>} nota="“TRAGUE” EXISTE, MAS É DE TRAGAR 🚬" tNota="tragar" /><Sequence from={Math.max(0, wordAt(NARR, "rc", "pegadinha", 20) - 2)} durationInFrames={56} layout="none"><Audio src={staticFile("sfx/memes/faaa-limpo.mp3")} volume={0.45} /></Sequence></>;
        case "rd": return <><Comenta idx={3} selo="Errada ✗" errado="se ele trazesse" certo={<>se ele <span style={{ color: VERDE }}>trouxesse</span></>} nota="“TRAZESSE” NÃO EXISTE" tNota="trouxesse" /><Sequence from={wordAt(NARR, "rd", "errada", 15)} layout="none"><Audio src={staticFile("sfx/memes/erro.mp3")} volume={0.35} /></Sequence></>;
        case "dica": return <Dica />;
        case "fim": return <Fim />;
        default: return null;
      }
    }}
  />
);

export const CapaVerbosTrazer: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// PORTUGUÊS · PROVA POLICIAL</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 130, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase", color: C.white }}>Traga ou <span style={{ color: C.red, fontStyle: "italic" }}>trague?</span></div>
    <div style={{ position: "absolute", left: 80, top: 680, display: "flex", flexWrap: "wrap", gap: 18, width: 920 }}>
      {["trouxer", "trazer", "trouxesse", "trazesse"].map((v, i) => <span key={v} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 48, color: C.white, background: i % 2 ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 12, padding: "10px 22px" }}>{v}?</span>)}
    </div>
    <div style={{ position: "absolute", left: 80, top: 1000, fontFamily: FONT, fontWeight: 900, fontSize: 60, textTransform: "uppercase", color: C.white }}>Essa derruba <span style={{ color: C.red }}>muita gente</span> 👀</div>
  </AbsoluteFill>
);
