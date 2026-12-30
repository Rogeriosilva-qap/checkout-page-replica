// Reel 3D "Tiro ao alvo": como fazer questões do jeito certo (mirar, respirar, disparar, conferir).
// Nada de afirmação sobre aprovação ou número de acertos: a mensagem é de método de estudo.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import narrJson from "../data/narracao-tiro.json";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { Caixa, COR, mat } from "../tres/maquete";
import { Alvo, Caderno, Furo, Livros, LuzesEstande, Raia, Suporte, Z_ALVO } from "../tres/estande";
import { f, fim, Handle, Legenda, linhaDoTempo, Narr, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const IDS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
const MIN: Record<string, number> = { c9: 7.4 };
const TL = linhaDoTempo(IDS.map((id) => ({ id, base: MIN[id] ?? 2 })), N, 0.2, 0.34);
const S = Object.fromEntries(TL.map((c) => [c.id, c])) as Record<string, (typeof TL)[number]>;
export const TOTAL_TIRO = f(fim(TL));
export const timelineTiro = () => ({ total: fim(TL), scenes: TL.map((c) => ({ id: c.id === "c1" ? "gancho" : c.id === "c9" ? "cta" : c.id, start: c.ini })) });

/** Instante (s) em que a enésima palavra que casa com `re` é falada na cena `id`. */
const em = (id: string, re: RegExp, n = 0) => {
  const w = N.cenas[id].palavras.filter((x) => re.test(x.text))[n];
  if (!w) throw new Error(`palavra não encontrada em ${id}: ${re}`);
  return S[id].fala + w.start;
};
type V3 = [number, number, number];
const sp = (fr: number, at: number, damping = 12, stiffness = 170) => spring({ frame: fr - at, fps: 30, config: { damping, stiffness } });

/** Peça que surge com mola no instante `at` (s). */
const Ap: React.FC<{ at: number; p: V3; children: React.ReactNode; flutua?: number; gira?: number }> = ({ at, p, children, flutua = 0, gira = 0 }) => {
  const fr = useCurrentFrame(), s = sp(fr, f(at), 13, 150), k = fr - f(at);
  if (s <= 0.001) return null;
  return <group position={[p[0], p[1] + flutua * Math.sin(k / 16), p[2]]} rotation={[0, gira * Math.sin(k / 22), 0]} scale={s}>{children}</group>;
};

/** Cartão da questão desenhado em canvas: rótulo, enunciado e palavras em vermelho. */
const Carta: React.FC<{ rotulo: string; linhas: string[]; vermelho?: string[]; w?: number; p?: V3; r?: V3 }> = ({ rotulo, linhas, vermelho = [], w = 2.25, p, r }) => {
  const h = w * 0.52;
  const m = useMemo(() => {
    const L = 1300, A = Math.round(L * (h / w)), c = document.createElement("canvas");
    c.width = L; c.height = A;
    const x = c.getContext("2d")!;
    x.fillStyle = "#16161B"; x.fillRect(0, 0, L, A);
    x.fillStyle = C.red; x.fillRect(0, 0, L, 16);
    x.font = `700 50px ${MONO}, monospace`; x.fillStyle = "#A7A7AD"; x.textBaseline = "top";
    x.fillText(rotulo.toUpperCase(), 60, 64);
    let y = 176;
    for (const ln of linhas) {
      let px = 64;
      for (const tok of ln.split(/(\s+)/)) {
        const alvo = vermelho.some((v) => tok.toLowerCase().replace(/[.,:;?]/g, "") === v.toLowerCase());
        x.font = `${alvo ? 900 : 800} 92px ${FONT}, sans-serif`;
        x.fillStyle = alvo ? C.red : "#F4F4F6";
        if (alvo) { const wd = x.measureText(tok).width; x.fillStyle = "rgba(227,25,43,.16)"; x.fillRect(px - 8, y - 10, wd + 16, 112); x.fillStyle = C.red; }
        x.fillText(tok, px, y);
        px += x.measureText(tok).width;
      }
      y += 126;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
  }, [rotulo, linhas.join("|"), vermelho.join("|"), w, h]);
  return <group position={p} rotation={r}>
    <Caixa s={[w + 0.14, h + 0.14, 0.08]} p={[0, 0, -0.05]} m={mat(COR.vermelho)} canto={0.03} />
    <mesh material={m}><planeGeometry args={[w, h]} /></mesh>
  </group>;
};

// Rajada do gancho: nove furos espalhados, nenhum no centro.
const RAJADA: Furo[] = [[-0.62, 0.48], [0.55, 0.61], [-0.74, -0.33], [0.7, -0.52], [-0.28, 0.78], [0.33, -0.8], [0.84, 0.12], [-0.86, 0.04], [0.12, 0.85]];
const QUADROS_RAJADA = 3;

const Cenario: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame(), t = fr / 30;
  const furosC1 = Math.floor(Math.max(0, (fr - f(em("c1", /^questões/))) / QUADROS_RAJADA));
  const acerto = sp(fr, f(em("c7", /^dispare/) + 0.45), 11, 200);
  return <>
    <Raia />
    <Suporte p={[0, 0, Z_ALVO + 0.1]} h={3.3} />
    {id === "c1" && <Alvo furos={RAJADA} n={furosC1} p={[0, 2.2, Z_ALVO]} />}
    {(id === "c2" || id === "c3" || id === "c4") && <Alvo p={[0, 2.2, Z_ALVO]} />}
    {(id === "c5" || id === "c6") && <>
      <Alvo p={[0, 2.2, Z_ALVO]} />
      {id === "c5" && <Ap at={em("c5", /^Leia/) - 0.2} p={[0, 2.2, Z_ALVO + 1.9]} flutua={0.05} gira={0.07}>
        <Carta rotulo="Comando da questão" linhas={["Assinale a", "alternativa", "INCORRETA:"]} vermelho={["INCORRETA:"]} />
      </Ap>}
      {id === "c6" && <Ap at={S.c6.ini} p={[0, 2.2, Z_ALVO + 1.9]} flutua={0.05} gira={0.07}>
        <Carta rotulo="A palavra que muda" linhas={["a) ... sempre", "b) ... somente", "c) ... exceto"]} vermelho={["sempre", "somente", "exceto"]} />
      </Ap>}
    </>}
    {(id === "c7" || id === "c8") && <Alvo furos={[[0, 0]]} n={id === "c8" ? 1 : acerto > 0.35 ? 1 : 0} p={[0, 2.2, Z_ALVO]} />}
    {id === "c3" && <Ap at={em("c3", /^videoaula/) - 0.3} p={[-0.9, 0.6, Z_ALVO + 3.1]} gira={0.12}><group scale={0.6}><Livros n={6} /></group></Ap>}
    {id === "c8" && <Ap at={em("c8", /^motivo/) - 0.2} p={[0, 2.15, Z_ALVO + 3.3]} flutua={0.06} gira={0.1}><Caderno r={[1.3, 0, 0]} e={0.48} /></Ap>}
    {id === "c9" && <Alvo furos={[[0, 0]]} p={[0, 2.2, Z_ALVO]} />}
  </>;
};

// Câmera: [posição inicial, alvo inicial, posição final, alvo final] por cena.
const CAM: Record<string, [V3, V3, V3, V3]> = {
  c1: [[0, 2.6, Z_ALVO + 7.2], [0, 2.2, Z_ALVO], [0, 2.4, Z_ALVO + 5.9], [0, 2.2, Z_ALVO]],
  c2: [[-0.6, 2.5, Z_ALVO + 7.4], [0, 2.2, Z_ALVO], [0.6, 2.4, Z_ALVO + 6.6], [0, 2.2, Z_ALVO]],
  c3: [[-2.6, 3.1, Z_ALVO + 11.4], [-0.9, 2, Z_ALVO + 3.4], [-1.4, 2.9, Z_ALVO + 10.2], [-0.5, 2.1, Z_ALVO + 2.6]],
  c4: [[0, 2.5, Z_ALVO + 8.4], [0, 2.2, Z_ALVO], [0, 2.3, Z_ALVO + 6.2], [0, 2.2, Z_ALVO]],
  c5: [[-0.55, 2.35, Z_ALVO + 8.8], [0, 2.2, Z_ALVO + 1.9], [0.2, 2.3, Z_ALVO + 8.3], [0, 2.2, Z_ALVO + 1.9]],
  c6: [[0.5, 2.35, Z_ALVO + 8.7], [0, 2.2, Z_ALVO + 1.9], [-0.3, 2.3, Z_ALVO + 8.3], [0, 2.2, Z_ALVO + 1.9]],
  c7: [[0, 2.4, Z_ALVO + 6.4], [0, 2.2, Z_ALVO], [0, 2.25, Z_ALVO + 4.4], [0, 2.2, Z_ALVO]],
  c8: [[-0.7, 2.6, Z_ALVO + 9.6], [0, 2.1, Z_ALVO + 3.3], [0.6, 2.5, Z_ALVO + 9.1], [0, 2.1, Z_ALVO + 3.2]],
  c9: [[0, 2.5, Z_ALVO + 7.6], [0, 2.2, Z_ALVO], [0.8, 2.8, Z_ALVO + 8.6], [0, 2.2, Z_ALVO]],
};
const mix = (a: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as V3;
const Camera: React.FC = () => {
  const { camera } = useThree(); const fr = useCurrentFrame();
  const i = Math.max(0, TL.findIndex((c, k) => fr < f(c.ini + c.dur) || k === TL.length - 1)), c = TL[i], [p0, l0, p1, l1] = CAM[c.id];
  const t = Easing.inOut(Easing.sin)(Math.min(1, (fr - f(c.ini)) / f(c.dur)));
  let p = mix(p0, p1, t), l = mix(l0, l1, t);
  if (i > 0) { const [, , q, m] = CAM[TL[i - 1].id], k = Easing.out(Easing.cubic)(Math.min(1, (fr - f(c.ini)) / 16)); p = mix(q, p, k); l = mix(m, l, k); }
  camera.position.set(...p); camera.lookAt(...l); camera.updateProjectionMatrix();
  return null;
};

const Pilula: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const s = sp(useCurrentFrame(), f(at));
  return <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#fff", background: "rgba(22,22,27,.92)", border: `2px solid ${C.red}`, borderRadius: 12, padding: "8px 18px", opacity: s, transform: `translateY(${(1 - s) * 20}px)`, marginTop: 18 }}>{children}</div>;
};
const TITULOS: Record<string, { t: string; size?: number; fonte?: string }> = {
  c1: { t: "1.000 questões e *ainda errando?*", size: 112 },
  c2: { t: "Só *questão*", size: 128, fonte: "Assunto que você nunca viu" },
  c3: { t: "Só *teoria*", size: 128, fonte: "Conhece o alvo, não treina o tiro" },
  c4: { t: "O caminho é *no meio*", size: 110 },
  c5: { t: "1. *Mire*", size: 132, fonte: "Leia o comando da questão" },
  c6: { t: "2. *Respire*", size: 126, fonte: "Sempre · somente · exceto" },
  c7: { t: "3. *Dispare*", size: 128, fonte: "E diga por que as outras erram" },
  c8: { t: "4. *Confira*", size: 128, fonte: "Erro sem causa vira erro repetido" },
};

/** Escuridão da cena "só questão": a raia some e sobra um facho fraco no alvo. */
const Escuro: React.FC = () => {
  const fr = useCurrentFrame(), a = f(em("c2", /^escuro/) - 0.5);
  const k = interpolate(fr, [a, a + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 16% at 50% 46%, rgba(14,14,17,.55), rgba(14,14,17,.985) 62%)", opacity: k }} />;
};

/** Mira que fecha no alvo (cena 4) e o disparo (cena 7). */
const Mira: React.FC<{ fecha: number; tiro?: number }> = ({ fecha, tiro }) => {
  const fr = useCurrentFrame();
  const k = interpolate(fr, [f(fecha), f(fecha) + 34], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const d = tiro === undefined ? 0 : Math.max(0, 1 - (fr - f(tiro)) / 9);
  const cx = 540, cy = 860, R = 150 + k * 320, g = 34 + k * 90, op = tiro !== undefined && fr > f(tiro) + 9 ? 0 : 1;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op }}>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.red} strokeWidth={6} opacity={0.95} />
    <circle cx={cx} cy={cy} r={R * 0.62} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={3} />
    {[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([ax, ay], i) => <line key={i} x1={cx + ax * g} y1={cy + ay * g} x2={cx + ax * (R + 70)} y2={cy + ay * (R + 70)} stroke={C.red} strokeWidth={6} />)}
    <circle cx={cx} cy={cy} r={7} fill={C.red} />
    {d > 0 && <circle cx={cx} cy={cy} r={60 + (1 - d) * 300} fill="none" stroke="#fff" strokeWidth={10 * d} opacity={d} />}
  </svg>;
};

const Final: React.FC = () => {
  const fr = useCurrentFrame(), cad = S.c9.ini + 0.2, tres = em("c9", /^3/), bio = em("c9", /^Link/);
  const sc = sp(fr, f(cad), 13, 150), s3 = sp(fr, f(tres), 10, 200), sb = sp(fr, f(bio), 10, 200);
  return <>
    <AbsoluteFill style={{ background: `rgba(14,14,17,${0.35 + 0.35 * s3})` }} />
    <div style={{ position: "absolute", left: 262, top: 290, width: 556, opacity: sc * (1 - s3 * 0.55), transform: `translateY(${(1 - sc) * 160}px) rotate(${-3 + sc}deg) scale(${0.92 + 0.08 * sc})`, borderRadius: 22, overflow: "hidden", border: `4px solid ${C.red}`, boxShadow: "0 30px 90px #000" }}>
      <Img src={staticFile("plataforma/caderno-topo.png")} style={{ width: 556, display: "block" }} />
    </div>
    <div style={{ position: "absolute", left: 60, right: 140, top: 900, opacity: s3, transform: `scale(${0.7 + 0.3 * s3})`, transformOrigin: "0 50%" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 200, lineHeight: 0.9, letterSpacing: -8, color: "#fff", textShadow: "0 8px 40px #000" }}>3 DIAS<br /><span style={{ color: C.red, fontStyle: "italic" }}>GRÁTIS</span></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", marginTop: 14, textShadow: "0 4px 20px #000" }}><span style={{ color: COR.verde }}>✓</span> Sem cartão de crédito</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, color: "#C9C9CF", marginTop: 8, textShadow: "0 2px 12px #000" }}>Uma vez por conta. Depois, plano Gratuito, sem cobrança.</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 80, top: 1590, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${sb})` }}><Selo size={90} /><div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: "12px 32px", borderRadius: 16 }}>LINK NA BIO 👆</div></div>
  </>;
};

/** Emojis que entram com mola na palavra: [emoji, instante, x, y, tamanho]. */
const EMOJIS: Record<string, [string, number, number, number, number?][]> = {
  c1: [["😤", em("c1", /^errando/) - 0.2, 820, 1180]],
  c2: [["🙈", em("c2", /^escuro/), 100, 1180]],
  c3: [["📚", em("c3", /^videoaula/), 820, 620]],
  c4: [["🎯", em("c4", /^base/), 830, 560]],
  c5: [["👀", em("c5", /^comando/), 120, 1230]],
  c6: [["⚠️", em("c6", /^palavra/), 840, 1240]],
  c7: [["💥", em("c7", /^dispare/) + 0.45, 820, 560]],
  c8: [["📒", em("c8", /^motivo/), 90, 600]],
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
  const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("fontes do estande"));
  useEffect(() => { Promise.all([document.fonts.load(`900 100px ${FONT}`, "AÇÃO"), document.fonts.load(`700 60px ${MONO}`, "AÇÃO")]).then(() => { setOk(true); continueRender(h); }).catch((e) => cancelRender(e)); }, [h]);
  return ok;
};
const Palco: React.FC<{ children: React.ReactNode }> = ({ children }) => <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 42, near: 0.3, far: 120 }} gl={{ antialias: true, toneMappingExposure: 1.3 }}>
  <color attach="background" args={["#0E0E11"]} /><fog attach="fog" args={["#0E0E11", 22, 46]} /><LuzesEstande />{children}</ThreeCanvas>;

export const TiroAoAlvo: React.FC = () => {
  const fr = useCurrentFrame(), ok = useFonte();
  const cena = [...TL].reverse().find((c) => fr >= f(c.ini))!.id, T = TITULOS[cena];
  return <AbsoluteFill style={{ background: C.bg }}>
    {ok && <Palco><Camera /><Cenario id={cena} /></Palco>}
    {cena === "c2" && <Escuro />}
    <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.96) 8%, rgba(14,14,17,.8) 24%, transparent 37%, transparent 66%, rgba(14,14,17,.72) 83%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
    {cena === "c4" && <Mira fecha={em("c4", /^caminho/)} />}
    {cena === "c7" && <Mira fecha={S.c7.ini} tiro={em("c7", /^dispare/) + 0.45} />}
    {T && <div style={{ position: "absolute", left: 60, right: 140, top: 225 }}><Titulo t={T.t} size={T.size} at={cena === "c1" ? -20 : f(S[cena].ini)} center={false} />{T.fonte && <Pilula at={S[cena].ini + 0.25}>{T.fonte}</Pilula>}</div>}
    {cena === "c9" && <Final />}
    <Emojis id={cena} />
    <Handle />
    <Legenda N={N} tl={TL} y={1470} />
    {TL.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
    {TL.slice(1).map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={0.26} dur={20} />)}
    <Sfx nome="boom.mp3" at={0} vol={0.4} dur={36} />
    {RAJADA.map((_, i) => <Sfx key={i} nome="tiro.mp3" at={em("c1", /^questões/) + i * (QUADROS_RAJADA / 30)} vol={0.16} dur={9} />)}
    <Sfx nome="mira.mp3" at={em("c4", /^caminho/)} vol={0.3} dur={44} />
    <Sfx nome="pop.mp3" at={em("c5", /^Leia/) - 0.2} vol={0.35} />
    <Sfx nome="bipe.mp3" at={em("c6", /^palavra/)} vol={0.28} dur={26} />
    <Sfx nome="tiro.mp3" at={em("c7", /^dispare/) + 0.45} vol={0.42} dur={18} />
    <Sfx nome="ding.mp3" at={em("c7", /^dispare/) + 0.75} vol={0.35} dur={40} />
    <Sfx nome="carimbo.mp3" at={em("c8", /^motivo/)} vol={0.32} />
    <Sfx nome="impacto.mp3" at={em("c9", /^3/)} vol={0.35} />
    <Sfx nome="pop.mp3" at={em("c9", /^Link/)} vol={0.4} />
    <Trilha arquivo="trilha-tiro.wav" total={TOTAL_TIRO} />
  </AbsoluteFill>;
};

const CamCapa: React.FC = () => { const { camera } = useThree(); camera.position.set(-1.1, 2.6, Z_ALVO + 6.4); camera.lookAt(0, 2.2, Z_ALVO); camera.updateProjectionMatrix(); return null; };
export const CapaTiro: React.FC = () => {
  const ok = useFonte();
  return <AbsoluteFill style={{ background: C.bg }}>
    {ok && <Palco><CamCapa /><Raia /><Suporte p={[0, 0, Z_ALVO + 0.1]} h={3.3} /><Alvo furos={RAJADA} p={[0, 2.2, Z_ALVO]} /></Palco>}
    <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.92) 16%, rgba(14,14,17,.5) 40%, transparent 54%, transparent 70%, rgba(14,14,17,.88) 88%)" }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 300, fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", color: "#fff" }}>
      <div style={{ fontSize: 150, lineHeight: 0.92, letterSpacing: -6 }}>1.000 questões<br /><span style={{ color: C.red, fontStyle: "italic" }}>e ainda errando?</span></div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, textTransform: "none", color: "#fff", background: C.red, display: "inline-block", padding: "10px 24px", borderRadius: 14, marginTop: 26 }}>O problema pode ser a mira</div>
    </div>
    <div style={{ position: "absolute", left: 70, top: 168, fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", display: "flex", alignItems: "center", gap: 14 }}><Selo size={64} />OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div>
  </AbsoluteFill>;
};
