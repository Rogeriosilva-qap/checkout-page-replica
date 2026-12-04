// Polícia de Goiânia: usa SÓ o clipe enviado (18 s) com textos, legenda e informações por cima.
// Narração de rádio do Eduardo + trilha original. Áudio original do clipe descartado.
import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import { Carimbo, K, Mono, OSW, Sfx, useIn } from "../promo/PromoLancamento";
import { Clarão, Giroflex } from "../operacao/Operacao";
import nPg from "../data/narracao-policia-goiania.json";

const N = nPg as Narr;
export const TOTAL_POLICIA_GYN = 540; // 18,0 s = duração do clipe
const t = (s: number) => Math.round(s * 30);

/** quando cada fala começa (frames) — alinhadas aos cortes do clipe */
const FALAS: [string, number][] = [["v1", 6], ["v2", 84], ["v3", 160], ["v4", 246], ["v5", 432]];

/** textos de tela por corte do clipe: [início, fim, texto (*dourado*)] */
const TEXTOS: [number, number, string][] = [
  [t(0), t(1.5), "🚨 A *POLÍCIA DE GOIÂNIA* TÁ NA RUA"],
  [t(1.5), t(3), "A GCM *VIROU POLÍCIA*"],
  [t(3), t(4.5), "*Câmara aprovou* a mudança"],
  [t(4.5), t(5.8), "E o *concurso*?"],
  [t(5.8), t(7.13), "*500 vagas* anunciadas"],
  [t(7.13), t(8.53), "*200* imediatas + *300* CR"],
  [t(8.53), t(10), "Edital previsto: *janeiro*"],
  [t(10), t(11.4), "Quem começa *agora*…"],
  [t(11.4), t(12.9), "…chega *pronto* na prova"],
  [t(12.9), t(15.37), "Simulados no *padrão da prova*"],
  [t(15.37), TOTAL_POLICIA_GYN, "Comenta *EU VOU* 👇"],
];

const Titulo: React.FC<{ txt: string; dur: number }> = ({ txt, dur }) => {
  const f = useCurrentFrame();
  const s = useIn(0, { damping: 13, stiffness: 260, mass: 0.6 });
  const saida = interpolate(f, [dur - 3, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 230, textAlign: "center", opacity: s * saida, transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + s * 0.1})` }}>
      <span style={{ display: "inline", fontFamily: OSW, fontWeight: 700, fontSize: 104, lineHeight: 1.12, textTransform: "uppercase", color: K.white, background: "rgba(10,12,8,.78)", padding: "4px 22px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", borderRadius: 10 }}>
        {txt.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: K.gold } : undefined}>{p}</span>)}
      </span>
    </div>
  );
};

/** legenda karaokê da narração (faixa de baixo) */
type Tok = { t: string; a: number; b: number; fim: boolean; key: boolean };
const TROCAS: [string, string][] = [["quinhentas", "500"], ["duzentas", "200"], ["trezentas", "300"], ["EU VOU", "EU VOU"], ["Operação Aprovação", "OPERAÇÃO APROVAÇÃO"]];
const CHAVES = ["goiânia", "polícia", "câmara", "aprovou", "500", "vagas", "anunciadas", "janeiro", "edital", "agora", "pronto", "eu", "vou", "operação", "aprovação"];
const nz = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const toks = (): Tok[] => {
  const out: Tok[] = [];
  const ks = new Set(CHAVES.map(nz));
  for (const [id, ini] of FALAS) {
    const ws = N.cenas[id].palavras;
    let j = 0;
    while (j < ws.length) {
      const tr = TROCAS.find(([de]) => de.split(" ").every((p, k) => ws[j + k] && nz(ws[j + k].text) === nz(p)));
      if (tr) {
        const n = tr[0].split(" ").length;
        const last = ws[j + n - 1];
        const pont = (last.text.match(/[.,:?!]+$/) || [""])[0];
        out.push({ t: tr[1] + pont, a: ini + t(ws[j].start), b: ini + t(last.end), key: true, fim: /[.?!:]/.test(pont) });
        j += n;
        continue;
      }
      const x = ws[j];
      out.push({ t: x.text, a: ini + t(x.start), b: ini + t(x.end), key: ks.has(nz(x.text)), fim: /[.?!:]$/.test(x.text) || j === ws.length - 1 });
      j++;
    }
  }
  return out;
};
const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const bl: Tok[][] = [];
  let cur: Tok[] = [];
  toks().forEach((x) => { cur.push(x); if (cur.length >= 3 || x.fim) { bl.push(cur); cur = []; } });
  if (cur.length) bl.push(cur);
  const bi = bl.findIndex((b, i) => f >= b[0].a - 2 && (i === bl.length - 1 || f < bl[i + 1][0].a - 2) && f <= b[b.length - 1].b + 14);
  if (bi < 0) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 30px" }}>
      {bl[bi].map((x, i) => {
        const dito = f >= x.a;
        const atual = dito && f <= x.b + 2;
        return <span key={i} style={{ fontFamily: OSW, fontWeight: 700, fontSize: 88, lineHeight: 1.08, textTransform: "uppercase", color: x.key ? K.gold : K.white, opacity: dito ? 1 : 0.35, transform: `scale(${atual ? 1.06 : 1})`, display: "inline-block", WebkitTextStroke: "3px rgba(0,0,0,.7)", paintOrder: "stroke", textShadow: "0 6px 20px rgba(0,0,0,.95)" }}>{x.t}</span>;
      })}
    </div>
  );
};

/** contador 0 → 500 */
const Contador: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [0, 22], [0, 500], { extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: 260, color: K.gold, WebkitTextStroke: "6px rgba(0,0,0,.6)", paintOrder: "stroke", textShadow: "0 10px 40px rgba(0,0,0,.9)" }}>{n}</div>
  );
};

const Tag: React.FC<{ txt: string; top: number; cor?: string }> = ({ txt, top, cor = K.green }) => {
  const s = useIn(0, { damping: 14, stiffness: 240, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
      <Mono size={34} color={cor} style={{ background: "rgba(10,12,8,.85)", border: `3px solid ${cor}`, borderRadius: 10, padding: "10px 24px" }}>{txt}</Mono>
    </div>
  );
};

const Fecho: React.FC = () => {
  const s = useIn(0, { damping: 12, stiffness: 200, mass: 0.7 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: s, transform: `scale(${0.85 + s * 0.15})` }}>
      <Selo size={200} />
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 60, color: K.gold, background: "rgba(10,12,8,.8)", padding: "4px 24px", borderRadius: 10 }}>{HANDLE}</div>
    </div>
  );
};

export const PoliciaGoianiaVideo: React.FC = () => {
  const f = useCurrentFrame();
  const total = TOTAL_POLICIA_GYN;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("policia-goiania/clip.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {/* escurece topo e base para leitura */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 58%, rgba(0,0,0,.7) 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 2px, transparent 2px 4px)", opacity: 0.4 }} />

      <Sequence durationInFrames={t(1.5)} layout="none"><Giroflex at={0} /><Clarão at={0} /></Sequence>
      {TEXTOS.map(([a, b, txt]) => (
        <Sequence key={a} from={a} durationInFrames={b - a} layout="none"><Titulo txt={txt} dur={b - a} /></Sequence>
      ))}
      <Sequence from={t(1.5) + 8} durationInFrames={t(1.5) - 8} layout="none">
        <div style={{ position: "absolute", left: 0, right: 0, top: 1020, textAlign: "center" }}><Carimbo t="OFICIAL" cor={K.gold} size={120} rot={-8} /></div>
      </Sequence>
      <Sequence from={t(3) + 6} durationInFrames={t(1.5) - 6} layout="none"><Tag txt="APROVADO EM 2º TURNO · DEZ/2026" top={520} cor={K.gold} /></Sequence>
      <Sequence from={t(5.8)} durationInFrames={t(7.13) - t(5.8)} layout="none"><Contador /></Sequence>
      <Sequence from={t(8.53) + 6} durationInFrames={t(10) - t(8.53) - 6} layout="none">
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center" }}><Carimbo t="SALÁRIO A DEFINIR" cor={K.red} size={96} rot={-6} /></div>
      </Sequence>
      <Sequence from={t(12.9) + 4} durationInFrames={t(15.37) - t(12.9) - 4} layout="none"><Tag txt="RADAR DE EDITAIS · GCM GOIÂNIA" top={560} /></Sequence>
      <Sequence from={t(15.37)} layout="none"><Fecho /></Sequence>

      <Legenda />
      <Mono size={20} color="rgba(255,255,255,.7)" style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center" }}>Imagens: Prefeitura de Goiânia / divulgação</Mono>
      <Mono size={20} color="rgba(217,168,46,.9)" style={{ position: "absolute", left: 60, top: 120 }}>OPERAÇÃO APROVAÇÃO</Mono>
      <Mono size={20} color={K.red} style={{ position: "absolute", right: 60, top: 120, opacity: Math.floor(f / 15) % 2 ? 1 : 0.4 }}>● AO VIVO NA RUA</Mono>

      {/* voz + efeitos */}
      {FALAS.map(([id, ini]) => (
        <Sequence key={id} from={ini} durationInFrames={Math.ceil(N.cenas[id].duracao * 30) + 2} layout="none"><Audio src={staticFile(N.cenas[id].arquivo)} /></Sequence>
      ))}
      <Sfx nome="estatica" at={0} vol={0.25} dur={10} />
      <Sfx nome="radio" at={80} vol={0.25} dur={14} />
      <Sfx nome="carimbo" at={t(1.5) + 8} vol={0.45} dur={20} />
      <Sfx nome="bipe" at={t(4.5)} vol={0.3} dur={12} />
      <Sfx nome="impacto" at={t(5.8)} vol={0.4} dur={25} />
      <Sfx nome="carimbo" at={t(8.53) + 6} vol={0.45} dur={20} />
      <Sfx nome="pop" at={t(15.37)} vol={0.45} dur={15} />
      <Audio src={staticFile("trilha-policia-goiania.wav")} volume={(fr) => 0.16 * interpolate(fr, [total - 20, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

export const CapaPoliciaGoiania: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("policia-goiania/clip.mp4")} muted startFrom={t(3.7)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,.75) 100%)" }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 220, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: 120, lineHeight: 1.08, textTransform: "uppercase", color: K.white, textShadow: "0 6px 24px rgba(0,0,0,.9)" }}>
      POLÍCIA DE GOIÂNIA: <span style={{ color: K.gold }}>500 VAGAS ANUNCIADAS</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center" }}><Selo size={170} /></div>
  </AbsoluteFill>
);
