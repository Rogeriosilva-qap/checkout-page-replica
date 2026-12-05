// GCM por cidade (Goiânia · Parnaíba): 2 anúncios + 2 orgânicos, estilo operacional (rádio, mira, carimbos, giroflex).
// Voz de rádio do Eduardo em todas as falas; sons originais; trilha original; sem imagens/logos/falas de prefeituras ou políticos.
// Telas reais da plataforma: Radar de Editais (gravado da página inicial), página do concurso, questão de simulado e nota.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Selo } from "../components/assets";
import type { Narr } from "../kit";
import { HANDLE } from "../kit";
import { Big, Carimbo, DOMINIO, K, Mono, OSW, Scan, Sfx, useIn } from "../promo/PromoLancamento";
import { Clarão, Giroflex, Onda, Treme } from "../operacao/Operacao";
import nCid from "../data/narracao-gcm-cidades.json";

const NC = nCid as Narr;
const VD = 4; // atraso da voz em cada cena
const nz = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

// ---------------- tempo ----------------
/** cena com voz; `pausa` corta a fala antes da palavra indicada e abre um silêncio (para o FAAAH) */
type Cena = { id: string; voz?: string; frames: number; pausa?: { antes: string; frames: number } };
const dur = (voz: string) => Math.ceil(NC.cenas[voz].duracao * 30);
const cena = (id: string, voz: string, pad = 8, pausa?: Cena["pausa"]): Cena => ({ id, voz, pausa, frames: VD + dur(voz) + pad + (pausa?.frames ?? 0) });
const muda = (id: string, frames: number): Cena => ({ id, frames });
const inicios = (c: Cena[]) => c.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + c[i - 1].frames : 0], []);
const soma = (c: Cena[]) => c.reduce((a, x) => a + x.frames, 0);
const idxPausa = (c: Cena) => (c.pausa ? NC.cenas[c.voz!].palavras.findIndex((p) => nz(p.text).startsWith(nz(c.pausa!.antes))) : -1);
/** frame (dentro da cena) em que a palavra começa; "palavra#2" = 2ª ocorrência */
const w = (c: Cena, needle: string) => {
  const [p, nth] = needle.split("#");
  const ws = NC.cenas[c.voz!].palavras;
  const hits = ws.map((x, i) => [x, i] as const).filter(([x]) => nz(x.text).startsWith(nz(p)));
  const h = hits[(Number(nth) || 1) - 1];
  if (!h) throw new Error(`"${needle}" não está em ${c.voz}`);
  const ip = idxPausa(c);
  return Math.round(h[0].start * 30) + VD + (ip >= 0 && h[1] >= ip ? c.pausa!.frames : 0);
};
/** fim da fala (frame na cena) */
const fimFala = (c: Cena) => VD + dur(c.voz!) + (c.pausa?.frames ?? 0);

const Voz: React.FC<{ c: Cena }> = ({ c }) => {
  const n = NC.cenas[c.voz!];
  const ip = idxPausa(c);
  if (ip < 0) return <Sequence from={VD} durationInFrames={dur(c.voz!) + 2} layout="none"><Audio src={staticFile(n.arquivo)} /></Sequence>;
  const corte = Math.round(n.palavras[ip].start * 30) - 1;
  return (
    <>
      <Sequence from={VD} durationInFrames={corte} layout="none"><Audio src={staticFile(n.arquivo)} /></Sequence>
      <Sequence from={VD + corte + c.pausa!.frames} layout="none"><Audio src={staticFile(n.arquivo)} startFrom={corte} /></Sequence>
    </>
  );
};

// ---------------- legenda grande e centralizada ----------------
type Tok = { t: string; a: number; b: number; key: boolean; fim: boolean };
type Troca = [string, string];
const TROCAS: Troca[] = [
  ["cinco mil, cento e oitenta e quatro reais", "R$ 5.184"], ["cinco mil", "5 mil"], ["setecentas", "700"], ["cem", "100"],
  ["vinte e cinco", "25"], ["setenta e cinco", "75"], ["Polícia Municipal", "POLÍCIA MUNICIPAL"], ["Saiba mais", "SAIBA MAIS"],
  ["EU VOU", "EU VOU 👮"], ["Comenta GCM", "Comenta GCM"],
];
const CHAVES = ["aprovado", "oficial", "polícia", "municipal", "700", "vagas", "previstas", "edital", "simulados", "legislação", "goiânia", "parnaíba", "igeduc", "salário", "5.184", "r$", "100", "25", "75", "gcm", "erro", "certo", "agora", "eu", "vou", "segue", "saiba", "mais", "câmara", "guarda", "piauí", "pronto", "atrás"];
const montaLegenda = (cenas: Cena[]): Tok[] => {
  const st = inicios(cenas);
  const kset = new Set(CHAVES.map(nz));
  const out: Tok[] = [];
  cenas.forEach((c, i) => {
    if (!c.voz) return;
    const ws = NC.cenas[c.voz].palavras;
    const ip = idxPausa(c);
    const at = (j: number, s: number) => st[i] + VD + Math.round(s * 30) + (ip >= 0 && j >= ip ? c.pausa!.frames : 0);
    let j = 0;
    while (j < ws.length) {
      let feito = false;
      for (const [de, para] of TROCAS) {
        const parts = de.split(" ").map(nz);
        if (parts.every((p, k) => ws[j + k] && nz(ws[j + k].text) === p)) {
          const last = ws[j + parts.length - 1];
          const pont = (last.text.match(/[.,:?!…]+$/) || [""])[0];
          out.push({ t: para + pont, a: at(j, ws[j].start), b: at(j + parts.length - 1, last.end), key: true, fim: /[.?!:…]/.test(pont) });
          j += parts.length; feito = true; break;
        }
      }
      if (feito) continue;
      const x = ws[j];
      out.push({ t: x.text, a: at(j, x.start), b: at(j, x.end), key: kset.has(nz(x.text)), fim: /[.?!:…]$/.test(x.text) || j === ws.length - 1 || j + 1 === ip });
      j++;
    }
  });
  return out;
};
const Legenda: React.FC<{ toks: Tok[]; top?: number }> = ({ toks, top = 1390 }) => {
  const f = useCurrentFrame();
  const blocos: Tok[][] = [];
  let cur: Tok[] = [];
  toks.forEach((t) => { cur.push(t); if (cur.length >= 3 || t.fim) { blocos.push(cur); cur = []; } });
  if (cur.length) blocos.push(cur);
  const bi = blocos.findIndex((b, i) => f >= b[0].a - 2 && (i === blocos.length - 1 || f < blocos[i + 1][0].a - 2) && f <= b[b.length - 1].b + 16);
  if (bi < 0) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "0 34px" }}>
      {blocos[bi].map((t, i) => {
        const dito = f >= t.a;
        const atual = dito && f <= t.b + 2;
        return <span key={i} style={{ fontFamily: OSW, fontWeight: 700, fontSize: 96, lineHeight: 1.08, textTransform: "uppercase", color: t.key ? K.gold : K.white, opacity: dito ? 1 : 0.3, transform: `scale(${atual ? 1.06 : 1})`, display: "inline-block", WebkitTextStroke: "3px rgba(0,0,0,.55)", paintOrder: "stroke", textShadow: "0 6px 20px rgba(0,0,0,.9)" }}>{t.t}</span>;
      })}
    </div>
  );
};

// ---------------- fundo e peças ----------------
type Cidade = { nome: string; uf: string; lat: string; lon: string };
const GYN: Cidade = { nome: "GOIÂNIA", uf: "GO", lat: "-16.68", lon: "-49.26" };
const PHB: Cidade = { nome: "PARNAÍBA", uf: "PI", lat: "-02.90", lon: "-41.77" };

const Fundo: React.FC<{ cid: Cidade; topo: string }> = ({ cid, topo }) => {
  const f = useCurrentFrame();
  const ang = (f * 2.4) % 360;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${K.olive} 0%, ${K.bg} 72%)` }} />
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${K.oliveLine} 1px, transparent 1px), linear-gradient(90deg, ${K.oliveLine} 1px, transparent 1px)`, backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 20, top: 300, width: 1040, height: 1040, borderRadius: "50%", border: "2px solid rgba(141,181,60,.10)" }}>
        {[0.66, 0.33].map((k) => <div key={k} style={{ position: "absolute", inset: `${(1 - k) * 50}%`, borderRadius: "50%", border: "2px solid rgba(141,181,60,.08)" }} />)}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `conic-gradient(from ${ang}deg, rgba(141,181,60,.15), rgba(141,181,60,0) 18%, rgba(0,0,0,0) 100%)` }} />
      </div>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 4px)", opacity: 0.5 }} />
      {[[40, 40, 0], [1040, 40, 90], [1040, 1880, 180], [40, 1880, 270]].map(([x, y, r]) => (
        <div key={`${x}${y}`} style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, transform: `rotate(${r}deg)`, transformOrigin: "40px 40px" }}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 60, height: 6, background: K.gold }} />
          <div style={{ position: "absolute", left: 40, top: 40, width: 6, height: 60, background: K.gold }} />
        </div>
      ))}
      <Mono size={20} color="rgba(217,168,46,.8)" style={{ position: "absolute", left: 110, top: 96 }}>{topo}</Mono>
      <Mono size={20} color="rgba(141,181,60,.75)" style={{ position: "absolute", right: 110, top: 96 }}>LAT {cid.lat} · LON {cid.lon}</Mono>
      <Mono size={22} color="rgba(217,168,46,.8)" style={{ position: "absolute", left: 110, bottom: 96 }}>OPERAÇÃO APROVAÇÃO</Mono>
      <Mono size={22} color="rgba(141,181,60,.8)" style={{ position: "absolute", right: 110, bottom: 96 }}>● REC</Mono>
    </AbsoluteFill>
  );
};

/** manchete grande (trechos *assim* em dourado) */
const Manchete: React.FC<{ t: string; at?: number; top?: number; size?: number; cor?: string }> = ({ t, at = 0, top = 210, size = 104, cor = K.gold }) => {
  const s = useIn(at, { damping: 13, stiffness: 240, mass: 0.6 });
  if (useCurrentFrame() < at) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: size, lineHeight: 1.04, color: K.white, textTransform: "uppercase", opacity: s, transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + s * 0.1})`, textShadow: "0 6px 24px rgba(0,0,0,.7)" }}>
      {t.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: cor } : undefined}>{p}</span>)}
    </div>
  );
};

/** alvo no mapa tático: pino pulsando + nome da cidade (sem imagens oficiais) */
const Mapa: React.FC<{ cid: Cidade; top?: number }> = ({ cid, top = 560 }) => {
  const f = useCurrentFrame();
  const s = useIn(0, { damping: 14, stiffness: 200, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, height: 640, opacity: s }}>
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 20) % 60) / 60;
        return <div key={i} style={{ position: "absolute", left: 540 - 60 - p * 220, top: 250 - 60 - p * 220, width: 120 + p * 440, height: 120 + p * 440, borderRadius: "50%", border: `4px solid ${K.red}`, opacity: 1 - p }} />;
      })}
      <div style={{ position: "absolute", left: 540 - 34, top: 250 - 34, width: 68, height: 68, borderRadius: "50%", background: K.red, boxShadow: `0 0 40px ${K.red}` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 250, height: 3, background: "rgba(217,168,46,.35)" }} />
      <div style={{ position: "absolute", left: 538, top: 0, width: 3, height: 500, background: "rgba(217,168,46,.35)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center" }}>
        <Big size={120}>{cid.nome} <span style={{ color: K.gold }}>· {cid.uf}</span></Big>
      </div>
    </div>
  );
};

/** card de informação que entra deslizando */
const Card: React.FC<{ emoji: string; t: string; at: number; i: number; top?: number; destaque?: boolean }> = ({ emoji, t, at, i, top = 470, destaque }) => {
  const s = useIn(at, { damping: 13, stiffness: 260, mass: 0.6 });
  if (useCurrentFrame() < at) return null;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: top + i * 215, height: 180, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", background: K.box, border: `3px solid ${destaque ? K.gold : K.green}`, borderRadius: 18, opacity: s, transform: `translateX(${(1 - s) * (i % 2 ? 300 : -300)}px)`, boxShadow: "0 20px 50px rgba(0,0,0,.5)" }}>
      <div style={{ fontSize: 96 }}>{emoji}</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 66, color: K.white, textTransform: "uppercase", lineHeight: 1.05 }}>{t.split("*").map((p, k) => <span key={k} style={k % 2 ? { color: K.gold } : undefined}>{p}</span>)}</div>
    </div>
  );
};

/** tela real da plataforma num celular; `recorte` = [y inicial, altura] em px do vídeo/imagem original */
/** `fim` = imagem do último quadro do vídeo, mostrada quando ele acaba (o vídeo roda 1,4x) */
const Tela: React.FC<{ src: string; video?: boolean; fim?: string; at?: number; top?: number; h?: number; larg?: number; recorte?: [number, number]; zoom?: number }> = ({ src, video, fim, at = 0, top = 400, h = 880, larg = 860, recorte, zoom = 0.06 }) => {
  const f = useCurrentFrame();
  const s = useIn(at, { damping: 15, stiffness: 200, mass: 0.7 });
  if (f < at) return null;
  const W = 900;
  const esc = W / larg;
  const z = 1 + interpolate(f - at, [0, 150], [0, zoom], { extrapolateRight: "clamp" });
  const st: React.CSSProperties = recorte
    ? { position: "absolute", left: 0, top: -recorte[0] * esc, width: W, transform: `scale(${z})`, transformOrigin: `50% ${recorte[0] * esc}px` }
    : { width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", transform: `scale(${z})`, transformOrigin: "50% 0%" };
  const alt = recorte ? recorte[1] * esc : h;
  return (
    <div style={{ position: "absolute", left: 90, top, width: W, height: alt, borderRadius: 26, overflow: "hidden", border: `4px solid ${K.gold}`, background: "#111", boxShadow: "0 30px 80px rgba(0,0,0,.7)", opacity: s, transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + s * 0.1})` }}>
      {video && !(fim && f - at >= 70) ? <OffthreadVideo src={staticFile(src)} muted playbackRate={1.4} style={st} /> : <Img src={staticFile(video && fim ? fim : src)} style={st} />}
      <Mono size={20} color={K.red} style={{ position: "absolute", right: 16, top: 12, background: "rgba(0,0,0,.6)", padding: "2px 8px", borderRadius: 4 }}>● TELA REAL</Mono>
    </div>
  );
};

/** mira que passa pela opção errada (FAAAH) e trava na certa */
const Escolha: React.FC<{ errado: string; certo: string; errAt: number; certoAt: number; top?: number }> = ({ errado, certo, errAt, certoAt, top = 470 }) => {
  const f = useCurrentFrame();
  const y1 = top + 130, y2 = top + 520;
  const p1 = spring({ frame: f - 2, fps: 30, config: { damping: 18, stiffness: 120 } });
  const p2 = spring({ frame: f - certoAt + 8, fps: 30, config: { damping: 16, stiffness: 140 } });
  const y = f < certoAt - 8 ? interpolate(p1, [0, 1], [y1 + 380, y1]) : interpolate(p2, [0, 1], [y1, y2]);
  const x = 540 + Math.sin(f / 6) * (f < errAt ? 14 : 4);
  const travado = f >= certoAt;
  const cor = travado ? K.green : K.red;
  const R = 130;
  const caixa = (t: string, yy: number, ok: boolean, marcado: boolean) => (
    <div style={{ position: "absolute", left: 80, right: 80, top: yy - 110, height: 220, display: "flex", alignItems: "center", justifyContent: "center", background: K.box, border: `4px solid ${marcado ? (ok ? K.green : K.red) : "rgba(238,240,230,.25)"}`, borderRadius: 18, opacity: marcado || f < errAt ? 1 : 0.85 }}>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 68, color: marcado ? (ok ? K.green : K.red) : K.white, textTransform: "uppercase", textAlign: "center", lineHeight: 1.05, textDecoration: marcado && !ok ? "line-through" : undefined }}>{t}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {caixa(errado, y1, false, f >= errAt)}
      {caixa(certo, y2, true, travado)}
      {travado ? <div style={{ position: "absolute", left: 0, right: 0, top: y2 + 135, textAlign: "center" }}><Carimbo t="✅ ALVO TRAVADO" at={certoAt} cor={K.green} size={62} rot={-4} /></div> : null}
      <div style={{ position: "absolute", left: x - R, top: y - R, width: R * 2, height: R * 2, pointerEvents: "none" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `6px solid ${cor}`, boxShadow: `0 0 24px ${cor}` }} />
        <div style={{ position: "absolute", inset: R * 0.55, borderRadius: "50%", border: `3px solid ${cor}` }} />
        {[0, 90, 180, 270].map((r) => <div key={r} style={{ position: "absolute", left: R - 3, top: -26, width: 6, height: R * 0.7, background: cor, transformOrigin: `3px ${R + 26}px`, transform: `rotate(${r}deg)` }} />)}
      </div>
      {errAt >= 0 ? <Sfx nome="mira" at={2} vol={0.25} dur={20} /> : null}
      {errAt >= 0 ? <Sfx nome="faaa" at={errAt} vol={0.55} dur={60} /> : null}
      {errAt >= 0 ? <Sfx nome="carimbo" at={errAt} vol={0.4} dur={20} /> : null}
      <Sfx nome="impacto" at={certoAt} vol={0.5} dur={22} />
      <Sfx nome="ding" at={certoAt + 4} vol={0.4} dur={30} />
    </AbsoluteFill>
  );
};

/** pasta de papel pardo que abre com carimbo CONFIDENCIAL e mostra os dados */
const Pasta: React.FC<{ titulo: string; itens: { t: string; at: number }[]; at?: number }> = ({ titulo, itens, at = 0 }) => {
  const f = useCurrentFrame();
  const abre = spring({ frame: f - at - 26, fps: 30, config: { damping: 15, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 400, height: 920, background: "#B08A55", borderRadius: "0 18px 18px 18px", boxShadow: "0 30px 70px rgba(0,0,0,.6)" }}>
        <div style={{ position: "absolute", left: 0, top: -56, width: 340, height: 60, background: "#B08A55", borderRadius: "16px 16px 0 0" }} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 40, bottom: 40, background: "#F1EBDD", borderRadius: 8, padding: "40px 44px" }}>
          <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 56, color: "#2B2B22", borderBottom: "4px solid #2B2B22", paddingBottom: 12 }}>{titulo}</div>
          {itens.map((it, i) => {
            const s = spring({ frame: f - it.at, fps: 30, config: { damping: 14, stiffness: 240 } });
            return <div key={i} style={{ fontFamily: OSW, fontWeight: 700, fontSize: 78, color: "#1E1E1A", marginTop: 40, opacity: f >= it.at ? s : 0, transform: `translateX(${(1 - s) * -60}px)` }}>▸ {it.t.split("*").map((p, k) => <span key={k} style={k % 2 ? { color: "#9C2A1E" } : undefined}>{p}</span>)}</div>;
          })}
        </div>
        {/* capa que abre */}
        <div style={{ position: "absolute", inset: 0, background: "#C39A62", borderRadius: "0 18px 18px 18px", transformOrigin: "0% 50%", transform: `perspective(1600px) rotateY(${-abre * 105}deg)`, display: "flex", alignItems: "center", justifyContent: "center", backfaceVisibility: "hidden" }}>
          <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 64, color: "#3A2A14", textAlign: "center", lineHeight: 1.1 }}>{titulo}</div>
        </div>
      </div>
      {f < at + 30 ? <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center" }}><Carimbo t="CONFIDENCIAL" at={at + 4} cor={K.red} size={96} rot={-10} /></div> : null}
      <Sfx nome="carimbo" at={at + 4} vol={0.55} dur={25} />
      <Sfx nome="whoosh" at={at + 26} vol={0.35} dur={20} />
      {itens.map((it, i) => <Sfx key={i} nome="pop" at={it.at} vol={0.4} dur={15} />)}
    </AbsoluteFill>
  );
};

/** bolha de comentário digitando */
const Comenta: React.FC<{ palavra: string; at: number; top?: number }> = ({ palavra, at, top = 760 }) => {
  const f = useCurrentFrame() - at;
  const s = useIn(at, { damping: 13, stiffness: 240, mass: 0.6 });
  if (f < 0) return null;
  const n = Math.min(palavra.length, Math.floor(f / 2));
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top, display: "flex", alignItems: "center", gap: 24, padding: "28px 34px", background: "#F4F4F0", borderRadius: 40, opacity: s, transform: `scale(${0.8 + s * 0.2})` }}>
      <div style={{ width: 90, height: 90, borderRadius: "50%", background: K.olive, border: `4px solid ${K.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50 }}>👤</div>
      <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 76, color: "#111" }}>{palavra.slice(0, n)}{n < palavra.length || Math.floor(f / 8) % 2 ? "|" : ""}</div>
    </div>
  );
};

/** "SEGUE 👉 @..." com botão de seguir que é tocado e vira "Seguindo" */
const Segue: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  const s = useIn(at, { damping: 12, stiffness: 220, mass: 0.6 });
  if (f < 0) return null;
  const toque = 26;
  const seguindo = f >= toque;
  const dedo = interpolate(f, [8, toque - 2, toque + 4, toque + 14], [260, 0, -8, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const aperto = f >= toque - 2 && f < toque + 4 ? 0.92 : 1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: s, transform: `scale(${0.8 + s * 0.2})` }}>
        <Big size={130}>SEGUE <span style={{ color: K.gold }}>👉</span></Big>
        <div style={{ fontFamily: OSW, fontWeight: 700, fontSize: 64, color: K.gold, marginTop: 10 }}>{HANDLE}</div>
      </div>
      <div style={{ position: "absolute", left: 290, width: 500, top: 900, height: 140, borderRadius: 18, background: seguindo ? "#2E3326" : "#2F7BF6", border: seguindo ? `3px solid ${K.gray}` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: OSW, fontWeight: 700, fontSize: 64, color: K.white, transform: `scale(${s * aperto})` }}>{seguindo ? "SEGUINDO ✓" : "SEGUIR"}</div>
      <div style={{ position: "absolute", left: 560 + dedo * 0.4, top: 990 + dedo, fontSize: 120, transform: "rotate(-20deg)", opacity: f > 6 ? 1 : 0 }}>👆</div>
      <Sfx nome="pop" at={toque} vol={0.6} dur={15} />
    </AbsoluteFill>
  );
};

/** fecho com o logo (selo) + domínio */
const Logo: React.FC<{ handle?: boolean }> = ({ handle }) => {
  const s = useIn(0, { damping: 12, stiffness: 200, mass: 0.7 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", transform: `scale(${s})` }}><Selo size={360} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", opacity: s }}><Big size={112}>OPERAÇÃO <span style={{ color: K.gold }}>APROVAÇÃO</span></Big></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", opacity: s, fontFamily: OSW, fontWeight: 700, fontSize: 52, color: K.white }}>{handle ? HANDLE : <>{DOMINIO.replace(".com.br", "")}<span style={{ color: K.gold }}>.com.br</span></>}</div>
      <Sfx nome="boom" at={0} vol={0.45} dur={40} />
    </AbsoluteFill>
  );
};

/** CTA de anúncio: "Comece seu simulado 👇" apontando para o botão Saiba mais */
const CtaAnuncio: React.FC<{ c: Cena }> = ({ c }) => {
  const f = useCurrentFrame();
  const s = useIn(w(c, "clica") - 4);
  return (
    <AbsoluteFill>
      <Manchete t={c.voz === "g4" ? "Comece *antes* de todo mundo" : "Quem começa agora *chega pronto*"} top={360} size={110} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 760, padding: "40px 0", borderRadius: 22, background: K.gold, textAlign: "center", fontFamily: OSW, fontWeight: 700, fontSize: 82, color: K.bg, opacity: s, transform: `scale(${(0.85 + s * 0.15) * (1 + Math.sin(f / 5) * 0.02)})` }}>COMECE SEU SIMULADO</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960 + Math.abs(Math.sin(f / 6)) * 40, textAlign: "center", fontSize: 150, opacity: s }}>👇</div>
      <Sfx nome="pop" at={w(c, "clica") - 4} vol={0.5} dur={15} />
    </AbsoluteFill>
  );
};

/** rádio: forma de onda enquanto a Central fala */
const Radio: React.FC<{ c: Cena; top?: number }> = ({ c, top = 1280 }) => {
  const f = useCurrentFrame();
  return <Onda top={top} ativo={f > VD && f < fimFala(c)} />;
};

// ================= roteiros (cenas) =================
type Def = { id: string; cid: Cidade; topo: string; cenas: Cena[]; render: (c: Cena) => React.ReactNode; legendaTop?: number };

const gancho = (c: Cena, cid: Cidade, txt: string, carimbo?: [string, string]) => (
  <Treme at={VD}>
    <Giroflex at={0} />
    <Clarão at={2} />
    <Mapa cid={cid} top={500} />
    <Manchete t={txt} top={190} size={112} />
    {carimbo ? <div style={{ position: "absolute", left: 0, right: 0, top: 1075, textAlign: "center" }}><Carimbo t={carimbo[0]} at={w(c, carimbo[1])} cor={K.green} size={110} rot={-8} /></div> : null}
    <Sfx nome="radio" vol={0.45} dur={20} />
    {carimbo ? <Sfx nome="carimbo" at={w(c, carimbo[1])} vol={0.6} dur={25} /> : null}
  </Treme>
);

// ---- 1. Goiânia · anúncio ----
const GY_ANUNCIO: Def = {
  id: "goiania-anuncio", cid: GYN, topo: "CENTRAL // GOIÂNIA · GO",
  cenas: [cena("gancho", "g1", 14), cena("cards", "g2", 20), cena("radar", "g3", 24), cena("cta", "g4", 16), muda("logo", 60)],
  render: (c) => {
    if (c.id === "gancho") return gancho(c, GYN, "🚨 Goiânia agora tem *Polícia Municipal*", ["APROVADO", "aprovado"]);
    if (c.id === "cards") return (
      <AbsoluteFill>
        <Manchete t="Concurso *previsto*" top={220} size={110} />
        <Card emoji="👮" t="*700* vagas previstas" at={w(c, "setecentas") - 4} i={0} destaque />
        <Card emoji="🎓" t="Nível *superior*" at={w(c, "previstas") + 4} i={1} />
        <Card emoji="🚗" t="CNH *AB*" at={w(c, "pode") + 2} i={2} />
        {["setecentas", "previstas", "pode"].map((n) => <Sfx key={n} nome="pop" at={w(c, n) - 2} vol={0.45} dur={15} />)}
      </AbsoluteFill>
    );
    if (c.id === "radar") {
      const tela2 = w(c, "na") - 4;
      return (
        <AbsoluteFill>
          <Manchete t="Radar Polícia Municipal *Goiânia* 📡" top={170} size={90} />
          {useCurrentFrame() < tela2 ? <Tela src="radar/radar-goiania.mp4" fim="radar/radar-goiania-fim.jpg" video top={420} recorte={[200, 820]} /> : <Tela src="radar/gyn-materias.jpg" at={tela2} top={420} larg={1290} recorte={[400, 1160]} zoom={0.03} />}
          <Sfx nome="scan" at={2} vol={0.45} dur={20} />
          <Sfx nome="whoosh" at={tela2} vol={0.35} dur={15} />
        </AbsoluteFill>
      );
    }
    if (c.id === "cta") return <CtaAnuncio c={c} />;
    return <Logo />;
  },
};

// ---- 2. Goiânia · orgânico ----
const GY_ORGANICO: Def = {
  id: "goiania-organico", cid: GYN, topo: "CENTRAL // GOIÂNIA · GO",
  cenas: [cena("gancho", "o1", 14), cena("c1", "o2", 14), cena("c2", "o3", 14), cena("c3", "o4", 14), cena("mira", "o5", 18, { antes: "ou", frames: 62 }), cena("cta", "o6", 12), muda("segue", 72), muda("logo", 48)],
  render: (c) => {
    if (c.id === "gancho") return gancho(c, GYN, "🚨 É oficial: Goiânia agora tem *Polícia Municipal*", ["APROVADO", "oficial"]);
    const cards: Record<string, [string, string, string]> = {
      c1: ["1/3", "🏛️", "A Câmara aprovou a *troca de nome* da GCM"],
      c2: ["2/3", "👮", "*700 vagas* previstas no concurso"],
      c3: ["3/3", "📄", "Edital pode sair *a qualquer momento*"],
    };
    if (cards[c.id]) {
      const [n, e, t] = cards[c.id];
      return (
        <AbsoluteFill>
          <Mono size={40} color={K.gold} style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", letterSpacing: 8 }}>BOLETIM {n}</Mono>
          <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontSize: 230, transform: `scale(${useIn(2)})` }}>{e}</div>
          <Manchete t={t} at={4} top={760} size={100} />
          <Sfx nome="whoosh" at={0} vol={0.35} dur={15} />
          <Sfx nome="pop" at={4} vol={0.45} dur={15} />
        </AbsoluteFill>
      );
    }
    if (c.id === "mira") return <Escolha errado="Esperar o edital ❌" certo="Começar agora ✅" errAt={w(c, "ou") - 62} certoAt={w(c, "começar")} />;
    if (c.id === "cta") return (
      <AbsoluteFill>
        <Manchete t="Vai fazer *essa prova*?" top={300} size={120} />
        <Comenta palavra="EU VOU 👮" at={w(c, "comenta")} />
        <Manchete t="Me segue pra não perder *quando o edital sair*" at={w(c, "segue")} top={1010} size={66} />
        <Sfx nome="pop" at={w(c, "comenta")} vol={0.5} dur={15} />
      </AbsoluteFill>
    );
    if (c.id === "segue") return <Segue at={2} />;
    return <Logo handle />;
  },
};

// ---- 3. Parnaíba · anúncio (2 ganchos) ----
const paAnuncio = (g: "p1" | "p1b"): Def => ({
  id: g === "p1" ? "parnaiba-anuncio" : "parnaiba-anuncio-v2", cid: PHB, topo: "CENTRAL // PARNAÍBA · PI",
  cenas: [cena("gancho", g, 22), cena("cards", "p2", 20), cena("radar", "p3", 26), cena("cta", "p4", 16), muda("logo", 60)],
  render: (c) => {
    if (c.id === "gancho") return g === "p1" ? gancho(c, PHB, "🚨 Parnaíba: saiu o *edital da GCM*", ["EDITAL PUBLICADO", "saiu"]) : gancho(c, PHB, "🚨 Piauí: GCM de Parnaíba com salário de *R$ 5.184*", ["EDITAL PUBLICADO", "salário"]);
    if (c.id === "cards") return (
      <AbsoluteFill>
        <Manchete t="Edital *GCM Parnaíba*" top={220} size={110} />
        <Card emoji="💰" t="*R$ 5.184*" at={w(c, "salário") - 4} i={0} destaque />
        <Card emoji="👮" t="*25* vagas + *75* CR" at={w(c, "cem") - 4} i={1} />
        <Card emoji="📋" t="Banca *IGEDUC*" at={w(c, "banca") - 4} i={2} />
        {["salário", "cem", "banca"].map((n) => <Sfx key={n} nome="pop" at={w(c, n) - 4} vol={0.45} dur={15} />)}
      </AbsoluteFill>
    );
    if (c.id === "radar") {
      const tela2 = w(c, "simulados") - 4;
      return (
        <AbsoluteFill>
          <Manchete t="Radar GCM Parnaíba *ativado* 📡" top={170} size={92} />
          {useCurrentFrame() < tela2 ? <Tela src="radar/radar-parnaiba.mp4" fim="radar/radar-parnaiba-fim.jpg" video top={420} recorte={[200, 820]} /> : <Tela src="radar/simulado-questao.jpg" at={tela2} top={420} larg={1290} recorte={[0, 1180]} zoom={0.03} />}
          <Sfx nome="scan" at={2} vol={0.45} dur={20} />
          <Sfx nome="whoosh" at={tela2} vol={0.35} dur={15} />
        </AbsoluteFill>
      );
    }
    if (c.id === "cta") return <CtaAnuncio c={c} />;
    return <Logo />;
  },
});

// ---- 4. Parnaíba · orgânico ----
const PA_ORGANICO: Def = {
  id: "parnaiba-organico", cid: PHB, topo: "CENTRAL // PARNAÍBA · PI",
  cenas: [cena("gancho", "q1", 6), cena("pasta", "q2", 8), cena("erro", "q3", 66), cena("certo", "q4", 8), cena("cta", "q5", 6), muda("segue", 72), muda("logo", 48)],
  render: (c) => {
    if (c.id === "gancho") return (
      <AbsoluteFill>
        <Giroflex at={0} />
        <Mapa cid={PHB} top={640} />
        <Manchete t="Parnaíba, *R$ 5.184* de salário e você ainda não começou? 😳" top={170} size={96} />
        <Sfx nome="radio" vol={0.45} dur={20} />
        <Sfx nome="boom" at={w(c, "cinco") - 2} vol={0.4} dur={30} />
      </AbsoluteFill>
    );
    if (c.id === "pasta") return <Pasta titulo="EDITAL GCM PARNAÍBA" at={0} itens={[{ t: "*R$ 5.184*", at: w(c, "edital") }, { t: "*25* vagas + *75* CR", at: w(c, "vinte") - 2 }, { t: "Banca *IGEDUC*", at: w(c, "banca") - 2 }]} />;
    if (c.id === "erro" || c.id === "certo") {
      // a mira é uma cena só visualmente: "erro" marca a opção errada, "certo" trava na certa
      const errAt = c.id === "erro" ? fimFala(c) - 2 : -999;
      const certoAt = c.id === "certo" ? w(c, "treinar") : 9999;
      return <Escolha errado="Estudar sem saber o estilo da banca ❌" certo="Treinar no padrão IGEDUC ✅" errAt={errAt} certoAt={certoAt} />;
    }
    if (c.id === "cta") return (
      <AbsoluteFill>
        <Manchete t="Vai fazer *essa prova*?" top={300} size={120} />
        <Comenta palavra="GCM" at={w(c, "comenta")} />
        <Manchete t="Te mando o *link dos simulados* 👮‍♀️👮" at={w(c, "link") - 4} top={1010} size={70} />
        <Sfx nome="pop" at={w(c, "comenta")} vol={0.5} dur={15} />
      </AbsoluteFill>
    );
    if (c.id === "segue") return <Segue at={2} />;
    return <Logo handle />;
  },
};

// ================= montagem =================
export const VIDEOS_CIDADES: Def[] = [GY_ANUNCIO, GY_ORGANICO, paAnuncio("p1"), paAnuncio("p1b"), PA_ORGANICO];
export const totalCidade = (d: Def) => soma(d.cenas);
export const timelineCidade = (d: Def) => d.cenas;

const CenaR: React.FC<{ d: Def; c: Cena }> = ({ d, c }) =>
  // a mira do orgânico de Parnaíba atravessa 2 cenas: no "certo" a opção errada continua marcada
  d.id === "parnaiba-organico" && c.id === "certo"
    ? <Escolha errado="Estudar sem saber o estilo da banca ❌" certo="Treinar no padrão IGEDUC ✅" errAt={-30} certoAt={w(c, "treinar")} />
    : <>{d.render(c)}</>;

const Video: React.FC<{ d: Def }> = ({ d }) => {
  const st = inicios(d.cenas);
  const tot = soma(d.cenas);
  const toks = montaLegenda(d.cenas);
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Fundo cid={d.cid} topo={d.topo} />
      {d.cenas.map((c, i) => (
        <Sequence key={c.id + i} from={st[i]} durationInFrames={c.frames} name={c.id}>
          <CenaR d={d} c={c} />
          {c.voz ? <Voz c={c} /> : null}
          {i > 0 ? <Scan at={0} /> : null}
          {c.voz && i > 0 && c.id !== "erro" && c.id !== "certo" ? <Sfx nome="radio" vol={0.3} dur={18} /> : null}
          {c.voz ? <Radio c={c} top={1290} /> : null}
        </Sequence>
      ))}
      <Legenda toks={toks} top={1420} />
      <Audio src={staticFile(`trilha-${d.id}.wav`)} volume={(fr) => 0.16 * interpolate(fr, [tot - 30, tot], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
export const videoCidade = (d: Def): React.FC => () => <Video d={d} />;

/** capa */
export const capaCidade = (d: Def): React.FC => () => {
  const titulo: Record<string, string> = {
    "goiania-anuncio": "🚨 Goiânia agora tem *Polícia Municipal*",
    "goiania-organico": "É oficial: Goiânia agora tem *Polícia Municipal*",
    "parnaiba-anuncio": "🚨 Parnaíba: saiu o *edital da GCM*",
    "parnaiba-anuncio-v2": "🚨 GCM de Parnaíba: *R$ 5.184*",
    "parnaiba-organico": "Parnaíba: *R$ 5.184* e você ainda não começou? 😳",
  };
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Fundo cid={d.cid} topo={d.topo} />
      <Mapa cid={d.cid} top={700} />
      <Manchete t={titulo[d.id]} top={220} size={120} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
        <Selo size={140} />
        <Big size={72}>OPERAÇÃO <span style={{ color: K.gold }}>APROVAÇÃO</span></Big>
      </div>
    </AbsoluteFill>
  );
};
