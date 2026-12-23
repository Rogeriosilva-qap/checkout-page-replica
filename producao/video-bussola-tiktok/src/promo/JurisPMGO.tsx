// Reel "PMGO 2022 e a Jurisprudência Tática".
// Fatos conferidos (23/12/2026): edital SEAD/GO 002/2022 (Instituto AOCP; 1.500 vagas de Soldado Combatente; prova em 10/07/2022);
// 52.741 inscrições deferidas (Gran, anexo oficial); homologação DOE 12/04/2023: ~1.397 classificados para 1.500 vagas e
// 9 CRPMs sem completar as vagas (contagem nossa no anexo oficial). Caderno Tipo 01 + gabarito pós-recurso:
// Q19 (STJ, roubo, C), Q22 (STF, tratado supralegal, B), Q23 (STF, vício de iniciativa, A), Q28 (STJ, competência), Q48 (Trib. Superiores, hediondos, A).
// Telas da plataforma capturadas em /jurisprudencia (36 cartões) e no cartão do tráfico privilegiado.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-juris-pmgo.json";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { f, fim, Fundo, Handle, Legenda, linhaDoTempo, Narr, Punch, SeloNatal, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const VERDE = "#22B35E";
const CONTA = 3;
const base = linhaDoTempo(["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"].map((id) => ({ id, base: id === "c11" ? 8.5 : 2 })), N, 0.2, 0.35);
const fala4 = N.cenas.c4.duracao + 0.25;
const extra = Math.max(0, fala4 + 0.3 + CONTA + 0.4 - base[3].dur);
const TL = base.map((c, i) => (i === 3 ? { ...c, dur: c.dur + extra } : i > 3 ? { ...c, ini: c.ini + extra, fala: c.fala + extra } : c));
const S = Object.fromEntries(TL.map((c) => [c.id, c])) as Record<string, (typeof TL)[number]>;
const CRONO = S.c4.ini + fala4 + 0.3;
export const TOTAL_JURIS_PMGO = f(fim(TL));
export const timelineJurisPMGO = () => ({ total: fim(TL), scenes: [{ id: "gancho", start: 0 }, ...TL.slice(1).filter((c) => c.id !== "c11").map((c) => ({ id: c.id === "c10" ? "cta" : c.id, start: c.ini }))] });
/** instante (s, absoluto) da palavra que casa com `re` na fala `id` */
const em = (id: string, re: RegExp, pad = 0) => S[id].fala + (N.cenas[id].palavras.find((w) => re.test(w.text))?.start ?? pad);

const useS = (at: number, cfg = { damping: 14, stiffness: 200 }) => { const fr = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: fr - at, fps, config: cfg }); };
const Tag: React.FC<{ t: string; style?: React.CSSProperties }> = ({ t, style }) => <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, letterSpacing: 2, ...style }}>{t}</div>;

const Contador: React.FC<{ de: number; ate: number; at: number; dur?: number; fmt: (n: number) => string; size: number; cor?: string }> = ({ de, ate, at, dur = 22, fmt, size, cor = "#fff" }) => {
  const fr = useCurrentFrame();
  const v = interpolate(fr, [at, at + dur], [de, ate], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.9, letterSpacing: -size * 0.04, color: cor }}>{fmt(v)}</span>;
};
const mil = (n: number) => Math.round(n).toLocaleString("pt-BR");

const Carimbo: React.FC<{ at: number; t: string; top: number; rot?: number; cor?: string }> = ({ at, t, top, rot = -7, cor = C.red }) => {
  const s = useS(at, { damping: 9, stiffness: 260 });
  const fr = useCurrentFrame();
  if (fr < at) return null;
  return <div style={{ position: "absolute", left: 70, right: 150, top, display: "flex", justifyContent: "center" }}>
    <div style={{ transform: `rotate(${rot}deg) scale(${2 - s})`, opacity: s, border: `8px solid ${cor}`, borderRadius: 18, padding: "14px 30px", fontFamily: FONT, fontWeight: 900, fontSize: 74, color: cor, textTransform: "uppercase", background: "rgba(14,14,17,.85)", lineHeight: 1 }}>{t}</div>
  </div>;
};

// ---------------- cenas ----------------
const C1: React.FC = () => {
  const a = f(S.c1.ini);
  const insc = f(em("c1", /^52/, 3)), vagas = f(em("c1", /^1\.500/, 5)), prench = f(em("c1", /^preenchidas/, 8));
  const s2 = useS(insc), s3 = useS(vagas);
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 270 }}>
      <Tag t="// PROVA DE SOLDADO · INSTITUTO AOCP" />
      <Titulo t="PMGO *2022*" size={170} at={a} center={false} style={{ marginTop: 14 }} />
    </div>
    <div style={{ position: "absolute", left: 60, right: 140, top: 700, display: "flex", flexDirection: "column", gap: 26 }}>
      <div style={{ opacity: s2, transform: `translateX(${(1 - s2) * -80}px)`, background: C.box, borderLeft: `10px solid ${C.red}`, borderRadius: 20, padding: "22px 30px" }}>
        <Contador de={0} ate={52} at={insc} fmt={(n) => `+${Math.round(n)} MIL`} size={120} />
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.gray, marginTop: 6, textTransform: "uppercase" }}>inscritos</div>
      </div>
      <div style={{ opacity: s3, transform: `translateX(${(1 - s3) * -80}px)`, background: C.box, borderLeft: `10px solid ${C.red}`, borderRadius: 20, padding: "22px 30px" }}>
        <Contador de={0} ate={1500} at={vagas} fmt={mil} size={120} />
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.gray, marginTop: 6, textTransform: "uppercase" }}>vagas de soldado</div>
      </div>
    </div>
    <Carimbo at={prench} t="Vagas sobrando" top={1250} />
  </Punch>;
};

const CRPMS = ["Rio Verde", "Posse", "Itumbiara", "Porangatu", "Caldas Novas", "Jataí", "Cidade de Goiás", "Ceres", "Aparecida"];
const C2: React.FC = () => {
  const a = f(S.c2.ini), reg = f(em("c2", /^9/, 3));
  const fr = useCurrentFrame();
  const p = interpolate(fr, [a + 4, a + 30], [0, 1397 / 1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 260 }}>
      <Tag t="// RESULTADO FINAL · DOE 12/04/2023" />
      <div style={{ marginTop: 18 }}><Contador de={0} ate={1400} at={a + 4} dur={26} fmt={(n) => `~${mil(n)}`} size={170} cor={C.red} /></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", textTransform: "uppercase", marginTop: 4 }}>classificados para 1.500 vagas</div>
      <div style={{ marginTop: 26, height: 46, borderRadius: 23, background: C.border, overflow: "hidden", position: "relative" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", background: C.red }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 60, right: 140, top: 790 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", textTransform: "uppercase" }}><span style={{ color: C.red }}>9 regionais</span> com vaga sobrando:</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 20 }}>
        {CRPMS.map((n, i) => { const s = spring({ frame: fr - reg - i * 3, fps: 30, config: { damping: 12, stiffness: 220 } }); return <div key={n} style={{ transform: `scale(${s})`, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#fff", background: C.box, border: `3px solid ${C.red}`, borderRadius: 12, padding: "8px 16px" }}>{n}</div>; })}
      </div>
    </div>
  </Punch>;
};

const QUESTOES = [
  ["Q19", "Direito Penal", "o entendimento do STJ"],
  ["Q22", "Constitucional", "o entendimento do STF"],
  ["Q23", "Constitucional", "a jurisprudência do STF"],
  ["Q28", "Processo Penal", "o entendimento do STJ"],
  ["Q48", "Leg. Penal Especial", "o entendimento dos Tribunais Superiores"],
];
const C3: React.FC = () => {
  const a = f(S.c3.ini), cinco = f(em("c3", /^5/, 4));
  const fr = useCurrentFrame();
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 250 }}><Titulo t="A AOCP *mudou o jogo*" size={108} at={a} center={false} /></div>
    <div style={{ position: "absolute", left: 60, right: 140, top: 520, display: "flex", flexDirection: "column", gap: 16 }}>
      {QUESTOES.map(([q, m, t], i) => { const s = spring({ frame: fr - cinco - i * 5, fps: 30, config: { damping: 14, stiffness: 220 } }); return (
        <div key={q} style={{ opacity: s, transform: `translateX(${(1 - s) * 120}px)`, display: "flex", alignItems: "center", gap: 20, background: "#F7F5F0", borderRadius: 16, padding: "16px 22px" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red, width: 84 }}>{q}</div>
          <div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "#6B6B70", textTransform: "uppercase" }}>{m}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#15151A" }}>“…<span style={{ background: "rgba(227,25,43,.18)", color: C.red, padding: "0 6px" }}>{t}</span>…”</div>
          </div>
        </div>); })}
    </div>
    <div style={{ position: "absolute", left: 60, right: 140, top: 1160, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray }}>CADERNO TIPO 01 · PMGO SOLDADO 2022 · INSTITUTO AOCP</div>
  </Punch>;
};

const ALTS = ["roubo simples, consumado", "roubo majorado, tentado", "roubo majorado, consumado", "roubo qualificado, tentado", "roubo qualificado, consumado"];
const Questao: React.FC<{ revela: boolean; at: number }> = ({ revela, at }) => {
  const s = useS(at);
  const m = useS(at + 4, { damping: 9, stiffness: 220 });
  return <div style={{ position: "absolute", left: 60, right: 140, top: revela ? 470 : 300, background: "#F7F5F0", borderRadius: 26, padding: "28px 30px", opacity: revela ? 1 : s, transform: `translateY(${revela ? 0 : (1 - s) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
    {!revela && <>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red }}>PMGO 2022 · SOLDADO · Q19 · DIREITO PENAL</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.25, color: "#15151A", marginTop: 12 }}>Com uma faca, Calígula subtrai a bolsa de Cleópatra, foge e é capturado a dois quarteirões. Segundo o <span style={{ color: C.red }}>entendimento do STJ</span>, responde por:</div>
    </>}
    <div style={{ marginTop: revela ? 0 : 18, display: "flex", flexDirection: "column", gap: 10 }}>
      {ALTS.map((t, i) => { const certa = revela && i === 2; return (
        <div key={t} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 14px", borderRadius: 12, background: certa ? VERDE : "transparent", opacity: revela && !certa ? 0.35 : 1, transform: `scale(${certa ? 1 + 0.04 * m : 1})` }}>
          <div style={{ width: 46, height: 46, flex: "none", borderRadius: 23, border: `4px solid ${certa ? "#fff" : "#15151A"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: certa ? "#fff" : "#15151A" }}>{"ABCDE"[i]}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: certa ? "#fff" : "#15151A" }}>{t}{certa ? " ✓" : ""}</div>
        </div>); })}
    </div>
  </div>;
};
const Cronometro: React.FC = () => {
  const fr = useCurrentFrame();
  const at = f(CRONO);
  if (fr < at || fr > at + f(CONTA) + 6) return null;
  const p = Math.min(1, (fr - at) / f(CONTA));
  const n = Math.max(1, CONTA - Math.floor((fr - at) / 30));
  const R = 58, L = 2 * Math.PI * R;
  return <div style={{ position: "absolute", left: 60, right: 140, top: 1210, display: "flex", alignItems: "center", gap: 24 }}>
    <svg width={150} height={150} style={{ flex: "none" }}>
      <circle cx={75} cy={75} r={R} stroke={C.border} strokeWidth={12} fill="none" />
      <circle cx={75} cy={75} r={R} stroke={C.red} strokeWidth={12} fill="none" strokeDasharray={L} strokeDashoffset={L * p} transform="rotate(-90 75 75)" strokeLinecap="round" />
      <text x={75} y={98} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#fff">{n}</text>
    </svg>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, lineHeight: 1, textTransform: "uppercase", color: "#fff" }}>Tentado ou <span style={{ color: C.red, fontStyle: "italic" }}>consumado?</span></div>
  </div>;
};
const C5: React.FC = () => {
  const a = f(S.c5.ini), sum = f(em("c5", /^582/, 1.5));
  const s = useS(sum);
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 250 }}><Titulo t="*Consumado* · letra C" size={96} at={a} center={false} /></div>
    <Questao revela at={a} />
    <div style={{ position: "absolute", left: 60, right: 140, top: 1010, opacity: s, transform: `translateY(${(1 - s) * 40}px)`, background: C.box, borderLeft: `10px solid ${C.red}`, borderRadius: 18, padding: "20px 26px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.red }}>SÚMULA 582 DO STJ</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, lineHeight: 1.25, color: "#fff", marginTop: 6 }}>Consuma-se o roubo com a inversão da posse, ainda que por breve tempo, mesmo com perseguição imediata e recuperação da coisa.</div>
    </div>
  </Punch>;
};

const C6: React.FC = () => {
  const a = f(S.c6.ini), pdf = f(em("c6", /^PDF/, 1.5));
  const s = useS(pdf, { damping: 10, stiffness: 200 });
  return <Punch at={a}>
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 140px 380px 60px" }}>
      <Titulo t="*Calma.*" size={200} at={a} />
      <div style={{ display: "flex", justifyContent: "center", marginTop: 170 }}>
        <div style={{ position: "relative", transform: `scale(${s * 1.4}) rotate(-6deg)`, width: 300, height: 380, background: "#F7F5F0", borderRadius: 18, padding: 26 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>ACÓRDÃO.PDF</div>
          {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ height: 14, background: "#D9D6CF", borderRadius: 7, marginTop: 18, width: `${90 - (i % 3) * 18}%` }} />)}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#6B6B70" }}>pág. 1 de 500</div>
          <div style={{ position: "absolute", left: -40, right: -40, top: "45%", height: 22, background: C.red, transform: "rotate(-35deg)", borderRadius: 11 }} />
        </div>
      </div>
    </AbsoluteFill>
  </Punch>;
};

/** Celular com print da plataforma (dourado só aqui dentro). `rola` = px da imagem (largura 1075) no topo da tela. */
const Celular: React.FC<{ src: string; at: number; de: number; ate: number; dur?: number; top?: number; h?: number }> = ({ src, at, de, ate, dur = 60, top = 330, h = 1060 }) => {
  const fr = useCurrentFrame();
  const s = useS(at);
  const W = 560, k = W / 1075;
  const y = interpolate(fr, [at + 8, at + 8 + dur], [de, ate], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
  return <div style={{ position: "absolute", left: (1080 - 80 - W) / 2, top, width: W + 24, height: h, borderRadius: 54, background: "#000", padding: 12, boxShadow: "0 40px 100px rgba(0,0,0,.7), 0 0 0 3px #2A2A31", opacity: s, transform: `translateY(${(1 - s) * 120}px)` }}>
    <div style={{ width: W, height: h - 24, borderRadius: 44, overflow: "hidden", position: "relative", background: "#111" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: -y * k, width: W }} />
    </div>
  </div>;
};
const Rotulo: React.FC<{ at: number; t: string; top: number; lado?: "e" | "d" }> = ({ at, t, top, lado = "d" }) => {
  const s = useS(at, { damping: 11, stiffness: 240 });
  const fr = useCurrentFrame();
  if (fr < at) return null;
  return <div style={{ position: "absolute", top, [lado === "d" ? "right" : "left"]: lado === "d" ? 110 : 40, transform: `scale(${s}) rotate(${lado === "d" ? 3 : -3}deg)`, background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 38, padding: "10px 20px", borderRadius: 14, textTransform: "uppercase", boxShadow: "0 10px 30px rgba(0,0,0,.6)", zIndex: 10 } as React.CSSProperties}>{t}</div>;
};

const C7: React.FC = () => {
  const a = f(S.c7.ini);
  const frase = f(em("c7", /^frase/, 4)), selo = f(em("c7", /^selo/, 6)), lei = f(em("c7", /^lei/, 8));
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 200 }}><Titulo t="Jurisprudência *Tática*" size={76} at={a} /></div>
    <Celular src="juris/cartao-trafico.png" at={a} de={150} ate={150} dur={1} top={420} h={1000} />
    <CelularRola a={a} lei={lei} />
    <Rotulo at={frase} t="Tese em 1 frase" top={850} lado="e" />
    <Rotulo at={selo} t="Ainda vale? ✓" top={560} />
    <Rotulo at={lei} t="Lei seca ao lado" top={1000} />
  </Punch>;
};
/** segunda passada do celular do c7: desce até a lei seca */
const CelularRola: React.FC<{ a: number; lei: number }> = ({ lei }) => <Celular src="juris/cartao-trafico.png" at={lei - 10} de={150} ate={1950} dur={24} top={420} h={1000} />;

const C8: React.FC = () => {
  const a = f(S.c8.ini), nao = f(em("c8", /^não/i, 5.5));
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 200 }}><Tag t="// CAIU NA MESMA PROVA · Q48" style={{ textAlign: "center" }} /><Titulo t="Tráfico privilegiado é *hediondo?*" size={70} at={a} style={{ marginTop: 10 }} /></div>
    <Celular src="juris/cartao-trafico.png" at={a} de={150} ate={150} dur={1} top={500} h={900} />
    <Carimbo at={nao} t="Não é ✓" top={1080} rot={-6} cor={VERDE} />
  </Punch>;
};

const C9: React.FC = () => {
  const a = f(S.c9.ini);
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 200 }}><Titulo t="Bolso da *abordagem*" size={90} at={a} /></div>
    <div style={{ position: "absolute", left: 40, right: 120, top: 420, opacity: useS(a + 4) }}>
      <Img src={staticFile("juris/hub-bolso.png")} style={{ width: "100%", borderRadius: 26, border: "3px solid #2A2A31", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }} />
    </div>
  </Punch>;
};

const C10: React.FC = () => {
  const a = f(S.c10.ini), gratis = f(em("c10", /^grátis/i, 3)), bio = f(em("c10", /^bio/i, 5.5));
  const s = useS(gratis), b = useS(bio, { damping: 10, stiffness: 220 });
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 250 }}>
      <Titulo t="Não é *só simulado*." size={110} at={a} />
    </div>
    <div style={{ position: "absolute", left: 60, right: 140, top: 560, opacity: s, transform: `translateY(${(1 - s) * 50}px)`, background: C.box, border: `4px solid ${C.red}`, borderRadius: 28, padding: "30px 34px" }}>
      <Tag t="// NOVA FERRAMENTA" />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1, color: "#fff", textTransform: "uppercase", marginTop: 10 }}>Jurisprudência <span style={{ color: C.red, fontStyle: "italic" }}>Tática</span></div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.25, color: C.gray, marginTop: 16 }}>Teses do STF e do STJ conferidas na fonte oficial, com a pegadinha da banca e o V/F relâmpago.</div>
      <div style={{ display: "inline-block", marginTop: 22, background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 48, padding: "10px 24px", borderRadius: 14 }}>CONTA GRÁTIS</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 80, top: 1140, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${b})` }}>
      <Selo size={90} />
      <div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: "12px 34px", borderRadius: 16 }}>LINK NA BIO 👆</div>
    </div>
  </Punch>;
};

/** Figurinha de emoji que entra com pulo e balança (deixa o vídeo mais humano). */
const Emoji: React.FC<{ e: string; at: number; x: number; y: number; size?: number; ate?: number }> = ({ e, at, x, y, size = 150, ate }) => {
  const fr = useCurrentFrame();
  const s = useS(at, { damping: 8, stiffness: 220 });
  if (fr < at || (ate !== undefined && fr > ate)) return null;
  const bal = Math.sin((fr - at) / 6) * 7;
  return <div style={{ position: "absolute", left: x, top: y, fontSize: size, lineHeight: 1, transform: `scale(${s}) rotate(${bal}deg)`, filter: "drop-shadow(0 10px 24px rgba(0,0,0,.6))", zIndex: 40 }}>{e}</div>;
};
const fimDe = (id: string) => f(S[id].ini + S[id].dur);
const EMOJIS: { id: string; re: RegExp; e: string; x: number; y: number; size?: number }[] = [
  { id: "c1", re: /^preenchidas/, e: "😳", x: 800, y: 1080 },
  { id: "c2", re: /^sobrando/, e: "🤯", x: 790, y: 640 },
  { id: "c3", re: /^lei/, e: "⚖️", x: 790, y: 1150 },
  { id: "c4", re: /^tentado/, e: "🤔", x: 790, y: 1050 },
  { id: "c5", re: /^Consumado/, e: "✅", x: 800, y: 230, size: 130 },
  { id: "c6", re: /^precisa/, e: "😮‍💨", x: 760, y: 560 },
  { id: "c7", re: /^tese/, e: "📲", x: 830, y: 300, size: 120 },
  { id: "c8", re: /^hediondo/, e: "🤨", x: 820, y: 380, size: 130 },
  { id: "c9", re: /^cena/, e: "🚓", x: 800, y: 290, size: 130 },
  { id: "c10", re: /^grátis/, e: "🙌", x: 790, y: 470, size: 140 },
];

const C11: React.FC = () => {
  const a = f(S.c11.ini), noel = f(em("c11", /^Papai/, 2.2));
  const fr = useCurrentFrame();
  const n = useS(noel, { damping: 8, stiffness: 200 });
  const bal = Math.sin((fr - noel) / 5) * 8;
  return <Punch at={a}>
    <div style={{ position: "absolute", left: 60, right: 140, top: 240 }}><Titulo t="Presente de *Natal*" size={104} at={a} /></div>
    <SeloNatal at={a + 6} top={540} />
    {fr >= noel - 2 && <div style={{ position: "absolute", left: 720, top: 400, fontSize: 200, lineHeight: 1, transform: `scale(${n}) rotate(${bal}deg)`, transformOrigin: "50% 90%", filter: "drop-shadow(0 12px 30px rgba(0,0,0,.6))", zIndex: 50 }}>🎅</div>}
    <div style={{ position: "absolute", left: 0, right: 80, top: 1180, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
      <Selo size={80} />
      <div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 56, padding: "10px 30px", borderRadius: 16 }}>LINK NA BIO 👆</div>
    </div>
  </Punch>;
};

export const JurisPMGOVideo: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  const cena = [...TL].reverse().find((c) => t >= c.ini)!.id;
  const tot = TOTAL_JURIS_PMGO;
  return <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    {cena === "c1" && <C1 />}
    {cena === "c2" && <C2 />}
    {cena === "c3" && <C3 />}
    {cena === "c4" && <Punch at={f(S.c4.ini)}><Questao revela={false} at={f(S.c4.ini)} /><Cronometro /></Punch>}
    {cena === "c5" && <C5 />}
    {cena === "c6" && <C6 />}
    {cena === "c7" && <C7 />}
    {cena === "c8" && <C8 />}
    {cena === "c9" && <C9 />}
    {cena === "c10" && <C10 />}
    {cena === "c11" && <C11 />}
    {EMOJIS.map((m) => <Emoji key={m.id} e={m.e} at={f(em(m.id, m.re, 1))} x={m.x} y={m.y} size={m.size} ate={fimDe(m.id)} />)}
    <Handle />
    <Legenda N={N} tl={TL} y={(id) => (id === "c4" ? 1640 : 1560)} />
    {TL.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
    {TL.slice(1).map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={0.3} dur={20} />)}
    <Sfx nome="impacto.mp3" at={0.05} vol={0.4} />
    <Sfx nome="carimbo.mp3" at={em("c1", /^preenchidas/, 8)} vol={0.5} />
    <Sfx nome="relogio.wav" at={CRONO} vol={0.35} dur={f(CONTA)} />
    <Sfx nome="ding.mp3" at={S.c5.ini + 0.1} vol={0.5} dur={40} />
    <Sfx nome="carimbo.mp3" at={em("c8", /^não/i, 5.5)} vol={0.45} />
    <Sfx nome="pop.mp3" at={em("c10", /^bio/i, 5.5)} vol={0.45} />
    {EMOJIS.map((m) => <Sfx key={m.id} nome="pop.mp3" at={em(m.id, m.re, 1)} vol={0.22} dur={15} />)}
    <Sfx nome="hohoho.mp3" at={em("c11", /^Papai/, 2.2) - 0.2} vol={0.16} dur={66} />
    <Trilha arquivo="trilha-juris-pmgo.wav" total={tot} />
  </AbsoluteFill>;
};

export const CapaJurisPMGO: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 70, right: 70, top: 260 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.red, letterSpacing: 2 }}>PMGO 2022 · SOLDADO · AOCP</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 132, lineHeight: 0.94, letterSpacing: -5, color: "#fff", textTransform: "uppercase", marginTop: 20 }}>52 mil inscritos e <span style={{ color: C.red, fontStyle: "italic" }}>sobrou vaga</span></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: "#fff", marginTop: 40, textTransform: "uppercase" }}>O culpado: <span style={{ color: C.red }}>jurisprudência</span> do STF e do STJ</div>
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 1080, background: C.box, border: `4px solid ${C.red}`, borderRadius: 26, padding: "26px 32px" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red }}>// A SOLUÇÃO</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", textTransform: "uppercase", marginTop: 6 }}>Jurisprudência <span style={{ color: C.red, fontStyle: "italic" }}>Tática</span></div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={100} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
