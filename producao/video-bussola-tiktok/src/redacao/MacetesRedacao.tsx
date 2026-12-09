// Série Macetes: "Trava na 1ª linha da redação?": 3 macetes (1ª linha = lei/fato + porém; intro promete 2 motivos;
// desenvolvimento = tópico, prova, análise). Paleta do perfil. Base: CF art. 144 ("dever do Estado").
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-macetes-redacao.json";
import { C, FONT, MONO, TACTICAL } from "../theme";
import { Check, Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
export const SCENES_MACETES_RED: Scene[] = [
  { id: "h1", frames: 128, voz: "h1" },
  { id: "h2", frames: 121, voz: "h2" },
  { id: "m1", frames: 330, voz: "m1" },
  { id: "m2", frames: 356, voz: "m2" },
  { id: "m3", frames: 314, voz: "m3" },
  { id: "rec", frames: 226, voz: "rec" },
  { id: "fim", frames: 200, voz: "fim" },
];
export const TOTAL_MACETES_RED = total(SCENES_MACETES_RED);
const KEYS = ["primeira", "linha", "introducao", "desenvolver", "macetes", "lei", "fato", "porem", "motivos", "motivo", "topico", "prova", "analise", "tese", "salva", "esqueleto", "bio"];

const PAPEL = "#F7F5F0";
const TINTA = "#15151A";
const Label: React.FC<{ t: string }> = ({ t }) => <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200, opacity: useSpring(0) }}>{t}</Mono>;

const Chip: React.FC<{ t: string; at: number; red?: boolean }> = ({ t, at, red }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 240 } });
  return <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: -1, textTransform: "uppercase", color: C.white, background: red ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 10, padding: "12px 20px", opacity: f >= at ? 1 : 0, transform: `scale(${0.7 + s * 0.3})` }}>{t}</div>;
};

/** folha pautada com texto sendo escrito */
const Folha: React.FC<{ top: number; h: number; texto: string; de: number; ate: number; cursor?: boolean; destaque?: string[] }> = ({ top, h, texto, de, ate, cursor = true, destaque = [] }) => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [de, ate], [0, texto.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const vis = texto.slice(0, n);
  const pisca = Math.floor(f / 15) % 2 === 0;
  let parts: React.ReactNode[] = [vis];
  destaque.forEach((d) => {
    parts = parts.flatMap((p) => (typeof p === "string" ? p.split(d).flatMap((x, i, arr) => (i < arr.length - 1 ? [x, <span key={d + i} style={{ color: C.red, fontWeight: 800 }}>{d}</span>] : [x])) : [p]));
  });
  return (
    <div style={{ position: "absolute", left: 80, top, width: 920, height: h, background: PAPEL, borderRadius: 18, boxShadow: "0 30px 70px rgba(0,0,0,.55)", overflow: "hidden", backgroundImage: "repeating-linear-gradient(transparent 0 55px, #D9D6CE 55px 57px)", backgroundPosition: "0 28px" }}>
      <div style={{ position: "absolute", left: 70, top: 0, bottom: 0, width: 3, background: "rgba(227,25,43,.45)" }} />
      <div style={{ position: "absolute", left: 92, right: 36, top: 32, fontFamily: "Kalam, 'Comic Sans MS', cursive", fontFamily2: undefined, fontSize: 42, lineHeight: "57px", color: TINTA } as React.CSSProperties}>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42 }}>{parts}</span>
        {cursor ? <span style={{ display: "inline-block", width: 4, height: 40, background: C.red, marginLeft: 4, verticalAlign: "-6px", opacity: pisca ? 1 : 0 }} /> : null}
      </div>
    </div>
  );
};

/** FAAAH (som enviado pelo usuário) logo depois de "Trava na primeira linha da redação?", na pausa da fala */
const FAAAH_AT = 52;
const Gancho: React.FC<{ parte: 1 | 2 }> = ({ parte }) => {
  const f = useCurrentFrame();
  const s2 = useSpring(4);
  const shake = parte === 1 && f > FAAAH_AT && f < FAAAH_AT + 60 ? Math.sin(f * 2.3) * 9 : 0;
  return (
    <AbsoluteFill>
      <Label t="// MACETES · REDAÇÃO" />
      <Title size={104} parts={[{ t: "Travou na", br: true }, { t: "1ª linha?", hit: true }]} style={{ position: "absolute", left: 80, top: 260 }} delay={parte === 1 ? 0 : -30} />
      <div style={{ transform: `translateX(${shake}px) rotate(${shake * 0.15}deg)` }}><Folha top={540} h={330} texto="" de={0} ate={1} /></div>
      <Mono size={26} color={C.gray} style={{ position: "absolute", left: 80, top: 890 }}>LINHAS: 0/30</Mono>
      {parte === 1 && f > FAAAH_AT ? <div style={{ position: "absolute", left: 0, width: 1080, top: 600, textAlign: "center", fontSize: 150, transform: `scale(${Math.min(1, (f - FAAAH_AT) / 6)})` }}>😩</div> : null}
      {parte === 1 ? <Sequence from={FAAAH_AT} durationInFrames={76}><Audio src={staticFile("sfx/memes/faaa-meme.mp3")} volume={(fr) => 0.55 * interpolate(fr, [60, 76], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence> : null}
      {parte === 2 ? (
        <div style={{ position: "absolute", left: 80, top: 960, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.1, textTransform: "uppercase", color: C.white, opacity: s2, transform: `translateY(${(1 - s2) * 24}px)` }}>
          Ou a introdução sai e o <span style={{ color: C.red, fontStyle: "italic" }}>desenvolvimento não?</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const M1: React.FC = () => {
  const lei = wordAt(NARR, "m1", "lei", 70);
  const porem = wordAt(NARR, "m1", "porem", 100);
  const ex = wordAt(NARR, "m1", "exemplo", 130);
  return (
    <AbsoluteFill>
      <Label t="// MACETE 1 · A 1ª LINHA" />
      <Title size={84} parts={[{ t: "A 1ª linha nasce", br: true }, { t: "do tema", hit: true }]} style={{ position: "absolute", left: 80, top: 252 }} />
      <div style={{ position: "absolute", left: 80, top: 450, width: 920, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <Chip t="Lei ou fato" at={lei} />
        <Chip t="+" at={porem - 4} red />
        <Chip t="No entanto…" at={porem} />
      </div>
      <Folha top={620} h={420} de={ex + 6} ate={ex + 120} destaque={["No entanto"]} texto="A Constituição Federal define a segurança pública como dever do Estado. No entanto, a violência ainda assusta muitas cidades brasileiras…" />
    </AbsoluteFill>
  );
};

const M2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ex = wordAt(NARR, "m2", "exemplo", 80);
  const pronto = wordAt(NARR, "m2", "pronto", 200);
  const seg = wordAt(NARR, "m2", "segundo", 260);
  const a1 = spring({ frame: f - pronto - 8, fps, config: TACTICAL });
  const a2 = spring({ frame: f - seg, fps, config: TACTICAL });
  const Seta: React.FC<{ s: number; de: string; para: string; top: number }> = ({ s, de, para, top }) => (
    <div style={{ position: "absolute", left: 80, top, width: 920, display: "flex", alignItems: "center", gap: 18, opacity: s, transform: `translateX(${(1 - s) * -50}px)` }}>
      <div style={{ flex: 1, background: "rgba(227,25,43,.14)", border: `3px solid ${C.red}`, borderRadius: 10, padding: "16px 20px", fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.white }}>{de}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.red }}>→</div>
      <div style={{ width: 300, background: C.red, borderRadius: 10, padding: "16px 20px", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: C.white, textAlign: "center", textTransform: "uppercase" }}>{para}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Label t="// MACETE 2 · A INTRODUÇÃO" />
      <Title size={84} parts={[{ t: "Prometa", br: true }, { t: "2 motivos", hit: true }]} style={{ position: "absolute", left: 80, top: 252 }} />
      <Folha top={470} h={300} de={ex + 6} ate={ex + 110} cursor={f < pronto} destaque={["falta de prevenção", "desigualdade social"]} texto="…Isso ocorre pela falta de prevenção e pela desigualdade social." />
      <Seta s={a1} de="falta de prevenção" para="1º desenv." top={820} />
      <Seta s={a2} de="desigualdade social" para="2º desenv." top={960} />
    </AbsoluteFill>
  );
};

const PASSOS = [
  { k: "topico", t: "Frase-tópico", d: "diz qual é o motivo" },
  { k: "prova", t: "Prova", d: "lei, dado ou fato" },
  { k: "analise", t: "Análise", d: "liga a prova à sua tese" },
];
const M3: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Label t="// MACETE 3 · O DESENVOLVIMENTO" />
      <Title size={84} parts={[{ t: "Todo parágrafo,", br: true }, { t: "3 passos", hit: true }]} style={{ position: "absolute", left: 80, top: 252 }} />
      {PASSOS.map((p, i) => {
        const at = wordAt(NARR, "m3", p.k, 100 + i * 60);
        const s = spring({ frame: f - at, fps, config: TACTICAL });
        return (
          <div key={p.k} style={{ position: "absolute", left: 80, top: 480 + i * 210, width: 920, height: 180, display: "flex", alignItems: "center", gap: 28, background: C.box, border: `2px solid ${C.border}`, borderLeft: `10px solid ${C.red}`, borderRadius: 12, padding: "0 30px", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.red, fontStyle: "italic", width: 80 }}>{i + 1}</div>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, textTransform: "uppercase", letterSpacing: -1.5, color: C.white }}>{p.t}</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gray, marginTop: 6 }}>{p.d}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const REC = [
  { k: "primeira", t: "1ª linha: lei/fato + porém" },
  { k: "introducao", t: "Introdução promete 2 motivos" },
  { k: "desenvolvimento", t: "Desenv.: tópico, prova, análise" },
];
const Rec: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Label t="// RESUMO · PRINTA" />
      <Title size={96} parts={[{ t: "Nunca mais", br: true }, { t: "travar", hit: true }]} style={{ position: "absolute", left: 80, top: 252 }} />
      {REC.map((r, i) => {
        const at = wordAt(NARR, "rec", r.k, 20 + i * 60);
        const s = spring({ frame: f - at, fps, config: TACTICAL });
        return (
          <div key={r.k} style={{ position: "absolute", left: 80, top: 500 + i * 170, width: 920, height: 140, display: "flex", alignItems: "center", gap: 24, background: "rgba(227,25,43,.12)", border: `3px solid ${C.red}`, borderRadius: 12, padding: "0 26px", opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
            <div style={{ width: 70, height: 70, flex: "none", borderRadius: 10, background: C.bg, border: `2px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={44} color="#22B35E" /></div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: -1, color: C.white }}>{r.t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const selo = useSpring(0);
  const btnAt = Math.min(frames - 60, wordAt(NARR, "fim", "link", 120));
  const btn = spring({ frame: f - btnAt, fps, config: { damping: 200, stiffness: 300 } });
  const pulse = f > btnAt + 8 ? 1 + Math.sin(((f - btnAt) / fps) * Math.PI * 3.2) * 0.035 : 1;
  const esq = useSpring(wordAt(NARR, "fim", "esqueleto", 50));
  return (
    <AbsoluteFill>
      <Title size={110} parts={[{ t: "💾 Salva", br: true }, { t: "pra treinar", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: 250, textAlign: "center" }} />
      <div style={{ position: "absolute", left: 120, top: 560, width: 840, background: C.box, border: `2px solid ${C.border}`, borderLeft: `10px solid ${C.red}`, borderRadius: 12, padding: "26px 30px", opacity: esq }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white, textTransform: "uppercase" }}>Esqueleto de redação</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray, marginTop: 8 }}>montado pelas regras do seu edital</div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 790, display: "flex", justifyContent: "center", opacity: selo }}><Selo size={150} /></div>
      <div style={{ position: "absolute", left: 140, top: 980, width: 800, height: 120, background: C.red, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.white, opacity: btn, transform: `scale(${pulse})`, boxShadow: `0 0 ${30 + (pulse - 1) * 800}px rgba(227,25,43,.55)` }}>LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const MacetesRedacaoVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_MACETES_RED}
    narr={NARR}
    keys={KEYS}
    musica="trilha-macetes-redacao.wav"
    render={(id, frames) => {
      switch (id) {
        case "h1": return <Gancho parte={1} />;
        case "h2": return <Gancho parte={2} />;
        case "m1": return <M1 />;
        case "m2": return <M2 />;
        case "m3": return <M3 />;
        case "rec": return <Rec />;
        case "fim": return <Cta frames={frames} />;
        default: return null;
      }
    }}
  />
);

export const CapaMacetesRedacao: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 45% at 50% 50%,rgba(227,25,43,.18),rgba(227,25,43,0) 70%)" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// MACETES · REDAÇÃO</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 140, lineHeight: 0.95, letterSpacing: -5, textTransform: "uppercase", color: C.white }}>
      Travou na <span style={{ color: C.red, fontStyle: "italic" }}>1ª linha?</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 720, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1.1, textTransform: "uppercase", color: C.white }}>3 macetes pra começar e <span style={{ color: C.red }}>desenvolver</span></div>
    <div style={{ position: "absolute", left: 80, top: 960, width: 920, height: 260, background: PAPEL, borderRadius: 18, backgroundImage: "repeating-linear-gradient(transparent 0 55px, #D9D6CE 55px 57px)", backgroundPosition: "0 28px" }}>
      <div style={{ position: "absolute", left: 70, top: 0, bottom: 0, width: 3, background: "rgba(227,25,43,.45)" }} />
      <div style={{ position: "absolute", left: 92, top: 36, width: 5, height: 44, background: C.red }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center" }}><Selo size={150} /></div>
  </AbsoluteFill>
);
