// Kit 3D "cidade em miniatura" (three.js + @remotion/three), tudo procedural e determinístico por quadro.
// Unidades: quarteirão de 8, rua de 2,6. Praça no centro (0,0), prefeitura ao norte (0,-10.6), base da guarda a leste (10.6,0).
import { Contorno } from "./luz";
import React, { useMemo } from "react";
import * as THREE from "three";
import { mapaNormal, mapaRugosidade } from "./texturas";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useCurrentFrame } from "remotion";

export const COR = { base: "#1D1D23", calcada: "#4A4B55", rua: "#1C1C22", faixa: "#8E8E96", predio: ["#D9D9DE", "#BFC0C8", "#9FA0AA", "#E9E9EC", "#7E7F8A"], vermelho: "#E3192B", branco: "#F4F4F6", vidro: "#1F2430", luz: "#FFE2B0", verde: "#22B35E", folha: "#4E5B52", madeira: "#5A4A42" };
export const PASSO = 10.6;
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Grao procedural compartilhado. Fabrica uma vez so e serve todos os materiais: sem ele
// toda superficie le como plastico liso, que e o que mais denuncia 3D feito as pressas.
// O ruido e deterministico (hash inteiro, nao Math.random), senao cada processo de render
// sorteia um grao diferente e o video pisca.
const GRAO = {
  normal: mapaNormal(512, 26, 1.1, 4, 23, 3, 3),
  rugo: mapaRugosidade(512, 7, 0.78, 1.0, 3, 41, 3, 3),
  escala: new THREE.Vector2(0.32, 0.32),
};

const M = new Map<string, THREE.MeshStandardMaterial>();
/** `liso` desliga o grao: use em vidro, agua e qualquer superficie que deva ficar espelhada. */
export const mat = (color: string, o: { rough?: number; metal?: number; em?: string; emi?: number; liso?: boolean; semTom?: boolean } = {}) => {
  const k = JSON.stringify([color, o]);
  if (!M.has(k)) M.set(k, new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.75, metalness: o.metal ?? 0.05,
    emissive: o.em ?? "#000", emissiveIntensity: o.emi ?? 0,
    ...(o.liso ? {} : { normalMap: GRAO.normal, normalScale: GRAO.escala, roughnessMap: GRAO.rugo }),
    // semTom: tira a peca do mapeamento de tons. O brilho do olho precisa disto:
    // sob AgX/ACES um emissivo forte e comprimido e o realce sai cinza, nao branco.
    ...(o.semTom ? { toneMapped: false } : {}),
  }));
  return M.get(k)!;
};
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { if (!G.has(k)) G.set(k, f()); return G.get(k)!; };

type V3 = [number, number, number];
export const Caixa: React.FC<{ s: V3; p?: V3; r?: V3; m: THREE.Material; canto?: number }> = ({ s, p, r, m, canto = 0.06 }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow geometry={geo(`rb${s}|${canto}`, () => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(canto, ...s.map((x) => x / 2.01))))} />
);
export const Cil: React.FC<{ r1: number; r2?: number; h: number; p?: V3; r?: V3; m: THREE.Material; seg?: number }> = ({ r1, r2 = r1, h, p, r, m, seg = 24 }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow geometry={geo(`c${r1}|${r2}|${h}|${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg))} />
);

/** Placa com texto (textura desenhada em canvas). */
export const Placa: React.FC<{ texto: string; w: number; h: number; p?: V3; r?: V3; bg?: string; cor?: string; px?: number; brilho?: number }> = ({ texto, w, h, p, r, bg = COR.vermelho, cor = "#fff", px = 150, brilho = 0.22 }) => {
  const m = useMemo(() => {
    const c = document.createElement("canvas"); c.width = Math.round(w * 220); c.height = Math.round(h * 220);
    const x = c.getContext("2d")!; x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = cor; x.textAlign = "center"; x.textBaseline = "middle";
    const ls = texto.split("\n"); let t = px;
    const fonte = () => { x.font = `900 ${t}px Inter, sans-serif`; };
    fonte(); while (t > 10 && (Math.max(...ls.map((l) => x.measureText(l).width)) > c.width * 0.9 || ls.length * t * 1.08 > c.height * 0.94)) { t -= 2; fonte(); }
    ls.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (ls.length - 1) / 2) * t * 1.08 + t * 0.04));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#fff", emissiveIntensity: brilho, roughness: 0.6 });
  }, [texto, w, h, bg, cor, px, brilho]);
  return <mesh position={p} rotation={r} material={m}><planeGeometry args={[w, h]} /></mesh>;
};

/** Prédio com janelas (textura única por semente). */
const texJanelas = (seed: number, nx: number, ny: number, cor: string) => {
  const c = document.createElement("canvas"); c.width = nx * 32; c.height = ny * 40; const x = c.getContext("2d")!; const e = document.createElement("canvas"); e.width = c.width; e.height = c.height; const y = e.getContext("2d")!;
  x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); y.fillStyle = "#000"; y.fillRect(0, 0, e.width, e.height);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const on = rnd(seed * 31 + i * 7.3 + j * 3.1) > 0.62; x.fillStyle = on ? "#FFE2B0" : COR.vidro; x.fillRect(i * 32 + 8, j * 40 + 9, 16, 21); if (on) { y.fillStyle = "#FFD493"; y.fillRect(i * 32 + 8, j * 40 + 9, 16, 21); } }
  const a = new THREE.CanvasTexture(c), b = new THREE.CanvasTexture(e); a.colorSpace = b.colorSpace = THREE.SRGBColorSpace; a.anisotropy = b.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: "#fff", emissiveIntensity: 0.9, roughness: 0.8 });
};
const Predio: React.FC<{ x: number; z: number; w: number; d: number; h: number; seed: number }> = ({ x, z, w, d, h, seed }) => {
  const cor = COR.predio[Math.floor(rnd(seed) * COR.predio.length)];
  const ms = useMemo(() => { const a = texJanelas(seed, Math.max(2, Math.round(w * 1.8)), Math.max(2, Math.round(h * 1.5)), cor), b = texJanelas(seed + 5, Math.max(2, Math.round(d * 1.8)), Math.max(2, Math.round(h * 1.5)), cor), t = mat(cor); return [b, b, t, t, a, a]; }, [seed, w, d, h, cor]);
  return <group position={[x, 0.2, z]}>
    <mesh position={[0, h / 2, 0]} material={ms} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
    <Caixa s={[w + 0.12, 0.14, d + 0.12]} p={[0, h, 0]} m={mat("#5B5C66")} />
    {rnd(seed + 2) > 0.5 && <Caixa s={[w * 0.3, 0.4, d * 0.3]} p={[w * 0.15, h + 0.25, 0]} m={mat("#8A8B95")} />}
  </group>;
};

export const Arvore: React.FC<{ p: V3; e?: number }> = ({ p, e = 1 }) => <group position={p} scale={e}><Cil r1={0.07} r2={0.1} h={0.6} p={[0, 0.3, 0]} m={mat(COR.madeira)} seg={8} /><mesh position={[0, 0.95, 0]} castShadow material={mat(COR.folha, { rough: 0.95 })} geometry={geo("ico", () => new THREE.IcosahedronGeometry(0.5, 1))} /></group>;
const Poste: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Cil r1={0.035} h={1.5} p={[0, 0.75, 0]} m={mat("#3A3A44")} seg={8} /><mesh position={[0, 1.52, 0]} material={mat("#fff", { em: COR.luz, emi: 2 })} geometry={geo("lamp", () => new THREE.SphereGeometry(0.1, 12, 8))} /></group>;

/** Prefeitura com escadaria, colunas, frontão e bandeira. */
export const Prefeitura: React.FC<{ p?: V3 }> = ({ p = [0, 0.2, -PASSO] }) => {
  const fr = useCurrentFrame();
  const front = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-2.7, 0); s.lineTo(2.7, 0); s.lineTo(0, 1.05); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }); }, []);
  const b = mat(COR.branco), g = mat("#C9CAD1");
  return <group position={p}>
    <Caixa s={[6.6, 0.3, 5]} p={[0, 0.15, -0.3]} m={g} />
    {[0, 1, 2].map((i) => <Caixa key={i} s={[4.6, 0.12, 0.36]} p={[0, 0.06 + 0.1 * (2 - i), 2.4 + i * 0.3]} m={g} canto={0.02} />)}
    <Caixa s={[6, 2.6, 3.4]} p={[0, 1.6, -0.8]} m={b} />
    {[-2.3, -1.38, -0.46, 0.46, 1.38, 2.3].map((x) => <group key={x}><Cil r1={0.17} r2={0.2} h={2.3} p={[x, 1.5, 1.5]} m={b} /><Caixa s={[0.5, 0.12, 0.5]} p={[x, 0.38, 1.5]} m={g} /><Caixa s={[0.5, 0.12, 0.5]} p={[x, 2.68, 1.5]} m={g} /></group>)}
    <Caixa s={[5.6, 0.3, 1.2]} p={[0, 2.88, 1.4]} m={g} />
    <mesh geometry={front} material={b} position={[0, 3.02, 0.95]} castShadow />
    <Placa texto="PREFEITURA" w={3.4} h={0.46} p={[0, 3.3, 1.87]} bg="#F4F4F6" cor="#15151A" brilho={0.25} />
    <Caixa s={[0.9, 1.6, 0.1]} p={[0, 1.1, 0.92]} m={mat("#3B2A2A")} />
    {[-2, 2].map((x) => <Caixa key={x} s={[0.7, 1.1, 0.08]} p={[x, 1.6, 0.92]} m={mat(COR.vidro, { em: COR.luz, emi: 0.35 })} />)}
    <Cil r1={0.04} h={2.4} p={[0, 5.1, 0.2]} m={mat("#8A8B95", { metal: 0.6, rough: 0.3 })} seg={8} />
    <Caixa s={[1.1, 0.66, 0.03]} p={[0.58, 5.9, 0.2 + Math.sin(fr / 9) * 0.03]} r={[0, Math.sin(fr / 11) * 0.22, 0]} m={mat(COR.branco)} canto={0.01} />
  </group>;
};

export const Base: React.FC<{ p?: V3; placa: string; giro?: number }> = ({ p = [PASSO, 0.2, 0], placa, giro = 0 }) => <group position={p} rotation={[0, -Math.PI / 2, 0]}>
  <Caixa s={[6, 2.3, 3.6]} p={[0, 1.15, -0.9]} m={mat("#33343E")} />
  <Caixa s={[6.2, 0.18, 3.8]} p={[0, 2.35, -0.9]} m={mat("#4A4B57")} />
  <Caixa s={[6.05, 0.22, 3.65]} p={[0, 0.5, -0.9]} m={mat(COR.vermelho)} canto={0.02} />
  {[-2.1, 2.1].map((x) => <Caixa key={x} s={[1.1, 0.8, 0.08]} p={[x, 1.35, 0.92]} m={mat(COR.vidro, { em: COR.luz, emi: 0.6 })} />)}
  <Caixa s={[1.6, 1.6, 0.1]} p={[0, 0.8, 0.93]} m={mat("#15151A", { em: COR.luz, emi: 0.12 })} />
  <group position={[0, 3.05, 0.7]} rotation={[giro, 0, 0]}>
    <Caixa s={[5.4, 1.15, 0.2]} m={mat("#15151A")} />
    <Placa texto={placa} w={5.2} h={0.98} p={[0, 0, 0.11]} />
    <Placa texto="POLÍCIA MUNICIPAL" w={5.2} h={0.98} p={[0, 0, -0.11]} r={[Math.PI, 0, 0]} bg="#F4F4F6" cor="#15151A" />
  </group>
</group>;

/** Viatura branca com faixa vermelha e giroflex. Frente em +x. */
export const Viatura: React.FC<{ p: V3; ry?: number; nome?: string; ligado?: boolean; e?: number }> = ({ p, ry = 0, nome = "GUARDA", ligado = true, e = 1 }) => {
  const fr = useCurrentFrame(); const a = ligado && Math.floor(fr / 5) % 2 === 0;
  const w = mat(COR.branco, { rough: 0.35, metal: 0.15 }), v = mat("#14161D", { rough: 0.15, metal: 0.4 });
  return <group position={p} rotation={[0, ry, 0]} scale={e}>
    <Caixa s={[2.3, 0.44, 1]} p={[0, 0.46, 0]} m={w} canto={0.14} />
    <Caixa s={[1.35, 0.46, 0.9]} p={[-0.12, 0.86, 0]} m={v} canto={0.16} />
    <Caixa s={[1.1, 0.08, 0.86]} p={[-0.12, 1.08, 0]} m={w} canto={0.04} />
    <Caixa s={[2.32, 0.13, 1.02]} p={[0, 0.42, 0]} m={mat(COR.vermelho, { rough: 0.4 })} canto={0.03} />
    {[1, -1].map((s) => <Placa key={s} texto={nome} w={1} h={0.17} p={[-0.05, 0.585, s * 0.507]} r={[0, s > 0 ? 0 : Math.PI, 0]} bg="#F4F4F6" cor="#15151A" brilho={0.2} />)}
    {[-0.72, 0.72].flatMap((x) => [-0.46, 0.46].map((z) => <group key={`${x}${z}`}><Cil r1={0.24} h={0.18} p={[x, 0.24, z]} r={[Math.PI / 2, 0, 0]} m={mat("#0C0C0F")} /><Cil r1={0.12} h={0.2} p={[x, 0.24, z]} r={[Math.PI / 2, 0, 0]} m={mat("#A7A7AD", { metal: 0.7, rough: 0.3 })} seg={12} /></group>))}
    <Caixa s={[0.2, 0.1, 0.36]} p={[-0.12, 1.17, 0.2]} m={mat("#C51626", { em: "#FF2036", emi: a ? 3.5 : 0.3 })} />
    <Caixa s={[0.2, 0.1, 0.36]} p={[-0.12, 1.17, -0.2]} m={mat("#D8D8DE", { em: "#FFFFFF", emi: ligado && !a ? 2.4 : 0.1 })} />
    {[-0.34, 0.34].map((z) => <Caixa key={z} s={[0.05, 0.12, 0.2]} p={[1.14, 0.52, z]} m={mat("#fff", { em: "#FFF2D0", emi: 2 })} />)}
  </group>;
};
const Carro: React.FC<{ p: V3; ry: number; cor: string }> = ({ p, ry, cor }) => <group position={p} rotation={[0, ry, 0]}><Caixa s={[1.9, 0.4, 0.86]} p={[0, 0.42, 0]} m={mat(cor, { rough: 0.35 })} canto={0.14} /><Caixa s={[1, 0.38, 0.76]} p={[-0.1, 0.76, 0]} m={mat("#14161D", { rough: 0.2 })} canto={0.14} />{[-0.6, 0.6].map((x) => <Cil key={x} r1={0.2} h={0.9} p={[x, 0.2, 0]} r={[Math.PI / 2, 0, 0]} m={mat("#0C0C0F")} seg={14} />)}</group>;

const N = 2; // quarteirões de -2 a 2
export const Cidade: React.FC<{ placaBase?: string; carros?: boolean; base?: React.ReactNode }> = ({ placaBase = "GUARDA MUNICIPAL", carros = true, base }) => {
  const fr = useCurrentFrame();
  const L = (2 * N + 1) * PASSO + 2;
  const blocos = useMemo(() => { const o: React.ReactNode[] = [];
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
      const x = i * PASSO, z = j * PASSO, s = (i + 5) * 13 + (j + 5) * 37; const jardim = i === 0 && j >= 1; const esp = (i === 0 && (j === 0 || j === -1)) || (i === 1 && j === 0) || jardim;
      if (jardim) [[-3, -3], [3, -3], [-3, 2.6], [3, 2.6]].forEach(([a, b], q) => o.push(<Arvore key={`j${j}${q}`} p={[x + a * 1.05, 0.2, z + b]} e={0.8} />));
      o.push(<Caixa key={`b${i}${j}`} s={[8, 0.2, 8]} p={[x, 0.1, z]} m={mat(COR.calcada)} canto={0.09} />);
      if (!esp) {
        const baixo = j >= 1 ? 0.42 : 1; // prédios baixos na frente para não tapar a praça
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = s + a * 3 + b * 7.7; const w = 2.3 + rnd(k) * 0.9, d = 2.3 + rnd(k + 1) * 0.9, h = (1.6 + rnd(k + 2) ** 2 * 6.5) * baixo + 0.5;
          if (rnd(k + 9) < 0.14) o.push(<Arvore key={`t${i}${j}${a}${b}`} p={[x - 2 + a * 4, 0.2, z - 2 + b * 4]} e={1.7} />);
          else o.push(<Predio key={`p${i}${j}${a}${b}`} x={x - 1.95 + a * 3.9} z={z - 1.95 + b * 3.9} w={w} d={d} h={h} seed={k} />); }
      }
      [[-3.7, -3.7], [3.7, 3.7]].forEach(([a, b], q) => o.push(<Poste key={`l${i}${j}${q}`} p={[x + a, 0.2, z + b]} />));
    } return o; }, []);
  const faixas = useMemo(() => { const o: React.ReactNode[] = []; const m = mat(COR.faixa);
    for (let r = -N; r < N; r++) { const c = (r + 0.5) * PASSO; for (let t = -L / 2 + 1; t < L / 2; t += 1.7) { if (Math.abs(((t / PASSO + 100.5) % 1) - 0.0) < 0.1) continue; o.push(<mesh key={`h${r}${t}`} position={[t, 0.012, c]} rotation={[-Math.PI / 2, 0, 0]} material={m}><planeGeometry args={[0.8, 0.08]} /></mesh>, <mesh key={`v${r}${t}`} position={[c, 0.012, t]} rotation={[-Math.PI / 2, 0, 0]} material={m}><planeGeometry args={[0.08, 0.8]} /></mesh>); } }
    return o; }, [L]);
  const vai = (v: number, o: number) => ((fr * v + o + 1000 * L) % L) - L / 2;
  return <group>
    <Caixa s={[L, 1.2, L]} p={[0, -0.6, 0]} m={mat(COR.base)} canto={0.4} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={mat(COR.rua, { rough: 0.95 })} receiveShadow><planeGeometry args={[L - 1, L - 1]} /></mesh>
    {faixas}{blocos}
    <Prefeitura />{base ?? <Base placa={placaBase} />}
    {[[-3.4, -3.4], [3.4, -3.4]].map(([x, z], i) => <Arvore key={i} p={[x, 0.2, z]} e={1.15} />)}
    {carros && <><Carro p={[vai(0.06, 5), 0, PASSO / 2 + 0.6]} ry={0} cor="#7E7F8A" /><Carro p={[-vai(0.05, 22), 0, -PASSO / 2 - 0.6]} ry={Math.PI} cor="#D9D9DE" /><Carro p={[-PASSO / 2 + 0.6, 0, -vai(0.055, 30)]} ry={Math.PI / 2} cor="#8E1420" /></>}
  </group>;
};

/** Luz de estúdio noturno: principal com sombra, recorte vermelho e preenchimento frio. */
export const Luzes: React.FC<{ alvo?: V3 }> = ({ alvo = [0, 0, 0] }) => {
  const t = useMemo(() => new THREE.Object3D(), []); t.position.set(...alvo);
  return <><hemisphereLight args={["#DDE3F5", "#2A1D20", 0.55]} /><Contorno escala={6} forca={2.2} /><primitive object={t} />
    <directionalLight position={[alvo[0] + 12, 22, alvo[2] + 14]} target={t} intensity={3.3} color="#FFF3E2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={70} shadow-bias={-0.0004} shadow-normalBias={0.03} />
    <directionalLight position={[alvo[0] - 16, 9, alvo[2] - 14]} intensity={0.9} color="#FF3044" /></>;
};
