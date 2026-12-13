// "Condenado em 2ª instância já pode ser preso?" → questão autoral estilo banca → resposta → cautelar → exceção do júri → Fichas Táticas.
// Base: CF, art. 5º, LVII; CPP, art. 283; STF, ADCs 43, 44 e 54 (2019); STF, RE 1.235.340, Tema 1068 (2024).
// Fichas reais da plataforma (direitos-fundamentais-art-5 e processo-penal-sistemas-e-principios) recriadas por
// instagram/tools/ficha-tatica.mjs, com os cards que não entram no vídeo borrados na própria imagem.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-stf-segunda-instancia.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { HANDLE, Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const VERDE = "#22B35E";
const GOLD = "#E2B53E";
const dur = (v: string, hold: number) => Math.ceil(NARR.cenas[v].duracao * 30) + 3 + hold;
export const SCENES_STF_SEGUNDA: Scene[] = [
  { id: "h", frames: dur("h", 8), voz: "h" },
  { id: "q", frames: dur("q", 20), voz: "q" },
  { id: "ct", frames: 150 },
  { id: "r", frames: dur("r", 14), voz: "r" },
  { id: "e", frames: dur("e", 20), voz: "e" },
  { id: "s", frames: dur("s", 20), voz: "s" },
  { id: "fc", frames: dur("fc", 40), voz: "fc" },
  { id: "fim", frames: dur("fim", 55), voz: "fim" },
];
export const TOTAL_STF_SEGUNDA = total(SCENES_STF_SEGUNDA);
const KEYS = ["segunda", "instancia", "preso", "stf", "derruba", "pena", "transito", "julgado", "cautelar", "b", "antiga", "2019", "c", "errada", "preventiva", "fundamentada", "excecao", "juri", "hora", "2024", "soberania", "veredictos", "fichas", "taticas", "quinto", "processo", "penal", "erra", "acertou", "letra", "bio"];
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const Som: React.FC<{ at: number; src: string; vol: number; dur?: number }> = ({ at, src, vol, dur = 60 }) => <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>;

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "h", "derruba", 80), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 230, opacity: useSpring(0) }}>// STF · ADCs 43, 44 E 54</Mono>
      <Title size={112} parts={[{ t: "Condenado em", br: true }, { t: "2ª instância", hit: true, br: true }, { t: "já vai preso?" }]} style={{ position: "absolute", left: 80, top: 300, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 800, fontFamily: FONT, fontWeight: 900, fontSize: 62, textTransform: "uppercase", color: C.white, background: C.red, padding: "10px 28px", borderRadius: 12, opacity: a, transform: `scale(${0.7 + a * 0.3}) rotate(-2deg)` }}>Você acertaria? 🤔</div>
    </AbsoluteFill>
  );
};

const ALTS: [string, string][] = [
  ["A", "Sim: começa a cumprir a pena imediatamente."],
  ["B", "Não: pena só após o trânsito em julgado; antes, apenas prisão cautelar."],
  ["C", "Não pode ser preso de forma alguma até o trânsito em julgado."],
  ["D", "Sim: a prisão é automática, pois a 2ª instância encerra a análise dos fatos."],
];
const Questao: React.FC<{ fase: 0 | 1 | 2 }> = ({ fase }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = fase === 0 ? ["A", "B", "C", "D"].map((k, i) => {
    const w = NARR.cenas.q.palavras.find((p, j) => j > 20 && p.text.replace(/[^A-Za-z]/g, "") === k);
    return w ? Math.round(w.start * 30) + 3 - 4 : 300 + i * 50;
  }) : [0, 0, 0, 0];
  const card = fase === 0 ? useSpring(0) : 1;
  const n = Math.max(1, 5 - Math.floor(f / 30));
  const tAD = wordAt(NARR, "r", "Quem", 40);
  const ok = fase === 2 ? pop(f, 3, fps) : 0;
  const x = fase === 2 ? pop(f, tAD, fps) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 50, top: 190, width: 980, background: "#F7F5F0", borderRadius: 18, padding: "26px 32px", opacity: card, transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, letterSpacing: 1 }}>QUESTÃO · DIREITO CONSTITUCIONAL / PROCESSO PENAL</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, lineHeight: 1.28, color: "#15151A", marginTop: 10 }}>
          João foi condenado por roubo pelo <b style={{ color: C.red }}>Tribunal de Justiça</b> (2ª instância). A defesa interpôs recurso especial ao STJ. Segundo o STF:
        </div>
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {ALTS.map(([l, t], i) => {
            const s = fase === 0 ? pop(f, ats[i], fps) : 1;
            const certa = l === "B" && fase === 2;
            const errada = (l === "A" || l === "D") && fase === 2;
            const bd = certa && ok > 0.5 ? VERDE : errada && x > 0.5 ? C.red : "#D9D4C8";
            return (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 14px", borderRadius: 12, border: `3px solid ${bd}`, background: certa ? `rgba(34,179,94,${0.18 * ok})` : errada ? `rgba(227,25,43,${0.12 * x})` : "transparent", opacity: fase === 2 && !certa && !errada ? 0.4 : s, transform: `translateX(${(1 - s) * -40}px)` }}>
                <div style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 26, border: "3px solid #15151A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#15151A" }}>{l}</div>
                <div style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 36, lineHeight: 1.2, color: "#15151A", textDecoration: errada && x > 0.5 ? `line-through ${C.red} 4px` : "none" }}>{t}</div>
                {certa ? <div style={{ fontSize: 50, color: VERDE, fontWeight: 900, opacity: ok, transform: `scale(${ok})` }}>✓</div> : null}
                {errada ? <div style={{ fontSize: 44, opacity: x, transform: `scale(${x})` }}>❌</div> : null}
              </div>
            );
          })}
        </div>
      </div>
      {fase === 1 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center" }}>
            <span style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 90, color: C.white, background: C.red, borderRadius: 24, padding: "0 38px", transform: `scale(${1 + 0.12 * Math.max(0, 1 - (f % 30) / 10)})` }}>{n}</span>
            <span style={{ marginLeft: 24, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, textTransform: "uppercase" }}>Comenta a letra 👇</span>
          </div>
          <Audio src={staticFile("sfx/memes/relogio.wav")} volume={0.35} />
        </>
      ) : null}
      {fase === 2 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1070, textAlign: "center", opacity: x, transform: `scale(${1.4 - x * 0.4}) rotate(-2deg)` }}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 12, padding: "8px 24px" }}>A e D = regra antiga ❌</span>
          </div>
          <Som at={3} src="sfx/memes/ding.mp3" vol={0.4} />
          <Som at={tAD} src="sfx/memes/erro.mp3" vol={0.35} />
          <Som at={tAD + 6} src="sfx/memes/faaa-limpo.mp3" vol={0.45} dur={56} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Cautelar: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 6, fps);
  const b = pop(f, wordAt(NARR, "e", "cautelar", 110), fps);
  const c = pop(f, wordAt(NARR, "e", "fundamentada", 190), fps);
  const col = (s: number, top: string, emoji: string, l1: string, l2: React.ReactNode, cor: string) => (
    <div style={{ flex: 1, background: C.box, border: `4px solid ${cor}`, borderRadius: 18, padding: "24px 22px", opacity: s, transform: `translateY(${(1 - s) * 50}px)`, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: cor, letterSpacing: 1 }}>{top}</div>
      <div style={{ fontSize: 110, margin: "8px 0" }}>{emoji}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, textTransform: "uppercase", lineHeight: 1.05 }}>{l1}</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.gray, marginTop: 12, lineHeight: 1.25 }}>{l2}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Title size={86} parts={[{ t: "E a letra " }, { t: "C?", hit: true }]} style={{ position: "absolute", left: 80, top: 210, width: 940 }} />
      <div style={{ position: "absolute", left: 60, top: 360, width: 960, display: "flex", gap: 24 }}>
        {col(a, "PRISÃO-PENA", "⛔", "Só após o trânsito", "nada de cumprir pena na 2ª instância", C.red)}
        {col(b, "PRISÃO CAUTELAR", "✅", "Pode, antes do trânsito", <>preventiva ou temporária, <b style={{ color: C.white }}>fundamentada</b></>, VERDE)}
      </div>
      <div style={{ position: "absolute", left: 60, top: 1000, width: 960, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 46, textTransform: "uppercase", color: C.white, opacity: c, transform: `scale(${0.85 + c * 0.15})` }}>“De jeito nenhum” <span style={{ color: C.red, fontStyle: "italic" }}>tá errado</span></div>
      <Som at={wordAt(NARR, "e", "cautelar", 110)} src="sfx/memes/pop.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

const Juri: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "s", "Júri", 70), fps);
  const st = pop(f, wordAt(NARR, "s", "soberania", 220), fps);
  return (
    <AbsoluteFill>
      <Title size={96} parts={[{ t: "Exceção que", br: true }, { t: "cai muito", hit: true }]} style={{ position: "absolute", left: 80, top: 210, width: 940 }} />
      <div style={{ position: "absolute", left: 140, top: 470, width: 800, background: C.box, border: "3px solid rgba(255,255,255,.2)", borderRadius: 24, padding: "30px 34px", textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
        <div style={{ fontSize: 120 }}>⚖️</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, textTransform: "uppercase", lineHeight: 1.05 }}>Condenado pelo <span style={{ color: C.red }}>júri</span></div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.gray, marginTop: 12 }}>cumpre a pena <b style={{ color: C.white }}>na hora</b>, qualquer que seja a pena</div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 960, width: 840, textAlign: "center", border: `6px solid ${C.red}`, borderRadius: 14, padding: "12px 18px", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.red, textTransform: "uppercase", background: "rgba(14,14,17,.85)", opacity: st, transform: `scale(${1.6 - st * 0.6}) rotate(-3deg)` }}>STF · Tema 1068 (2024) · soberania dos veredictos</div>
      <Som at={wordAt(NARR, "s", "soberania", 220)} src="sfx/memes/carimbo.mp3" vol={0.5} />
    </AbsoluteFill>
  );
};

/** fichas 1800 px (2x de 900) mostradas com 1000 px → K = 1000/900. art5 card 05: y 1429, h 224. processo-penal card 04: y 1097, h 261. */
const K = 1000 / 900;
const Ficha: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tJuri = wordAt(NARR, "fc", "exceção", 110);
  const sel = pop(f, 4, fps);
  const y1 = interpolate(f, [8, 38], [0, 1429 * K - 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const h1 = pop(f, 40, fps);
  const sw = interpolate(f, [tJuri - 8, tJuri + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y2 = interpolate(f, [tJuri, tJuri + 26], [600, 1097 * K - 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const h2 = pop(f, tJuri + 28, fps);
  const ok = pop(f, wordAt(NARR, "fc", "Revisou", 200), fps);
  const tela = (src: string, y: number, card: { y: number; h: number }, hl: number, o: number, extra?: React.ReactNode) => (
    <div style={{ position: "absolute", left: 40, top: 250, width: 1000, height: 920, overflow: "hidden", borderRadius: 14, boxShadow: `0 0 0 3px ${GOLD}55, 0 30px 90px rgba(0,0,0,.6)`, opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: -y, width: 1000, transform: `scale(${1 + 0.13 * hl})`, transformOrigin: `${(40 + 410) * K}px ${(card.y + card.h / 2) * K}px` }}>
        <Img src={staticFile(src)} style={{ width: 1000, display: "block" }} />
        <div style={{ position: "absolute", left: 40 * K - 8, top: card.y * K - 8, width: 820 * K + 16, height: card.h * K + 16, border: `6px solid ${C.red}`, borderRadius: 12, opacity: hl, boxShadow: `0 0 ${30 * hl}px rgba(227,25,43,.8)` }} />
        {extra}
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 168, fontFamily: FONT, fontWeight: 900, fontSize: 42, textTransform: "uppercase", color: C.white, background: C.red, padding: "6px 20px", borderRadius: 10, opacity: sel, transform: `scale(${0.7 + sel * 0.3})`, transformOrigin: "left", zIndex: 3 }}>📋 {sw < 0.5 ? "Ficha Tática · Art. 5º" : "Ficha Tática · Processo Penal"}</div>
      {tela("fichas/art5.png", y1, { y: 1429, h: 224 }, h1, 1 - sw)}
      {tela("fichas/processo-penal.png", y2, { y: 1097, h: 261 }, h2, sw)}
      {[[h1 * (1 - sw), "⚖ STF, ADCs 43, 44 e 54 (2019)", "Não cabe execução provisória da pena após a 2ª instância; antes do trânsito, só prisão cautelar."], [h2 * sw, "⚖ STF, Tema 1068 (2024)", "Exceção: condenação pelo júri tem execução imediata, qualquer que seja a pena."]].map(([o, org, t]) => (
        <div key={org as string} style={{ position: "absolute", left: 50, top: 935, width: 980, background: "rgba(22,22,27,.96)", border: `3px solid ${GOLD}`, borderRadius: 14, padding: "16px 24px", opacity: o as number, transform: `translateY(${(1 - (o as number)) * 30}px)`, zIndex: 3 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: GOLD }}>{org}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.22, color: C.white, marginTop: 6 }}>{t}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", opacity: ok, zIndex: 3 }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, background: "rgba(14,14,17,.92)", border: `3px solid ${VERDE}`, borderRadius: 12, padding: "8px 24px" }}>✓ Revisou, não erra</span>
      </div>
      <Som at={8} src="sfx/memes/whoosh.mp3" vol={0.3} />
      <Som at={tJuri - 8} src="sfx/memes/whoosh.mp3" vol={0.3} />
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 2, fps);
  const s = pop(f, wordAt(NARR, "fim", "Segue", 50), fps);
  const bio = pop(f, wordAt(NARR, "fim", "link", 130), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 220, width: 920, opacity: a, transform: `scale(${0.8 + a * 0.2})`, transformOrigin: "left" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Você <span style={{ color: C.red, fontStyle: "italic" }}>acertou?</span></div>
        <div style={{ display: "flex", gap: 18, marginTop: 26 }}>
          {["A", "B", "C", "D"].map((l) => <span key={l} style={{ width: 110, height: 110, borderRadius: 55, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.white, background: C.box, border: `4px solid ${C.red}` }}>{l}</span>)}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, marginTop: 16, textTransform: "uppercase" }}>Comenta a letra 👇</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 700, width: 920, display: "flex", alignItems: "center", gap: 20, background: C.box, border: "3px solid rgba(255,255,255,.2)", borderRadius: 16, padding: "18px 26px", opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, background: C.red, borderRadius: 10, padding: "6px 18px" }}>+ SEGUIR</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.white }}>{HANDLE}</span>
      </div>
      <div style={{ position: "absolute", left: 110, top: 900, width: 860, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>FICHAS TÁTICAS · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const StfSegundaInstanciaVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_STF_SEGUNDA}
    narr={NARR}
    keys={KEYS}
    musica="trilha-stf-segunda-instancia.wav"
    render={(id) => {
      switch (id) {
        case "h": return <Gancho />;
        case "q": return <Questao fase={0} />;
        case "ct": return <Questao fase={1} />;
        case "r": return <Questao fase={2} />;
        case "e": return <Cautelar />;
        case "s": return <Juri />;
        case "fc": return <Ficha />;
        case "fim": return <Fim />;
        default: return null;
      }
    }}
  />
);

export const CapaStfSegundaInstancia: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// STF · ADCs 43, 44 E 54</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.95, letterSpacing: -3, textTransform: "uppercase", color: C.white }}>Condenado em <span style={{ color: C.red, fontStyle: "italic" }}>2ª instância</span> já vai preso?</div>
    <div style={{ position: "absolute", left: 80, top: 900, display: "flex", gap: 20 }}>
      {["A", "B", "C", "D"].map((l) => <span key={l} style={{ width: 120, height: 120, borderRadius: 60, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, border: `5px solid ${C.red}` }}>{l}</span>)}
    </div>
    <div style={{ position: "absolute", left: 80, top: 1080, fontFamily: FONT, fontWeight: 900, fontSize: 56, textTransform: "uppercase", color: C.white }}>Você <span style={{ color: C.red }}>acertaria?</span> 🤔</div>
  </AbsoluteFill>
);
