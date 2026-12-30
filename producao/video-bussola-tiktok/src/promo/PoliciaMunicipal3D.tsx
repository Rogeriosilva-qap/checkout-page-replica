// Reel 3D "Nem toda GCM vira Polícia Municipal" (EC 142/2026). Cidade em miniatura (src/tres/maquete.tsx).
// Fatos conferidos em 26/12/2026 no texto oficial da Câmara: art. 144, VII e § 8º-A (acreditação; requisitos a–d) e art. 2º da EC 142
// (quadro por concurso público e transformação dos cargos das guardas que já tiverem atendido ao § 8º-A). STF, ADPF 1214 (abr/2026) é anterior à EC.
// Lei federal de padronização: só projetos localizados até 26/12/2026. RECONFERIR antes de republicar.
import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import narrJson from "../data/narracao-policia-municipal.json";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { Base, Caixa, Cidade, Cil, COR, Luzes, mat, PASSO, Placa, Viatura } from "../tres/maquete";
import { f, fim, Handle, Legenda, linhaDoTempo, Narr, Sfx, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const IDS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14"];
const MIN: Record<string, number> = { c8: 6.6, c12: 6, c14: 5.6 };
const TL = linhaDoTempo(IDS.map((id) => ({ id, base: MIN[id] ?? 2 })), N, 0.2, 0.32);
const S = Object.fromEntries(TL.map((c) => [c.id, c])) as Record<string, (typeof TL)[number]>;
export const TOTAL_PM3D = f(fim(TL));
export const timelinePM3D = () => ({ total: fim(TL), scenes: TL.map((c) => ({ id: c.id === "c1" ? "gancho" : c.id === "c14" ? "cta" : c.id, start: c.ini })) });
const em = (id: string, re: RegExp, n = 0) => {
  const w = N.cenas[id].palavras.filter((x) => re.test(x.text))[n];
  if (!w) throw new Error(`palavra não encontrada em ${id}: ${re}`);
  return S[id].fala + w.start;
};
type V3 = [number, number, number];
const sp = (fr: number, at: number, damping = 12, stiffness = 170) => spring({ frame: fr - at, fps: 30, config: { damping, stiffness } });

/** Peça que surge do chão com mola no instante `at` (s). */
const Ap: React.FC<{ at: number; p?: V3; children: React.ReactNode; flutua?: number; gira?: number; cai?: boolean }> = ({ at, p = [0, 0, 0], children, flutua = 0, gira = 0, cai }) => {
  const fr = useCurrentFrame(), a = f(at), s = sp(fr, a, 11, 160);
  if (fr < a) return null;
  return <group position={[p[0], p[1] + Math.sin((fr - a) / 14) * flutua + (cai ? (1 - s) * 5 : 0), p[2]]} rotation={[0, gira ? Math.sin((fr - a) / 26) * gira : 0, 0]} scale={cai ? 1 : Math.max(0.001, s)}>{children}</group>;
};
/** Check verde ou X vermelho em 3D. */
const Marca: React.FC<{ ok: boolean; e?: number; p?: V3 }> = ({ ok, e = 1, p }) => <group scale={e} position={p}>{ok
  ? <><Caixa s={[0.22, 0.62, 0.2]} p={[-0.32, -0.1, 0]} r={[0, 0, 0.8]} m={mat(COR.verde, { em: COR.verde, emi: 0.5 })} /><Caixa s={[0.22, 1.2, 0.2]} p={[0.2, 0.12, 0]} r={[0, 0, -0.65]} m={mat(COR.verde, { em: COR.verde, emi: 0.5 })} /></>
  : <>{[0.785, -0.785].map((r) => <Caixa key={r} s={[0.24, 1.5, 0.2]} r={[0, 0, r]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.5 })} />)}</>}</group>;
const Livro: React.FC<{ titulo: string; cor?: string; txt?: string; w?: number }> = ({ titulo, cor = COR.vermelho, txt = "#fff", w = 2 }) => <group>
  <Caixa s={[w, w * 1.32, 0.12]} p={[0, 0, 0.22]} m={mat(cor)} canto={0.04} /><Caixa s={[w, w * 1.32, 0.12]} p={[0, 0, -0.22]} m={mat(cor)} canto={0.04} />
  <Caixa s={[w - 0.12, w * 1.32 - 0.12, 0.34]} p={[0.03, 0, 0]} m={mat("#F1EEE6")} canto={0.02} /><Caixa s={[0.12, w * 1.32, 0.56]} p={[-w / 2 + 0.03, 0, 0]} m={mat(cor)} canto={0.04} />
  <Placa texto={titulo} w={w * 0.86} h={w * 0.95} p={[0.03, 0.05, 0.285]} bg={cor} cor={txt} px={120} />
</group>;
const Totem: React.FC<{ texto: string; w?: number; h?: number; bg?: string; cor?: string; y?: number }> = ({ texto, w = 2.6, h = 1.1, bg = "#F4F4F6", cor = "#15151A", y = 1.9 }) => <group>
  <Cil r1={0.09} h={y} p={[0, y / 2, 0]} m={mat("#3A3A44", { metal: 0.5, rough: 0.4 })} /><Cil r1={0.5} h={0.12} p={[0, 0.06, 0]} m={mat("#3A3A44")} />
  <Caixa s={[w + 0.14, h + 0.14, 0.2]} p={[0, y + h / 2, 0]} m={mat("#15151A")} /><Placa texto={texto} w={w} h={h} p={[0, y + h / 2, 0.11]} bg={bg} cor={cor} /></group>;

// Páginas REAIS da Ficha Tática "EC nº 142/2026", geradas com o gerador de download da própria plataforma (celular 9:16 e A4).
const PAGS = ["celular-1", "celular-2", "a4-1", "a4-2"] as const;
const pag = (n: string) => staticFile(`plataforma/ec142/${n}.png`);
const TEX: Record<string, THREE.Texture> = {};
const carregarPags = () => Promise.all(PAGS.map((n) => new Promise<void>((ok, no) => { const im = new Image(); im.onload = () => { const x = new THREE.Texture(im); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 16; x.needsUpdate = true; TEX[n] = x; ok(); }; im.onerror = () => no(new Error(`página ${n}`)); im.src = pag(n); })));
const Pagina: React.FC<{ n: (typeof PAGS)[number]; w: number }> = ({ n, w }) => { const h = w * (n.startsWith("a4") ? 1684 / 1191 : 16 / 9); return <group><Caixa s={[w, h, 0.03]} m={mat("#F7F5F0")} canto={0.005} /><mesh position={[0, 0, 0.022]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={TEX[n]} toneMapped={false} fog={false} /></mesh></group>; };
const Telefone: React.FC<{ n?: "celular-1" | "celular-2" }> = ({ n = "celular-1" }) => <group><Caixa s={[1.98, 3.5, 0.16]} m={mat("#3A3A42", { rough: 0.25, metal: 0.5 })} canto={0.08} /><group position={[0, 0, 0.08]}><Pagina n={n} w={1.84} /></group></group>;
const Onibus: React.FC = () => <group>
  <Caixa s={[4.6, 1.5, 1.35]} p={[0, 1.15, 0]} m={mat(COR.branco, { rough: 0.35 })} canto={0.16} /><Caixa s={[4.62, 0.2, 1.37]} p={[0, 0.72, 0]} m={mat(COR.vermelho)} canto={0.04} />
  {[-1.7, -0.95, -0.2, 0.55, 1.3].map((x) => <Caixa key={x} s={[0.62, 0.55, 1.38]} p={[x, 1.42, 0]} m={mat("#2A2C36", { em: COR.luz, emi: 0.45 })} canto={0.05} />)}<Caixa s={[0.1, 0.75, 1.15]} p={[2.28, 1.3, 0]} m={mat("#14161D", { rough: 0.2 })} />
  {[-1.4, 1.4].map((x) => <Cil key={x} r1={0.36} h={1.42} p={[x, 0.36, 0]} r={[Math.PI / 2, 0, 0]} m={mat("#0C0C0F")} />)}{[-0.45, 0.45].map((z) => <Caixa key={z} s={[0.05, 0.14, 0.24]} p={[2.31, 0.75, z]} m={mat("#fff", { em: "#FFF2D0", emi: 2 })} />)}
</group>;
const Hotel: React.FC = () => <group><Caixa s={[3.4, 4, 2.2]} p={[0, 2, -0.6]} m={mat("#D9D9DE")} />
  {[0, 1, 2].flatMap((j) => [-1.1, 0, 1.1].map((x) => <Caixa key={`${j}${x}`} s={[0.62, 0.62, 0.06]} p={[x, 1.55 + j * 0.9, 0.52]} m={mat("#2A2C36", { em: COR.luz, emi: j === 1 && x === 0 ? 1.5 : 0.25 })} />))}
  <Caixa s={[1, 0.95, 0.08]} p={[0, 0.48, 0.52]} m={mat("#3B2A2A")} /><Caixa s={[1.6, 0.12, 0.7]} p={[0, 1.02, 0.8]} m={mat(COR.vermelho)} /><Placa texto="HOTEL" w={2.6} h={0.7} p={[0, 4.4, 0.3]} /></group>;
const Parede: React.FC = () => <group><Caixa s={[6, 4.4, 0.3]} p={[0, 2.2, -0.2]} m={mat("#8C8D98")} /><Caixa s={[6.1, 0.3, 0.42]} p={[0, 0.15, -0.16]} m={mat("#F4F4F6")} />
  {(["a4-1", "a4-2"] as const).map((n, i) => <Ap key={n} at={em("c13", /^colar/) + i * 0.2} p={[i ? 1.42 : -1.42, 2.4, 0]}><group rotation={[0, 0, i ? -0.03 : 0.03]}><Pagina n={n} w={2.6} />{[-1.05, 1.05].map((k) => <Caixa key={k} s={[0.5, 0.18, 0.02]} p={[k, 1.78, 0.05]} r={[0, 0, k * 0.6]} m={mat(COR.vermelho)} canto={0.005} />)}</group></Ap>)}</group>;

const DEG = 1.75, dx = (i: number) => -2.62 + i * DEG, dh = (i: number) => 0.7 + i * 0.75;
const Q = 0.2; // topo da calçada
/** Quatro degraus de requisitos, cada um com a sua peça em cima. */
const Escada: React.FC = () => {
  const fr = useCurrentFrame();
  const ats = [S.c4.ini + 0.05, S.c5.ini + 0.05, S.c6.ini + 0.05, em("c6", /^Quarto/) - 0.1];
  const pega = [em("c4", /^consegue/), em("c5", /^cumprir/), em("c6", /^formação/), em("c6", /^pactuar/)];
  return <group>
    {ats.map((at, i) => { const s = sp(fr, f(at), 14, 120), h = dh(i); if (fr < f(at)) return null; return <group key={i} position={[dx(i), Q - (1 - s) * h * 1.15, 0]}>
      <Caixa s={[DEG - 0.06, h, 2.6]} p={[0, h / 2, 0]} m={mat("#E9E9EC")} /><Caixa s={[DEG - 0.04, 0.12, 2.64]} p={[0, h, 0]} m={mat(COR.vermelho)} canto={0.03} />
      <Placa texto={`${i + 1}`} w={0.62} h={0.55} p={[0, h - 0.4, 1.31]} bg="#E9E9EC" cor={COR.vermelho} brilho={0.3} px={130} /></group>; })}
    <Ap at={pega[0]} p={[dx(0), Q + dh(0) + 0.05, 0]}>
      {[[-0.42, 5], [0, 8], [0.42, 3]].map(([x, n], k) => Array.from({ length: n }).map((_, j) => <Cil key={`${k}${j}`} r1={0.2} h={0.09} p={[x, 0.06 + j * 0.105, 0.55 - k * 0.1]} m={mat(j % 2 ? "#C9CAD1" : "#F4F4F6", { metal: 0.75, rough: 0.28 })} seg={20} />))}
      <Placa texto="RECEITA PRÓPRIA" w={1.5} h={0.4} p={[0, 1.35, 0.2]} />
      <Viatura p={[0, 0.02, -0.6]} e={0.6} nome="GUARDA" />
    </Ap>
    <Ap at={pega[1]} p={[dx(1), Q + dh(1) + 0.05, 0]} gira={0.25}>
      {[0, 1, 2, 3, 4].map((i) => <Caixa key={i} s={[1.1, 0.13, 0.85]} p={[(i % 2) * 0.05, 0.08 + i * 0.15, 0]} r={[0, (i - 2) * 0.09, 0]} m={mat(i % 2 ? "#F4F4F6" : "#C9CAD1")} canto={0.02} />)}
      <Placa texto={"LEI DAS\nGUARDAS"} w={1.2} h={0.62} p={[0, 1.22, 0.1]} bg="#F4F4F6" cor="#15151A" /><Marca ok p={[0.45, 1.75, 0.2]} e={0.5} />
    </Ap>
    <Ap at={pega[2]} p={[dx(2), Q + dh(2) + 0.05, 0]} gira={0.25}>
      <Caixa s={[1.2, 0.2, 0.9]} p={[0, 0.12, 0]} m={mat(COR.vermelho)} /><Caixa s={[1.05, 0.2, 0.8]} p={[0.05, 0.33, 0]} r={[0, 0.2, 0]} m={mat("#F4F4F6")} />
      <Cil r1={0.34} r2={0.38} h={0.3} p={[0, 0.6, 0]} m={mat("#15151A")} /><Caixa s={[1.05, 0.07, 1.05]} p={[0, 0.8, 0]} r={[0, 0.785, 0]} m={mat("#22232B")} canto={0.02} /><Cil r1={0.025} h={0.45} p={[0.55, 0.62, 0.35]} m={mat(COR.vermelho)} seg={8} />
      <Placa texto="FORMAÇÃO" w={1.4} h={0.36} p={[0, 1.25, 0.1]} bg="#F4F4F6" cor="#15151A" />
    </Ap>
    <Ap at={pega[3]} p={[dx(3), Q + dh(3) + 0.05, 0]}>
      <Viatura p={[0, 0.02, 0.45]} e={0.56} nome="MUNICÍPIO" /><Viatura p={[0, 0.02, -0.5]} e={0.56} nome="ESTADO" ry={Math.PI} />
      <Placa texto="INTEGRAÇÃO" w={1.5} h={0.36} p={[0, 1.2, 0.1]} />
    </Ap>
  </group>;
};
const SeloAcred: React.FC = () => { const fr = useCurrentFrame(); return <group rotation={[0, Math.sin((fr - f(S.c7.ini)) / 20) * 0.45, 0]}>
  <Cil r1={1.02} h={0.18} r={[Math.PI / 2, 0, 0]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.15 })} seg={40} />
  {Array.from({ length: 16 }).map((_, i) => <Cil key={i} r1={0.17} h={0.16} r={[Math.PI / 2, 0, 0]} p={[Math.cos(i * Math.PI / 8) * 1.03, Math.sin(i * Math.PI / 8) * 1.03, 0]} m={mat(COR.vermelho)} seg={12} />)}
  <Cil r1={0.84} h={0.22} r={[Math.PI / 2, 0, 0]} m={mat("#F4F4F6")} seg={40} /><Placa texto={"ACREDI-\nTAÇÃO"} w={1.3} h={0.6} p={[0, 0, 0.12]} bg="#F4F4F6" cor="#15151A" /></group>; };

/** Balança da Justiça. */
const Balanca: React.FC<{ incl: number }> = ({ incl }) => { const m = mat("#D3D4DB", { metal: 0.8, rough: 0.25 }); return <group>
  <Cil r1={0.55} r2={0.65} h={0.18} p={[0, 0.09, 0]} m={m} /><Cil r1={0.06} h={2.2} p={[0, 1.2, 0]} m={m} /><group position={[0, 2.2, 0]} rotation={[0, 0, incl]}><Caixa s={[2, 0.08, 0.08]} m={m} canto={0.02} />
    {[-0.95, 0.95].map((x) => <group key={x} position={[x, 0, 0]} rotation={[0, 0, -incl]}>{[-0.18, 0.18].map((k) => <Cil key={k} r1={0.012} h={0.75} p={[k, -0.36, 0]} r={[0, 0, k * 1.4]} m={m} seg={6} />)}<Cil r1={0.4} r2={0.24} h={0.12} p={[0, -0.78, 0]} m={m} /></group>)}</group></group>; };

const Cenario: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const giroBase = () => { // letreiro da base: guarda → polícia → trava no meio do caminho e volta
    const a = f(em("c1", /^Polícia/)) - 4, b = a + 26;
    return interpolate(fr, [a, a + 12, b, b + 6, b + 12, b + 18], [0, Math.PI, Math.PI, Math.PI * 0.35, -0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  };
  const abre = S.c14.ini;
  return <>
    <Cidade base={<Base placa="GUARDA MUNICIPAL" giro={id === "c1" ? giroBase() : 0} />} />
    {id === "c1" && <><Viatura p={[4.3, 0, interpolate(fr, [0, 26], [9, 0.8], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })]} ry={Math.PI / 2} e={1.25} />
      <Ap at={em("c1", /^regra/) - 0.1} p={[2.9, 3.1, 1.8]} cai><group rotation={[0, -1.07, 0]}><Livro titulo={"CONSTI-\nTUIÇÃO"} w={1.5} /></group></Ap></>}
    {id === "c2" && <>
      <Ap at={S.c2.ini} p={[-1.9, Q, 0.2]}><Totem texto={"ABRIL\n2026"} w={2.3} h={1.2} y={0.5} /></Ap>
      <Ap at={em("c2", /^STF/) - 0.1} p={[-1.9, Q, -2.2]}><group scale={1.35}><Balanca incl={0.22 * Math.sin(fr / 13)} /></group></Ap>
      <Ap at={em("c2", /^proibiu/)} p={[-1.9, 2.75, 0.6]}><Placa texto={"NOME POLÍCIA\nMUNICIPAL"} w={2.3} h={0.85} bg="#F4F4F6" cor="#15151A" /><Marca ok={false} p={[1.1, -0.35, 0.2]} e={0.6} /></Ap>
      <Ap at={em("c2", /^dezembro/) - 0.1} p={[1.9, Q, 0.2]}><Totem texto={"DEZEMBRO\n2026"} w={2.3} h={1.2} y={0.5} bg={COR.vermelho} cor="#fff" /></Ap>
      <Ap at={em("c2", /^Constituição/) - 0.1} p={[1.9, 3.85, 0]} cai><Livro titulo={"CONSTI-\nTUIÇÃO"} w={1.9} /></Ap></>}
    {id === "c3" && <>
      <Ap at={S.c3.ini} p={[0, 5.2, 0.4]} flutua={0.06} gira={0.2}><Caixa s={[2.9, 1.7, 0.16]} m={mat("#F4F4F6")} /><Placa texto={"EMENDA\n142"} w={2.7} h={1.5} p={[0, 0, 0.09]} bg="#F4F4F6" cor={COR.vermelho} /></Ap>
      <Ap at={em("c3", /^pode/) - 0.1} p={[-1.55, Q, 1.2]}><Totem texto="PODE" w={2.3} h={1.05} y={1.1} /><Marca ok p={[0.9, 2.5, 0.2]} e={0.65} /></Ap>
      <Ap at={em("c3", /^obrigado/) - 0.35} p={[1.55, Q, 1.2]}><Totem texto="OBRIGADO" w={2.3} h={1.05} y={1.1} bg="#4A4B57" cor="#C9CAD1" /><Marca ok={false} p={[0.95, 2.3, 0.2]} e={0.6} /></Ap></>}
    {["c4", "c5", "c6", "c7"].includes(id) && <Escada />}
    {id === "c7" && <>
      <Ap at={em("c7", /^acreditação/) - 0.15} p={[-1.75, 4.5, 0]} flutua={0.07}><group scale={1.15}><SeloAcred /></group></Ap>
      <Ap at={em("c7", /^lei/) - 0.1} p={[-2.2, Q, 2.6]}><Cil r1={0.62} r2={0.72} h={0.7} p={[0, 0.35, 0]} m={mat("#33343E")} /><Placa texto="LEI FEDERAL?" w={2.1} h={0.5} p={[0, 1.25, 0.3]} /></Ap>
      <Ap at={em("c7", /^projetos/) - 0.25} p={[0.7, Q, 2.7]}>{[0, 1, 2, 3, 4, 5].map((i) => <Caixa key={i} s={[1.5, 0.1, 1.1]} p={[(i % 2) * 0.08, 0.06 + i * 0.13, 0]} r={[0, (i - 2.5) * 0.08, 0]} m={mat(i % 2 ? "#F4F4F6" : "#BFC0C8")} canto={0.02} />)}<Placa texto="PROJETOS" w={1.7} h={0.46} p={[0, 1.15, 0.2]} bg="#F4F4F6" cor="#15151A" /></Ap></>}
    {(id === "c8" || id === "c9") && (() => {
      const r = f(S.c9.ini + 0.1), af = id === "c9" ? sp(fr, r, 14, 260) : 0; const pulso = id === "c8" && fr > f(em("c8", /^automaticamente/) + 0.7) ? 1 + 0.05 * Math.sin(fr / 2.6) : 1;
      const some = id === "c9" ? interpolate(fr, [f(em("c9", /^só/)) - 8, f(em("c9", /^só/)) + 2], [1, 0.001], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
      return some > 0.01 ? <group scale={some}><Ap at={S.c8.ini} p={[0, 3.7, -0.6]}><Caixa s={[5, 2.9, 0.18]} m={mat("#F4F4F6")} /><Placa texto={"Com a EC 142, toda guarda\nvirou Polícia Municipal\nautomaticamente."} w={4.7} h={2.6} p={[0, 0, 0.1]} bg="#F4F4F6" cor="#15151A" px={96} brilho={0.3} /></Ap>
        {[["CERTO", -1.35], ["ERRADO", 1.35]].map(([t, x], i) => <Ap key={t} at={S.c8.ini + 0.3 + i * 0.2} p={[x as number, Q, 1.6]}><group scale={pulso}><Cil r1={1.12} r2={1.2} h={0.4} p={[0, 0.2, 0]} m={mat("#22232B")} seg={36} />
          <group position={[0, 0.62 - (i ? af * 0.22 : 0), 0]} rotation={[0.5, 0, 0]}><Cil r1={1} h={0.4} m={i && id === "c9" ? mat(COR.vermelho, { em: COR.vermelho, emi: 0.3 }) : mat("#E9E9EC")} seg={36} /><Placa texto={t as string} w={1.6} h={0.5} p={[0, 0.21, 0]} r={[-Math.PI / 2, 0, 0]} bg={i && id === "c9" ? COR.vermelho : "#E9E9EC"} cor={i && id === "c9" ? "#fff" : "#15151A"} brilho={0.3} /></group></group>
          {i === 1 && id === "c9" && <Marca ok p={[0.6, 1.7, 0.2]} e={0.9 * af} />}</Ap>)}</group> : null; })()}
    {id === "c9" && <>
      <Ap at={em("c9", /^só/)} p={[-1.75, Q, 0.4]}><Totem texto={"GUARDA QUE\nCUMPRIU OS\nREQUISITOS"} w={2.7} h={1.5} y={2.3} /><Viatura p={[0, 0, 0.9]} e={0.95} /></Ap>
      <Ap at={em("c9", /^concurso/) - 0.4} p={[1.75, Q, 0.4]}><Totem texto={"CONCURSO\nPÚBLICO"} w={2.7} h={1.5} y={2.3} bg={COR.vermelho} cor="#fff" /><Caixa s={[1.4, 0.1, 1]} p={[0, 0.72, 1]} m={mat(COR.madeira)} />{[-0.6, 0.6].map((x) => <Caixa key={x} s={[0.08, 0.7, 0.8]} p={[x, 0.36, 1]} m={mat("#3A3A44")} />)}<Caixa s={[0.6, 0.03, 0.8]} p={[0, 0.79, 1]} m={mat("#F4F4F6")} canto={0.01} /></Ap></>}
    {id === "c10" && <Viatura p={[interpolate(fr, [f(S.c10.ini), f(S.c10.ini + S.c10.dur)], [-3.6, 3]), 0, PASSO / 2 - 0.65]} e={1.45} />}
    {id === "c11" && <>
      <Ap at={S.c11.ini} p={[0, 0, 0]}>{(() => { const a = f(em("c11", /^Material/)), t = sp(fr, a, 14, 120); return <><group position={[-1.5, 2.3 - t * 0.95, 0.4]} rotation={[-t * 1.1, 0.25, t * 0.35]}><Livro titulo={"MATERIAL\nANTIGO"} cor="#55565F" txt="#A7A7AD" w={2.1} /></group>
        <group position={[1.4, 2.5 + Math.sin(fr / 14) * 0.06, 0.6]} rotation={[0, -0.25, 0]}><Livro titulo={"ATUALI-\nZADO\nEC 142"} w={2.3} />{t > 0.5 && <Marca ok p={[0.8, 1.5, 0.5]} e={0.8} />}</group></>; })()}</Ap></>}
    {id === "c13" && (() => { const t = fr / 30, h = em("c13", /^hotel/) - 0.25, w = em("c13", /^imprimir/) - 0.3; return <>
      {t < h && <><group position={[interpolate(t, [S.c13.ini, h], [-4, 1.2]), 0, -PASSO / 2 + 0.75]} scale={1.3}><Onibus /></group><Ap at={em("c13", /^revisar/)} p={[1.75, 2.3, 2]} flutua={0.08} gira={0.22}><Telefone /></Ap></>}
      {t >= h && t < w && <><Ap at={h} p={[-1.4, Q, 0]}><Hotel /></Ap><Ap at={h + 0.2} p={[1.95, 2.3, 1.8]} flutua={0.08} gira={0.22}><Telefone n="celular-2" /></Ap></>}
      {t >= w && <Ap at={w} p={[0, Q, 0]}><Parede /></Ap>}</>; })()}
    {id === "c14" && <Viatura p={[5.9, 0, interpolate(fr, [f(abre), f(abre + 8)], [8, -9])]} ry={Math.PI / 2} />}
  </>;
};

// Câmera: [posição inicial, alvo inicial, posição final, alvo final] por cena.
const CAM: Record<string, [V3, V3, V3, V3]> = {
  c1: [[-4.6, 5.4, 6.8], [8.6, 2.5, 0.4], [-4, 4.8, 5.8], [8.4, 2.5, 0.1]],
  c2: [[-2.4, 6, 20], [0, 3.1, 0], [2, 5.6, 19], [0, 3.1, 0]],
  c3: [[1.2, 5.6, 20], [0, 3.5, 0], [-1.4, 5.2, 18.6], [0, 3.4, 0]],
  c4: [[-4.5, 4.6, 10.6], [-2.4, 1.9, 0], [-2.2, 4, 9.4], [-2.5, 1.9, 0]],
  c5: [[-2.4, 4.8, 10.4], [-0.9, 2.5, 0], [-0.2, 4.6, 9.8], [-0.85, 2.5, 0]],
  c6: [[-0.2, 5.2, 11], [0.9, 3.1, 0], [3, 5.6, 11.6], [1.75, 3.5, 0]],
  c7: [[2.4, 7, 21.5], [0, 3.5, 0], [-1.8, 6.4, 20], [0, 2.75, 0.4]],
  c8: [[-1.4, 5.6, 18.6], [0, 2.9, 0], [1, 5.2, 17.4], [0, 2.8, 0]],
  c9: [[1.4, 5.2, 18], [0, 2.8, 0], [-1, 5, 18.8], [0, 2.7, 0]],
  c10: [[-1.6, 4.2, 15.6], [-1.6, 1.9, 4], [1.8, 4.4, 16.4], [1.6, 2, 4]],
  c11: [[-1.2, 4.8, 17.4], [0, 2.7, 0], [1, 4.6, 16.4], [0, 2.6, 0]],
  c12: [[-1.2, 4.8, 17], [0, 2.9, 0], [1, 4.6, 15.6], [0, 2.9, 0]],
  c13: [[-1.2, 5, 18.6], [0, 2.9, 0.5], [1, 4.8, 17.4], [0, 2.9, 0]],
  c14: [[6, 15, 24], [0, 0, 0], [15, 25, 27], [0, -3, 0]],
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

const Pilula: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties }> = ({ children, at, style }) => { const s = sp(useCurrentFrame(), f(at)); return <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#fff", background: "rgba(22,22,27,.92)", border: `2px solid ${C.red}`, borderRadius: 12, padding: "8px 18px", opacity: s, transform: `translateY(${(1 - s) * 20}px)`, marginTop: 18, ...style }}>{children}</div>; };
const TITULOS: Record<string, { t: string; size?: number; fonte?: string }> = {
  c1: { t: "*Nem toda* GCM vira Polícia Municipal", size: 112 },
  c2: { t: "A regra *mudou*", size: 122, fonte: "STF: ADPF 1214 · antes da emenda" },
  c3: { t: "Pode. *Não é obrigado.*", size: 112, fonte: "EC 142/2026 · art. 144, § 8º-A" },
  c4: { t: "Conseguir *manter*", size: 116, fonte: "Requisito 1 · § 8º-A, II, a" },
  c5: { t: "Cumprir a *lei das guardas*", size: 108, fonte: "Requisito 2 · § 8º-A, II, b" },
  c6: { t: "Formar e *integrar*", size: 116, fonte: "Requisitos 3 e 4 · § 8º-A, II, c e d" },
  c7: { t: "E ser *acreditada*", size: 116, fonte: "§ 8º-A, I · consulta: 26/12/2026" },
  c8: { t: "Certo ou *errado?*", size: 124, fonte: "Questão de treino" },
  c9: { t: "Gabarito: *errado*", size: 116, fonte: "EC 142/2026, art. 2º" },
  c10: { t: "A guarda *continua*", size: 116, fonte: "STF: ADPF 995" },
  c11: { t: "Seu material *já mudou?*", size: 112 },
  c12: { t: "Ficha *Tática*", size: 124, fonte: "Página real da plataforma" },
  c13: { t: "Revise *onde estiver*", size: 112, fonte: "PDF para celular e A4 para imprimir" },
};
const Final: React.FC = () => {
  const fr = useCurrentFrame(), tres = em("c14", /^3 dias/), bio = em("c14", /^Link/), s3 = sp(fr, f(tres), 10, 200), sb = sp(fr, f(bio), 10, 200);
  return <>
    <AbsoluteFill style={{ background: "rgba(14,14,17,.45)" }} />
    <div style={{ position: "absolute", left: 60, right: 140, top: 420, opacity: s3, transform: `scale(${0.7 + 0.3 * s3})`, transformOrigin: "0 50%" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 220, lineHeight: 0.9, letterSpacing: -8, color: "#fff", textShadow: "0 8px 40px #000" }}>3 DIAS<br /><span style={{ color: C.red, fontStyle: "italic" }}>GRÁTIS</span></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff", marginTop: 14, textShadow: "0 4px 20px #000" }}><span style={{ color: COR.verde }}>✓</span> Sem cartão de crédito</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, color: "#C9C9CF", marginTop: 8, textShadow: "0 2px 12px #000" }}>Uma vez por conta. Depois, plano Gratuito, sem cobrança.</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 80, top: 1130, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${sb})` }}><Selo size={90} /><div style={{ background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: "12px 32px", borderRadius: 16 }}>LINK NA BIO 👆</div></div>
  </>;
};

/** c12: a ficha real em destaque. Capa com o título circulado; depois, o card "Guarda vira polícia?" da página 3. */
const FichaReal: React.FC = () => {
  const fr = useCurrentFrame(), a = f(S.c12.ini), e = f(em("c12", /^Emenda/) - 0.05), v = f(S.c12.ini + 3.95), s = sp(fr, a + 2, 14, 120), m = interpolate(fr, [e, e + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }), q = sp(fr, v, 14, 130), W = 860;
  const moldura: React.CSSProperties = { position: "absolute", left: 70, width: W, overflow: "hidden", borderRadius: 26, border: `5px solid ${C.red}`, boxShadow: "0 30px 90px #000, 0 0 70px rgba(227,25,43,.45)" };
  return <><AbsoluteFill style={{ background: "rgba(14,14,17,.5)" }} /><AbsoluteFill style={{ perspective: 1600 }}>
    <div style={{ ...moldura, top: 480, height: 915, opacity: s * (1 - q), transform: `translateY(${(1 - s) * 500}px) translateX(${-q * 500}px) rotateY(${(1 - s) * 30 - 3 + (fr - a) * 0.03}deg) scale(${1 + (fr - a) * 0.0004})` }}>
      <Img src={pag("celular-1")} style={{ width: W, display: "block" }} />
      <svg width={W} height={915} style={{ position: "absolute", inset: 0 }}><rect x={20} y={278} width={800} height={208} rx={24} fill="none" stroke={C.red} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - m} opacity={m > 0 ? 1 : 0} /></svg>
    </div>
    {fr >= v && <div style={{ ...moldura, top: 640, height: 516, opacity: q, transform: `translateX(${(1 - q) * 600}px) rotateY(${(1 - q) * -30 + 2}deg) scale(${1 + (fr - v) * 0.0006})` }}><Img src={pag("celular-3")} style={{ width: W, display: "block", marginTop: -500 }} /></div>}
  </AbsoluteFill></>;
};

/** Emojis que entram com mola na palavra: [emoji, instante, x, y, tamanho]. */
const EMOJIS: Record<string, [string, number, number, number, number?][]> = {
  c1: [["👮", 0.1, 800, 560], ["🤔", em("c1", /^vira/), 800, 1270]],
  c2: [["⚖️", em("c2", /^STF/), 100, 560], ["😮", em("c2", /^mudou/), 800, 560]],
  c3: [["👍", em("c3", /^pode/), 90, 1230], ["🙅", em("c3", /^obrigado/) - 0.2, 820, 1230]],
  c4: [["💰", em("c4", /^receita/) - 0.2, 780, 1180]],
  c5: [["📚", em("c5", /^cumprir/), 790, 620]],
  c6: [["🎓", em("c6", /^formação/), 90, 620], ["🤝", em("c6", /^pactuar/), 800, 620]],
  c7: [["🏅", em("c7", /^acreditação/), 820, 580], ["🧐", em("c7", /^projetos/) - 0.4, 820, 1230]],
  c8: [["🤔", S.c8.ini + 0.2, 830, 520], ["⏰", em("c8", /^automaticamente/) + 0.75, 850, 1070]],
  c9: [["❌", S.c9.ini + 0.15, 830, 560], ["📝", em("c9", /^concurso/) - 0.3, 90, 560]],
  c10: [["💪", S.c10.ini + 0.3, 830, 580]],
  c11: [["😱", em("c11", /^Material/), 90, 1240], ["✅", em("c11", /^acompanhe/), 820, 1240]],
  c12: [["👀", S.c12.ini + 0.3, 840, 400], ["🎯", S.c12.ini + 4.3, 840, 560]],
  c13: [["🚌", em("c13", /^ônibus/) - 0.1, 90, 640], ["🏨", em("c13", /^hotel/) - 0.1, 740, 600], ["🖨️", em("c13", /^imprimir/) - 0.1, 420, 575]],
  c14: [["🎁", em("c14", /^3 dias/) + 0.3, 800, 560, 170]],
};
const Emojis: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame(), l = (EMOJIS[id] ?? []).filter((e) => fr >= f(e[1])), v = id === "c13" || id === "c12" ? l.slice(-1) : l;
  return <>{v.map(([e, at, x, y, t = 130]) => { const k = fr - f(at), s = sp(fr, f(at), 9, 190); return <div key={e} style={{ position: "absolute", left: x, top: y, fontSize: t, lineHeight: 1, transform: `translateY(${Math.sin(k / 11) * 8}px) rotate(${Math.sin(k / (e === "⏰" ? 1.6 : 9)) * (e === "⏰" ? 6 : 8)}deg) scale(${s})`, filter: "drop-shadow(0 10px 22px rgba(0,0,0,.7))" }}>{e}</div>; })}</>;
};

/** Espera a Inter carregar antes de desenhar as placas (textura em canvas não se atualiza sozinha). */
const useFonte = () => {
  const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("fonte das placas 3D"));
  useEffect(() => { Promise.all([document.fonts.load("900 100px Inter", "AÇÃO"), carregarPags()]).then(() => { setOk(true); continueRender(h); }).catch((e) => cancelRender(e)); }, [h]);
  return ok;
};
const Palco: React.FC<{ children: React.ReactNode }> = ({ children }) => <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 42, near: 0.4, far: 160 }} gl={{ antialias: true, toneMappingExposure: 1.3 }}>
  <color attach="background" args={["#0E0E11"]} /><fog attach="fog" args={["#0E0E11", 26, 70]} /><ambientLight intensity={0.25} /><Luzes />{children}</ThreeCanvas>;

export const PoliciaMunicipal3D: React.FC = () => {
  const fr = useCurrentFrame(), ok = useFonte();
  const cena = [...TL].reverse().find((c) => fr >= f(c.ini))!.id, T = TITULOS[cena];
  const conta = f(em("c8", /^automaticamente/) + 0.75), rest = 1 - (fr - conta) / Math.max(1, f(S.c9.ini) - conta);
  return <AbsoluteFill style={{ background: C.bg }}>
    {ok && <Palco><Camera /><Cenario id={cena} /></Palco>}
    <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.96) 8%, rgba(14,14,17,.8) 24%, transparent 37%, transparent 68%, rgba(14,14,17,.7) 84%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
    {cena === "c12" && <FichaReal />}
    {T && <div style={{ position: "absolute", left: 60, right: 140, top: 225 }}><Titulo t={T.t} size={T.size} at={cena === "c1" ? -20 : f(S[cena].ini)} center={false} />{T.fonte && <Pilula at={S[cena].ini + 0.25}>{T.fonte}</Pilula>}</div>}
    {cena === "c8" && fr >= conta && <div style={{ position: "absolute", left: 60, width: 880, top: 1460, height: 24, borderRadius: 11, background: "rgba(255,255,255,.18)", overflow: "hidden" }}><div style={{ width: `${Math.max(0, rest) * 100}%`, height: "100%", background: C.red }} /></div>}
    {cena === "c14" && <Final />}
    <Emojis id={cena} />
    <Handle />
    <Legenda N={N} tl={TL} y={1470} />
    {TL.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
    {TL.slice(1).map((c) => <Sfx key={c.id} nome="whoosh.mp3" at={c.ini - 0.08} vol={0.26} dur={20} />)}
    <Sfx nome="boom.mp3" at={0} vol={0.45} dur={36} />
    <Sfx nome="impacto.mp3" at={em("c1", /^regra/)} vol={0.4} />
    <Sfx nome="carimbo.mp3" at={em("c2", /^proibiu/)} vol={0.4} />
    <Sfx nome="impacto.mp3" at={em("c2", /^Constituição/)} vol={0.35} />
    <Sfx nome="ding.mp3" at={em("c3", /^pode/)} vol={0.3} dur={36} />
    <Sfx nome="erro.mp3" at={em("c3", /^obrigado/) - 0.2} vol={0.22} />
    {[em("c4", /^consegue/), em("c5", /^cumprir/), em("c6", /^formação/), em("c6", /^pactuar/)].map((t, i) => <Sfx key={i} nome="pop.mp3" at={t} vol={0.4} />)}
    <Sfx nome="carimbo.mp3" at={em("c7", /^acreditação/)} vol={0.35} />
    <Sfx nome="relogio.wav" at={em("c8", /^automaticamente/) + 0.75} vol={0.3} dur={Math.max(10, f(S.c9.ini) - conta)} />
    <Sfx nome="ding.mp3" at={S.c9.ini + 0.15} vol={0.4} dur={40} />
    <Sfx nome="sirene.mp3" at={S.c10.ini} vol={0.1} dur={f(S.c10.dur)} />
    <Sfx nome="impacto.mp3" at={em("c14", /^3 dias/)} vol={0.35} />
    <Sfx nome="ding.mp3" at={em("c12", /^Emenda/)} vol={0.3} dur={36} />
    {[/^revisar/, /^hotel/, /^colar/].map((x, i) => <Sfx key={i} nome="pop.mp3" at={em("c13", x) - 0.1} vol={0.35} />)}
    <Sfx nome="pop.mp3" at={em("c14", /^Link/)} vol={0.4} />
    <Trilha arquivo="trilha-policia-municipal.wav" total={TOTAL_PM3D} />
  </AbsoluteFill>;
};

const CamCapa: React.FC = () => { const { camera } = useThree(); camera.position.set(-6.4, 6.2, 8.6); camera.lookAt(7.6, 4.1, 0.2); camera.updateProjectionMatrix(); return null; };
export const CapaPM3D: React.FC = () => { const ok = useFonte(); return <AbsoluteFill style={{ background: C.bg }}>
  {ok && <Palco><CamCapa /><Cidade base={<Base placa="GUARDA MUNICIPAL" giro={0} />} carros={false} /><Viatura p={[4, 0, 1]} ry={Math.PI / 2} e={1.5} /></Palco>}
  <AbsoluteFill style={{ background: "linear-gradient(rgba(14,14,17,.9) 18%, rgba(14,14,17,.45) 42%, transparent 55%, transparent 72%, rgba(14,14,17,.85) 88%)" }} />
  <div style={{ position: "absolute", left: 70, right: 70, top: 300, fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", color: "#fff" }}>
    <div style={{ fontSize: 142, lineHeight: 0.92, letterSpacing: -6 }}><span style={{ color: C.red, fontStyle: "italic" }}>Nem toda</span> GCM vira Polícia Municipal</div>
    <div style={{ display: "inline-block", marginTop: 34, fontSize: 44, background: C.red, padding: "12px 26px", borderRadius: 14, textTransform: "none" }}>O que a Constituição exige agora</div></div>
  <div style={{ position: "absolute", left: 70, top: 205, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}><Selo size={70} /><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: "#fff" }}>OPERAÇÃO <span style={{ color: C.red }}>APROVAÇÃO</span></div></div>
</AbsoluteFill>; };
