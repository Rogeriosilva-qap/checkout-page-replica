// "Tudo num lugar só": as 8 ferramentas da plataforma como degraus de uma escada (paleta do perfil).
// Telas: prints reais da plataforma (public/anuncio, public/site, footage/bussola-tatica.mp4) e, para Fichas,
// Esqueleto e Cronograma/TAF, telas ilustrativas no visual da plataforma com conteúdo real
// (ficha "Excludentes de ilicitude" publicada; descrições da landing da plataforma).
// Ordem: o que os alunos mais usam primeiro (simulados e Caderno de Erros, pelos registros da plataforma).
import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBC } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadB } from "@remotion/google-fonts/Barlow";
import narrJson from "../data/narracao-tudo.json";
import { C, FONT, MONO, TACTICAL } from "../theme";
import { Check, Mono, Title, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const BC = loadBC("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
const BA = loadB("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
/** visual da plataforma (só dentro das telas) */
const P = { bg: "#141518", card: "#1B1D21", gold: "#D4A72C", goldSoft: "rgba(212,167,44,.14)", line: "rgba(212,167,44,.35)", white: "#F2F2F0", gray: "#8B8F98" };

export const SCENES_TUDO: Scene[] = [
  { id: "h", frames: 168, voz: "h" },
  { id: "v", frames: 116, voz: "v" },
  { id: "t1", frames: 138, voz: "t1" },
  { id: "t2", frames: 122, voz: "t2" },
  { id: "t3", frames: 108, voz: "t3" },
  { id: "t4", frames: 140, voz: "t4" },
  { id: "t5", frames: 108, voz: "t5" },
  { id: "t6", frames: 100, voz: "t6" },
  { id: "t7", frames: 118, voz: "t7" },
  { id: "t8", frames: 118, voz: "t8" },
  { id: "e", frames: 100, voz: "e" },
  { id: "fim", frames: 150, voz: "fim" },
];
export const TOTAL_TUDO = total(SCENES_TUDO);
const KEYS = ["flashcard", "questao", "simulado", "pdf", "lugar", "degrau", "pegadinha", "dominar", "erros", "revisar", "fichas", "jurisprudencia", "raio-x", "ponto", "bussola", "cobra", "esqueleto", "edital", "taf", "prova", "plataforma", "gratuito", "bio"];

const FERRAMENTAS = [
  { n: 1, nome: "Simulados", sub: "+ gabarito comentado" },
  { n: 2, nome: "Caderno de Erros", sub: "Modo Redenção" },
  { n: 3, nome: "Flashcards", sub: "revisão espaçada" },
  { n: 4, nome: "Fichas Táticas", sub: "lei + juris + pegadinha" },
  { n: 5, nome: "Raio-X", sub: "desempenho por matéria" },
  { n: 6, nome: "Bússola Tática", sub: "o que a banca cobra" },
  { n: 7, nome: "Esqueleto de Redação", sub: "pelo seu edital" },
  { n: 8, nome: "Cronograma + TAF", sub: "pela data da prova" },
];

// ---------------- peças ----------------
const MiniEscada: React.FC<{ cur: number }> = ({ cur }) => (
  <div style={{ position: "absolute", left: 740, top: 196, width: 196, height: 150, display: "flex", alignItems: "flex-end", gap: 4 }}>
    {FERRAMENTAS.map((t) => (
      <div key={t.n} style={{ flex: 1, height: 18 + t.n * 16, background: t.n === cur ? C.red : t.n < cur ? "rgba(227,25,43,.45)" : C.box, border: `2px solid ${t.n <= cur ? C.red : C.border}`, borderRadius: 3, boxShadow: t.n === cur ? "0 0 24px rgba(227,25,43,.6)" : "none" }} />
    ))}
  </div>
);

/** moldura de celular onde entram as telas */
const Tela: React.FC<{ children: React.ReactNode; tag?: string }> = ({ children, tag }) => {
  const s = useSpring(4);
  return (
    <div style={{ position: "absolute", left: 110, top: 470, width: 860, height: 720, borderRadius: 26, overflow: "hidden", border: `3px solid ${C.border}`, background: P.bg, boxShadow: "0 30px 80px rgba(0,0,0,.6), 0 0 0 10px #0A0A0C", opacity: s, transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + s * 0.06})` }}>
      {children}
      {tag ? <div style={{ position: "absolute", right: 16, bottom: 14, fontFamily: MONO, fontSize: 18, color: P.gray, background: "rgba(0,0,0,.55)", padding: "4px 10px", borderRadius: 6 }}>{tag}</div> : null}
    </div>
  );
};

/** print real com rolagem lenta (y0→y1 em px da imagem já escalada para 860 de largura) */
const Print: React.FC<{ src: string; y0?: number; y1?: number; from?: number; dur?: number }> = ({ src, y0 = 0, y1 = 0, from = 0, dur = 120 }) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [from, from + dur], [y0, y1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: 860, transform: `translateY(${-y}px)` }} />;
};

const Troca: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode }> = ({ at, a, b }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - o }}>{a}</AbsoluteFill>
      <AbsoluteFill style={{ opacity: o }}>{b}</AbsoluteFill>
    </>
  );
};

const Degrau: React.FC<{ n: number; titulo: string; hit: string; children: React.ReactNode }> = ({ n, titulo, hit, children }) => (
  <AbsoluteFill>
    <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 200 }}>// DEGRAU {n} DE 8</Mono>
    <Title size={74} parts={[{ t: titulo, br: true }, { t: hit, hit: true }]} style={{ position: "absolute", left: 80, top: 252, width: 660 }} delay={2} />
    <MiniEscada cur={n} />
    {children}
  </AbsoluteFill>
);

// ---------------- telas ilustrativas no visual da plataforma ----------------
const PT: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 26, color = P.white, style }) => (
  <div style={{ fontFamily: BA, fontWeight: 500, fontSize: size, lineHeight: 1.4, color, ...style }}>{children}</div>
);
const PH: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 30, color = P.white, style }) => (
  <div style={{ fontFamily: BC, fontWeight: 700, fontSize: size, letterSpacing: 1.5, textTransform: "uppercase", color, ...style }}>{children}</div>
);
const Card: React.FC<{ children: React.ReactNode; ouro?: boolean; style?: React.CSSProperties }> = ({ children, ouro, style }) => (
  <div style={{ background: ouro ? P.goldSoft : P.card, border: `2px solid ${ouro ? P.gold : "#2A2C31"}`, borderRadius: 10, padding: "20px 24px", marginBottom: 16, ...style }}>{children}</div>
);
const g = (t: string) => <b style={{ color: P.gold, fontWeight: 700 }}>{t}</b>;

const FichaTela: React.FC = () => {
  const f = useCurrentFrame();
  const y = interpolate(f, [40, 130], [0, 330], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 860, padding: 30, transform: `translateY(${-y}px)` }}>
      <PH size={22} color={P.gold}>Ficha tática · Direito Penal</PH>
      <PH size={46} style={{ margin: "6px 0 18px" }}>Excludentes de ilicitude</PH>
      <Card>
        <PH size={26} color={P.gold}>As 4 excludentes (CP, art. 23)</PH>
        <PT style={{ marginTop: 8 }}>Não há crime quando o agente pratica o fato em {g("estado de necessidade")}, em {g("legítima defesa")}, em {g("estrito cumprimento de dever legal")} ou no {g("exercício regular de direito")}.</PT>
      </Card>
      <Card>
        <PH size={22} color={P.gray}>Jurisprudência · STF, ADPF 779</PH>
        <PT style={{ marginTop: 6 }}>A tese da {g("legítima defesa da honra")} é inconstitucional: não pode ser usada no júri.</PT>
      </Card>
      <Card ouro>
        <PH size={26} color={P.gold}>Não confunda: a pegadinha mais cobrada</PH>
        <PT style={{ marginTop: 8 }}>{g("Legítima defesa")} → agressão humana injusta, {g("atual ou iminente")}.</PT>
        <PT style={{ marginTop: 6 }}>{g("Estado de necessidade")} → perigo {g("só atual")}: "iminente" no art. 24 é pegadinha.</PT>
      </Card>
    </div>
  );
};

const BLOCOS_RED = [
  { nome: "Introdução", l: "linhas 1–6", h: 6 },
  { nome: "Desenvolvimento 1", l: "linhas 7–14", h: 8 },
  { nome: "Desenvolvimento 2", l: "linhas 15–22", h: 8 },
  { nome: "Conclusão", l: "linhas 23–28", h: 6 },
];
const EsqueletoTela: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, padding: 30 }}>
      <PH size={22} color={P.gold}>Esqueleto de redação</PH>
      <PH size={44} style={{ margin: "6px 0 6px" }}>Raio-X da redação</PH>
      <PT size={24} color={P.gray} style={{ marginBottom: 18 }}>Dissertativo-argumentativo · até 30 linhas (regras do edital)</PT>
      {BLOCOS_RED.map((b, i) => {
        const s = spring({ frame: f - 20 - i * 12, fps: 30, config: TACTICAL });
        return (
          <div key={b.nome} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 12, opacity: s, transform: `translateX(${(1 - s) * 40}px)` }}>
            <div style={{ width: 12, height: b.h * 13, background: P.gold, borderRadius: 3 }} />
            <Card style={{ flex: 1, marginBottom: 0, padding: "14px 20px" }}>
              <PH size={28}>{b.nome}</PH>
              <PT size={22} color={P.gold} style={{ fontFamily: "JetBrains Mono, monospace" }}>{b.l}</PT>
            </Card>
          </div>
        );
      })}
    </div>
  );
};

const DIAS = [["SEG", "Português 60 min · Penal 40 min"], ["TER", "Constitucional 50 min · Matemática 50 min"], ["QUA", "Legislação 60 min · Revisão de erros 30 min"], ["QUI", "Português 50 min · Informática 40 min"]];
const TAF = ["Corrida", "Flexão de braço", "Abdominal", "Barra"];
const CronogramaTela: React.FC = () => {
  const f = useCurrentFrame();
  const troca = interpolate(f, [62, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", inset: 0, padding: 30, opacity: 1 - troca }}>
        <PH size={22} color={P.gold}>Cronograma tático</PH>
        <PH size={44} style={{ margin: "6px 0 18px" }}>Sua semana de estudo</PH>
        {DIAS.map(([d, m], i) => {
          const s = spring({ frame: f - 8 - i * 7, fps: 30, config: TACTICAL });
          return (
            <Card key={d} style={{ display: "flex", gap: 20, alignItems: "center", opacity: s, padding: "16px 22px" }}>
              <PH size={30} color={P.gold} style={{ width: 70 }}>{d}</PH>
              <PT size={25}>{m}</PT>
            </Card>
          );
        })}
      </div>
      <div style={{ position: "absolute", inset: 0, padding: 30, opacity: troca }}>
        <PH size={22} color={P.gold}>Plano de TAF</PH>
        <PH size={44} style={{ margin: "6px 0 6px" }}>Índices do seu edital</PH>
        <PT size={24} color={P.gray} style={{ marginBottom: 18 }}>Treinos na semana e registro das suas marcas</PT>
        {TAF.map((t, i) => {
          const s = spring({ frame: f - 72 - i * 6, fps: 30, config: TACTICAL });
          return (
            <Card key={t} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: s, padding: "16px 22px" }}>
              <PH size={30}>{t}</PH>
              <PT size={22} color={P.gold} style={{ fontFamily: "JetBrains Mono, monospace" }}>registrar marca</PT>
            </Card>
          );
        })}
      </div>
    </>
  );
};

// ---------------- cenas ----------------
const APPS = [
  { t: "FLASHCARDS", x: 90, y: 430, r: -6 },
  { t: "SITE DE QUESTÕES", x: 330, y: 560, r: 4 },
  { t: "SIMULADOS", x: 150, y: 720, r: -3 },
  { t: "RESUMO_FINAL_v3.pdf", x: 360, y: 860, r: 5 },
  { t: "CRONOGRAMA.xlsx", x: 120, y: 990, r: -4 },
];
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = [wordAt(NARR, "h", "flashcard", 10), wordAt(NARR, "h", "questao", 40), wordAt(NARR, "h", "simulado", 70), wordAt(NARR, "h", "pdf", 110), wordAt(NARR, "h", "perdido", 130) + 4];
  return (
    <AbsoluteFill>
      <Title size={92} parts={[{ t: "Estudando", br: true }, { t: "espalhado?", hit: true }]} style={{ position: "absolute", left: 80, top: 200 }} />
      {APPS.map((a, i) => {
        const s = spring({ frame: f - ats[i], fps, config: { damping: 14, stiffness: 220 } });
        const shake = f > ats[4] + 10 ? Math.sin(f * 1.7 + i) * 6 : 0;
        return (
          <div key={a.t} style={{ position: "absolute", left: a.x + shake, top: a.y, width: 560, height: 220, opacity: s, transform: `rotate(${a.r}deg) scale(${0.6 + s * 0.4})`, background: C.box, border: `2px solid ${C.border}`, borderRadius: 14, boxShadow: "0 20px 50px rgba(0,0,0,.6)", overflow: "hidden" }}>
            <div style={{ height: 44, background: "#22222A", display: "flex", alignItems: "center", gap: 10, padding: "0 16px" }}>
              {[0, 1, 2].map((k) => <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: k === 0 ? C.red : "#3A3A44" }} />)}
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.gray, marginLeft: 8 }}>{a.t}</span>
            </div>
            <div style={{ padding: 20 }}>{[0.9, 0.7, 0.8].map((w, k) => <div key={k} style={{ height: 16, width: `${w * 100}%`, background: "#26262E", borderRadius: 4, marginBottom: 14 }} />)}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Virada: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: TACTICAL });
  const deg = wordAt(NARR, "v", "degrau", 60);
  const d = spring({ frame: f - deg, fps, config: TACTICAL });
  return (
    <AbsoluteFill>
      {APPS.map((a, i) => (
        <div key={a.t} style={{ position: "absolute", left: interpolate(s, [0, 1], [a.x, 260]), top: interpolate(s, [0, 1], [a.y, 640]), width: 560, height: 220, opacity: 1 - s, transform: `rotate(${a.r * (1 - s)}deg) scale(${1 - s * 0.5})`, background: C.box, border: `2px solid ${C.border}`, borderRadius: 14, zIndex: i }} />
      ))}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 330, display: "flex", justifyContent: "center", opacity: s, transform: `scale(${0.6 + s * 0.4})` }}><Selo size={230} /></div>
      <Title size={96} parts={[{ t: "Tudo num", br: true }, { t: "lugar só.", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: 620, textAlign: "center" }} delay={6} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 880, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 8, opacity: d }}>
        {FERRAMENTAS.map((t) => {
          const k = spring({ frame: f - deg - t.n * 2, fps, config: TACTICAL });
          return <div key={t.n} style={{ width: 70, height: (24 + t.n * 22) * k, background: t.n === 8 ? C.red : C.box, border: `3px solid ${C.red}`, borderRadius: 4 }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Escada: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ROW = 96;
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 190 }}>// 8 DEGRAUS · 1 PLATAFORMA</Mono>
      {FERRAMENTAS.map((t, i) => {
        const row = 7 - i;
        const s = spring({ frame: f - i * 5, fps, config: TACTICAL });
        const left = 80 + i * 28;
        return (
          <div key={t.n} style={{ position: "absolute", left, top: 250 + row * ROW, width: 640, height: ROW - 12, display: "flex", alignItems: "center", gap: 18, padding: "0 20px", background: i === 7 ? C.red : "rgba(227,25,43,.14)", border: `3px solid ${C.red}`, borderRadius: 10, opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
            <div style={{ width: 52, height: 52, flex: "none", borderRadius: 8, background: C.bg, border: `2px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={30} color="#22B35E" /></div>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, letterSpacing: -1, textTransform: "uppercase", color: C.white }}>{t.nome}</span>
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
  const btnAt = Math.min(frames - 60, wordAt(NARR, "fim", "link", 30));
  const btn = spring({ frame: f - btnAt, fps, config: { damping: 200, stiffness: 300 } });
  const pulse = f > btnAt + 8 ? 1 + Math.sin(((f - btnAt) / fps) * Math.PI * 3.2) * 0.035 : 1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 210, display: "flex", justifyContent: "center", opacity: selo, transform: `scale(${0.8 + selo * 0.2})` }}><Selo size={200} /></div>
      <Title size={96} parts={[{ t: "Comece pelo", br: true }, { t: "plano", hit: true }, { t: "gratuito", hit: true }]} style={{ position: "absolute", left: 0, width: 1080, top: 450, textAlign: "center" }} delay={2} />
      <Mono size={28} color={C.white} style={{ position: "absolute", left: 80, top: 690, width: 920, textAlign: "center", lineHeight: 1.45, opacity: useSpring(14) }}>
        SIMULADOS · FLASHCARDS · FICHAS · REDAÇÃO<br />CRONOGRAMA · TAF · RAIO-X · BÚSSOLA
      </Mono>
      <div style={{ position: "absolute", left: 120, top: 860, width: 840, height: 130, background: C.red, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, letterSpacing: -1.5, color: C.white, opacity: btn, transform: `translateY(${(1 - btn) * 30}px) scale(${pulse})`, boxShadow: `0 0 ${30 + (pulse - 1) * 800}px rgba(227,25,43,.55)` }}>
        LINK NA BIO 👆
      </div>
      <div style={{ position: "absolute", left: 80, top: 1450, width: 920, textAlign: "center", fontFamily: MONO, fontSize: 19, color: C.gray, lineHeight: 1.45 }}>
        Algumas ferramentas são exclusivas dos planos pagos.<br />Plataforma educacional independente. Não garantimos aprovação.
      </div>
    </AbsoluteFill>
  );
};

export const TudoEmUmVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_TUDO}
    narr={NARR}
    keys={KEYS}
    musica="trilha-tudo.wav"
    render={(id, frames) => {
      switch (id) {
        case "h": return <Gancho />;
        case "v": return <Virada />;
        case "t1": return <Degrau n={1} titulo="Simulado +" hit="pegadinha"><Tela><Troca at={wordAt(NARR, "t1", "gabarito", 60)} a={<Print src="anuncio/prova-pmsp.jpg" y0={0} y1={120} dur={70} />} b={<Print src="anuncio/gabarito-comentado.jpg" />} /></Tela></Degrau>;
        case "t2": return <Degrau n={2} titulo="Caderno de" hit="erros"><Tela><Troca at={wordAt(NARR, "t2", "volta", 60)} a={<Print src="site/red-marcada.jpg" y0={40} y1={40} />} b={<Print src="site/red-dominada.jpg" y0={300} y1={480} from={0} dur={60} />} /></Tela></Degrau>;
        case "t3": return <Degrau n={3} titulo="Flash" hit="cards"><Tela><Troca at={wordAt(NARR, "t3", "revisar", 50)} a={<AbsoluteFill style={{ background: P.bg, alignItems: "center", justifyContent: "center" }}><Img src={staticFile("anuncio/flashcard-frente.jpg")} style={{ width: 800 }} /></AbsoluteFill>} b={<AbsoluteFill style={{ background: P.bg, alignItems: "center", justifyContent: "center" }}><Img src={staticFile("anuncio/flashcard-resposta.jpg")} style={{ width: 600 }} /></AbsoluteFill>} /></Tela></Degrau>;
        case "t4": return <Degrau n={4} titulo="Fichas" hit="táticas"><Tela tag="tela ilustrativa"><FichaTela /></Tela></Degrau>;
        case "t5": return <Degrau n={5} titulo="Raio-X" hit="tático"><Tela><Print src="site/raio-x.jpg" y0={60} y1={140} dur={100} /></Tela></Degrau>;
        case "t6": return <Degrau n={6} titulo="Bússola" hit="tática"><Tela><div style={{ position: "absolute", left: 0, top: -260, width: 860 }}><OffthreadVideo src={staticFile("footage/bussola-tatica.mp4")} startFrom={Math.round(43 * 30)} playbackRate={1} muted style={{ width: 860 }} /></div></Tela></Degrau>;
        case "t7": return <Degrau n={7} titulo="Esqueleto de" hit="redação"><Tela tag="tela ilustrativa"><EsqueletoTela /></Tela></Degrau>;
        case "t8": return <Degrau n={8} titulo="Cronograma" hit="+ TAF"><Tela tag="tela ilustrativa"><CronogramaTela /></Tela></Degrau>;
        case "e": return <Escada />;
        case "fim": return <Cta frames={frames} />;
        default: return null;
      }
    }}
  />
);

export const CapaTudoEmUm: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 45% at 50% 50%,rgba(227,25,43,.18),rgba(227,25,43,0) 70%)" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// 8 FERRAMENTAS · 1 PLATAFORMA</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, textTransform: "uppercase", color: C.white }}>
      Pare de estudar <span style={{ color: C.red, fontStyle: "italic" }}>espalhado</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 820, width: 920, display: "flex", flexWrap: "wrap", gap: 14 }}>
      {FERRAMENTAS.map((t) => (
        <div key={t.n} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.white, background: C.box, border: `2px solid ${C.red}`, borderRadius: 8, padding: "10px 16px" }}>{t.nome}</div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center" }}><Selo size={170} /></div>
  </AbsoluteFill>
);
