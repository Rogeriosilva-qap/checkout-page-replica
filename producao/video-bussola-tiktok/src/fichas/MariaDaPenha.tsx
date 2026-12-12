// Lei Maria da Penha: 5 questões (1 de múltipla escolha + 4 de certo ou errado rápidas) → Ficha Tática → CTA (comentar, seguir, link).
// Base: Lei 11.340/2006, art. 5º, III (Súmula 600 STJ); agressor homem ou mulher; art. 12-C, III e § 1º; art. 24-A, § 2º;
// art. 41 (Súmula 536 STJ). Ficha real da plataforma com só "O que é violência doméstica" e "Não confunda" legíveis.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-maria-da-penha.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { HANDLE, Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const VERDE = "#22B35E";
const GOLD = "#E2B53E";
const CE = 75;
export const SCENES_MARIA_DA_PENHA: Scene[] = [
  { id: "h", frames: 130, voz: "h" },
  { id: "q1", frames: 408, voz: "q1" },
  { id: "ct1", frames: 120 },
  { id: "r1", frames: 195, voz: "r1" },
  { id: "rap", frames: 65, voz: "rap" },
  { id: "q2", frames: 95, voz: "q2" }, { id: "ct2", frames: CE }, { id: "r2", frames: 170, voz: "r2" },
  { id: "q3", frames: 180, voz: "q3" }, { id: "ct3", frames: CE }, { id: "r3", frames: 110, voz: "r3" },
  { id: "q4", frames: 152, voz: "q4" }, { id: "ct4", frames: CE }, { id: "r4", frames: 115, voz: "r4" },
  { id: "q5", frames: 140, voz: "q5" }, { id: "ct5", frames: CE }, { id: "r5", frames: 195, voz: "r5" },
  { id: "fc", frames: 175, voz: "fc" },
  { id: "fim", frames: 200, voz: "fim" },
];
export const TOTAL_MARIA_DA_PENHA = total(SCENES_MARIA_DA_PENHA);
const KEYS = ["penha", "cinco", "acerta", "nunca", "juntos", "agride", "independe", "afeto", "sumula", "seiscentos", "certo", "errado", "rapidinho", "homem", "mulher", "comarca", "delegado", "policial", "afastar", "juiz", "vinte", "fianca", "transacao", "ficha", "tatica", "acertou", "comenta", "segue", "bio"];
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });
const Som: React.FC<{ at: number; src: string; vol: number; dur?: number }> = ({ at, src, vol, dur = 60 }) => <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>;

const Placar: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "absolute", right: 70, top: 200, display: "flex", gap: 10 }}>
    {[1, 2, 3, 4, 5].map((i) => <div key={i} style={{ width: 44, height: 12, borderRadius: 6, background: i <= n ? C.red : "rgba(255,255,255,.15)" }} />)}
  </div>
);
const Contagem: React.FC<{ de: number; passo: number }> = ({ de, passo }) => {
  const f = useCurrentFrame();
  const n = Math.max(1, de - Math.floor(f / passo));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}>
        <span style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 96, color: C.white, background: C.red, borderRadius: 24, padding: "0 38px", transform: `scale(${1 + 0.12 * Math.max(0, 1 - (f % passo) / 10)})` }}>{n}</span>
      </div>
      <Audio src={staticFile("sfx/memes/relogio.wav")} volume={0.35} />
    </>
  );
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "h", "acerta", 80), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 240, opacity: useSpring(0) }}>// LEI 11.340/2006 · PROVA POLICIAL</Mono>
      <Title size={120} parts={[{ t: "Maria da", br: true }, { t: "Penha:", hit: true }, { t: " 5", br: true }, { t: "questões" }]} style={{ position: "absolute", left: 80, top: 310, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 800, fontFamily: FONT, fontWeight: 900, fontSize: 60, textTransform: "uppercase", color: C.white, background: C.red, padding: "10px 28px", borderRadius: 12, opacity: a, transform: `scale(${0.7 + a * 0.3}) rotate(-2deg)` }}>Quantas você acerta? 🎯</div>
    </AbsoluteFill>
  );
};

const ALTS = [["A", "Não, precisa morar junto."], ["B", "Sim, independe de coabitação."], ["C", "Só se tiverem filhos."], ["D", "Só se forem casados."]];
const Q1: React.FC<{ fase: 0 | 1 | 2 }> = ({ fase }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = fase === 0 ? ["Não", "Sim", "filhos", "casados"].map((k, i) => wordAt(NARR, "q1", k, 280 + i * 30) - 6) : [0, 0, 0, 0];
  const card = fase === 0 ? useSpring(0) : 1;
  const ok = fase === 2 ? pop(f, 4, fps) : 0;
  const nota = fase === 2 ? pop(f, wordAt(NARR, "r1", "Súmula", 120), fps) : 0;
  return (
    <AbsoluteFill>
      <Placar n={1} />
      <div style={{ position: "absolute", left: 60, top: 240, width: 960, background: "#F7F5F0", borderRadius: 18, padding: "28px 36px", opacity: card, transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, letterSpacing: 1 }}>QUESTÃO 1/5 · LEI MARIA DA PENHA</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: "#15151A", marginTop: 10 }}>
          Ana namorou Pedro por 2 anos, mas eles <b style={{ color: C.red }}>nunca moraram juntos</b>. Depois do término, Pedro agride Ana. Aplica-se a Lei Maria da Penha?
        </div>
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
          {ALTS.map(([l, t], i) => {
            const s = fase === 0 ? pop(f, ats[i], fps) : 1;
            const certa = i === 1 && fase === 2;
            return (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 16px", borderRadius: 12, border: `3px solid ${certa && ok > 0.5 ? VERDE : "#D9D4C8"}`, background: certa ? `rgba(34,179,94,${0.18 * ok})` : "transparent", opacity: fase === 2 && !certa ? 0.4 : s, transform: `translateX(${(1 - s) * -40}px)` }}>
                <div style={{ width: 54, height: 54, borderRadius: 27, border: "3px solid #15151A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#15151A" }}>{l}</div>
                <div style={{ flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#15151A" }}>{t}</div>
                {certa ? <div style={{ fontSize: 50, color: VERDE, fontWeight: 900, opacity: ok, transform: `scale(${ok})` }}>✓</div> : null}
              </div>
            );
          })}
        </div>
      </div>
      {fase === 1 ? <Contagem de={4} passo={30} /> : null}
      {fase === 2 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", opacity: nota, transform: `scale(${1.5 - nota * 0.5}) rotate(-3deg)` }}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 12, padding: "8px 26px" }}>Súmula 600 STJ · sem coabitação</span>
          </div>
          <Som at={2} src="sfx/memes/ding.mp3" vol={0.4} />
          <Som at={wordAt(NARR, "r1", "Súmula", 120)} src="sfx/memes/carimbo.mp3" vol={0.45} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Rapido: React.FC = () => {
  const s = useSpring(0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 0.95, textTransform: "uppercase", color: C.white, transform: `scale(${0.6 + s * 0.4})`, opacity: s }}>Certo<br /><span style={{ color: C.red, fontStyle: "italic" }}>ou errado?</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.gray, opacity: s }}>⚡ RAPIDINHO · 4 QUESTÕES</div>
      <Som at={0} src="sfx/memes/whoosh.mp3" vol={0.4} />
    </AbsoluteFill>
  );
};

type CEq = { n: number; voz: string; rvoz: string; texto: React.ReactNode; certo: boolean; expl: React.ReactNode; faaah?: boolean };
const QS: Record<string, CEq> = {
  "2": { n: 2, voz: "q2", rvoz: "r2", certo: false, faaah: true, texto: <>Na Lei Maria da Penha, o <b style={{ color: C.red }}>agressor</b> tem que ser homem.</>, expl: <>Vítima: sempre <b>mulher</b>. Agressor: <b>homem ou mulher</b> (ex.: filha que agride a mãe).</> },
  "3": { n: 3, voz: "q3", rvoz: "r3", certo: true, texto: <>Em município que <b>não é sede de comarca</b> e sem delegado disponível, o <b style={{ color: C.red }}>policial</b> pode afastar o agressor do lar.</>, expl: <>Art. 12-C, III. O juiz é comunicado em até <b>24 horas</b>.</> },
  "4": { n: 4, voz: "q4", rvoz: "r4", certo: false, faaah: true, texto: <>Preso em flagrante por descumprir medida protetiva, o <b style={{ color: C.red }}>delegado</b> pode conceder fiança.</>, expl: <>Art. 24-A, § 2º: <b>só o juiz</b> concede fiança.</> },
  "5": { n: 5, voz: "q5", rvoz: "r5", certo: false, texto: <>Lesão corporal leve contra a mulher, no ambiente doméstico, admite <b style={{ color: C.red }}>transação penal</b>.</>, expl: <>Art. 41: <b>não se aplica a Lei 9.099</b>. Sem transação penal nem suspensão do processo (Súmula 536 STJ).</> },
};
const CertoErrado: React.FC<{ q: CEq; fase: 0 | 1 | 2 }> = ({ q, fase }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = fase === 0 ? useSpring(0) : 1;
  const r = fase === 2 ? pop(f, 2, fps) : 0;
  const ex = fase === 2 ? pop(f, 30, fps) : 0;
  const btn = (txt: string, cor: string, eh: boolean) => {
    const marcado = fase === 2 && eh;
    return <div style={{ flex: 1, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, textTransform: "uppercase", color: C.white, padding: "20px 0", borderRadius: 16, border: `4px solid ${cor}`, background: marcado ? cor : "transparent", opacity: fase === 2 && !eh ? 0.3 : 1, transform: `scale(${marcado ? 1 + 0.08 * r : 1})` }}>{txt}</div>;
  };
  return (
    <AbsoluteFill>
      <Placar n={q.n} />
      <div style={{ position: "absolute", left: 60, top: 250, width: 960, background: "#F7F5F0", borderRadius: 18, padding: "30px 36px", opacity: card, transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, letterSpacing: 1 }}>QUESTÃO {q.n}/5 · CERTO OU ERRADO</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 48, lineHeight: 1.28, color: "#15151A", marginTop: 12 }}>{q.texto}</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 700, width: 960, display: "flex", gap: 24, opacity: card }}>
        {btn("✓ Certo", VERDE, q.certo)}
        {btn("✗ Errado", C.red, !q.certo)}
      </div>
      {fase === 1 ? <Contagem de={3} passo={25} /> : null}
      {fase === 2 ? (
        <>
          <div style={{ position: "absolute", left: 60, top: 880, width: 960, background: C.box, border: `3px solid ${q.certo ? VERDE : C.red}`, borderRadius: 16, padding: "18px 26px", fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: C.white, opacity: ex, transform: `translateY(${(1 - ex) * 30}px)` }}>{q.expl}</div>
          <Som at={0} src={q.certo ? "sfx/memes/ding.mp3" : "sfx/memes/erro.mp3"} vol={0.35} />
          {q.faaah ? <Som at={6} src="sfx/memes/faaa-limpo.mp3" vol={0.45} dur={56} /> : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** maria-da-penha.png: 1800×3338 (2x de 900). Largura 1000 → 1 px da ficha = 1,111 px. */
const K = 1000 / 900;
const C1 = { x: 40, y: 285, w: 820, h: 290 };
const C7 = { x: 40, y: 1359, w: 820, h: 190 };
const Ficha: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ent = useSpring(0);
  const tRev = wordAt(NARR, "fc", "Revisou", 65);
  const scroll = interpolate(f, [tRev - 15, tRev + 15], [0, 680 - C7.y * K - 200], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  const top = 200 + scroll;
  const h1 = pop(f, 20, fps) * interpolate(f, [tRev - 15, tRev - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const h7 = pop(f, tRev + 12, fps);
  const zoom = interpolate(f, [tRev + 18, tRev + 40], [1, 1.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  const oy = 200 + (680 - C7.y * K - 200) + (C7.y + C7.h / 2) * K;
  const selo = pop(f, wordAt(NARR, "fc", "ficha", 30), fps);
  const box = (c: typeof C1, o: number) => <div style={{ position: "absolute", left: 40 + c.x * K - 8, top: top + c.y * K - 8, width: c.w * K + 16, height: c.h * K + 16, border: `6px solid ${C.red}`, borderRadius: 14, opacity: o, boxShadow: `0 0 ${30 * o}px rgba(227,25,43,.8)` }} />;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 160, width: 1080, height: 1080, overflow: "hidden", opacity: ent }}>
        <div style={{ position: "absolute", left: 0, top: -160, width: 1080, height: 3200, transform: `scale(${zoom})`, transformOrigin: `40px ${oy}px` }}>
          <Img src={staticFile("fichas/maria-da-penha.png")} style={{ position: "absolute", left: 40, top, width: 1000, borderRadius: 14, boxShadow: `0 0 0 3px ${GOLD}55, 0 30px 90px rgba(0,0,0,.6)` }} />
          {box(C1, h1)}
          {box(C7, h7)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 175, fontFamily: FONT, fontWeight: 900, fontSize: 44, textTransform: "uppercase", color: C.white, background: C.red, padding: "8px 22px", borderRadius: 10, opacity: selo, transform: `scale(${0.7 + selo * 0.3})`, transformOrigin: "left" }}>📋 Ficha Tática · na plataforma</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", opacity: h7 }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, background: "rgba(14,14,17,.9)", border: `3px solid ${VERDE}`, borderRadius: 12, padding: "8px 24px" }}>✓ As 5 respostas estão aqui</span>
      </div>
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 2, fps);
  const b = pop(f, wordAt(NARR, "fim", "Segue", 60), fps);
  const bio = pop(f, wordAt(NARR, "fim", "link", 140), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 220, width: 920, opacity: a, transform: `scale(${0.8 + a * 0.2})`, transformOrigin: "left" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Quantas você <span style={{ color: C.red, fontStyle: "italic" }}>acertou?</span></div>
        <div style={{ display: "flex", gap: 14, marginTop: 24 }}>
          {["0", "1", "2", "3", "4", "5"].map((l) => <span key={l} style={{ width: 100, height: 100, borderRadius: 50, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 50, color: C.white, background: C.box, border: `4px solid ${C.red}` }}>{l}</span>)}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, marginTop: 16, textTransform: "uppercase" }}>Comenta aí 👇</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 690, width: 920, display: "flex", alignItems: "center", gap: 20, background: C.box, border: "3px solid rgba(255,255,255,.2)", borderRadius: 16, padding: "18px 26px", opacity: b, transform: `translateX(${(1 - b) * 60}px)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, background: C.red, borderRadius: 10, padding: "6px 18px" }}>+ SEGUIR</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.white }}>{HANDLE}</span>
      </div>
      <div style={{ position: "absolute", left: 140, top: 900, width: 800, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>FICHAS TÁTICAS · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const MariaDaPenhaVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_MARIA_DA_PENHA}
    narr={NARR}
    keys={KEYS}
    musica="trilha-maria-da-penha.wav"
    render={(id) => {
      if (id === "h") return <Gancho />;
      if (id === "q1") return <Q1 fase={0} />;
      if (id === "ct1") return <Q1 fase={1} />;
      if (id === "r1") return <Q1 fase={2} />;
      if (id === "rap") return <Rapido />;
      if (id === "fc") return <Ficha />;
      if (id === "fim") return <Fim />;
      const m = /^(q|ct|r)([2-5])$/.exec(id);
      if (m) return <CertoErrado q={QS[m[2]]} fase={m[1] === "q" ? 0 : m[1] === "ct" ? 1 : 2} />;
      return null;
    }}
  />
);

export const CapaMariaDaPenha: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// LEI 11.340/2006 · 5 QUESTÕES</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase", color: C.white }}>Maria da <span style={{ color: C.red, fontStyle: "italic" }}>Penha</span></div>
    <div style={{ position: "absolute", left: 80, top: 640, width: 920, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.05, textTransform: "uppercase", color: C.white }}>Ex-namorada que nunca morou junto: <span style={{ color: C.red }}>aplica?</span></div>
    <div style={{ position: "absolute", left: 80, top: 960, display: "flex", gap: 20 }}>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, border: `4px solid ${VERDE}`, borderRadius: 14, padding: "10px 30px" }}>✓ CERTO</span>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, border: `4px solid ${C.red}`, borderRadius: 14, padding: "10px 30px" }}>✗ ERRADO</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 1140, fontFamily: FONT, fontWeight: 900, fontSize: 56, textTransform: "uppercase", color: C.white }}>Quantas você <span style={{ color: C.red }}>acerta?</span> 🎯</div>
  </AbsoluteFill>
);
