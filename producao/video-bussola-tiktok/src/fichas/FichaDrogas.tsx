// "Dar droga de graça pra um amigo é tráfico?" → resposta → explicação → exceção do uso compartilhado → Ficha Tática.
// Base: Lei 11.343/2006, art. 33, caput ("ainda que gratuitamente") e § 3º (eventualmente, sem lucro, pessoa do relacionamento,
// PARA JUNTOS consumirem). Na questão, Lucas não consome junto → tráfico (art. 33, caput).
// Meme "faaah" (sfx/memes/faaa-limpo.mp3: o original sem o som do TikTok do final) por baixo da fala, como pedido pelo usuário.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-ficha-drogas.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const CONTA = 120;
export const SCENES_FICHA_DROGAS: Scene[] = [
  { id: "h", frames: 95, voz: "h" },
  { id: "q", frames: 290, voz: "q" },
  { id: "ct", frames: CONTA },
  { id: "r", frames: 110, voz: "r" },
  { id: "e", frames: 165, voz: "e" },
  { id: "s", frames: 235, voz: "s" },
  { id: "fc", frames: 245, voz: "fc" },
  { id: "fim", frames: 200, voz: "fim" },
];
export const TOTAL_FICHA_DROGAS = total(SCENES_FICHA_DROGAS);
const KEYS = ["graca", "trafico", "erra", "lucas", "cocaina", "junto", "crime", "nenhum", "errou", "feio", "gratuitamente", "vender", "lucrar", "excecao", "compartilhado", "juntos", "ficha", "tatica", "pegadinha", "cento", "setenta", "bio"];
const GOLD = "#E2B53E";
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });
const Faaah: React.FC<{ at: number; vol: number }> = ({ at, vol }) => <Sequence from={Math.max(0, at)} durationInFrames={56} layout="none"><Audio src={staticFile("sfx/memes/faaa-limpo.mp3")} volume={vol} /></Sequence>;

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "h", "erra", 55), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 240, opacity: useSpring(0) }}>// LEI DE DROGAS · PROVA POLICIAL</Mono>
      <Title size={112} parts={[{ t: "Dar droga", br: true }, { t: "de graça", hit: true }, { t: " pro", br: true }, { t: "amigo é tráfico?" }]} style={{ position: "absolute", left: 80, top: 310, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 860, fontFamily: FONT, fontWeight: 900, fontSize: 64, textTransform: "uppercase", color: C.white, background: C.red, padding: "10px 28px", borderRadius: 12, opacity: a, transform: `scale(${0.7 + a * 0.3}) rotate(-2deg)` }}>Muita gente erra 👀</div>
    </AbsoluteFill>
  );
};

const ALTS = [["A", "Nenhum crime"], ["B", "Porte para consumo"], ["C", "Tráfico de drogas"], ["D", "Uso compartilhado"]];
const Questao: React.FC<{ fase: 0 | 1 | 2 }> = ({ fase }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = fase === 0 ? ["Nenhum", "Porte", "tráfico", "compartilhado"].map((k, i) => wordAt(NARR, "q", k, 220 + i * 14)) : [0, 0, 0, 0];
  const card = fase === 0 ? useSpring(0) : 1;
  const n = Math.max(1, 4 - Math.floor(f / 30));
  const tErr = fase === 2 ? wordAt(NARR, "r", "errou", 30) : 0;
  const x = fase === 2 ? pop(f, tErr, fps) : 0;
  const ok = fase === 2 ? pop(f, wordAt(NARR, "r", "tráfico", 55), fps) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 190, width: 960, background: "#F7F5F0", borderRadius: 18, padding: "30px 40px 28px", opacity: card, transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, letterSpacing: 1 }}>QUESTÃO · LEI 11.343/2006</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 41, lineHeight: 1.3, color: "#15151A", marginTop: 12 }}>
          Lucas entrega, <b style={{ color: C.red }}>de graça</b>, um papelote de cocaína a um amigo, para ele usar em casa depois. Lucas <b>não</b> vai consumir junto. Lucas cometeu:
        </div>
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {ALTS.map(([l, t], i) => {
            const s = fase === 0 ? pop(f, ats[i] - 2, fps) : 1;
            const errada = i === 0 && fase === 2;
            const certa = i === 2 && fase === 2;
            const bg = certa ? `rgba(34,179,94,${0.18 * ok})` : errada ? `rgba(227,25,43,${0.15 * x})` : "transparent";
            const bd = certa && ok > 0.5 ? "#22B35E" : errada && x > 0.5 ? C.red : "#D9D4C8";
            return (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 18px", borderRadius: 12, border: `3px solid ${bd}`, background: bg, opacity: fase === 2 && !certa && !errada ? 0.45 : s, transform: `translateX(${(1 - s) * -40}px)` }}>
                <div style={{ width: 58, height: 58, borderRadius: 29, border: "3px solid #15151A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#15151A" }}>{l}</div>
                <div style={{ flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: "#15151A", textDecoration: errada && x > 0.5 ? `line-through ${C.red} 6px` : "none" }}>{t}</div>
                {errada ? <div style={{ fontSize: 52, opacity: x, transform: `scale(${x})` }}>❌</div> : null}
                {certa ? <div style={{ fontSize: 52, color: "#22B35E", fontWeight: 900, opacity: ok, transform: `scale(${ok})` }}>✓</div> : null}
              </div>
            );
          })}
        </div>
      </div>
      {fase === 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 990, textAlign: "center" }}>
          <span style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 100, color: C.white, background: C.red, borderRadius: 24, padding: "0 40px", transform: `scale(${1 + 0.12 * Math.max(0, 1 - (f % 30) / 10)})` }}>{n}</span>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, marginTop: 10, textTransform: "uppercase" }}>Comenta a letra 👇</div>
        </div>
      ) : null}
      {fase === 1 ? <Audio src={staticFile("sfx/memes/relogio.wav")} volume={0.35} /> : null}
      {fase === 2 ? (
        <>
          <Faaah at={tErr - 2} vol={0.5} />
          <Sequence from={wordAt(NARR, "r", "tráfico", 55)} layout="none"><Audio src={staticFile("sfx/memes/ding.mp3")} volume={0.35} /></Sequence>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Explica: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lei = pop(f, wordAt(NARR, "e", "fornecer", 30), fps);
  const g = pop(f, wordAt(NARR, "e", "gratuitamente", 55) - 2, fps);
  const v = pop(f, wordAt(NARR, "e", "vender", 100), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 220, opacity: useSpring(0) }}>// ART. 33 · TRÁFICO</Mono>
      <div style={{ position: "absolute", left: 60, top: 290, width: 960, background: "#F7F5F0", borderRadius: 18, padding: "32px 40px", opacity: lei, transform: `translateY(${(1 - lei) * 40}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 48, lineHeight: 1.35, color: "#15151A" }}>
          “(…) entregar a consumo ou <b>fornecer drogas</b>,{" "}
          <span style={{ position: "relative", fontWeight: 900, color: C.red, background: `linear-gradient(transparent 55%, rgba(227,25,43,${0.25 * g}) 55%)` }}>ainda que gratuitamente</span>
          (…)”
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "#6B675E", marginTop: 16 }}>Lei 11.343/2006, art. 33, caput</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 760, width: 960, display: "flex", gap: 22 }}>
        {["Não precisa vender 💸", "Não precisa lucrar 📉"].map((t, i) => {
          const s = pop(f, wordAt(NARR, "e", i ? "lucrar" : "vender", 100 + i * 15) - 2, fps);
          return <div key={t} style={{ flex: 1, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, textTransform: "uppercase", color: C.white, background: C.box, border: `3px solid ${C.red}`, borderRadius: 14, padding: "22px 10px", opacity: s * (v > 0 ? 1 : 1), transform: `scale(${0.7 + s * 0.3})` }}>{t}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Excecao: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useSpring(0);
  const req: [string, string][] = [["vez", "De vez em quando"], ["lucro", "Sem lucro"], ["próximo", "Pra alguém próximo"], ["juntos", "Pra USAREM JUNTOS"]];
  const tLucas = wordAt(NARR, "s", "Lucas", 150);
  const lu = pop(f, tLucas, fps);
  return (
    <AbsoluteFill>
      <Title size={84} parts={[{ t: "A exceção:", br: true }, { t: "uso compartilhado", hit: true }]} style={{ position: "absolute", left: 80, top: 210, width: 940, opacity: t }} />
      <Mono size={26} color={C.gray} style={{ position: "absolute", left: 80, top: 405, opacity: t }}>ART. 33, § 3º · PENA BEM MENOR</Mono>
      <div style={{ position: "absolute", left: 60, top: 460, width: 960, display: "flex", flexDirection: "column", gap: 14 }}>
        {req.map(([k, txt], i) => {
          const s = pop(f, wordAt(NARR, "s", k, 50 + i * 25) - 2, fps);
          const ultimo = i === 3;
          const falha = ultimo && lu > 0.5;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 22, background: ultimo ? "rgba(227,25,43,.15)" : C.box, border: `3px solid ${ultimo ? C.red : "rgba(255,255,255,.2)"}`, borderRadius: 14, padding: "16px 26px", opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
              <div style={{ fontSize: 46, width: 56, color: falha ? C.red : "#22B35E", fontWeight: 900 }}>{falha ? "✗" : "✓"}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, textTransform: "uppercase", color: C.white, textDecoration: falha ? `line-through ${C.red} 5px` : "none" }}>{txt}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, top: 990, width: 960, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, textTransform: "uppercase", color: C.white, opacity: lu, transform: `scale(${0.8 + lu * 0.2})` }}>Lucas não ia usar junto → <span style={{ color: C.red, fontStyle: "italic" }}>tráfico</span></div>
      <Sequence from={tLucas} layout="none"><Audio src={staticFile("sfx/memes/erro.mp3")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};

/** drogas.png: 1800×3464 (2x de 900). Largura 1000 px → 1 px da ficha = 1,111 px. */
const K = 1000 / 900;
const C3 = { x: 40, y: 869, w: 820, h: 210 };
const C5 = { x: 455, y: 1089, w: 405, h: 359 };
const Ficha: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ent = useSpring(0);
  const tFicha = wordAt(NARR, "fc", "ficha", 60);
  const tAqui = wordAt(NARR, "fc", "aqui", 110);
  const tTraf = wordAt(NARR, "fc", "tráfico", 125);
  const tPeg = wordAt(NARR, "fc", "pegadinha", 160);
  const scroll = interpolate(f, [tAqui - 12, tAqui + 20], [0, 250 - C3.y * K], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  const zoom = interpolate(f, [tPeg, tPeg + 22], [1, 1.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  const h3 = pop(f, tTraf, fps) * interpolate(f, [tPeg, tPeg + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const h5 = pop(f, tPeg + 12, fps);
  const top = 200 + scroll;
  const ox = 40 + (C5.x + C5.w) * K + 10;
  const oy = top + (C5.y + C5.h / 2) * K;
  const selo = pop(f, tFicha, fps);
  const box = (c: { x: number; y: number; w: number; h: number }, o: number) => <div style={{ position: "absolute", left: 40 + c.x * K - 8, top: top + c.y * K - 8, width: c.w * K + 16, height: c.h * K + 16, border: `6px solid ${C.red}`, borderRadius: 14, opacity: o, boxShadow: `0 0 ${30 * o}px rgba(227,25,43,.8)` }} />;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 160, width: 1080, height: 1080, overflow: "hidden", opacity: ent }}>
        <div style={{ position: "absolute", left: 0, top: -160, width: 1080, height: 3000, transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px` }}>
          <Img src={staticFile("fichas/drogas.png")} style={{ position: "absolute", left: 40, top, width: 1000, borderRadius: 14, boxShadow: `0 0 0 3px ${GOLD}55, 0 30px 90px rgba(0,0,0,.6)` }} />
          {box(C3, h3)}
          {box(C5, h5)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 175, fontFamily: FONT, fontWeight: 900, fontSize: 44, textTransform: "uppercase", color: C.white, background: C.red, padding: "8px 22px", borderRadius: 10, opacity: selo, transform: `scale(${0.7 + selo * 0.3})`, transformOrigin: "left" }}>📋 Ficha Tática · na plataforma</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", opacity: h5 }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, background: "rgba(14,14,17,.9)", border: "3px solid #22B35E", borderRadius: 12, padding: "8px 24px" }}>✓ Revisou aqui, não caía</span>
      </div>
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.round(interpolate(f, [5, 60], [0, 178], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) }));
  const bio = pop(f, wordAt(NARR, "fim", "link", 130), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  const s = useSpring(0);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 230, opacity: s }}>// 1 FICHA POR ASSUNTO DO EDITAL</Mono>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 240, color: C.white, lineHeight: 1 }}>{n}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 80, textTransform: "uppercase", color: C.red, fontStyle: "italic" }}>Fichas Táticas</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 690, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 38, color: C.gray }}>Lei seca + jurisprudência + “não confunda” 📌</div>
      <div style={{ position: "absolute", left: 140, top: 830, width: 800, height: 140, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>CONHEÇA · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const FichaDrogasVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_FICHA_DROGAS}
    narr={NARR}
    keys={KEYS}
    musica="trilha-ficha-drogas.wav"
    render={(id) => {
      switch (id) {
        case "h": return <><Gancho /><Faaah at={wordAt(NARR, "h", "erra", 55)} vol={0.4} /></>;
        case "q": return <Questao fase={0} />;
        case "ct": return <Questao fase={1} />;
        case "r": return <Questao fase={2} />;
        case "e": return <Explica />;
        case "s": return <Excecao />;
        case "fc": return <Ficha />;
        case "fim": return <Fim />;
        default: return null;
      }
    }}
  />
);

export const CapaFichaDrogas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// QUESTÃO DE PROVA POLICIAL</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase", color: C.white }}>Droga de graça pro amigo <span style={{ color: C.red, fontStyle: "italic" }}>é tráfico?</span></div>
    <div style={{ position: "absolute", left: 80, top: 920, fontSize: 200 }}>🎁💊</div>
    <div style={{ position: "absolute", left: 80, top: 1200, fontFamily: FONT, fontWeight: 900, fontSize: 60, textTransform: "uppercase", color: C.white }}>Muita gente <span style={{ color: C.red }}>erra</span> 👀</div>
  </AbsoluteFill>
);
