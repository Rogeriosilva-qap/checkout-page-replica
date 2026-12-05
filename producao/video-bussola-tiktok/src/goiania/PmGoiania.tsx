// Concurso Polícia Municipal de Goiânia — Vídeo A (orgânico, loop) e Vídeo B (anúncio).
// Identidade: fundo #12151C, dourado #D9A93A, texto #F5F2EA, Oswald (títulos) + Inter (textos).
// Material 100% próprio: gravações do usuário (impressora, cartão-resposta, correção pela câmera) e prints da plataforma.
// Sem imagens da prefeitura, viaturas, uniformes, armas ou giroflex. Voz do Eduardo sem filtro.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import nA from "../data/narracao-pm-goiania-a.json";
import nB from "../data/narracao-pm-goiania-b.json";

const OSW = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const INTER = loadInter("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
const C = { bg: "#12151C", bg2: "#1A1F29", gold: "#D9A93A", txt: "#F5F2EA", muted: "#9AA0AC", line: "rgba(217,169,58,.10)" };
const SITE = "simuladosoperaçãoaprovação.com.br";

// ---------------- utilitários ----------------
const useIn = (at = 0, cfg = { damping: 13, stiffness: 240, mass: 0.6 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < at ? 0 : spring({ frame: f - at, fps, config: cfg });
};
const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.4, dur = 25 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);
const Rich: React.FC<{ t: string }> = ({ t }) => <>{t.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: C.gold } : undefined}>{p}</span>)}</>;

const Fundo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${C.bg2} 0%, ${C.bg} 70%)` }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`, backgroundSize: "72px 72px", opacity: 0.6 }} />
    {[[60, 60, 0], [1020, 60, 90], [1020, 1860, 180], [60, 1860, 270]].map(([x, y, r]) => (
      <div key={`${x}${y}`} style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${r}deg)` }}>
        <div style={{ position: "absolute", width: 56, height: 5, background: C.gold }} />
        <div style={{ position: "absolute", width: 5, height: 56, background: C.gold }} />
      </div>
    ))}
  </AbsoluteFill>
);

/** título no topo (zona segura) */
const Titulo: React.FC<{ t: string; top?: number; size?: number }> = ({ t, top = 230, size = 100 }) => {
  const s = useIn(0);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: size, lineHeight: 1.05, textTransform: "uppercase", color: C.txt, opacity: s, transform: `translateY(${(1 - s) * 36}px) scale(${0.92 + s * 0.08})`, textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
      <Rich t={t} />
    </div>
  );
};

const Nota: React.FC<{ t: string; top: number; at?: number }> = ({ t, top, at = 0 }) => {
  const s = useIn(at);
  if (useCurrentFrame() < at) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 34, color: C.muted, opacity: s }}>{t}</div>;
};

// ---------------- peças ----------------
const Big: React.FC<{ n: number; sub: string; at?: number; top?: number }> = ({ n, sub, at = 0, top = 640 }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 10, stiffness: 260, mass: 0.6 });
  if (f < at) return null;
  const v = Math.round(interpolate(f - at, [0, 16], [0, n], { extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", transform: `scale(${0.7 + s * 0.3})`, opacity: s }}>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 360, lineHeight: 1, color: C.gold, textShadow: "0 12px 50px rgba(217,169,58,.35)" }}>{v}</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 96, color: C.txt, letterSpacing: 2 }}>{sub}</div>
    </div>
  );
};

const Troca: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const risco = interpolate(f, [8, 18], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = useIn(at, { damping: 11, stiffness: 240, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
      <div style={{ position: "relative", display: "inline-block", fontFamily: OSW, fontWeight: 700, fontSize: 200, color: C.muted }}>
        GCM
        <div style={{ position: "absolute", left: 0, top: "52%", height: 16, width: `${risco}%`, background: C.gold, borderRadius: 8 }} />
      </div>
      <div style={{ fontFamily: OSW, fontSize: 110, color: C.gold, margin: "10px 0", opacity: f >= at ? 1 : 0 }}>↓</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 130, lineHeight: 1.02, color: C.txt, opacity: s, transform: `scale(${0.8 + s * 0.2})` }}>POLÍCIA<br /><span style={{ color: C.gold }}>MUNICIPAL</span></div>
    </div>
  );
};

const Bloco: React.FC<{ n: string; t: string; at: number; i: number }> = ({ n, t, at, i }) => {
  const s = useIn(at, { damping: 12, stiffness: 260, mass: 0.6 });
  if (useCurrentFrame() < at) return null;
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 560 + i * 380, height: 330, borderRadius: 26, background: "rgba(26,31,41,.95)", border: `4px solid ${i ? "rgba(217,169,58,.45)" : C.gold}`, display: "flex", alignItems: "center", gap: 36, padding: "0 50px", opacity: s, transform: `translateX(${(1 - s) * (i ? 300 : -300)}px)` }}>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 200, color: C.gold, lineHeight: 1 }}>{n}</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 66, color: C.txt, lineHeight: 1.05, textTransform: "uppercase" }}>{t}</div>
    </div>
  );
};

/** calendário virando de DEZ/2026 para JAN/2027 */
const Calendario: React.FC<{ vira: number }> = ({ vira }) => {
  const f = useCurrentFrame();
  const s = useIn(0);
  const virado = f >= vira;
  const rot = interpolate(f, [vira - 8, vira], [0, -90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pag = (mes: string, ano: string, destaque: boolean, extra: React.CSSProperties = {}) => (
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: destaque ? C.gold : C.bg2, border: `5px solid ${C.gold}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...extra }}>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 210, lineHeight: 1, color: destaque ? C.bg : C.txt }}>{mes}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 64, color: destaque ? C.bg : C.muted }}>{ano}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 250, top: 620, width: 580, height: 560, opacity: s, transform: `scale(${0.85 + s * 0.15})`, perspective: 1400 }}>
      <div style={{ position: "absolute", left: 120, right: 120, top: -34, height: 60, display: "flex", justifyContent: "space-between" }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 26, height: 70, borderRadius: 13, background: C.txt }} />)}
      </div>
      {virado ? pag("JAN", "2027", true) : pag("DEZ", "2026", false, { transformOrigin: "50% 0%", transform: `rotateX(${-rot}deg)` })}
      {virado ? <Sfx nome="pop" at={vira} vol={0.4} dur={12} /> : null}
    </div>
  );
};

const Cronometro: React.FC<{ top?: number }> = ({ top = 640 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 390, top, width: 300, height: 300, borderRadius: "50%", border: `14px solid ${C.gold}`, background: C.bg2 }}>
      <div style={{ position: "absolute", left: 125, top: -48, width: 50, height: 40, borderRadius: 6, background: C.gold }} />
      <div style={{ position: "absolute", left: 136, top: 136, width: 28, height: 28, borderRadius: "50%", background: C.txt }} />
      <div style={{ position: "absolute", left: 145, top: 40, width: 10, height: 110, borderRadius: 5, background: C.txt, transformOrigin: "50% 100%", transform: `rotate(${f * 14}deg)` }} />
    </div>
  );
};

const Carimbo: React.FC<{ t: string; at: number; top: number; size?: number }> = ({ t, at, top, size = 130 }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 14, stiffness: 420, mass: 0.7 });
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}>
      <span style={{ display: "inline-block", fontFamily: OSW, fontWeight: 700, fontSize: size, letterSpacing: 4, color: C.gold, border: `8px solid ${C.gold}`, borderRadius: 12, padding: "0 34px", transform: `rotate(-7deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`, opacity: interpolate(s, [0, 0.3, 1], [0, 1, 0.95]), background: "rgba(18,21,28,.6)" }}>{t}</span>
    </div>
  );
};

const Barras: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [2, 30], [0, 82], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = interpolate(f, [14, 36], [0, 22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barra = (rot: string, p: number, ok: boolean, top: number) => (
    <div style={{ position: "absolute", left: 120, right: 120, top }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 50, color: ok ? C.gold : C.muted, marginBottom: 18 }}>{rot}</div>
      <div style={{ height: 70, borderRadius: 35, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${p}%`, borderRadius: 35, background: ok ? C.gold : "#5A606B" }} />
      </div>
    </div>
  );
  return <>{barra("✅ Começou agora", a, true, 700)}{barra("⏳ Esperou o edital", b, false, 960)}</>;
};

/** gravação ou print real num cartão */
const Midia: React.FC<{ src: string; video?: boolean; from?: number; rate?: number; w?: number; h: number; top?: number; label?: string }> = ({ src, video, from = 0, rate = 1, w = 860, h, top = 520, label = "● GRAVAÇÃO REAL" }) => {
  const f = useCurrentFrame();
  const s = useIn(0, { damping: 15, stiffness: 220, mass: 0.6 });
  const z = 1 + f * 0.0015;
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%", transform: `scale(${z})`, transformOrigin: "50% 30%" };
  return (
    <div style={{ position: "absolute", left: (1080 - w) / 2, top, width: w, height: h, borderRadius: 28, overflow: "hidden", border: `4px solid ${C.gold}`, background: "#000", boxShadow: "0 30px 80px rgba(0,0,0,.6)", opacity: s, transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + s * 0.06})` }}>
      {video ? <OffthreadVideo src={staticFile(src)} muted startFrom={from} playbackRate={rate} style={st} /> : <Img src={staticFile(src)} style={st} />}
      <div style={{ position: "absolute", left: 18, top: 16, fontFamily: INTER, fontWeight: 800, fontSize: 22, color: C.gold, background: "rgba(0,0,0,.65)", padding: "4px 12px", borderRadius: 6 }}>{label}</div>
    </div>
  );
};

/** botão que é tocado: SEGUIR → SEGUINDO ✓, ou ENVIAR → ENVIADO ✓ */
const Botao: React.FC<{ antes: string; depois: string; toque: number; top: number; cor?: string; icone?: string }> = ({ antes, depois, toque, top, icone }) => {
  const f = useCurrentFrame();
  const s = useIn(0, { damping: 12, stiffness: 220, mass: 0.6 });
  const ok = f >= toque;
  const dedo = interpolate(f, [4, toque - 2, toque + 4, toque + 16], [240, 0, -8, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ap = f >= toque - 2 && f < toque + 4 ? 0.92 : 1;
  return (
    <>
      <div style={{ position: "absolute", left: 240, width: 600, top, height: 150, borderRadius: 24, background: ok ? C.bg2 : C.gold, border: ok ? `4px solid ${C.gold}` : "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: OSW, fontWeight: 700, fontSize: 72, color: ok ? C.gold : C.bg, transform: `scale(${s * ap})` }}>
        {icone ? <span>{icone}</span> : null}{ok ? depois : antes}
      </div>
      <div style={{ position: "absolute", left: 600 + dedo * 0.35, top: top + 90 + dedo, fontSize: 120, transform: "rotate(-18deg)", opacity: f > 4 ? 1 : 0 }}>👆</div>
      <Sfx nome="pop" at={toque} vol={0.5} dur={14} />
    </>
  );
};

const Marca: React.FC<{ top?: number }> = ({ top = 1180 }) => {
  const s = useIn(0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: s }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Selo size={96} />
        <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 60, color: C.txt }}>OPERAÇÃO <span style={{ color: C.gold }}>APROVAÇÃO</span></div>
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: C.gold }}>{HANDLE}</div>
    </div>
  );
};

// ---------------- legenda karaokê ----------------
type Tok = { t: string; a: number; b: number; fim: boolean; key: boolean };
const TROCAS: [string, string][] = [["quinhentas", "500"], ["duzentas", "200"], ["trezentas", "300"], ["GCM", "GCM"], ["Operação Aprovação", "OPERAÇÃO APROVAÇÃO"]];
const CHAVES = ["concurso", "polícia", "municipal", "goiânia", "500", "200", "300", "vagas", "edital", "janeiro", "puxado", "atrás", "simulado", "simulados", "cartão", "câmera", "ponto", "erros", "grátis", "segue", "bio", "manda", "operação", "aprovação", "treinar", "perfil", "grupo"];
const nz = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const montaToks = (N: Narr, falas: [string, number][]): Tok[] => {
  const ks = new Set(CHAVES.map(nz));
  const out: Tok[] = [];
  for (const [id, ini] of falas) {
    const ws = N.cenas[id].palavras;
    let j = 0;
    while (j < ws.length) {
      const tr = TROCAS.find(([de]) => de.split(" ").every((p, k) => ws[j + k] && nz(ws[j + k].text) === nz(p)));
      const n = tr ? tr[0].split(" ").length : 1;
      const last = ws[j + n - 1];
      const pont = (last.text.match(/[.,:?!]+$/) || [""])[0];
      const txt = tr ? tr[1] + pont : ws[j].text;
      out.push({ t: txt, a: ini + Math.round(ws[j].start * 30), b: ini + Math.round(last.end * 30), key: !!tr || ks.has(nz(ws[j].text)), fim: /[.?!:]/.test(pont) || j + n >= ws.length });
      j += n;
    }
  }
  return out;
};
const Legenda: React.FC<{ toks: Tok[]; top?: number }> = ({ toks, top = 1420 }) => {
  const f = useCurrentFrame();
  const bl: Tok[][] = [];
  let cur: Tok[] = [];
  toks.forEach((x) => { cur.push(x); if (cur.length >= 3 || x.fim) { bl.push(cur); cur = []; } });
  if (cur.length) bl.push(cur);
  const bi = bl.findIndex((b, i) => f >= b[0].a - 2 && (i === bl.length - 1 || f < bl[i + 1][0].a - 2) && f <= b[b.length - 1].b + 12);
  if (bi < 0) return null;
  return (
    <div style={{ position: "absolute", left: 100, right: 100, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px" }}>
      {bl[bi].map((x, i) => {
        const dito = f >= x.a;
        const atual = dito && f <= x.b + 2;
        return <span key={i} style={{ fontFamily: INTER, fontWeight: 800, fontSize: 76, lineHeight: 1.15, textTransform: "uppercase", color: x.key ? C.gold : C.txt, opacity: dito ? 1 : 0.35, transform: `scale(${atual ? 1.06 : 1})`, display: "inline-block", WebkitTextStroke: "3px rgba(0,0,0,.75)", paintOrder: "stroke", textShadow: "0 6px 18px rgba(0,0,0,.9)" }}>{x.t}</span>;
      })}
    </div>
  );
};

// ---------------- montagem ----------------
type Cena = { de: number; ate: number; el: React.ReactNode };
type Def = { id: string; total: number; N: Narr; falas: [string, number][]; cenas: Cena[]; sfx: [string, number, number?][]; rodape?: string; trilha: string };

const Montagem: React.FC<{ d: Def }> = ({ d }) => {
  const toks = montaToks(d.N, d.falas);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fundo />
      {d.cenas.map((c, i) => (
        <Sequence key={i} from={c.de} durationInFrames={c.ate - c.de} layout="none">
          <AbsoluteFill>{c.el}</AbsoluteFill>
          {i > 0 ? <Sfx nome="whoosh" at={0} vol={0.16} dur={14} /> : null}
        </Sequence>
      ))}
      <Legenda toks={toks} />
      {d.rodape ? <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: INTER, fontWeight: 500, fontSize: 24, color: "rgba(245,242,234,.6)" }}>{d.rodape}</div> : null}
      {d.falas.map(([id, ini]) => (
        <Sequence key={id} from={ini} durationInFrames={Math.ceil(d.N.cenas[id].duracao * 30) + 2} layout="none"><Audio src={staticFile(d.N.cenas[id].arquivo)} /></Sequence>
      ))}
      {d.sfx.map(([n, at, v], i) => <Sfx key={i} nome={n} at={at} vol={v ?? 0.35} />)}
      <Audio src={staticFile(d.trilha)} volume={(fr) => 0.13 * interpolate(fr, [d.total - 12, d.total], [1, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

// ---------------- VÍDEO A (orgânico, loop) ----------------
const A: Def = {
  id: "a", total: 672, N: nA as Narr, trilha: "trilha-pm-goiania-a.wav",
  falas: [["a1", 3], ["a2", 106], ["a3", 246], ["a5", 318], ["a6", 374], ["a7", 545]],
  cenas: [
    { de: 0, ate: 60, el: <><Titulo t="Concurso *Polícia Municipal* de Goiânia" top={240} size={104} /><Big n={500} sub="VAGAS" at={6} top={680} /></> },
    { de: 60, ate: 104, el: <><Titulo t="*500 vagas* no concurso" /><Big n={500} sub="VAGAS" top={600} /><Nota t="concurso previsto · Goiânia" top={1110} /></> },
    { de: 104, ate: 166, el: <><Titulo t="A GCM *virou*…" /><Troca at={32} /></> },
    { de: 166, ate: 244, el: <><Titulo t="O concurso *vem aí*" /><Bloco n="200" t="vagas imediatas" at={7} i={0} /><Bloco n="300" t="cadastro reserva" at={37} i={1} /></> },
    { de: 244, ate: 292, el: <><Titulo t="Edital previsto: *janeiro*" /><Calendario vira={32} /><Nota t="previsão · sem data confirmada" top={1215} /></> },
    { de: 292, ate: 330, el: <><Titulo t="E vai ser *puxado*" /><Cronometro top={660} /><Carimbo t="PUXADO" at={12} top={1010} /></> },
    { de: 330, ate: 372, el: <><Titulo t="Quem espera o edital *começa atrás*" size={92} /><Barras /></> },
    { de: 372, ate: 430, el: <><Titulo t="Simulado no *padrão de prova* 🖨️" size={90} /><Midia src="pmgyn/impressora.mp4" video from={30} rate={1.3} h={860} /></> },
    { de: 430, ate: 458, el: <><Titulo t="Marca o *cartão* ✍️" /><Midia src="pmgyn/cartao.mp4" video from={0} rate={1.2} h={860} /></> },
    { de: 458, ate: 478, el: <><Titulo t="Corrige pela *câmera* 📸" /><Midia src="pmgyn/foto.mp4" video from={30} h={860} /></> },
    { de: 478, ate: 500, el: <><Titulo t="Corrige pela *câmera* 📸" /><Midia src="pmgyn/corrigido.mp4" video from={75} h={680} top={600} label="● TELA REAL" /></> },
    { de: 500, ate: 540, el: <><Titulo t="Onde você *perde ponto* 🎯" /><Midia src="pmgyn/raiox.jpg" h={860} label="● RAIO-X TÁTICO" /></> },
    { de: 540, ate: 620, el: <><Titulo t="*Segue* o perfil" /><Marca top={480} /><Botao antes="SEGUIR" depois="SEGUINDO ✓" toque={18} top={760} /><Nota t="📚 grupo de estudos: link na bio 👆" top={1100} at={34} /></> },
    { de: 620, ate: 672, el: <><Titulo t="*Manda* pra quem vai fazer 📲" size={96} /><Botao antes="ENVIAR" depois="ENVIADO ✓" toque={14} top={760} icone="✈️" /></> },
  ],
  sfx: [["impacto", 6, 0.3], ["ding", 173, 0.25], ["ding", 203, 0.25], ["carimbo", 304, 0.45], ["tictac", 292, 0.2], ["ding", 492, 0.3]],
};

// ---------------- VÍDEO B (anúncio) ----------------
const B: Def = {
  id: "b", total: 525, N: nB as Narr, trilha: "trilha-pm-goiania-b.wav",
  rodape: "Plataforma independente, sem vínculo com órgãos públicos.",
  falas: [["b1", 3], ["b2", 106], ["b3", 152], ["b4", 204], ["b5", 344]],
  cenas: [
    { de: 0, ate: 66, el: <><Titulo t="Concurso *Polícia Municipal* de Goiânia" top={240} size={104} /><Big n={500} sub="VAGAS PREVISTAS" at={6} top={680} /></> },
    { de: 66, ate: 104, el: <><Titulo t="*500 vagas* previstas" /><Big n={500} sub="VAGAS PREVISTAS" top={620} /></> },
    { de: 104, ate: 150, el: <><Titulo t="Edital previsto: *janeiro*" /><Calendario vira={30} /><Nota t="previsão · sem data confirmada" top={1215} /></> },
    { de: 150, ate: 200, el: <><Titulo t="Você já começou *a treinar?*" size={96} /><Midia src="pmgyn/cartao.mp4" video from={0} rate={1.1} h={860} /></> },
    { de: 200, ate: 235, el: <><Titulo t="Simulados no *padrão de prova*" size={92} /><Midia src="pmgyn/impressora.mp4" video from={30} rate={1.3} h={860} /></> },
    { de: 235, ate: 266, el: <><Titulo t="Correção na *hora* ✅" /><Midia src="pmgyn/corrigido.mp4" video from={75} h={680} top={600} label="● TELA REAL" /></> },
    { de: 266, ate: 304, el: <><Titulo t="Veja onde *perde ponto* 🎯" /><Midia src="pmgyn/raiox.jpg" h={860} label="● RAIO-X TÁTICO" /></> },
    { de: 304, ate: 340, el: <><Titulo t="Revise seus *erros* 📚" /><Midia src="pmgyn/falhas.jpg" h={860} label="● CADERNO DE ERROS" /></> },
    { de: 340, ate: 436, el: <><Titulo t="Comece *grátis*" size={130} top={250} /><Botao antes="COMEÇAR GRÁTIS" depois="COMEÇAR GRÁTIS ✓" toque={30} top={600} /><Nota t="1 simulado por mês · sem cartão" top={810} /><div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 44, color: C.txt }}>{SITE}</div></> },
    { de: 436, ate: 525, el: <><Titulo t="Link na *bio* 👆" size={120} /><Marca top={480} /><Botao antes="SEGUIR" depois="SEGUINDO ✓" toque={32} top={760} /></> },
  ],
  sfx: [["impacto", 6, 0.3], ["ding", 244, 0.3]],
};

export const PM_GOIANIA = { A, B };
export const PmGoianiaA: React.FC = () => <Montagem d={A} />;
export const PmGoianiaB: React.FC = () => <Montagem d={B} />;

const Capa: React.FC<{ t: string }> = ({ t }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 430, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: 170, lineHeight: 1.02, textTransform: "uppercase", color: C.txt }}><Rich t={t} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Selo size={120} />
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 60, color: C.txt }}>OPERAÇÃO <span style={{ color: C.gold }}>APROVAÇÃO</span></div>
    </div>
  </AbsoluteFill>
);
export const CapaPmGoianiaA: React.FC = () => <Capa t="Polícia Municipal Goiânia: *500 vagas*" />;
export const CapaPmGoianiaB: React.FC = () => <Capa t="*500 vagas*: já começou?" />;
