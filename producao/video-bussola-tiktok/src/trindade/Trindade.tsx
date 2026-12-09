// Polícia Municipal de Trindade (GO): fala real do prefeito Marden Júnior (Rádio Difusora Goiânia, enviada pelo usuário),
// Portal da Fé e card real do Radar da plataforma. Paleta do perfil. Fatos: só o que o prefeito disse
// (concurso da Polícia Municipal; cidade sem guarda; estrutura montada; previsão início de 2027); data, vagas e banca não divulgadas.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-trindade.json";
import { C, FONT, MONO, TACTICAL } from "../theme";
import { Check, Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
export const SCENES_TRINDADE: Scene[] = [
  { id: "fala", frames: 200 },
  { id: "v1", frames: 152, voz: "v1" },
  { id: "v2", frames: 166, voz: "v2" },
  { id: "v3", frames: 142, voz: "v3" },
  { id: "v4", frames: 170, voz: "v4" },
  { id: "v5", frames: 120, voz: "v5" },
];
export const TOTAL_TRINDADE = total(SCENES_TRINDADE);
// versão que chama para o grupo de WhatsApp (link na bio)
export const SCENES_TRINDADE_GRUPO: Scene[] = [...SCENES_TRINDADE.slice(0, 5), { id: "v5g", frames: 172, voz: "v5g" }];
export const TOTAL_TRINDADE_GRUPO = total(SCENES_TRINDADE_GRUPO);
const KEYS = ["grupo", "gratuito", "trindade", "concurso", "policia", "municipal", "prefeito", "guarda", "2027", "data", "vagas", "banca", "frente", "radar", "simulados", "bio", "eu", "vou", "manda"];

/** recorte de cima do clipe (prefeito + faixa), sem a parte do estúdio */
const Clipe: React.FC<{ som?: boolean; escuro?: number }> = ({ som, escuro = 0 }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, top: 400, width: 1080, height: 940, overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("trindade/clip.mp4")} muted={!som} volume={(fr) => interpolate(fr, [186, 196], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} style={{ width: 1080, height: 1920 }} />
    </div>
    {escuro ? <AbsoluteFill style={{ background: `rgba(14,14,17,${escuro})` }} /> : null}
  </AbsoluteFill>
);

const FALAS: [number, number, string][] = [[0, 70, "“Eu vou dar até uma primeira mão aqui…”"], [70, 200, "“…nós vamos realizar o concurso da Polícia Municipal.”"]];
const Fala: React.FC = () => {
  const f = useCurrentFrame();
  const cur = FALAS.find(([a, b]) => f >= a && f < b);
  const s = useSpring(0);
  return (
    <AbsoluteFill>
      <Clipe som />
      <div style={{ position: "absolute", left: 60, top: 170, width: 960, opacity: s }}>
        <Mono size={28} color={C.red}>// PRIMEIRA MÃO · TRINDADE (GO)</Mono>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 0.98, letterSpacing: -2.5, textTransform: "uppercase", color: C.white, marginTop: 8 }}>🚨 Vai ter <span style={{ color: C.red, fontStyle: "italic" }}>concurso!</span></div>
      </div>
      {cur ? (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1375, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, lineHeight: 1.15, textAlign: "center", color: C.white, background: "rgba(14,14,17,.86)", border: `3px solid ${C.red}`, borderRadius: 12, padding: "14px 22px" }}>{cur[2]}</div>
        </div>
      ) : null}
      <Mono size={22} color="rgba(255,255,255,.75)" style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center" }}>Prefeito Marden Júnior · Fonte: Rádio Difusora Goiânia</Mono>
    </AbsoluteFill>
  );
};

const Portal: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 152], [1.05, 1.18]);
  const pm = useSpring(wordAt(NARR, "v1", "policia", 30));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 430, width: 960, height: 560, borderRadius: 18, overflow: "hidden", border: `3px solid ${C.border}`, boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
        <Img src={staticFile("trindade/portal.jpg")} style={{ width: 960, height: 560, objectFit: "cover", transform: `scale(${z})` }} />
        <div style={{ position: "absolute", left: 16, bottom: 12, fontFamily: MONO, fontSize: 20, color: "#fff", background: "rgba(0,0,0,.55)", padding: "3px 10px", borderRadius: 6 }}>Portal da Fé · Trindade (GO)</div>
      </div>
      <Title size={96} parts={[{ t: "Trindade", br: true }, { t: "Polícia Municipal", hit: true }]} style={{ position: "absolute", left: 60, top: 190, width: 960 }} />
      <div style={{ position: "absolute", left: 60, top: 1030, width: 960, opacity: pm, transform: `translateY(${(1 - pm) * 20}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 50, textTransform: "uppercase", color: C.white }}>
        Concurso confirmado <span style={{ color: C.red }}>pelo prefeito</span>
      </div>
    </AbsoluteFill>
  );
};

const ITENS = [{ k: "guarda", t: "Cidade ainda sem guarda" }, { k: "estrutura", t: "Estrutura já montada" }, { k: "previsao", t: "Previsão: início de 2027" }];
const Fatos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Clipe escuro={0.82} />
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200 }}>// O QUE O PREFEITO DISSE</Mono>
      {ITENS.map((it, i) => {
        const at = wordAt(NARR, "v2", it.k, 10 + i * 50);
        const s = spring({ frame: f - at, fps, config: TACTICAL });
        const ultimo = i === 2;
        return (
          <div key={it.k} style={{ position: "absolute", left: 80, top: 290 + i * 190, width: 920, height: 160, display: "flex", alignItems: "center", gap: 24, background: ultimo ? C.red : "rgba(227,25,43,.14)", border: `3px solid ${C.red}`, borderRadius: 12, padding: "0 28px", opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
            <div style={{ width: 76, height: 76, flex: "none", borderRadius: 10, background: C.bg, border: `2px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={46} color="#22B35E" /></div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, letterSpacing: -1, textTransform: "uppercase", color: C.white }}>{it.t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Indefinido: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frente = useSpring(wordAt(NARR, "v3", "mas", 70));
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200 }}>// AINDA NÃO DIVULGADO</Mono>
      {["Data", "Vagas", "Banca"].map((t, i) => {
        const s = spring({ frame: f - wordAt(NARR, "v3", t, 6 + i * 12), fps, config: { damping: 12, stiffness: 240 } });
        return (
          <div key={t} style={{ position: "absolute", left: 80 + i * 315, top: 290, width: 290, height: 290, background: C.box, border: `3px solid ${C.border}`, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: s, transform: `scale(${0.7 + s * 0.3})` }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.red, lineHeight: 1 }}>?</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, textTransform: "uppercase", color: C.white, marginTop: 10 }}>{t}</div>
          </div>
        );
      })}
      <Title size={100} parts={[{ t: "Quem começa agora", br: true }, { t: "sai na frente", hit: true }]} style={{ position: "absolute", left: 80, top: 700, width: 920, opacity: frente }} delay={wordAt(NARR, "v3", "mas", 70)} />
    </AbsoluteFill>
  );
};

const Radar: React.FC = () => {
  const s = useSpring(4);
  const btn = useSpring(wordAt(NARR, "v4", "link", 120));
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200 }}>// RADAR DE EDITAIS · NA PLATAFORMA</Mono>
      <div style={{ position: "absolute", left: 140, top: 270, width: 800, opacity: s, transform: `translateY(${(1 - s) * 50}px) rotate(-1.5deg)` }}>
        <Img src={staticFile("trindade/radar-card.jpg")} style={{ width: 800, borderRadius: 14, border: `4px solid ${C.red}`, boxShadow: "0 30px 80px rgba(0,0,0,.6), 0 0 40px rgba(227,25,43,.35)" }} />
      </div>
      <div style={{ position: "absolute", left: 140, top: 1140, width: 800, height: 120, background: C.red, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white, opacity: btn, transform: `scale(${0.9 + btn * 0.1})`, boxShadow: "0 0 40px rgba(227,25,43,.55)" }}>TREINE AGORA · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(0);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  const m = useSpring(wordAt(NARR, "v5", "manda", 40));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 230, display: "flex", justifyContent: "center", opacity: s }}><Selo size={170} /></div>
      <div style={{ position: "absolute", left: 110, top: 470, width: 860, height: 170, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, opacity: s, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>COMENTA “EU VOU”</div>
      <div style={{ position: "absolute", left: 80, top: 720, width: 920, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, lineHeight: 1.1, textTransform: "uppercase", color: C.white, opacity: m }}>📲 Manda pra quem mora em <span style={{ color: C.red, fontStyle: "italic" }}>Trindade</span></div>
      <div style={{ position: "absolute", left: 80, top: 1450, width: 920, textAlign: "center", fontFamily: MONO, fontSize: 19, color: C.gray, lineHeight: 1.45 }}>Concurso anunciado pelo prefeito; edital ainda não publicado.<br />Plataforma educacional independente, sem vínculo com a Prefeitura.</div>
    </AbsoluteFill>
  );
};

const CtaGrupo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(0);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.03;
  const bio = useSpring(wordAt(NARR, "v5g", "link", 60));
  const m = useSpring(wordAt(NARR, "v5g", "manda", 110));
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", opacity: s }}>// GRUPO DE ESTUDOS GRATUITO</Mono>
      <div style={{ position: "absolute", left: 290, top: 250, width: 500, height: 500, opacity: s, transform: `scale(${(0.8 + s * 0.2) * pulse})` }}>
        <Img src={staticFile("trindade/grupo.png")} style={{ width: 500, height: 500, borderRadius: "50%" }} />
      </div>
      <div style={{ position: "absolute", left: 110, top: 800, width: 860, height: 140, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, opacity: bio, transform: `scale(${0.9 + bio * 0.1})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>ENTRA · LINK NA BIO 👆</div>
      <div style={{ position: "absolute", left: 80, top: 990, width: 920, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, lineHeight: 1.1, textTransform: "uppercase", color: C.white, opacity: m }}>📲 Manda pra quem mora em <span style={{ color: C.red, fontStyle: "italic" }}>Trindade</span></div>
      <div style={{ position: "absolute", left: 80, top: 1450, width: 920, textAlign: "center", fontFamily: MONO, fontSize: 19, color: C.gray, lineHeight: 1.45 }}>Concurso anunciado pelo prefeito; edital ainda não publicado.<br />Plataforma educacional independente, sem vínculo com a Prefeitura.</div>
    </AbsoluteFill>
  );
};

export const TrindadeGrupoVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_TRINDADE_GRUPO}
    narr={NARR}
    keys={KEYS}
    musica="trilha-trindade-grupo.wav"
    render={(id) => {
      switch (id) {
        case "fala": return <Fala />;
        case "v1": return <Portal />;
        case "v2": return <Fatos />;
        case "v3": return <Indefinido />;
        case "v4": return <Radar />;
        case "v5g": return <CtaGrupo />;
        default: return null;
      }
    }}
  />
);

export const TrindadeVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_TRINDADE}
    narr={NARR}
    keys={KEYS}
    musica="trilha-trindade.wav"
    render={(id) => {
      switch (id) {
        case "fala": return <Fala />;
        case "v1": return <Portal />;
        case "v2": return <Fatos />;
        case "v3": return <Indefinido />;
        case "v4": return <Radar />;
        case "v5": return <Cta />;
        default: return null;
      }
    }}
  />
);

export const CapaTrindade: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Img src={staticFile("trindade/portal.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover", opacity: 0.35 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,14,17,.55), rgba(14,14,17,.92) 60%)" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 330 }}>// TRINDADE (GO) · PRIMEIRA MÃO</Mono>
    <div style={{ position: "absolute", left: 80, top: 400, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 130, lineHeight: 0.95, letterSpacing: -5, textTransform: "uppercase", color: C.white }}>
      🚨 Vem concurso da <span style={{ color: C.red, fontStyle: "italic" }}>Polícia Municipal</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 1000, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 56, textTransform: "uppercase", color: C.white }}>Previsão: <span style={{ color: C.red }}>início de 2027</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center" }}><Selo size={160} /></div>
  </AbsoluteFill>
);
