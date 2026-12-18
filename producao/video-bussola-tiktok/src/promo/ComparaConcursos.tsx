// Reel "Você sabia?": cobertura entre concursos policiais de GO e DF (Raio-X de Compatibilidade, grátis na plataforma).
// Números passados pelo usuário em 18/12/2026, sem arredondar: linha = concurso estudado, coluna = prova coberta.
import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-compara-concursos.json";
import { C, FONT, MONO } from "../theme";
import { f, fim, Fundo, Handle, Legenda, linhaDoTempo, Narr, Punch, SeloNatal, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const TLC = linhaDoTempo([{ id: "c1", base: 3 }, { id: "c2", base: 6 }, { id: "c3", base: 9 }, { id: "c4", base: 6 }, { id: "c5", base: 10 }], N);
const S = Object.fromEntries(TLC.map((c) => [c.id, c])) as Record<string, (typeof TLC)[number]>;
export const TOTAL_COMPARA_CONCURSOS = f(fim(TLC));
export const timelineComparaConcursos = () => ({ total: fim(TLC), scenes: [{ id: "gancho", start: 0 }, ...TLC.slice(1).map((c) => ({ id: c.id === "c5" ? "cta" : c.id, start: c.ini }))] });

const NOMES = ["PM GO", "PC GO", "PM DF", "GCM Goiânia"];
// MATRIZ[linha = estudando][coluna = prova coberta]
const MATRIZ: (number | null)[][] = [
  [null, 21, 14, 18], // estudando PM GO
  [46, null, 19, 29], // estudando PC GO
  [18, 18, null, 20], // estudando PM DF
  [28, 27, 27, null], // estudando GCM Goiânia
];

const Contador: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = Math.round(interpolate(fr - at, [4, 40], [0, 46], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) }));
  const s = spring({ frame: fr - at - 40, fps, config: { damping: 8, stiffness: 240 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 80, top: 360, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 380, lineHeight: 1, letterSpacing: -16, color: C.red, transform: `scale(${1 + 0.08 * s * (fr - at > 40 ? 1 : 0)})`, textShadow: "0 0 90px rgba(227,25,43,.55)" }}>{v}%</div>
  );
};

const Matriz: React.FC<{ at: number; foco21: number }> = ({ at, foco21 }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 880, LAB = 210, CW = (W - LAB) / 4, RH = 120;
  const pulse = 0.5 + 0.5 * Math.sin(((fr - at) / fps) * Math.PI * 3);
  const ver21 = fr >= foco21;
  return (
    <div style={{ position: "absolute", left: 60, top: 520, width: W }}>
      <div style={{ display: "flex", marginLeft: LAB, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.gray, marginBottom: 8 }}>PROVA COBERTA →</div>
      <div style={{ display: "flex" }}>
        <div style={{ width: LAB, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.gray, display: "flex", alignItems: "flex-end", paddingBottom: 10 }}>ESTUDANDO ↓</div>
        {NOMES.map((n, j) => {
          const s = spring({ frame: fr - at - j * 3, fps, config: { damping: 16, stiffness: 220 } });
          return <div key={n} style={{ width: CW, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: n.length > 6 ? 26 : 32, color: "#fff", opacity: s, paddingBottom: 10, textTransform: "uppercase" }}>{n}</div>;
        })}
      </div>
      {MATRIZ.map((linha, i) => (
        <div key={i} style={{ display: "flex", height: RH, borderTop: `2px solid ${C.border}` }}>
          <div style={{ width: LAB, display: "flex", alignItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: NOMES[i].length > 6 ? 28 : 36, color: "#fff", textTransform: "uppercase", opacity: spring({ frame: fr - at - 12 - i * 5, fps, config: { damping: 16, stiffness: 220 } }) }}>{NOMES[i]}</div>
          {linha.map((v, j) => {
            const s = spring({ frame: fr - at - 18 - (i * 4 + j) * 2, fps, config: { damping: 13, stiffness: 230 } });
            const e46 = v === 46, e21 = i === 0 && j === 1;
            const destaque = e46 ? 0.55 + 0.45 * pulse : e21 && ver21 ? 1 : 0;
            return (
              <div key={j} style={{ width: CW, display: "flex", alignItems: "center", justifyContent: "center", padding: 6 }}>
                <div style={{ width: "100%", height: RH - 18, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: v == null ? "transparent" : destaque ? `rgba(227,25,43,${0.35 + 0.6 * destaque})` : C.box, border: `3px solid ${destaque ? C.red : v == null ? "transparent" : C.border}`, transform: `scale(${s * (e46 ? 1 + 0.06 * pulse : e21 && ver21 ? 1.08 : 1)})`, fontFamily: FONT, fontWeight: 900, fontSize: 50, color: v == null ? C.border : "#fff", boxShadow: destaque ? "0 0 40px rgba(227,25,43,.6)" : "none" }}>
                  {v == null ? "—" : `${v}%`}
                </div>
              </div>
            );
          })}
        </div>
      ))}
      <div style={{ marginTop: 14, fontFamily: MONO, fontWeight: 700, fontSize: 21, color: C.gray, lineHeight: 1.4 }}>Medido em questões da prova, tópico a tópico do edital.</div>
    </div>
  );
};

export const ComparaConcursosVideo: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  const cena = [...TLC].reverse().find((c) => t >= c.ini)!.id;
  const c3 = S.c3, c4 = S.c4, c5 = S.c5;
  const w21 = N.cenas.c3?.palavras.find((w) => /^(vinte|21)/i.test(w.text));
  const foco21 = f(c3.fala + (w21?.start ?? c3.dur * 0.45));
  const passo = (k: number) => f(c5.ini + c5.dur * k);
  const tot = TOTAL_COMPARA_CONCURSOS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      {cena === "c1" && (
        <Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 220px 60px" }}><Titulo t="Estudando para a *PC GO*…" size={150} /></AbsoluteFill></Punch>
      )}
      {cena === "c2" && (
        <Punch at={f(S.c2.ini)}>
          <Contador at={f(S.c2.ini)} />
          <div style={{ position: "absolute", left: 60, right: 140, top: 820 }}><Titulo t="…você já cobre *quase metade* da prova da PM GO" size={84} at={f(S.c2.ini) + 30} /></div>
        </Punch>
      )}
      {cena === "c3" && (
        <Punch at={f(c3.ini)}>
          <div style={{ position: "absolute", left: 60, right: 140, top: 250 }}><Titulo t={fr >= foco21 ? "E o caminho contrário? *Só 21%*" : "Um concurso cobre *quanto* do outro?"} size={78} at={fr >= foco21 ? foco21 : f(c3.ini)} /></div>
          <Matriz at={f(c3.ini)} foco21={foco21} />
        </Punch>
      )}
      {cena === "c4" && (
        <>
          <Sequence from={f(c4.ini)} durationInFrames={f(c4.dur * 0.45)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 260px 60px" }}><Titulo t="E o seu concurso, cobre *quanto do outro?*" size={112} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={f(c4.ini + c4.dur * 0.45)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 260px 60px" }}><Titulo t="Comenta os *2 concursos* que eu respondo 👇" size={112} at={0} /></AbsoluteFill></Punch></Sequence>
        </>
      )}
      {cena === "c5" && (
        <>
          <Sequence from={passo(0)} durationInFrames={passo(0.22) - passo(0)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 260px 60px" }}><Titulo t="Compare os seus concursos *grátis*" size={120} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={passo(0.22)} durationInFrames={passo(0.44) - passo(0.22)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 260px 60px" }}><Titulo t="Tópico por tópico do edital, com a *% de cada prova*" size={84} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={passo(0.44)} durationInFrames={passo(0.66) - passo(0.44)} layout="none"><Punch at={0}><AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 260px 60px" }}><Titulo t="Baixe o *PDF* ou compartilhe com quem estuda com você" size={80} at={0} /></AbsoluteFill></Punch></Sequence>
          <Sequence from={passo(0.66)} layout="none">
            <Punch at={0}>
              <div style={{ position: "absolute", left: 0, right: 80, top: 420, textAlign: "center" }}><span style={{ display: "inline-block", background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: "16px 44px", borderRadius: 18 }}>LINK NA BIO 👆</span></div>
              <SeloNatal at={passo(0.74) - passo(0.66)} top={760} />
            </Punch>
          </Sequence>
        </>
      )}
      <Handle />
      <Legenda N={N} tl={TLC} y={(id) => (id === "c3" ? 1500 : 1460)} />
      {TLC.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
      {TLC.slice(1).map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={c.id === "c2" ? 0.6 : 0.28} dur={20} />)}
      <Sfx nome="impacto.mp3" at={S.c2.ini + 1.35} vol={0.45} />
      <Sfx nome="pop.mp3" at={foco21 / 30} vol={0.45} />
      <Sfx nome="pop.mp3" at={c5.ini + c5.dur * 0.74} vol={0.45} />
      <Trilha arquivo="trilha-compara-concursos.wav" total={tot} />
    </AbsoluteFill>
  );
};
