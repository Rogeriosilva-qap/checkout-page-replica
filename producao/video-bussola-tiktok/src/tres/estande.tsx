// Kit 3D "estande de tiro" (three.js + @remotion/three), procedural e determinístico por quadro.
// A raia corre em -z: o alvo fica no fundo (z = -Z_ALVO) e a câmera na posição de tiro.
import { Contorno } from "./luz";
import React, { useMemo } from "react";
import * as THREE from "three";
import { Caixa, Cil, COR, mat } from "./maquete";

type V3 = [number, number, number];
export const Z_ALVO = -9;

/** Furo de bala no papel: posição em fração do raio (-1..1) a partir do centro. */
export type Furo = [number, number];

/**
 * Alvo de papel desenhado em canvas: anéis, mosca vermelha e os furos pedidos.
 * `n` recorta a lista (os furos aparecem um a um sem recriar a textura inteira a cada quadro).
 */
export const Alvo: React.FC<{ furos?: Furo[]; n?: number; w?: number; p?: V3; r?: V3 }> = ({ furos = [], n = furos.length, w = 3.6, p, r }) => {
  const vis = furos.slice(0, Math.max(0, Math.round(n)));
  const m = useMemo(() => {
    const S = 1024, c = document.createElement("canvas");
    c.width = c.height = S;
    const x = c.getContext("2d")!, R = S / 2;
    x.fillStyle = "#EDEDF0"; x.fillRect(0, 0, S, S);
    // Anéis: do maior ao menor; os dois centrais são vermelhos (mosca).
    const aneis: [number, string][] = [[0.96, "#EDEDF0"], [0.82, "#D5D5DC"], [0.68, "#EDEDF0"], [0.54, "#2A2A32"], [0.42, "#EDEDF0"], [0.3, "#2A2A32"], [0.19, COR.vermelho], [0.08, "#9E0F1C"]];
    for (const [f, cor] of aneis) { x.beginPath(); x.arc(R, R, R * f, 0, Math.PI * 2); x.fillStyle = cor; x.fill(); x.lineWidth = 3; x.strokeStyle = "rgba(20,20,26,.35)"; x.stroke(); }
    x.strokeStyle = "rgba(20,20,26,.3)"; x.lineWidth = 2;
    for (const [a, b] of [[0, 1], [1, 0]] as const) { x.beginPath(); x.moveTo(R - a * R * 0.98, R - b * R * 0.98); x.lineTo(R + a * R * 0.98, R + b * R * 0.98); x.stroke(); }
    for (const [fx, fy] of vis) {
      const px = R + fx * R * 0.93, py = R - fy * R * 0.93, rr = S * 0.018;
      x.beginPath(); x.arc(px, py, rr * 1.5, 0, Math.PI * 2); x.fillStyle = "rgba(0,0,0,.22)"; x.fill();
      x.beginPath(); x.arc(px, py, rr, 0, Math.PI * 2); x.fillStyle = "#0B0B0E"; x.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  }, [vis.map((f) => f.join()).join("|")]);
  return <group position={p} rotation={r}>
    <Caixa s={[w * 1.12, w * 1.12, 0.06]} p={[0, 0, -0.04]} m={mat("#3A3A44")} canto={0.02} />
    <mesh material={m}><planeGeometry args={[w, w]} /></mesh>
  </group>;
};

/** Suporte do alvo: dois cabos e um trilho no teto. */
export const Suporte: React.FC<{ p?: V3; h?: number }> = ({ p = [0, 0, 0], h = 3 }) => <group position={p}>
  {[-1.3, 1.3].map((x) => <Cil key={x} r1={0.035} h={h} p={[x, h / 2, 0]} m={mat("#6A6B78", { metal: 0.7, rough: 0.3 })} seg={8} />)}
  <Caixa s={[4.6, 0.16, 0.5]} p={[0, h + 0.08, 0]} m={mat("#2A2A32")} />
</group>;

/** Raia: chão, divisórias laterais, fundo e bancada da posição de tiro. */
export const Raia: React.FC = () => <group>
  <Caixa s={[9, 0.3, 30]} p={[0, -0.15, Z_ALVO + 12]} m={mat("#1A1A20")} canto={0.02} />
  {[-3.5, 3.5].map((x) => <Caixa key={x} s={[0.3, 4.2, 26]} p={[x, 2.1, Z_ALVO + 11]} m={mat("#23232B")} canto={0.04} />)}
  <Caixa s={[9, 7, 0.4]} p={[0, 3.5, Z_ALVO - 0.9]} m={mat("#191921")} />
  <Caixa s={[9, 0.5, 0.4]} p={[0, 0.1, Z_ALVO - 0.5]} m={mat(COR.vermelho)} canto={0.03} />
  {[0, 1, 2, 3].map((i) => <group key={i} position={[0, 4.3, Z_ALVO + 2 + i * 5.2]}>
    <Caixa s={[2.4, 0.18, 0.5]} m={mat("#2A2A32")} canto={0.03} />
    <Caixa s={[2.1, 0.07, 0.34]} p={[0, -0.12, 0]} m={mat("#FFF", { em: "#FFF1D6", emi: 2.4 })} canto={0.02} />
  </group>)}
  <Caixa s={[5.4, 0.22, 1.5]} p={[0, 1.1, Z_ALVO + 20.4]} m={mat("#2E2E38")} canto={0.04} />
  {[-2.3, 2.3].map((x) => <Caixa key={x} s={[0.3, 1.1, 1.2]} p={[x, 0.55, Z_ALVO + 20.4]} m={mat("#23232B")} />)}
</group>;

export const LuzesEstande: React.FC = () => <>
  <ambientLight intensity={0.22} />
  <Contorno escala={1.6} forca={2.6} />
  <hemisphereLight args={["#AFC3E0", "#15151A", 0.5]} />
  <directionalLight position={[3, 9, 6]} intensity={1.5} castShadow />
  <pointLight position={[0, 4, Z_ALVO + 2.4]} intensity={55} distance={18} color="#FFF1D6" />
  <pointLight position={[0, 3, Z_ALVO + 12]} intensity={40} distance={20} color="#CFE0FF" />
</>;

/** Pilha de livros (teoria). */
export const Livros: React.FC<{ p?: V3; n?: number }> = ({ p = [0, 0, 0], n = 5 }) => <group position={p}>
  {Array.from({ length: n }, (_, i) => {
    const cor = [COR.vermelho, "#2E2E38", "#D5D5DC", "#9E0F1C", "#3A3A44"][i % 5];
    return <group key={i} position={[Math.sin(i * 2.1) * 0.12, 0.16 + i * 0.3, Math.cos(i * 1.7) * 0.1]} rotation={[0, Math.sin(i * 3.3) * 0.18, 0]}>
      <Caixa s={[1.9, 0.28, 1.35]} m={mat(cor)} canto={0.03} />
      <Caixa s={[1.75, 0.3, 1.2]} p={[0.06, 0, 0]} m={mat("#F4F2EC")} canto={0.01} />
      <Caixa s={[1.9, 0.29, 0.1]} p={[-0.9, 0, 0]} m={mat(cor)} canto={0.02} />
    </group>;
  })}
</group>;

/** Caderno aberto com linhas e uma marca vermelha (o erro anotado). */
export const Caderno: React.FC<{ p?: V3; r?: V3; e?: number }> = ({ p = [0, 0, 0], r, e = 1 }) => <group position={p} rotation={r} scale={e}>
  <Caixa s={[3.4, 0.14, 2.4]} m={mat("#2A2A32")} canto={0.03} />
  {[-0.85, 0.85].map((x) => <Caixa key={x} s={[1.62, 0.08, 2.24]} p={[x, 0.1, 0]} m={mat("#F7F5F0")} canto={0.01} />)}
  <Caixa s={[0.1, 0.17, 2.3]} m={mat(COR.vermelho)} canto={0.02} />
  {[0, 1, 2, 3, 4].map((i) => <React.Fragment key={i}>
    <Caixa s={[1.2, 0.02, 0.055]} p={[-0.85, 0.15, -0.76 + i * 0.38]} m={mat("#A7A7AD")} canto={0.005} />
    <Caixa s={[i === 1 ? 0.95 : 1.2, 0.02, 0.055]} p={[0.85 - (i === 1 ? 0.12 : 0), 0.15, -0.76 + i * 0.38]} m={mat(i === 1 ? COR.vermelho : "#A7A7AD")} canto={0.005} />
  </React.Fragment>)}
</group>;
