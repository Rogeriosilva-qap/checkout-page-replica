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
const FALAS: [string, number][] = [["v1", 4], ["v2", 128], ["v3", 234], ["v4", 337], ["v5", 439]];

/** textos de tela por corte do clipe: [início, fim, texto (*dourado*)] */
const TEXTOS: [number, number, string][] = [
  [0, 45, "🚨 GCM VIROU *POLÍCIA DE GOIÂNIA*"],
  [45, 90, "Conquista *histórica* 🏆"],
  [90, 135, "E vem *concurso*!"],
  [135, 174, "*500 vagas* anunciadas"],
  [174, 256, "*200* imediatas + *300* CR"],
  [256, 300, "Edital previsto: *janeiro*"],
  [300, 342, "Vai ser *puxado* 😤"],
  [342, 387, "Na *Operação Aprovação*…"],
  [387, 439, "…você treina com *simulados*"],
  [439, 505, "Entra no grupo *Missão Polícia de Goiânia*"],
  [505, TOTAL_POLICIA_GYN, "*Manda* pra quem vai fazer 📲"],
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
const TROCAS: [string, string][] = [["quinhentas", "500"], ["duzentas", "200"], ["trezentas", "300"], ["Polícia de Goiânia", "POLÍCIA DE GOIÂNIA"], ["link na bio", "LINK NA BIO"], ["EU VOU", "EU VOU"], ["Operação Aprovação", "OPERAÇÃO APROVAÇÃO"]];
const CHAVES = ["goiânia", "polícia", "câmara", "aprovou", "500", "200", "300", "vagas", "oficial", "concurso", "janeiro", "puxado", "simulados", "manda", "grupo", "estudos", "link", "bio", "edital", "agora", "pronto", "eu", "vou", "operação", "aprovação"];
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

/** botão de enviar (compartilhar) sendo tocado */
const Enviar: React.FC = () => {
  const f = useCurrentFrame();
  const s = useIn(0, { damping: 12, stiffness: 220, mass: 0.6 });
  const toque = 16;
  const dedo = interpolate(f, [2, toque - 2, toque + 4, toque + 14], [220, 0, -6, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aperto = f >= toque - 2 && f < toque + 4 ? 0.9 : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", flexDirection: "column", alignItems: "center", opacity: s }}>
      <div style={{ width: 230, height: 230, borderRadius: "50%", background: f >= toque ? K.gold : "rgba(10,12,8,.85)", border: `6px solid ${K.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, transform: `scale(${s * aperto})` }}>✈️</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 56, color: K.white, marginTop: 14, textShadow: "0 4px 16px rgba(0,0,0,.9)" }}>{f >= toque ? "ENVIADO ✓" : "ENVIAR"}</div>
      <div style={{ position: "absolute", left: 590 + dedo * 0.3, top: 150 + dedo, fontSize: 110, transform: "rotate(-20deg)" }}>👆</div>
    </div>
  );
};

const Fecho: React.FC = () => {
  const s = useIn(0, { damping: 12, stiffness: 200, mass: 0.7 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: s, transform: `scale(${0.85 + s * 0.15})` }}>
      <Selo size={200} />
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 60, color: K.gold, background: "rgba(10,12,8,.8)", padding: "4px 24px", borderRadius: 10 }}>{HANDLE}</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 54, color: K.bg, background: K.gold, padding: "8px 30px", borderRadius: 12 }}>GRUPO + SIMULADOS · LINK NA BIO 👆</div>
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
      <Sequence from={0} durationInFrames={90} layout="none"><Tag txt="CONCURSO ANUNCIADO · 500 VAGAS" top={530} cor={K.gold} /></Sequence>
      <Sequence from={53} durationInFrames={37} layout="none">
        <div style={{ position: "absolute", left: 0, right: 0, top: 1020, textAlign: "center" }}><Carimbo t="OFICIAL" cor={K.gold} size={120} rot={-8} /></div>
      </Sequence>
      <Sequence from={135} durationInFrames={39} layout="none"><Contador /></Sequence>
      <Sequence from={262} durationInFrames={38} layout="none"><Tag txt="PREVISÃO DO PREFEITO · SALÁRIO A DEFINIR" top={560} /></Sequence>
      <Sequence from={325} durationInFrames={17} layout="none">
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center" }}><Carimbo t="PROVA PRÁTICA" cor={K.red} size={110} rot={-6} /></div>
      </Sequence>
      <Sequence from={395} durationInFrames={44} layout="none"><Tag txt="SIMULADOS NO PADRÃO DA PROVA" top={560} /></Sequence>
      <Sequence from={445} durationInFrames={60} layout="none"><Fecho /></Sequence>
      <Sequence from={505} layout="none"><Enviar /></Sequence>

      <Legenda />
      <Mono size={20} color="rgba(255,255,255,.7)" style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center" }}>Imagens: Prefeitura de Goiânia / divulgação</Mono>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(10,12,8,.82)", border: `2px solid ${K.gold}`, borderRadius: 40, padding: "8px 26px" }}>
          <Selo size={52} />
          <Mono size={26} color={K.gold}>PLATAFORMA DE SIMULADOS · CONCURSOS POLICIAIS</Mono>
          <span style={{ width: 14, height: 14, borderRadius: "50%", background: K.red, opacity: Math.floor(f / 15) % 2 ? 1 : 0.3 }} />
        </div>
      </div>

      {/* voz + efeitos */}
      {FALAS.map(([id, ini]) => (
        <Sequence key={id} from={ini} durationInFrames={Math.ceil(N.cenas[id].duracao * 30) + 2} layout="none"><Audio src={staticFile(N.cenas[id].arquivo)} /></Sequence>
      ))}
      <Sfx nome="estatica" at={0} vol={0.25} dur={10} />
      <Sfx nome="carimbo" at={53} vol={0.45} dur={20} />
      <Sfx nome="bipe" at={90} vol={0.3} dur={12} />
      <Sfx nome="impacto" at={135} vol={0.4} dur={25} />
      <Sfx nome="radio" at={230} vol={0.22} dur={14} />
      <Sfx nome="carimbo" at={325} vol={0.45} dur={20} />
      <Sfx nome="ding" at={395} vol={0.35} dur={20} />
      <Sfx nome="pop" at={521} vol={0.5} dur={15} />
      <Sfx nome="whoosh" at={445} vol={0.35} dur={20} />
      <Audio src={staticFile("trilha-policia-goiania.wav")} volume={(fr) => 0.16 * interpolate(fr, [total - 20, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

export const CapaPoliciaGoiania: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("policia-goiania/clip.mp4")} muted startFrom={t(3.7)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,.75) 100%)" }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 220, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: 120, lineHeight: 1.08, textTransform: "uppercase", color: K.white, textShadow: "0 6px 24px rgba(0,0,0,.9)" }}>
      GCM VIROU POLÍCIA DE GOIÂNIA: <span style={{ color: K.gold }}>CONCURSO COM 500 VAGAS</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center" }}><Selo size={170} /></div>
  </AbsoluteFill>
);
