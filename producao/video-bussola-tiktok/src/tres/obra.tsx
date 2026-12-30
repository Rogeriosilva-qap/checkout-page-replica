// Kit 3D "obra" (three.js + @remotion/three), procedural e determinístico por quadro.
// Metáfora do vídeo: a base de estudo é a LAJE; cada concurso é uma PILHA de tijolos (um por matéria).
// Tijolo claro = matéria que a base já cobre. Tijolo vermelho = matéria que falta estudar.
// Os nomes das matérias e os números ficam na camada 2D do Reel, não aqui: em tela de celular,
// texto colado em geometria 3D fica pequeno demais para ler.
import { Contorno } from "./luz";
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Caixa, Cil, COR, mat } from "./maquete";

type V3 = [number, number, number];

export const COR_OBRA = {
  laje: "#C9CAD1",
  lajeTopo: "#E4E4E9",
  tijoloOk: "#F0F0F3",
  tijoloFalta: COR.vermelho,
  ferro: "#6A6B78",
  chao: "#15151A",
  tapume: "#23232B",
};

/** Altura de um tijolo somada ao vão entre eles: passo vertical da pilha. */
export const PASSO_TIJOLO = 0.3;

/**
 * Laje de concreto: a base de estudo.
 * `w` é a largura. Base larga (Polícia Civil) sustenta as duas pilhas; base estreita (Polícia Militar) não.
 */
export const Laje: React.FC<{ w: number; p?: V3; d?: number; e?: number; cor?: string; ferros?: boolean }> = ({
  w,
  p = [0, 0, 0],
  d = 2.4,
  e = 0.42,
  cor = COR_OBRA.laje,
  ferros = true,
}) => {
  const n = Math.max(2, Math.round(w / 0.55));
  return (
    <group position={p}>
      <Caixa s={[w, e, d]} m={mat(cor, { rough: 0.92 })} canto={0.04} />
      <Caixa s={[w * 0.985, 0.05, d * 0.97]} p={[0, e / 2, 0]} m={mat(COR_OBRA.lajeTopo, { rough: 0.95 })} canto={0.02} />
      {/* faixa vermelha na frente da laje: assina a cor do perfil sem precisar de texto */}
      <Caixa s={[w, 0.07, 0.05]} p={[0, -e / 2 + 0.07, d / 2 + 0.01]} m={mat(COR.vermelho)} canto={0.02} />
      {ferros &&
        Array.from({ length: n }, (_, i) => {
          const x = -w / 2 + (w / (n - 1)) * i;
          return <Cil key={i} r1={0.022} h={0.34} p={[x, e / 2 + 0.17, -d / 2 + 0.16]} m={mat(COR_OBRA.ferro, { metal: 0.65, rough: 0.35 })} seg={6} />;
        })}
    </group>
  );
};

/**
 * Pilha de tijolos: um tijolo por matéria do edital.
 * Os `faltam` tijolos do topo saem vermelhos (matéria que a base não cobre).
 * `n` revela a pilha de baixo para cima; `tomba` inclina a parte que ficou sem apoio.
 */
export const Pilha: React.FC<{
  total: number;
  faltam?: number;
  n?: number;
  w?: number;
  p?: V3;
  d?: number;
  tomba?: number;
  semente?: number;
}> = ({ total, faltam = 0, n = total, w = 1.3, p = [0, 0, 0], d = 1.05, tomba = 0, semente = 0 }) => {
  const vis = Math.max(0, Math.min(total, Math.round(n)));
  const base = total - faltam;
  return (
    <group position={p}>
      {Array.from({ length: vis }, (_, i) => {
        const falta = i >= base;
        // Tijolos sem apoio tombam progressivamente, os de cima mais que os de baixo.
        const t = tomba > 0 && falta ? tomba * (0.4 + (i - base) * 0.3) : 0;
        const bal = Math.sin((i + semente) * 2.3) * 0.02;
        return (
          <group key={i} position={[t * 0.9, PASSO_TIJOLO * (i + 0.5), 0]} rotation={[0, bal, -t * 0.5]}>
            <Caixa
              s={[w, PASSO_TIJOLO - 0.05, d]}
              m={mat(falta ? COR_OBRA.tijoloFalta : COR_OBRA.tijoloOk, { rough: 0.86 })}
              canto={0.025}
            />
            {/* vinco de argamassa: dá leitura de tijolo mesmo sem textura */}
            <Caixa s={[w * 0.99, 0.02, d * 0.99]} p={[0, -(PASSO_TIJOLO - 0.05) / 2, 0]} m={mat("#A9AAB4", { rough: 1 })} canto={0.01} />
          </group>
        );
      })}
    </group>
  );
};

/** Andaime de obra ao fundo: dá profundidade e contexto sem roubar a atenção. */
export const Andaime: React.FC<{ p?: V3; w?: number; h?: number; niveis?: number }> = ({ p = [0, 0, 0], w = 4, h = 4.2, niveis = 3 }) => (
  <group position={p}>
    {[-w / 2, w / 2].map((x) => (
      <Cil key={x} r1={0.05} h={h} p={[x, h / 2, 0]} m={mat(COR_OBRA.ferro, { metal: 0.7, rough: 0.32 })} seg={8} />
    ))}
    {[-w / 2, w / 2].map((x) => (
      <Cil key={`b${x}`} r1={0.05} h={h} p={[x, h / 2, -1.1]} m={mat(COR_OBRA.ferro, { metal: 0.7, rough: 0.32 })} seg={8} />
    ))}
    {Array.from({ length: niveis }, (_, i) => {
      const y = (h / niveis) * (i + 1) - 0.3;
      return (
        <group key={i}>
          <Caixa s={[w + 0.1, 0.07, 0.1]} p={[0, y, 0]} m={mat(COR_OBRA.ferro, { metal: 0.6, rough: 0.35 })} canto={0.02} />
          <Caixa s={[w + 0.1, 0.07, 0.1]} p={[0, y, -1.1]} m={mat(COR_OBRA.ferro, { metal: 0.6, rough: 0.35 })} canto={0.02} />
          <Caixa s={[w, 0.06, 1.1]} p={[0, y - 0.06, -0.55]} m={mat("#7A6A52", { rough: 0.95 })} canto={0.01} />
        </group>
      );
    })}
  </group>
);

/** Cone de sinalização. */
export const Cone: React.FC<{ p?: V3; e?: number }> = ({ p = [0, 0, 0], e = 1 }) => (
  <group position={p} scale={e}>
    <Caixa s={[0.4, 0.05, 0.4]} p={[0, 0.025, 0]} m={mat("#D9541F", { rough: 0.8 })} canto={0.02} />
    <Cil r1={0.04} r2={0.17} h={0.44} p={[0, 0.25, 0]} m={mat("#D9541F", { rough: 0.8 })} seg={14} />
    <Cil r1={0.094} r2={0.116} h={0.08} p={[0, 0.27, 0]} m={mat("#F4F4F6", { rough: 0.7 })} seg={14} />
  </group>
);

/** Chão do canteiro, com tapume ao fundo e faixa vermelha do perfil. */
export const Canteiro: React.FC<{ z?: number }> = ({ z = 0 }) => (
  <group position={[0, 0, z]}>
    <Caixa s={[26, 0.3, 26]} p={[0, -0.15, 0]} m={mat(COR_OBRA.chao, { rough: 1 })} canto={0.02} />
    <Caixa s={[26, 0.02, 26]} p={[0, 0.001, 0]} m={mat("#1D1D24", { rough: 1 })} canto={0.01} />
    <Caixa s={[22, 5.6, 0.3]} p={[0, 2.8, -7.4]} m={mat(COR_OBRA.tapume, { rough: 0.9 })} canto={0.03} />
    <Caixa s={[22, 0.16, 0.34]} p={[0, 0.5, -7.38]} m={mat(COR.vermelho)} canto={0.03} />
    {[-7.2, -2.4, 2.4, 7.2].map((x) => (
      <Cil key={x} r1={0.07} h={5.8} p={[x, 2.9, -7.6]} m={mat(COR_OBRA.ferro, { metal: 0.6, rough: 0.4 })} seg={8} />
    ))}
  </group>
);

/** Luzes do canteiro: direcional forte, com dois refletores quentes e um frio ao fundo. */
export const LuzesObra: React.FC = () => (
  <>
    <ambientLight intensity={0.20} />
    <Contorno escala={1.5} forca={2.6} />
    <hemisphereLight args={["#AFC3E0", "#15151A", 0.48]} />
    <directionalLight position={[4, 10, 7]} intensity={1.55} castShadow />
    <pointLight position={[-3.2, 4.4, 3.2]} intensity={42} distance={16} color="#FFF1D6" />
    <pointLight position={[3.4, 3.6, 2.2]} intensity={30} distance={14} color="#FFE2B0" />
    <pointLight position={[0, 4.2, -5.4]} intensity={34} distance={18} color="#CFE0FF" />
  </>
);

/** Poeira de obra: partículas lentas, para a cena não ficar "morta" nos planos parados. */
export const Poeira: React.FC<{ n?: number; p?: V3 }> = ({ n = 26, p = [0, 0, 0] }) => {
  const fr = useCurrentFrame();
  const pts = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const s = Math.sin(i * 127.1) * 43758.5453;
        const a = s - Math.floor(s);
        const s2 = Math.sin(i * 311.7) * 43758.5453;
        const b = s2 - Math.floor(s2);
        return { x: (a - 0.5) * 7, z: (b - 0.5) * 5, y0: a * 3.4, v: 0.004 + b * 0.006, e: 0.018 + a * 0.016 };
      }),
    [n]
  );
  return (
    <group position={p}>
      {pts.map((q, i) => (
        <mesh key={i} position={[q.x + Math.sin(fr * 0.02 + i) * 0.18, (q.y0 + fr * q.v) % 3.6, q.z]} material={mat("#D8D8DE", { em: "#D8D8DE", emi: 0.35, rough: 1 })}>
          <sphereGeometry args={[q.e, 6, 5]} />
        </mesh>
      ))}
    </group>
  );
};
