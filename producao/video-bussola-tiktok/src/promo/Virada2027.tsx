// Reel "2026 acabou. Mesmo plano em 2027?" (virada de ano) + teste de 3 dias + cupom Operação Papai Noel.
// Oferta conferida em 26/12/2026 no código e no site: 3 dias de acesso total (ferramentas do plano Anual), sem cartão,
// uma vez por conta, 2 simulados e 1 correção de redação; conta antiga sem plano ganha no primeiro acesso; depois volta ao Gratuito.
// Cupom OPERACAOPAPAINOEL: 15% nos planos pagos até 06/01/2027. Filmagens reais do dono em public/pmgyn (impressora, cartão, câmera).
import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import narrJson from "../data/narracao-virada-2027.json";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { f, fim, Fundo, Handle, Legenda, linhaDoTempo, Narr, Punch, SeloNatal, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const VERDE = "#22B35E";
const IDS = ["c1", "c2", "c3", "c4", "c4b", "c5", "c6", "c7", "c8", "c9", "c10"];
const MIN: Record<string, number> = { c4b: 4.8, c5: 3.4, c6: 2.8, c7: 4.4, c8: 3.2, c10: 6.2 };
const TL = linhaDoTempo(IDS.map((id) => ({ id, base: MIN[id] ?? 2 })), N, 0.15, 0.3);
const S = Object.fromEntries(TL.map((c) => [c.id, c])) as Record<string, (typeof TL)[number]>;
export const TOTAL_VIRADA = f(fim(TL));
export const timelineVirada = () => ({ total: fim(TL), scenes: TL.filter((c) => c.id !== "c8" && c.id !== "c10").map((c) => ({ id: c.id === "c1" ? "gancho" : c.id === "c9" ? "cta" : c.id, start: c.ini })) });
const em = (id: string, re: RegExp) => {
  const w = N.cenas[id].palavras.find((x) => re.test(x.text));
  if (!w) throw new Error(`palavra não encontrada em ${id}: ${re}`);
  return S[id].fala + w.start;
};
const useS = (at: number, cfg = { damping: 14, stiffness: 200 }) => spring({ frame: useCurrentFrame() - at, fps: 30, config: cfg });

const Topo: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 235 }) => <div style={{ position: "absolute", left: 60, right: 140, top }}>{children}</div>;
const Emoji: React.FC<{ e: string; at: number; x: number; y: number; size?: number }> = ({ e, at, x, y, size = 150 }) => {
  const fr = useCurrentFrame(); const s = useS(at, { damping: 8, stiffness: 220 });
  if (fr < at) return null;
  return <div style={{ position: "absolute", left: x, top: y, fontSize: size, lineHeight: 1, transform: `scale(${s}) rotate(${Math.sin((fr - at) / 6) * 7}deg)`, filter: "drop-shadow(0 10px 24px rgba(0,0,0,.6))", zIndex: 40 }}>{e}</div>;
};

/** Filmagem real em moldura simples, com leve aproximação. */
const Filme: React.FC<{ src: string; ini: number; fimS: number; de?: number; rotulo: string; top?: number; h?: number; pos?: string }> = ({ src, ini, fimS, de = 0, rotulo, top = 510, h = 840, pos = "50% 50%" }) => {
  const a = f(ini), n = f(fimS) - a;
  const fr = useCurrentFrame();
  const k = interpolate(fr - a, [0, n], [1, 1.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Sequence from={a} durationInFrames={n} layout="none">
    <div style={{ position: "absolute", left: 60, top, width: 880, height: h, borderRadius: 30, overflow: "hidden", border: `5px solid ${C.red}`, boxShadow: "0 30px 90px rgba(0,0,0,.7)" }}>
      <OffthreadVideo src={staticFile(`pmgyn/${src}.mp4`)} startFrom={f(de)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${k})` }} />
      <div style={{ position: "absolute", left: 24, bottom: 24, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "8px 22px", borderRadius: 12, textTransform: "uppercase" }}>{rotulo}</div>
    </div>
  </Sequence>;
};
/** Gravação da tela da plataforma num celular (dourado só aqui). */
const Celular: React.FC<{ src: string; id: string; de?: number; vel?: number }> = ({ src, id, de = 0, vel = 1 }) => {
  const a = f(S[id].ini), s = useS(a);
  return <div style={{ position: "absolute", left: 210, top: 480, width: 580, height: 910, borderRadius: 52, background: "#000", padding: 12, boxShadow: "0 40px 100px rgba(0,0,0,.7), 0 0 0 3px #2A2A31", opacity: s, transform: `translateY(${(1 - s) * 100}px)` }}>
    <div style={{ width: 556, height: 886, borderRadius: 42, overflow: "hidden" }}>
      <Sequence from={a} durationInFrames={f(S[id].dur) + 2} layout="none"><OffthreadVideo src={staticFile(`padrao-banca/${src}.mp4`)} startFrom={f(de)} playbackRate={vel} muted style={{ width: 556, display: "block" }} /></Sequence>
    </div>
  </div>;
};

const C1: React.FC = () => {
  const fr = useCurrentFrame();
  const vira = f(em("c1", /^Você/));
  const s = spring({ frame: fr - vira, fps: 30, config: { damping: 12, stiffness: 240 } });
  return <>
    <OffthreadVideo src={staticFile("pmgyn/cartao.mp4")} startFrom={f(0.5)} muted style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover", transform: `scale(${1.03 + fr * 0.0006})` }} />
    <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.82), rgba(14,14,17,.66) 45%, rgba(14,14,17,.9))" }} />
    <div style={{ position: "absolute", left: 60, right: 140, top: 330 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 290, lineHeight: 0.9, letterSpacing: -14, color: "#fff" }}>202<span style={{ display: "inline-block", color: fr >= vira ? C.red : "#fff", fontStyle: fr >= vira ? "italic" : "normal", transform: fr >= vira ? `translateY(${(1 - s) * -120}px)` : undefined }}>{fr >= vira ? "7" : "6"}</span></div>
      {fr < vira
        ? <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 160, lineHeight: 0.95, letterSpacing: -6, color: C.red, fontStyle: "italic", textTransform: "uppercase" }}>acabou.</div>
        : <Titulo t="com o *mesmo plano?*" size={140} at={vira} center={false} style={{ marginTop: 10 }} />}
    </div>
  </>;
};

const FOLHAS = ["v1", "v2", "v_final", "agora_vai"];
const C2: React.FC = () => {
  const a = f(S.c2.ini), cai = f(em("c2", /^quarta/)), fr = useCurrentFrame();
  return <Punch at={a}>
    <Topo><Titulo t="Cronograma novo *(de novo)*" size={96} at={a} center={false} /></Topo>
    {FOLHAS.map((n, i) => {
      const s = spring({ frame: fr - a - 6 - i * 9, fps: 30, config: { damping: 13, stiffness: 200 } });
      const q = Math.max(0, fr - cai - i * 2), y = q * q * 2.4;
      return <div key={n} style={{ position: "absolute", left: 180 + i * 50, top: 560 + i * 70 + y, width: 480, height: 520, background: "#F7F5F0", borderRadius: 14, padding: 28, opacity: s, transform: `translateY(${(1 - s) * -200}px) rotate(${(i - 1.5) * 4 + q * (i % 2 ? 2.4 : -2.4)}deg)`, boxShadow: "0 20px 60px rgba(0,0,0,.55)" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#15151A" }}>CRONOGRAMA</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.red }}>{n}.pdf</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10, marginTop: 24 }}>{Array.from({ length: 20 }).map((_, k) => <div key={k} style={{ height: 54, borderRadius: 8, background: k < 2 ? "rgba(227,25,43,.7)" : "#DEDAD2" }} />)}</div>
      </div>;
    })}
    <Emoji e="😅" at={cai + 10} x={410} y={800} size={260} />
  </Punch>;
};

const C3: React.FC = () => {
  const a = f(S.c3.ini), erro = f(em("c3", /^erro/)), onde = f(em("c3", /^onde/)), fr = useCurrentFrame();
  const s1 = useS(erro), s2 = useS(onde, { damping: 9, stiffness: 240 });
  const linha: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", background: C.box, borderRadius: 22, padding: "34px 36px", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff" };
  return <Punch at={a}>
    <Topo top={300}>{fr < onde ? <Titulo t="Não é falta de *esforço*" size={120} at={a} center={false} /> : <Titulo t="*Onde* você perde ponto?" size={120} at={onde} center={false} />}</Topo>
    <div style={{ position: "absolute", left: 60, right: 140, top: 730, display: "flex", flexDirection: "column", gap: 26 }}>
      <div style={{ ...linha, opacity: s1, transform: `translateX(${(1 - s1) * -80}px)`, borderLeft: `10px solid ${VERDE}` }}>Horas de estudo<span style={{ color: VERDE, fontSize: 84, lineHeight: 0.8 }}>✓</span></div>
      <div style={{ ...linha, opacity: s2, transform: `translateX(${(1 - s2) * -80}px)`, borderLeft: `10px solid ${C.red}` }}>Pontos fracos<span style={{ color: C.red, fontSize: 110, lineHeight: 0.7, opacity: 0.6 + 0.4 * Math.sin(fr / 3) }}>?</span></div>
    </div>
    <Emoji e="🤔" at={onde + 4} x={760} y={1130} />
  </Punch>;
};

const C4: React.FC = () => { const a = f(S.c4.ini); return <Punch at={a}><Topo><Titulo t="Comece *diferente*" size={118} at={a} center={false} /></Topo><Filme src="impressora" ini={S.c4.ini} fimS={S.c4.ini + S.c4.dur} de={3} rotulo="Prova no padrão da banca" /></Punch>; };
const C4b: React.FC = () => {
  const c = S.c4b, a = f(c.ini), m = em("c4b", /^marque/) - 0.1, k = em("c4b", /^corrija/) - 0.1, r = Math.max(k + 1.2, c.ini + c.dur - 1.6);
  return <Punch at={a}><Topo><Titulo t="Treine como *no dia da prova*" size={94} at={a} center={false} /></Topo>
    <Filme src="impressora" ini={c.ini} fimS={m} de={7} rotulo="🖨️ Imprima" />
    <Filme src="cartao" ini={m} fimS={k} de={2} rotulo="✍️ Marque" />
    <Filme src="foto" ini={k} fimS={r} de={1} rotulo="📸 Corrija" />
    <Filme src="corrigido" ini={r} fimS={c.ini + c.dur} de={2} rotulo="Nota na hora" pos="40% 60%" />
  </Punch>;
};
const C5: React.FC = () => { const a = f(S.c5.ini); return <Punch at={a}><Topo><Titulo t="Agora você *enxerga*" size={100} at={a} center={false} /></Topo><Celular src="raiox" id="c5" de={0.8} vel={1.2} /><Emoji e="🎯" at={f(em("c5", /^desempenho/))} x={770} y={420} /></Punch>; };
const C6: React.FC = () => { const a = f(S.c6.ini); return <Punch at={a}><Topo><Titulo t="Errou? *Volta.*" size={118} at={a} center={false} /></Topo><Celular src="caderno" id="c6" de={2.2} vel={1.3} /><Emoji e="✅" at={f(em("c6", /^dominar/))} x={760} y={430} /></Punch>; };

const C7: React.FC<{ id: "c7" | "c8" }> = ({ id }) => {
  const a = f(S.c7.ini), tres = f(em("c7", /^3 dias/)), tot = f(em("c7", /^total/)), sem = f(em("c7", /^sem/)), ja = f(S.c8.ini);
  const s = useS(tres, { damping: 10, stiffness: 220 }), s1 = useS(tot), s2 = useS(sem), s3 = useS(ja, { damping: 11, stiffness: 220 });
  const item: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", display: "flex", gap: 18 };
  return <Punch at={id === "c7" ? a : -99}>
    <Topo top={225}>
      <div style={{ transform: `scale(${0.7 + 0.3 * s})`, transformOrigin: "0 50%", opacity: Math.max(0.0, s) }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 190, lineHeight: 0.88, letterSpacing: -9, color: "#fff" }}>3 DIAS<br /><span style={{ color: C.red, fontStyle: "italic" }}>GRÁTIS</span></div>
      </div>
    </Topo>
    <div style={{ position: "absolute", left: 60, top: 600 }}>
      <div style={{ ...item, opacity: s1 }}><span style={{ color: VERDE }}>✓</span>Acesso total</div>
      <div style={{ ...item, opacity: s2, marginTop: 8 }}><span style={{ color: VERDE }}>✓</span>Sem cartão de crédito</div>
    </div>
    <div style={{ position: "absolute", left: 60, top: 790, width: 880, height: 420, borderRadius: 26, overflow: "hidden", border: "3px solid #2A2A31", opacity: useS(a + 6) }}>
      <Img src={staticFile("virada/home-3dias.png")} style={{ position: "absolute", left: 0, top: -745, width: 880 }} />
      {id === "c8" && <div style={{ position: "absolute", inset: 0, background: C.box, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 44px", transform: `scale(${0.85 + 0.15 * s3})`, opacity: s3 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.02, color: "#fff", textTransform: "uppercase" }}>Já tem conta e está sem plano?</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 72, color: C.red, textTransform: "uppercase", marginTop: 14 }}>É seu também 🙌</div>
      </div>}
    </div>
    <div style={{ position: "absolute", left: 60, width: 880, top: 1232, fontFamily: FONT, fontWeight: 700, fontSize: 30, lineHeight: 1.3, color: "#C9C9CF" }}>Uma vez por conta. Inclui 2 simulados e 1 correção de redação. Depois, volta ao plano Gratuito, sem cobrança.</div>
  </Punch>;
};

const Bio: React.FC<{ top: number; at: number }> = ({ top, at }) => { const s = useS(at, { damping: 10, stiffness: 220 }); return <div style={{ position: "absolute", left: 0, right: 80, top, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${s})` }}><Selo size={90} /><div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: "12px 32px", borderRadius: 16 }}>LINK NA BIO 👆</div></div>; };
const C9: React.FC = () => {
  const a = f(S.c9.ini), noel = f(em("c9", /^Papai/)), fr = useCurrentFrame(), n = useS(noel, { damping: 8, stiffness: 200 });
  return <Punch at={a}>
    <Topo top={250}><Titulo t="Presente de *Natal*" size={112} at={a} /></Topo>
    <SeloNatal at={a + 6} top={640} />
    {fr >= noel - 2 && <div style={{ position: "absolute", left: 730, top: 500, fontSize: 210, lineHeight: 1, transform: `scale(${n}) rotate(${Math.sin((fr - noel) / 5) * 8}deg)`, transformOrigin: "50% 90%", filter: "drop-shadow(0 12px 30px rgba(0,0,0,.6))", zIndex: 50 }}>🎅</div>}
  </Punch>;
};
const C10: React.FC = () => {
  const a = f(S.c10.ini), crie = f(em("c10", /^Crie/)), bio = f(em("c10", /^Link/)), s = useS(crie);
  return <Punch at={a}>
    <Topo top={260}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red, letterSpacing: 2, marginBottom: 14 }}>// META 2027</div>
      <Titulo t="2027 é o ano da *sua farda*" size={148} at={a} center={false} />
    </Topo>
    <div style={{ position: "absolute", left: 60, width: 880, top: 850, background: C.box, border: `4px solid ${C.red}`, borderRadius: 26, padding: "28px 32px", boxSizing: "border-box", opacity: s, transform: `translateY(${(1 - s) * 50}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 40, lineHeight: 1.3, color: "#fff" }}>
      <div><span style={{ color: VERDE }}>✓</span> 3 dias grátis de acesso total, sem cartão</div>
      <div style={{ marginTop: 14 }}>🎅 Planos pagos: 15% com o cupom <span style={{ fontFamily: MONO, color: C.red }}>OPERACAOPAPAINOEL</span> até 06/01</div>
    </div>
    <Bio top={1230} at={bio} />
  </Punch>;
};

export const Virada2027Video: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cena = [...TL].reverse().find((c) => t >= c.ini - 0.001)!.id;
  return <AbsoluteFill style={{ background: C.bg }}>
    <Fundo />
    {cena === "c1" && <C1 />}{cena === "c2" && <C2 />}{cena === "c3" && <C3 />}{cena === "c4" && <C4 />}{cena === "c4b" && <C4b />}
    {cena === "c5" && <C5 />}{cena === "c6" && <C6 />}{(cena === "c7" || cena === "c8") && <C7 id={cena} />}{cena === "c9" && <C9 />}{cena === "c10" && <C10 />}
    <Handle />
    <Legenda N={N} tl={TL} y={1470} />
    {TL.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
    {TL.slice(1).filter((c) => c.id !== "c8").map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={0.28} dur={20} />)}
    <Sfx nome="boom.mp3" at={0} vol={0.45} dur={36} />
    <Sfx nome="impacto.mp3" at={em("c1", /^Você/)} vol={0.4} />
    <Sfx nome="erro.mp3" at={em("c2", /^quarta/)} vol={0.3} />
    <Sfx nome="bipe.mp3" at={em("c3", /^onde/)} vol={0.35} />
    <Sfx nome="scan.mp3" at={S.c5.ini + 0.2} vol={0.3} />
    <Sfx nome="ding.mp3" at={em("c6", /^dominar/)} vol={0.4} dur={40} />
    <Sfx nome="impacto.mp3" at={em("c7", /^3 dias/)} vol={0.4} />
    <Sfx nome="pop.mp3" at={S.c8.ini + 0.05} vol={0.35} />
    <Sfx nome="hohoho.mp3" at={em("c9", /^Papai/) - 0.2} vol={0.16} dur={66} />
    <Sfx nome="pop.mp3" at={em("c10", /^Link/)} vol={0.4} />
    <Trilha arquivo="trilha-virada-2027.wav" total={TOTAL_VIRADA} />
  </AbsoluteFill>;
};

export const CapaVirada2027: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <OffthreadVideo src={staticFile("pmgyn/cartao.mp4")} startFrom={f(0.5)} muted style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover" }} />
  <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.86), rgba(14,14,17,.62) 45%, rgba(14,14,17,.92))" }} />
  <div style={{ position: "absolute", left: 70, right: 70, top: 430, fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", color: "#fff" }}>
    <div style={{ fontSize: 190, lineHeight: 0.9, letterSpacing: -8 }}>2026<br /><span style={{ color: C.red, fontStyle: "italic" }}>acabou.</span></div>
    <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: -3, marginTop: 50 }}>Mesmo plano em <span style={{ color: C.red, fontStyle: "italic" }}>2027?</span></div>
    <div style={{ display: "inline-block", marginTop: 60, fontSize: 52, background: C.red, padding: "14px 28px", borderRadius: 16 }}>3 dias grátis · sem cartão</div>
  </div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}><Selo size={90} /><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div></div>
</AbsoluteFill>;
