// Reel 3D "A ordem muda tudo": por que usar a PC de Goiás como base rende mais do que começar pela PM,
// para quem disputa PCGO, PMGO e PCMG.
//
// Números: apurados dos editais itemizados na própria plataforma (PCGO Agente 2022, PMGO Soldado 2022,
// PCMG Investigador 2024). O placar é de matérias DISTINTAS, não soma concurso a concurso: pela base
// Militar, Medicina Legal e Raciocínio Lógico faltariam para a PCGO e de novo para a PCMG, e contá-las
// duas vezes daria 10 em vez de 8. Daí o 6 contra 8.
//
// Metáfora: a laje é a base de estudo (quanto mais larga, mais matéria ela já cobre) e a torre vermelha
// é o que ainda falta estudar. Torre mais alta = mais trabalho pela frente.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import narrJson from "../data/narracao-ordem.json";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { COR } from "../tres/maquete";
import { Andaime, Canteiro, Cone, Laje, LuzesObra, PASSO_TIJOLO, Pilha, Poeira } from "../tres/obra";
import { f, fim, Handle, Legenda, linhaDoTempo, Narr, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const IDS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
const MIN: Record<string, number> = { c9: 7.2 };
const TL = linhaDoTempo(IDS.map((id) => ({ id, base: MIN[id] ?? 2 })), N, 0.2, 0.34);
const S = Object.fromEntries(TL.map((c) => [c.id, c])) as Record<string, (typeof TL)[number]>;
export const TOTAL_ORDEM = f(fim(TL));
export const timelineOrdem = () => ({ total: fim(TL), scenes: TL.map((c) => ({ id: c.id === "c1" ? "gancho" : c.id === "c9" ? "cta" : c.id, start: c.ini })) });

/** Instante (s) em que a enésima palavra que casa com `re` é falada na cena `id`. */
const em = (id: string, re: RegExp, n = 0) => {
  const w = N.cenas[id].palavras.filter((x) => re.test(x.text))[n];
  if (!w) throw new Error(`palavra não encontrada em ${id}: ${re}`);
  return S[id].fala + w.start;
};
type V3 = [number, number, number];
const sp = (fr: number, at: number, damping = 12, stiffness = 170) => spring({ frame: fr - at, fps: 30, config: { damping, stiffness } });

// ── Dados do vídeo ────────────────────────────────────────────────────────────
/** Matérias que ainda faltam estudar, por base. São conjuntos DISTINTOS (sem repetir entre concursos). */
const NOVAS = {
  pc: ["Penal Militar", "Proc. Penal Militar", "Informática", "Lei Orgânica PCMG", "Criminologia", "Direitos Humanos"],
  pm: ["Criminalística", "Legislação Estadual", "Medicina Legal", "Raciocínio Lógico", "Informática", "Lei Orgânica PCMG", "Criminologia", "Direitos Humanos"],
};
/** Quantos tijolos da torre já apareceram em cada cena (c4 fecha a conta do PMGO; c5 soma a da PCMG). */
const TIJOLOS: Record<string, { pc: number; pm: number }> = {
  c1: { pc: 6, pm: 8 },
  c2: { pc: 0, pm: 8 },
  c3: { pc: 6, pm: 0 },
  c4: { pc: 2, pm: 4 },
  c5: { pc: 6, pm: 8 },
  c6: { pc: 6, pm: 8 },
  c7: { pc: 6, pm: 8 },
  c8: { pc: 6, pm: 8 },
  c9: { pc: 6, pm: 8 },
};
const X = { pc: -1.45, pm: 1.45 };
const LAJE = { pc: 2.3, pm: 1.15 };
/** Espessura da laje: na cena 6 ela passa a valer a quantidade de tópicos do edital (265 contra 162). */
const E_BASE = 0.42;

// ── Cena 3D ───────────────────────────────────────────────────────────────────
const Obra: React.FC<{ lado: "pc" | "pm"; n: number; esp: number; at: number; tomba?: number }> = ({ lado, n, esp, at, tomba = 0 }) => (
  <group position={[X[lado], 0, 0]}>
    <Laje w={LAJE[lado]} d={1.6} e={esp} p={[0, esp / 2, 0]} />
    <Pilha total={NOVAS[lado].length} faltam={NOVAS[lado].length} n={n} w={0.95} d={0.8} p={[0, esp, 0]} tomba={tomba} semente={lado === "pc" ? 0 : 3} />
    <Cone p={[LAJE[lado] / 2 + 0.45, 0, 0.95]} e={0.9} />
  </group>
);

const Cenario: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const t = TIJOLOS[id];
  // Na cena 2 a torre da base estreita balança e tomba: alicerce raso não sustenta.
  const tomba = id === "c2" ? interpolate(fr, [f(em("c2", /^alicerce/)), f(em("c2", /^alicerce/)) + 30], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) }) : 0;
  // Na cena 6 as lajes engrossam na proporção dos tópicos de edital (265 x 162).
  const k = id === "c6" ? sp(fr, f(em("c6", /^265/)) - 6, 14, 110) : 0;
  const espPc = E_BASE + k * 0.78;
  const espPm = E_BASE + k * (0.78 * 162) / 265;
  // Na cena 2 só a obra da base Militar tem torre; na 3, só a da base Civil.
  const nPc = id === "c2" ? 0 : t.pc;
  const nPm = id === "c3" ? 0 : t.pm;
  return (
    <>
      <Canteiro />
      <Andaime p={[-5.4, 0, -3.2]} w={3.4} h={4.4} />
      <Andaime p={[5.2, 0, -3.6]} w={3} h={3.6} niveis={2} />
      <Poeira n={22} p={[0, 0, -0.5]} />
      <Obra lado="pc" n={nPc} esp={espPc} at={S[id].ini} />
      <Obra lado="pm" n={nPm} esp={espPm} at={S[id].ini} tomba={id === "c2" ? tomba : 0} />
    </>
  );
};

// Câmera: [posição inicial, alvo inicial, posição final, alvo final] por cena.
const CAM: Record<string, [V3, V3, V3, V3]> = {
  c1: [[0, 2.9, 11.4], [0, 1.5, 0], [0, 2.4, 10.2], [0, 1.4, 0]],
  c2: [[3.1, 2.9, 6.6], [1.45, 1.6, 0], [2.5, 2.7, 6.3], [1.45, 1.5, 0]],
  c3: [[-3.1, 2.9, 6.6], [-1.45, 1.6, 0], [-2.5, 2.7, 6.3], [-1.45, 1.5, 0]],
  c4: [[0, 2.5, 8.6], [0, 1.2, 0], [0, 2.2, 7.9], [0, 1.1, 0]],
  c5: [[-0.8, 2.6, 8.8], [0, 1.5, 0], [0.8, 2.4, 8.4], [0, 1.4, 0]],
  c6: [[-2.4, 1.7, 8.8], [0, 0.8, 0], [1.6, 1.5, 8.4], [0, 0.7, 0]],
  c7: [[0.9, 2.5, 8.2], [0, 1.5, 0], [-0.9, 2.3, 8.0], [0, 1.4, 0]],
  c8: [[0, 3.2, 11.8], [0, 1.4, 0], [0, 2.8, 11.0], [0, 1.3, 0]],
  c9: [[0, 2.8, 10.6], [0, 1.4, 0], [0.9, 3.0, 11.2], [0, 1.4, 0]],
};
const mix = (a: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as V3;
const Camera: React.FC = () => {
  const { camera } = useThree();
  const fr = useCurrentFrame();
  const i = Math.max(0, TL.findIndex((c, k) => fr < f(c.ini + c.dur) || k === TL.length - 1));
  const c = TL[i], [p0, l0, p1, l1] = CAM[c.id];
  const t = Easing.inOut(Easing.sin)(Math.min(1, (fr - f(c.ini)) / f(c.dur)));
  let p = mix(p0, p1, t), l = mix(l0, l1, t);
  if (i > 0) {
    const [, , q, m] = CAM[TL[i - 1].id], k = Easing.out(Easing.cubic)(Math.min(1, (fr - f(c.ini)) / 16));
    p = mix(q, p, k); l = mix(m, l, k);
  }
  camera.position.set(...p); camera.lookAt(...l); camera.updateProjectionMatrix();
  return null;
};

// ── Camada 2D ─────────────────────────────────────────────────────────────────
const Pilula: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const s = sp(useCurrentFrame(), f(at));
  return <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#fff", background: "rgba(22,22,27,.92)", border: `2px solid ${C.red}`, borderRadius: 12, padding: "8px 18px", opacity: s, transform: `translateY(${(1 - s) * 20}px)`, marginTop: 18 }}>{children}</div>;
};
const TITULOS: Record<string, { t: string; size?: number; fonte?: string }> = {
  c1: { t: "A *ordem* muda tudo", size: 124, fonte: "PCGO · PMGO · PCMG" },
  c2: { t: "Base: *PM de Goiás*", size: 112, fonte: "Alicerce raso" },
  c3: { t: "Base: *PC de Goiás*", size: 112, fonte: "Alicerce fundo" },
  c4: { t: "O que *falta* estudar", size: 112 },
  c5: { t: "E para a *PC de Minas?*", size: 104 },
  c6: { t: "Não é só *quantidade*", size: 108, fonte: "Tópicos de edital" },
  c7: { t: "O detalhe que *ninguém fala*", size: 92 },
  c8: { t: "*Antes de decidir*", size: 116 },
};

/** Lista de matérias que faltam, em etiqueta de obra. Entram uma a uma, acompanhando a torre. */
const Lista: React.FC<{ itens: string[]; n: number; at: number; passo?: number; lado: "esq" | "dir" }> = ({ itens, n, at, passo = 4, lado }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: lado === "esq" ? "flex-start" : "flex-end" }}>
      {itens.slice(0, n).map((m, i) => {
        const s = sp(fr, f(at) + i * passo, 11, 200);
        if (s <= 0.01) return null;
        return <div key={m} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#fff", background: "rgba(227,25,43,.92)", borderRadius: 8, padding: "6px 12px", opacity: s, transform: `translateX(${(1 - s) * (lado === "esq" ? -24 : 24)}px)`, whiteSpace: "nowrap" }}>{m}</div>;
      })}
    </div>
  );
};

/** Painel comparativo: duas colunas com um número grande cada, para o placar das cenas 4, 5 e 6. */
const Placar: React.FC<{ at: number; esq: [string, string]; dir: [string, string]; nota?: string; top?: number }> = ({ at, esq, dir, nota, top = 1130 }) => {
  const s = sp(useCurrentFrame(), f(at), 12, 180);
  if (s <= 0.01) return null;
  const col = (v: [string, string], ok: boolean) => (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#C9C9CF", textTransform: "uppercase", letterSpacing: 1 }}>{v[0]}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: -6, color: ok ? COR.verde : C.red, textShadow: "0 6px 30px #000" }}>{v[1]}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
      <div style={{ background: "rgba(14,14,17,.92)", border: `3px solid ${C.red}`, borderRadius: 20, padding: "22px 10px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          {col(esq, true)}
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#6A6B78", paddingBottom: 30 }}>×</div>
          {col(dir, false)}
        </div>
        {nota && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 25, color: "#9A9AA2", textAlign: "center", marginTop: 14, borderTop: "1px solid #2E2E38", paddingTop: 12 }}>{nota}</div>}
      </div>
    </div>
  );
};

const Final: React.FC = () => {
  const fr = useCurrentFrame();
  const tela = S.c9.ini + 0.15, tres = em("c9", /^3/), bio = em("c9", /^Link/);
  const st = sp(fr, f(tela), 13, 150), s3 = sp(fr, f(tres), 10, 200), sb = sp(fr, f(bio), 10, 200);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(14,14,17,${0.38 + 0.34 * s3})` }} />
      <div style={{ position: "absolute", left: 262, top: 282, width: 556, opacity: st * (1 - s3 * 0.55), transform: `translateY(${(1 - st) * 160}px) rotate(${-3 + st}deg) scale(${0.92 + 0.08 * st})`, borderRadius: 22, overflow: "hidden", border: `4px solid ${C.red}`, boxShadow: "0 30px 90px #000" }}>
        <Img src={staticFile("plataforma/caderno-topo.png")} style={{ width: 556, display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 140, top: 900, opacity: s3, transform: `scale(${0.7 + 0.3 * s3})`, transformOrigin: "0 50%" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 200, lineHeight: 0.9, letterSpacing: -8, color: "#fff", textShadow: "0 8px 40px #000" }}>3 DIAS<br /><span style={{ color: C.red, fontStyle: "italic" }}>GRÁTIS</span></div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", marginTop: 14, textShadow: "0 4px 20px #000" }}><span style={{ color: COR.verde }}>✓</span> Sem cartão de crédito</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, color: "#C9C9CF", marginTop: 8, textShadow: "0 2px 12px #000" }}>Uma vez por conta. Depois, plano Gratuito, sem cobrança.</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 80, top: 1590, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${sb})` }}>
        <Selo size={90} />
        <div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: "12px 32px", borderRadius: 16 }}>LINK NA BIO 👆</div>
      </div>
    </>
  );
};

/** Emojis que entram com mola na palavra: [emoji, instante, x, y, tamanho]. */
const EMOJIS: Record<string, [string, number, number, number, number?][]> = {
  c1: [["🧱", em("c1", /^ordem/), 840, 1200]],
  c2: [["❌", em("c2", /^alicerce/), 110, 1180]],
  c3: [["✅", em("c3", /^Quem/), 110, 1180]],
  c4: [["📋", em("c4", /^Criminalística/), 836, 560]],
  c5: [["📊", em("c5", /^seis/, 1), 110, 560]],
  c6: [["⛏️", em("c6", /^265/), 840, 560]],
  c7: [["🔁", em("c7", /^Medicina/), 96, 700]],
  c8: [["⚠️", em("c8", /^edital/i), 840, 1200]],
  c9: [["🎁", em("c9", /^3/) + 0.2, 860, 1300, 140]],
};
const Emojis: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  return <>{(EMOJIS[id] ?? []).filter((e) => fr >= f(e[1])).map(([e, at, x, y, t = 130]) => {
    const k = fr - f(at), s = sp(fr, f(at), 9, 190);
    return <div key={e} style={{ position: "absolute", left: x, top: y, fontSize: t, lineHeight: 1, transform: `translateY(${Math.sin(k / 11) * 8}px) rotate(${Math.sin(k / 9) * 8}deg) scale(${s})`, filter: "drop-shadow(0 10px 22px rgba(0,0,0,.7))" }}>{e}</div>;
  })}</>;
};

/** Espera a Inter antes de desenhar as texturas de texto (canvas não se atualiza sozinho). */
const useFonte = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fontes da obra"));
  useEffect(() => {
    Promise.all([document.fonts.load(`900 100px ${FONT}`, "AÇÃO"), document.fonts.load(`700 60px ${MONO}`, "AÇÃO")])
      .then(() => { setOk(true); continueRender(h); })
      .catch((e) => cancelRender(e));
  }, [h]);
  return ok;
};
const Palco: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 42, near: 0.3, far: 140 }} gl={{ antialias: true, toneMappingExposure: 1.3 }}>
    <color attach="background" args={["#0E0E11"]} />
    <fog attach="fog" args={["#0E0E11", 20, 44]} />
    <LuzesObra />
    {children}
  </ThreeCanvas>
);

/** Rótulo fixo de cada obra, para o espectador nunca perder qual lado é qual. */
const Rotulos: React.FC<{ id: string }> = ({ id }) => {
  if (id === "c9" || id === "c5" || id === "c6" || id === "c8") return null;
  const so = id === "c2" ? "pm" : id === "c3" ? "pc" : null;
  const box = (txt: string, cor: string, lado: "esq" | "dir") => (
    <div style={{ position: "absolute", [lado === "esq" ? "left" : "right"]: lado === "esq" ? 66 : 146, top: 1352, fontFamily: MONO, fontWeight: 700, fontSize: 27, color: "#fff", background: cor, borderRadius: 10, padding: "7px 14px" }}>{txt}</div>
  );
  return <>
    {so !== "pm" && box("BASE: PC DE GOIÁS", "rgba(34,179,94,.9)", "esq")}
    {so !== "pc" && box("BASE: PM DE GOIÁS", "rgba(227,25,43,.9)", "dir")}
  </>;
};

export const OrdemDeEstudo: React.FC = () => {
  const fr = useCurrentFrame(), ok = useFonte();
  const cena = [...TL].reverse().find((c) => fr >= f(c.ini))!.id;
  const T = TITULOS[cena];
  const t = TIJOLOS[cena];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {ok && <Palco><Camera /><Cenario id={cena} /></Palco>}
      <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.96) 8%, rgba(14,14,17,.8) 24%, transparent 37%, transparent 64%, rgba(14,14,17,.74) 82%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
      {T && <div style={{ position: "absolute", left: 60, right: 140, top: 225 }}>
        <Titulo t={T.t} size={T.size} at={cena === "c1" ? -20 : f(S[cena].ini)} center={false} />
        {T.fonte && <Pilula at={S[cena].ini + 0.25}>{T.fonte}</Pilula>}
      </div>}
      {cena === "c4" && <>
        <div style={{ position: "absolute", left: 66, top: 740 }}><Lista itens={NOVAS.pc} n={t.pc} at={em("c4", /^Penal/)} lado="esq" /></div>
        <div style={{ position: "absolute", right: 146, top: 740 }}><Lista itens={NOVAS.pm} n={t.pm} at={em("c4", /^Criminalística/)} lado="dir" /></div>
      </>}
      {cena === "c5" && <>
        <Placar at={em("c5", /^seis/, 1)} esq={["base PC de Goiás", "6"]} dir={["base PM de Goiás", "8"]} nota="matérias diferentes para disputar os três concursos" top={1010} />
      </>}
      {cena === "c6" && <Placar at={em("c6", /^265/)} esq={["PC de Goiás", "265"]} dir={["PM de Goiás", "162"]} nota="tópicos de edital · em Direito Penal, 33 contra 22" top={1010} />}
      {cena === "c7" && <>
        <div style={{ position: "absolute", left: 66, top: 740 }}><Lista itens={NOVAS.pc.slice(0, 2)} n={2} at={S.c7.ini} lado="esq" /></div>
        <div style={{ position: "absolute", right: 146, top: 740 }}><Lista itens={["Medicina Legal", "Raciocínio Lógico"]} n={2} at={em("c7", /^Medicina/)} lado="dir" /></div>
        <div style={{ position: "absolute", left: 60, right: 140, top: 1120, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textAlign: "center", background: "rgba(14,14,17,.88)", border: "2px solid #2E2E38", borderRadius: 14, padding: "12px 20px" }}>
            <span style={{ color: C.red }}>só servem à PM</span>  ·  <span style={{ color: COR.verde }}>caem de novo em Minas</span>
          </div>
        </div>
      </>}
      {cena === "c8" && <div style={{ position: "absolute", left: 60, right: 140, top: 1010, fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: 1.5, color: "#fff", background: "rgba(14,14,17,.86)", border: `3px solid ${C.red}`, borderRadius: 18, padding: "22px 24px" }}>
        Editais usados:<br />PCGO 2022 · PMGO 2022 · PCMG 2024<br />Edital novo pode mudar tudo.
      </div>}
      {cena === "c9" ? <Final /> : <Rotulos id={cena} />}
      <Emojis id={cena} />
      <Handle />
      <Legenda N={N} tl={TL} y={1470} />
      {TL.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
      {TL.slice(1).map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={0.26} dur={20} />)}
      <Sfx nome="boom.mp3" at={0} vol={0.4} dur={36} />
      <Sfx nome="impacto.mp3" at={em("c2", /^alicerce/) + 0.55} vol={0.34} dur={30} />
      <Sfx nome="carimbo.mp3" at={em("c3", /^Quem/)} vol={0.3} />
      {NOVAS.pm.slice(0, 4).map((m, i) => <Sfx key={m} nome="pop.mp3" at={em("c4", /^Criminalística/) + i * 0.14} vol={0.2} />)}
      <Sfx nome="ding.mp3" at={em("c5", /^seis/, 1)} vol={0.32} dur={40} />
      <Sfx nome="scan.mp3" at={em("c6", /^265/) - 0.3} vol={0.24} dur={34} />
      <Sfx nome="bipe.mp3" at={em("c7", /^Medicina/)} vol={0.24} dur={24} />
      <Sfx nome="impacto.mp3" at={em("c9", /^3/)} vol={0.35} />
      <Sfx nome="pop.mp3" at={em("c9", /^Link/)} vol={0.4} />
      <Trilha arquivo="trilha-ordem.wav" total={TOTAL_ORDEM} />
    </AbsoluteFill>
  );
};

const CamCapa: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-0.6, 2.5, 9.4);
  camera.lookAt(0, 1.35, 0);
  camera.updateProjectionMatrix();
  return null;
};
export const CapaOrdem: React.FC = () => {
  const ok = useFonte();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {ok && <Palco><CamCapa />
        <Canteiro />
        <Andaime p={[-5.4, 0, -3.2]} w={3.4} h={4.4} />
        <Andaime p={[5.2, 0, -3.6]} w={3} h={3.6} niveis={2} />
        <Obra lado="pc" n={6} esp={E_BASE} at={-1} />
        <Obra lado="pm" n={8} esp={E_BASE} at={-1} />
      </Palco>}
      <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.93) 16%, rgba(14,14,17,.52) 40%, transparent 55%, transparent 70%, rgba(14,14,17,.9) 88%)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 292, fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", color: "#fff" }}>
        <div style={{ fontSize: 132, lineHeight: 0.92, letterSpacing: -5 }}>PCGO, PMGO<br />ou PCMG:<br /><span style={{ color: C.red, fontStyle: "italic" }}>qual primeiro?</span></div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, textTransform: "none", color: "#fff", background: C.red, display: "inline-block", padding: "10px 24px", borderRadius: 14, marginTop: 26 }}>A ordem muda tudo</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 168, fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", display: "flex", alignItems: "center", gap: 14 }}><Selo size={64} />OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
    </AbsoluteFill>
  );
};
