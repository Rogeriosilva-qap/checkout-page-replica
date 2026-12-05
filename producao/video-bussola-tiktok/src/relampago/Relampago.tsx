// "Questão-relâmpago": 8,5 s, sem narração, cartão de prova sobre vídeo de fundo. O gabarito NÃO aparece (vai no comentário fixado).
// Sem trilha: a música em alta é escolhida no app (Instagram/TikTok). Fatos conferidos em cada questão.
import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FONT, MONO } from "../theme";

export type Relampago = { id: string; bg: string; tag: string; q: string; alts: [string, string][]; certa: string; fonte: string };

export const RELAMPAGOS: Relampago[] = [
  {
    id: "pm-ostensiva", bg: "rota-saida", tag: "DIREITO CONSTITUCIONAL",
    q: "Pela Constituição, a polícia ostensiva e a preservação da ordem pública cabem à:",
    alts: [["A", "Polícia Civil"], ["B", "Polícia Militar"], ["C", "Polícia Federal"], ["D", "Guarda Municipal"]],
    certa: "B", fonte: "CF, art. 144, § 5º",
  },
  {
    id: "a-pe", bg: "rotam-go", tag: "LÍNGUA PORTUGUESA",
    q: "Qual frase está de acordo com a norma\u2011padrão?",
    alts: [["A", "Fui à pé até o quartel."], ["B", "Fui a pé até o quartel."], ["C", "Fui á pé até o quartel."], ["D", "Fui há pé até o quartel."]],
    certa: "B", fonte: "não há crase antes de palavra masculina",
  },
  {
    id: "via-arterial", bg: "rotam-mg", tag: "LEGISLAÇÃO DE TRÂNSITO",
    q: "Sem placa, o limite de velocidade numa via arterial (cidade) é:",
    alts: [["A", "80 km/h"], ["B", "40 km/h"], ["C", "60 km/h"], ["D", "50 km/h"]],
    certa: "C", fonte: "CTB, art. 61, § 1º, I, b",
  },
  {
    id: "gcm-efetivo", bg: "romu-gcm", tag: "ESTATUTO DAS GUARDAS (LEI 13.022)",
    q: "Em cidade com mais de 500 mil habitantes, o efetivo da guarda municipal pode chegar a:",
    alts: [["A", "0,4% da população"], ["B", "0,3% da população"], ["C", "0,2% da população"], ["D", "0,5% da população"]],
    certa: "C", fonte: "Lei 13.022/2014, art. 7º, III",
  },
  {
    id: "pista-simples", bg: "rota-quartel", tag: "LEGISLAÇÃO DE TRÂNSITO",
    q: "Sem placa, o limite para carro em rodovia de pista simples é:",
    alts: [["A", "110 km/h"], ["B", "90 km/h"], ["C", "80 km/h"], ["D", "100 km/h"]],
    certa: "D", fonte: "CTB, art. 61, § 1º, II, b, 1",
  },
];
export const RELAMPAGO_FRAMES = 255; // 8,5 s

const Cartao: React.FC<{ r: Relampago }> = ({ r }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 760, background: "#fff", borderRadius: 6, padding: "34px 38px 28px", boxShadow: "0 14px 50px rgba(0,0,0,.35)", opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 25, letterSpacing: 0.5, color: "#B3121F" }}>{r.tag}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 41, lineHeight: 1.28, color: "#111", marginTop: 12 }}>{r.q}</div>
      <div style={{ marginTop: 18 }}>
        {r.alts.map(([l, t]) => (
          <div key={l} style={{ fontFamily: FONT, fontSize: 36, lineHeight: 1.5, color: "#111" }}>
            <b style={{ fontWeight: 800, marginRight: 14 }}>({l})</b>
            <span style={{ fontWeight: 500 }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 20, color: "#8a8a8a", textAlign: "right" }}>@operacaoaprovacaoconcursos</div>
    </div>
  );
};

export const relampagoVideo = (r: Relampago): React.FC => () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile(`relampago/${r.bg}.mp4`)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <Cartao r={r} />
  </AbsoluteFill>
);
