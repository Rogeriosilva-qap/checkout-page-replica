// Vídeos táticos com voz de rádio do Eduardo (visual oliva/dourado do promo de lançamento):
// - "Operação Papai Noel" (lançamento oficial para o GRUPO, com o cupom exclusivo):
//     A = com a música enviada pelo Rogerio (só WhatsApp) · B = sem música (anúncio; o som é escolhido no app).
// - "Central chamando" (anúncio, sem cupom, trilha original).
// A mira só "atira" em problemas de estudo (questão genérica, pegadinha, erro repetido, matéria fraca), nunca em pessoas.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Loop, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO } from "../theme";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { Big, Carimbo, Fundo, K, Mono, OSW, Rich, Scan, Sfx, useIn } from "../promo/PromoLancamento";
import nNatal from "../data/narracao-operacao-natal.json";
import nCentral from "../data/narracao-central.json";

export const CUPOM_GRUPO = "PAPAINOEL25";
export const VALIDADE_GRUPO = "10/12";
const DOMINIO = "simuladosoperaçãoaprovação";
const AZUL = "#2F6BFF";

type Cena = { id: string; voz: string; frames: number; atraso: number };
const nz = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const mk = (narr: Narr) => {
  const cena = (id: string, voz: string, pad = 8, atraso = 4): Cena => ({ id, voz, atraso, frames: Math.ceil(narr.cenas[voz].duracao * 30) + atraso + pad });
  /** frame (na cena) em que a palavra começa */
  const w = (c: Cena, needle: string) => {
    const p = narr.cenas[c.voz].palavras.find((x) => nz(x.text).startsWith(nz(needle)));
    if (!p) throw new Error(`"${needle}" não está em ${c.voz}`);
    return Math.round(p.start * 30) + c.atraso;
  };
  const Voz: React.FC<{ c: Cena }> = ({ c }) => (
    <Sequence from={c.atraso} durationInFrames={Math.ceil(narr.cenas[c.voz].duracao * 30) + 2} layout="none"><Audio src={staticFile(narr.cenas[c.voz].arquivo)} /></Sequence>
  );
  return { cena, w, Voz };
};
const soma = (c: Cena[]) => c.reduce((a, x) => a + x.frames, 0);
const inicios = (c: Cena[]) => c.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + c[i - 1].frames : 0], []);

// ---------------- peças ----------------
/** texto "digitando" de rádio */
const Digita: React.FC<{ t: string; at?: number; vel?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ t, at = 0, vel = 1.4, size = 34, color = K.green, style }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const n = Math.min(t.length, Math.floor(f * vel));
  return <Mono size={size} color={color} style={style}>{t.slice(0, n)}{n < t.length || Math.floor(f / 8) % 2 ? "▌" : ""}</Mono>;
};

/** forma de onda do rádio (anima enquanto há fala) */
const Onda: React.FC<{ top: number; ativo: boolean }> = ({ top, ativo }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top, height: 90, display: "flex", alignItems: "center", gap: 6 }}>
      {Array.from({ length: 48 }, (_, i) => {
        const h = ativo ? 10 + Math.abs(Math.sin(i * 0.7 + f * 0.45) * Math.cos(i * 0.23 - f * 0.2)) * 78 * (0.5 + random(`${i}-${Math.floor(f / 2)}`) * 0.5) : 6;
        return <div key={i} style={{ flex: 1, height: h, borderRadius: 3, background: i % 6 === 0 ? K.gold : K.green, opacity: 0.85 }} />;
      })}
    </div>
  );
};

/** retícula de mira que entra, trava e treme no disparo */
const Mira: React.FC<{ x: number; y: number; trava: number; tiro: number }> = ({ x, y, trava, tiro }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f, fps: 30, config: { damping: 18, stiffness: 120 }, durationInFrames: trava });
  const cx = interpolate(p, [0, 1], [x + 330, x]);
  const cy = interpolate(p, [0, 1], [y + 420, y]);
  const travado = f >= trava;
  const recuo = f >= tiro && f < tiro + 6 ? (6 - (f - tiro)) * 4 : 0;
  const cor = travado ? K.red : K.gold;
  const R = travado ? 150 : 190;
  return (
    <div style={{ position: "absolute", left: cx - R, top: cy - R - recuo, width: R * 2, height: R * 2, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `5px solid ${cor}`, boxShadow: `0 0 24px ${cor}` }} />
      <div style={{ position: "absolute", inset: R * 0.55, borderRadius: "50%", border: `3px solid ${cor}` }} />
      {[0, 90, 180, 270].map((r) => <div key={r} style={{ position: "absolute", left: R - 3, top: -30, width: 6, height: R * 0.75, background: cor, transformOrigin: `3px ${R + 30}px`, transform: `rotate(${r}deg)` }} />)}
      <div style={{ position: "absolute", left: R - 7, top: R - 7, width: 14, height: 14, borderRadius: "50%", background: cor }} />
      {travado ? <Mono size={24} color={K.red} style={{ position: "absolute", left: R * 2 + 14, top: R - 14, whiteSpace: "nowrap" }}>ALVO TRAVADO</Mono> : null}
    </div>
  );
};

/** alvo de tiro com o "problema"; racha e cai no disparo */
const Alvo: React.FC<{ t: string; x: number; y: number; tiro: number }> = ({ t, x, y, tiro }) => {
  const f = useCurrentFrame();
  const s = useIn(0, { damping: 13, stiffness: 240, mass: 0.6 });
  const d = Math.max(0, f - tiro);
  const caiu = f >= tiro;
  const rot = caiu ? interpolate(d, [0, 10], [0, 72], { extrapolateRight: "clamp" }) : 0;
  return (
    <div style={{ position: "absolute", left: x - 260, top: y - 260, width: 520, height: 520, opacity: s * (caiu ? interpolate(d, [6, 14], [1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1), transform: `perspective(900px) rotateX(${rot}deg) scale(${0.7 + s * 0.3})`, transformOrigin: "50% 100%" }}>
      {[1, 0.78, 0.56, 0.34].map((k, i) => <div key={k} style={{ position: "absolute", inset: `${(1 - k) * 50}%`, borderRadius: "50%", background: i % 2 ? "#E9E4D4" : "#1E1E1A", border: "3px solid #E9E4D4" }} />)}
      <div style={{ position: "absolute", left: -40, right: -40, top: 205, textAlign: "center" }}>
        <span style={{ fontFamily: OSW, fontWeight: 700, fontSize: 60, color: K.white, background: K.red, padding: "4px 18px", borderRadius: 6, textTransform: "uppercase", whiteSpace: "nowrap" }}>{t}</span>
      </div>
      {caiu ? <div style={{ position: "absolute", left: 250, top: 250, width: 22, height: 22, borderRadius: "50%", background: "#000", boxShadow: "0 0 0 6px rgba(0,0,0,.4)" }} /> : null}
    </div>
  );
};

/** clarão do disparo + tremida da tela */
const Clarão: React.FC<{ at: number }> = ({ at }) => {
  const d = useCurrentFrame() - at;
  if (d < 0 || d > 5) return null;
  return <AbsoluteFill style={{ background: "#FFF6D6", opacity: interpolate(d, [0, 5], [0.55, 0]) }} />;
};
const Treme: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const d = useCurrentFrame() - at;
  const k = d >= 0 && d < 8 ? (8 - d) * 2.4 : 0;
  return <AbsoluteFill style={{ transform: `translate(${(random(`x${d}`) - 0.5) * k}px, ${(random(`y${d}`) - 0.5) * k}px)` }}>{children}</AbsoluteFill>;
};

/** gravação real com cara de câmera tática (visão noturna) */
const Camera: React.FC<{ src: string; img?: boolean; at: number; top: number; pos?: string }> = ({ src, img, at, top, pos }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 15, stiffness: 220, mass: 0.6 });
  if (f < at) return null;
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: pos ?? "center 35%", filter: "grayscale(1) sepia(1) hue-rotate(50deg) saturate(2.2) brightness(1.05) contrast(1.1)" };
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top, height: 620, borderRadius: 14, overflow: "hidden", border: `3px solid ${K.green}`, opacity: s, transform: `scale(${0.9 + s * 0.1})` }}>
      {img ? <Img src={staticFile(src)} style={st} /> : <Loop durationInFrames={9999}><OffthreadVideo src={staticFile(src)} muted playbackRate={0.8} style={st} /></Loop>}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 2px, transparent 2px 4px)" }} />
      <Mono size={22} color={K.red} style={{ position: "absolute", left: 18, top: 14 }}>● REC</Mono>
      <Mono size={22} color={K.green} style={{ position: "absolute", right: 18, top: 14 }}>CAM 02 · IR</Mono>
    </div>
  );
};

const Chips: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
      {["CEBRASPE", "FGV", "AOCP", "IDECAN", "IBFC", "FCC", "VUNESP"].map((c, i) => {
        const s = spring({ frame: f - at - i * 3, fps: 30, config: { damping: 14, stiffness: 260 } });
        return <div key={c} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: K.white, border: `2px solid ${K.green}`, background: K.box, borderRadius: 8, padding: "8px 18px", opacity: s, transform: `scale(${0.7 + s * 0.3})` }}>{c}</div>;
      })}
    </div>
  );
};

/** gorro de Papai Noel (SVG original) por cima do selo */
const Gorro: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 200 150" style={{ position: "absolute", left: "50%", top: -size * 0.42, transform: "translateX(-38%) rotate(14deg)" }}>
    <path d="M20 118 C40 40, 110 10, 168 52 C150 60, 140 70, 134 92 L180 118 Z" fill="#C8102E" />
    <circle cx="172" cy="56" r="16" fill="#F4F1E8" />
    <rect x="10" y="108" width="176" height="30" rx="15" fill="#F4F1E8" />
  </svg>
);

/** giroflex vermelho/azul nas bordas */
const Giroflex: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const lado = Math.floor(f / 5) % 2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 260, background: `linear-gradient(90deg, ${lado ? K.red : AZUL}88, transparent)` }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 260, background: `linear-gradient(270deg, ${lado ? AZUL : K.red}88, transparent)` }} />
    </AbsoluteFill>
  );
};

/** caixa do domínio */
const Dominio: React.FC<{ top: number; s: number }> = ({ top, s }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", padding: "26px 10px", border: `4px solid ${K.gold}`, borderRadius: 16, background: "rgba(0,0,0,.5)", fontFamily: OSW, fontWeight: 700, fontSize: 56, color: K.white, whiteSpace: "nowrap", opacity: s, transform: `scale(${0.9 + s * 0.1})` }}>
    {DOMINIO}<span style={{ color: K.gold }}>.com.br</span>
  </div>
);

/** TV desligando no fim da transmissão */
const Apaga: React.FC<{ total: number; children: React.ReactNode }> = ({ total, children }) => {
  const f = useCurrentFrame();
  const d = f - (total - 10);
  const sy = d < 0 ? 1 : interpolate(d, [0, 5, 9], [1, 0.012, 0], { extrapolateRight: "clamp" });
  const sx = d < 5 ? 1 : interpolate(d, [5, 9], [1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${sx}, ${sy})`, filter: d >= 0 ? "brightness(2.4)" : undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================= OPERAÇÃO PAPAI NOEL =================
const NN = nNatal as Narr;
const P = mk(NN);
const ALVOS: { voz: string; t: string; sol: string; cam?: { src: string; img?: boolean; pos?: string } }[] = [
  { voz: "o3", t: "Questão genérica", sol: "Simulado no estilo *da sua banca*" },
  { voz: "o4", t: "Pegadinha da banca", sol: "Gabarito *comentado*", cam: { src: "footage/correcao-pegadinha.mp4" } },
  { voz: "o5", t: "Erro repetido", sol: "Caderno de Erros + *Modo Redenção*", cam: { src: "footage/falhas.mp4" } },
  { voz: "o6", t: "Matéria fraca", sol: "*Raio-X* por matéria", cam: { src: "site/raio-x.jpg", img: true, pos: "center top" } },
];
export const CENAS_NATAL: Cena[] = [
  P.cena("abertura", "o1", 14, 22),
  P.cena("briefing", "o2", 12),
  ...ALVOS.map((a) => P.cena("alvo", a.voz, 22, 14)),
  P.cena("lancamento", "o7", 26, 52),
  P.cena("presente", "o8", 26, 20),
  P.cena("fim", "o9", 26, 6),
];
export const TOTAL_NATAL = soma(CENAS_NATAL);
/** versão anúncio público: sem contagem 3-2-1 nem sirene; vai direto ao cupom de lançamento (o do grupo é exclusivo) */
export const CENAS_NATAL_AD: Cena[] = [...CENAS_NATAL.slice(0, 6), P.cena("cupomPublico", "o10", 26, 8), P.cena("fim", "o9", 26, 6)];
export const TOTAL_NATAL_AD = soma(CENAS_NATAL_AD);
export const CUPOM_LANCAMENTO = "LANCAMENTO15";
type InfoCupom = { codigo: string; topo: string; rotulo: string; linha: React.ReactNode; tamanho?: number; validade?: string };
const CUPOM_G: InfoCupom = { codigo: CUPOM_GRUPO, topo: "🎁 PRESENTE DA CENTRAL · SÓ PARA O GRUPO", rotulo: "CUPOM EXCLUSIVO DO GRUPO", linha: <>Válido até <span style={{ color: K.red }}>{VALIDADE_GRUPO}</span></>, validade: "vale" };
const CUPOM_L: InfoCupom = { codigo: CUPOM_LANCAMENTO, topo: "🎁 OPERAÇÃO APROVAÇÃO · LANÇAMENTO OFICIAL", rotulo: "CUPOM DE LANÇAMENTO", linha: <><span style={{ color: K.gold, fontSize: 96 }}>15% DE DESCONTO</span><br /><span style={{ fontSize: 50 }}>+ plano grátis: 1 simulado por mês</span></>, tamanho: 112, validade: "ganha" };

const Abertura: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const aut = P.w(c, "autorizada");
  const t = useIn(P.w(c, "operação") - 2, { damping: 13, stiffness: 260, mass: 0.6 });
  const ruido = f < 18;
  return (
    <AbsoluteFill>
      {ruido ? <AbsoluteFill style={{ background: "#000" }}>{Array.from({ length: 70 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: random(`n${i}${f}`) * 1920, height: 2 + random(`h${i}${f}`) * 10, background: `rgba(255,255,255,${0.1 + random(`a${i}${f}`) * 0.4})` }} />)}</AbsoluteFill> : null}
      <Mono size={30} color={K.gold} style={{ position: "absolute", left: 110, top: 300 }}>📻 CANAL 03 · 146.520 MHz</Mono>
      <Digita t={"CENTRAL → TODAS AS EQUIPES"} at={20} size={40} style={{ position: "absolute", left: 110, top: 380 }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, opacity: t, transform: `translateY(${(1 - t) * 40}px)` }}>
        <Big size={150}>Operação</Big>
        <Big size={150} color={K.red}>Papai Noel</Big>
      </div>
      <div style={{ position: "absolute", left: 90, top: 940 }}><Carimbo t="AUTORIZADA" at={aut} cor={K.green} size={96} /></div>
      <Onda top={1300} ativo={f > c.atraso && f < c.frames - 10} />
      <Sfx nome="estatica" vol={0.5} dur={22} />
      <Sfx nome="radio" at={c.atraso - 3} vol={0.6} dur={20} />
      <Sfx nome="carimbo" at={aut} vol={0.7} dur={25} />
    </AbsoluteFill>
  );
};

const Briefing: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const a = P.w(c, "alvo"), m = P.w(c, "missão");
  const s = useIn(0, { damping: 15, stiffness: 220, mass: 0.6 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 330, height: 900, background: "#C9B88E", borderRadius: 10, boxShadow: "0 30px 80px rgba(0,0,0,.6)", transform: `rotate(-2deg) translateY(${(1 - s) * 200}px)`, opacity: s }}>
        <div style={{ position: "absolute", left: 0, top: -50, width: 300, height: 60, background: "#C9B88E", borderRadius: "10px 10px 0 0" }} />
        <Mono size={30} color="#3B3320" style={{ position: "absolute", left: 50, top: 50 }}>DOSSIÊ Nº 0312 · OPERAÇÃO PAPAI NOEL</Mono>
        <div style={{ position: "absolute", left: 50, right: 50, top: 150 }}>
          {f >= a ? <Big size={92} color="#1B1A12" style={{ textShadow: "none" }}>Alvo: <span style={{ color: "#A1261A" }}>a sua prova</span></Big> : null}
          {f >= m ? <Big size={78} color="#1B1A12" style={{ textShadow: "none", marginTop: 40 }}>Missão: <span style={{ color: "#A1261A" }}>neutralizar cada ponto fraco</span></Big> : null}
        </div>
        <div style={{ position: "absolute", right: 40, bottom: 60 }}><Carimbo t="CONFIDENCIAL" at={12} cor="#A1261A" rot={-12} size={70} style={{ mixBlendMode: "multiply" }} /></div>
      </div>
      <Sfx nome="carimbo" at={12} vol={0.6} dur={25} />
      <Sfx nome="recarga" at={m} vol={0.55} dur={40} />
    </AbsoluteFill>
  );
};

const AlvoTela: React.FC<{ c: Cena; i: number }> = ({ c, i }) => {
  const f = useCurrentFrame();
  const a = ALVOS[i];
  const tiro = P.w(c, "neutraliz") - 2;
  const trava = Math.max(10, tiro - 8);
  const sol = useIn(tiro + 6, { damping: 14, stiffness: 240, mass: 0.6 });
  return (
    <AbsoluteFill>
      <Treme at={tiro}>
        <Mono size={28} color={K.green} style={{ position: "absolute", left: 90, top: 210 }}>// ALVO {String(i + 1).padStart(2, "0")}</Mono>
        <Mono size={28} color={K.gold} style={{ position: "absolute", right: 90, top: 210 }}>NEUTRALIZADOS {Math.min(4, i + (f >= tiro ? 1 : 0))}/4</Mono>
        <Alvo t={a.t} x={540} y={560} tiro={tiro} />
        {f < tiro + 10 ? <Mira x={540} y={560} trava={trava} tiro={tiro} /> : null}
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center" }}><Carimbo t="NEUTRALIZADO" at={tiro + 4} cor={K.green} rot={-8} size={92} /></div>
        <div style={{ position: "absolute", left: 80, right: 80, top: 880, textAlign: "center", opacity: sol, transform: `translateY(${(1 - sol) * 30}px)` }}>
          <Big size={a.sol.length > 26 ? 70 : 84}><Rich t={a.sol} /></Big>
        </div>
        {a.cam ? <Camera src={a.cam.src} img={a.cam.img} pos={a.cam.pos} at={tiro + 10} top={1070} /> : <Chips at={tiro + 10} top={1110} />}
      </Treme>
      <Clarão at={tiro} />
      <Sfx nome="tiro" at={tiro} vol={0.8} dur={25} />
      <Sfx nome="impacto" at={tiro + 2} vol={0.55} dur={22} />
      <Sfx nome="carimbo" at={tiro + 4} vol={0.45} dur={25} />
    </AbsoluteFill>
  );
};

const Lancamento: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const n = f < 48 ? 3 - Math.floor(f / 16) : 0;
  const s = useIn(48, { damping: 11, stiffness: 200, mass: 0.7 });
  return (
    <AbsoluteFill>
      {n > 0 ? (
        <div key={n} style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: 420, color: K.gold, opacity: interpolate(f % 16, [0, 14], [1, 0.2]), transform: `scale(${interpolate(f % 16, [0, 14], [1.3, 0.9])})` }}>{n}</div>
      ) : (
        <>
          <Giroflex at={48} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
            <div style={{ position: "relative" }}><Selo size={330} /><Gorro size={260} /></div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 880, textAlign: "center", opacity: s }}>
            <Big size={120}>Operação <span style={{ color: K.gold }}>Aprovação</span></Big>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center" }}><Carimbo t="LANÇAMENTO OFICIAL" at={P.w(c, "lançamento")} cor={K.red} size={88} /></div>
        </>
      )}
      {[0, 16, 32].map((a) => <Sfx key={a} nome="scan" at={a} vol={0.5} dur={14} />)}
      <Sfx nome="boom" at={48} vol={0.6} dur={40} />
      <Sfx nome="sirene" at={50} vol={0.35} dur={45} />
      <Sfx nome="carimbo" at={P.w(c, "lançamento")} vol={0.6} dur={25} />
    </AbsoluteFill>
  );
};

/** anúncio público: selo de lançamento oficial (sem contagem nem sirene) → presente abre com o cupom LANCAMENTO15 */
const CupomPublico: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const troca = P.w(c, "com") - 6;
  const s = useIn(2, { damping: 11, stiffness: 200, mass: 0.7 });
  return (
    <AbsoluteFill>
      {f < troca ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
            <div style={{ position: "relative" }}><Selo size={330} /><Gorro size={260} /></div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 840, textAlign: "center", opacity: s }}>
            <Big size={120}>Operação <span style={{ color: K.gold }}>Aprovação</span></Big>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center" }}><Carimbo t="LANÇAMENTO OFICIAL" at={P.w(c, "lançamento")} cor={K.red} size={88} /></div>
          <Clarão at={2} />
        </AbsoluteFill>
      ) : (
        <Cupom c={c} info={CUPOM_L} abreEm={troca + 2} />
      )}
      <Sfx nome="boom" at={2} vol={0.5} dur={40} />
      <Sfx nome="carimbo" at={P.w(c, "lançamento")} vol={0.6} dur={25} />
      <Sfx nome="whoosh" at={troca} vol={0.4} dur={20} />
    </AbsoluteFill>
  );
};

/** presente com fita zebrada "EVIDÊNCIA" que abre e revela o cupom */
const Cupom: React.FC<{ c?: Cena; parado?: boolean; info?: InfoCupom; abreEm?: number }> = ({ c, parado, info = CUPOM_G, abreEm = 14 }) => {
  const f = useCurrentFrame();
  const abre = parado ? 1 : spring({ frame: f - abreEm, fps: 30, config: { damping: 16, stiffness: 140 } });
  const cup = parado ? 1 : spring({ frame: f - (c ? P.w(c, "cupom") : 30), fps: 30, config: { damping: 12, stiffness: 220 } });
  const val = parado ? 1 : spring({ frame: f - (c ? P.w(c, info.validade ?? "vale") : 60), fps: 30, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <Mono size={30} color={K.gold} style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center" }}>{info.topo}</Mono>
      {/* caixa */}
      <div style={{ position: "absolute", left: 290, top: 1250, width: 500, height: 330, background: "#2F3A22", border: `4px solid ${K.green}`, opacity: 1 - cup * 0.15 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 130, height: 64, background: "repeating-linear-gradient(-45deg, #F2C230 0 30px, #111 30px 60px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: OSW, fontWeight: 700, fontSize: 36, color: "#111", background: "#F2C230", padding: "0 14px" }}>EVIDÊNCIA</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 270, top: 1200 - abre * 110, width: 540, height: 70, background: "#3A4729", border: `4px solid ${K.green}`, transform: `rotate(${-abre * 18}deg)`, transformOrigin: "0% 100%" }} />
      {/* cupom */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 330, textAlign: "center", opacity: cup, transform: `translateY(${(1 - cup) * 260}px) scale(${0.7 + cup * 0.3})` }}>
        <Mono size={34} color={K.green}>{info.rotulo}</Mono>
        <div style={{ marginTop: 18, border: `6px dashed ${K.gold}`, borderRadius: 18, padding: "26px 10px", background: "rgba(0,0,0,.55)" }}>
          <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: info.tamanho ?? 132, letterSpacing: 4, color: K.gold, lineHeight: 1 }}>{info.codigo}</div>
        </div>
        <div style={{ marginTop: 24, opacity: val }}><Big size={info === CUPOM_G ? 70 : 54}>{info.linha}</Big></div>
      </div>
      <Dominio top={860} s={val} />
      {parado ? null : <Sfx nome="pop" at={abreEm} vol={0.7} dur={20} />}
      {parado || !c ? null : <Sfx nome="ding" at={P.w(c, "cupom")} vol={0.5} dur={30} />}
    </AbsoluteFill>
  );
};

const Fim: React.FC<{ c: Cena; info?: InfoCupom }> = ({ c, info }) => {
  const f = useCurrentFrame();
  return (
    <Apaga total={c.frames}>
      <Fundo total={TOTAL_NATAL} rodape="OPERAÇÃO PAPAI NOEL" topo="CENTRAL // CANAL 03 ● REC" contagem={false} />
      <Cupom parado info={info} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center" }}>
        <Digita t="CÂMBIO, DESLIGO." at={c.atraso} vel={1.2} size={46} color={K.gold} />
      </div>
      <Onda top={1680} ativo={f > c.atraso && f < c.atraso + 30} />
      <Sfx nome="estatica" vol={0.4} dur={9} />
      <Sfx nome="bipe" at={c.atraso + Math.ceil(NN.cenas[c.voz].duracao * 30)} vol={0.6} dur={20} />
      <Sfx nome="estatica" at={c.frames - 12} vol={0.4} dur={12} />
    </Apaga>
  );
};

/** Versão A: abre com a música solo ("25 de dezembro… / Operação Papai Noel, teve ceia de Natal"), ~150 BPM. */
export const INTRO_A = 201; // 6,7 s
const OPERACAO_NA_LETRA = 104; // "Operação Papai Noel" começa em ~3,45 s
const IntroMusica: React.FC = () => {
  const f = useCurrentFrame();
  const seg = Math.min(59, Math.floor((f / OPERACAO_NA_LETRA) * 60));
  const antes = f < OPERACAO_NA_LETRA;
  const t = useIn(OPERACAO_NA_LETRA, { damping: 12, stiffness: 240, mass: 0.6 });
  const pulso = 1 + (f % 24 < 3 ? 0.04 : 0);
  return (
    <AbsoluteFill>
      {antes ? (
        <AbsoluteFill>
          <Mono size={34} color={K.green} style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", letterSpacing: 6 }}>25 DE DEZEMBRO</Mono>
          <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 170, color: K.gold, transform: `scale(${pulso})` }}>23:59:{String(seg).padStart(2, "0")}</div>
          <Digita t="QUANDO O GALO DEU SINAL…" at={30} vel={1.1} size={40} color={K.white} style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center" }} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Giroflex at={OPERACAO_NA_LETRA} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 120, color: K.red }}>00:00:00</div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 660, textAlign: "center", opacity: t, transform: `scale(${0.7 + t * 0.3})` }}>
            <Big size={160}>Operação</Big>
            <Big size={160} color={K.red}>Papai Noel</Big>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1080, textAlign: "center" }}><Carimbo t="DEFLAGRADA" at={OPERACAO_NA_LETRA + 48} cor={K.gold} size={96} /></div>
        </AbsoluteFill>
      )}
      <Clarão at={OPERACAO_NA_LETRA} />
      <Sfx nome="boom" at={OPERACAO_NA_LETRA} vol={0.55} dur={40} />
      <Sfx nome="carimbo" at={OPERACAO_NA_LETRA + 48} vol={0.6} dur={25} />
      <Sfx nome="sirene" at={OPERACAO_NA_LETRA + 2} vol={0.25} dur={45} />
    </AbsoluteFill>
  );
};

/** trechos (em frames) em que o Eduardo está falando, para abaixar a música */
const falas = (desloc: number) => {
  const st = inicios(CENAS_NATAL);
  return CENAS_NATAL.map((c, i) => [desloc + st[i] + c.atraso, desloc + st[i] + c.atraso + Math.ceil(NN.cenas[c.voz].duracao * 30)] as const);
};

export const OperacaoNatal: React.FC<{ musica?: string; intro?: number; publico?: boolean }> = ({ musica, intro = 0, publico }) => {
  const CENAS = publico ? CENAS_NATAL_AD : CENAS_NATAL;
  const st = inicios(CENAS);
  const total = (publico ? TOTAL_NATAL_AD : TOTAL_NATAL) + intro;
  const fl = falas(intro);
  const volMusica = (fr: number) => {
    if (fr < intro) return 0.85;
    let d = 99;
    for (const [a, b] of fl) d = Math.min(d, fr >= a && fr <= b ? 0 : Math.min(Math.abs(fr - a), Math.abs(fr - b)));
    const base = interpolate(d, [0, 10], [0.16, 0.42], { extrapolateRight: "clamp" });
    const entrada = interpolate(fr, [intro, intro + 12], [0.85 / base, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return base * Math.max(1, entrada) * interpolate(fr, [total - 45, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  let ai = 0;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Fundo total={total} rodape="OPERAÇÃO PAPAI NOEL" topo="CENTRAL // CANAL 03 ● REC" contagem={false} />
      {intro ? <Sequence durationInFrames={intro} name="intro-musica"><IntroMusica /></Sequence> : null}
      <Sequence from={intro} layout="none">
        {CENAS.map((c, i) => {
          const idx = c.id === "alvo" ? ai++ : -1;
          return (
            <Sequence key={c.voz} from={st[i]} durationInFrames={c.frames} name={`${c.id}-${c.voz}`}>
              {c.id === "abertura" ? <Abertura c={c} /> : c.id === "briefing" ? <Briefing c={c} /> : c.id === "alvo" ? <AlvoTela c={c} i={idx} /> : c.id === "lancamento" ? <Lancamento c={c} /> : c.id === "presente" ? <Cupom c={c} /> : c.id === "cupomPublico" ? <CupomPublico c={c} /> : <Fim c={c} info={publico ? CUPOM_L : CUPOM_G} />}
              {i > 0 && c.id !== "fim" ? <Scan at={0} /> : null}
              <P.Voz c={c} />
              {i > 0 && c.id !== "alvo" ? <Sfx nome="radio" vol={0.35} dur={20} /> : null}
            </Sequence>
          );
        })}
      </Sequence>
      {musica ? <Audio src={staticFile(musica)} volume={volMusica} /> : null}
    </AbsoluteFill>
  );
};
export const OperacaoNatalA: React.FC = () => <OperacaoNatal musica="operacao/musica-natal.mp3" intro={INTRO_A} />;
export const OperacaoNatalB: React.FC = () => <OperacaoNatal />;
export const OperacaoNatalAnuncio: React.FC = () => <OperacaoNatal publico />;

// ================= CENTRAL CHAMANDO =================
const NC = nCentral as Narr;
const Q = mk(NC);
export const CENAS_CENTRAL: Cena[] = [
  Q.cena("chamada", "k1", 8, 16),
  Q.cena("prova", "k2", 6),
  Q.cena("missao", "k3", 8),
  Q.cena("arsenal", "k4", 8),
  Q.cena("gratis", "k5", 10),
  Q.cena("site", "k6", 6),
  Q.cena("fim", "k7", 22),
];
export const TOTAL_CENTRAL = soma(CENAS_CENTRAL);

const Rotulo: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
    <Mono size={28} color={K.gold} style={{ border: `2px solid ${K.gold}66`, borderRadius: 8, padding: "6px 16px", letterSpacing: 2 }}>SIMULADO PARA CONCURSO POLICIAL</Mono>
  </div>
);

const Linhas: React.FC<{ c: Cena; l: [string, string, string?][]; top?: number }> = ({ c, l, top = 620 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top }}>
      {l.map(([needle, t, cor], i) => {
        const at = needle === "0" ? 2 : Q.w(c, needle) - 2;
        const s = spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 260, mass: 0.6 } });
        return f >= at ? <div key={i} style={{ opacity: s, transform: `translateX(${(1 - s) * -40}px)`, marginBottom: 18 }}><Big size={104} color={cor ?? K.white}><Rich t={t} /></Big></div> : null;
      })}
    </div>
  );
};

const ArsenalCentral: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const itens = [["gabarito", "Gabarito *comentado*", "footage/correcao-pegadinha.mp4"], ["correção", "Correção pela *câmera*", "footage/correcao-camera.mp4"], ["caderno", "*Caderno* de Erros", "footage/falhas.mp4"]] as const;
  const ats = itens.map(([n]) => Math.max(0, Q.w(c, n) - 2));
  let k = 0;
  ats.forEach((a, i) => { if (f >= a) k = i; });
  const [, t, src] = itens[k];
  return (
    <AbsoluteFill>
      <Sequence key={k} from={ats[k]} layout="none">
        <div style={{ position: "absolute", left: 90, right: 90, top: 300 }}><Mono size={28} color={K.green}>// ARSENAL {k + 1}/3</Mono><Big size={96} style={{ marginTop: 10 }}><Rich t={t} /></Big></div>
        <Camera src={src} at={0} top={560} />
      </Sequence>
      {ats.map((a) => <Sfx key={a} nome="scan" at={a} vol={0.4} dur={16} />)}
    </AbsoluteFill>
  );
};

const CentralChamando: React.FC = () => {
  const st = inicios(CENAS_CENTRAL);
  const f = useCurrentFrame();
  const c = (id: string) => CENAS_CENTRAL.find((x) => x.id === id)!;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Fundo total={TOTAL_CENTRAL} rodape="CENTRAL // CANAL 03" topo="OPERAÇÃO APROVAÇÃO // TRANSMISSÃO ● REC" contagem={false} />
      {CENAS_CENTRAL.map((cn, i) => (
        <Sequence key={cn.id} from={st[i]} durationInFrames={cn.frames} name={cn.id}>
          {cn.id === "fim" ? null : <Rotulo />}
          {cn.id === "chamada" ? (
            <AbsoluteFill>
              <Mono size={30} color={K.gold} style={{ position: "absolute", left: 90, top: 300 }}>📻 146.520 MHz · CANAL 03</Mono>
              <Digita t="CENTRAL CHAMANDO…" at={4} size={44} style={{ position: "absolute", left: 90, top: 380 }} />
              <Linhas c={cn} l={[["concurseiros", "Concurseiro da área *policial*"], ["escuta", "Está na escuta?", K.gold]]} />
              <Onda top={1320} ativo />
              <Sfx nome="estatica" vol={0.45} dur={16} />
              <Sfx nome="radio" at={cn.atraso - 3} vol={0.6} dur={20} />
            </AbsoluteFill>
          ) : cn.id === "prova" ? (
            <AbsoluteFill>
              <Linhas c={cn} l={[["0", "Sua prova está *chegando*"], ["banca", "A banca já está *posicionada*", K.white]]} top={480} />
              <div style={{ position: "absolute", left: 540 - 60, top: 1250 }}><div style={{ width: 120, height: 120, borderRadius: "50%", background: K.red, opacity: 0.5 + Math.sin(f / 4) * 0.4, boxShadow: `0 0 60px ${K.red}` }} /></div>
              <Sfx nome="mira" at={Q.w(cn, "banca")} vol={0.4} dur={30} />
            </AbsoluteFill>
          ) : cn.id === "missao" ? (
            <AbsoluteFill>
              <Linhas c={cn} l={[["missão", "Missão:", K.gold], ["treinar", "Simulado no estilo *da sua banca*"]]} top={420} />
              <Chips at={Q.w(cn, "estilo")} top={1000} />
              <Sfx nome="recarga" at={2} vol={0.5} dur={40} />
            </AbsoluteFill>
          ) : cn.id === "arsenal" ? (
            <ArsenalCentral c={cn} />
          ) : cn.id === "gratis" ? (
            <AbsoluteFill>
              <Linhas c={cn} l={[["plano", "Plano *gratuito*", K.white], ["simulado", "1 simulado/*mês*"]]} top={560} />
              <div style={{ position: "absolute", left: 90, top: 1000 }}><Carimbo t="R$ 0" at={Q.w(cn, "simulado")} cor={K.green} size={110} /></div>
              <Sfx nome="carimbo" at={Q.w(cn, "simulado")} vol={0.6} dur={25} />
            </AbsoluteFill>
          ) : cn.id === "site" ? (
            <AbsoluteFill>
              <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}><Selo size={220} /></div>
              <Mono size={40} color={K.green} style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", letterSpacing: 6 }}>ACESSE</Mono>
              <Dominio top={730} s={1} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center" }}>
                <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 44, color: K.bg, background: K.green, padding: "8px 26px", borderRadius: 10 }}>✓ PLANO GRATUITO: 1 SIMULADO/MÊS</div>
              </div>
              <Sfx nome="ding" at={2} vol={0.4} dur={30} />
            </AbsoluteFill>
          ) : (
            <Apaga total={cn.frames}>
              <Fundo total={TOTAL_CENTRAL} rodape="CENTRAL // CANAL 03" topo="OPERAÇÃO APROVAÇÃO // TRANSMISSÃO ● REC" contagem={false} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}><Selo size={220} /></div>
              <Dominio top={730} s={1} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}><Digita t="CÂMBIO, DESLIGO." at={cn.atraso} vel={1.2} size={52} color={K.gold} /></div>
              <Sfx nome="bipe" at={cn.atraso + Math.ceil(NC.cenas[cn.voz].duracao * 30)} vol={0.6} dur={20} />
            </Apaga>
          )}
          {i > 0 && cn.id !== "fim" ? <Scan at={0} /> : null}
          <Q.Voz c={cn} />
          {i > 0 && cn.id !== "fim" ? <Sfx nome="radio" vol={0.3} dur={20} /> : null}
        </Sequence>
      ))}
      <Audio src={staticFile("trilha-central.wav")} volume={(fr) => 0.26 * interpolate(fr, [TOTAL_CENTRAL - 30, TOTAL_CENTRAL], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
export { CentralChamando };

export { Digita, Onda, Clarão, Treme, Giroflex };
