// Pista de atletismo em MAQUETE, no mesmo vocabulario da cidade de src/tres/maquete.tsx.
//
// POR QUE SEM NENHUMA PESSOA: a maquete da cidade funciona porque predio feito de
// caixa de fato parece predio de maquete - o estilo e o assunto combinam. Pessoa
// feita de caixa, nao: le como boneco inacabado. Entao a ideia do video passa por
// OBJETOS - raia, bloco de partida, cancela, cronometro, espelho - e a pessoa fica
// de fora do quadro, que e onde ela nao atrapalha.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, interpolate } from "remotion";
import { Caixa, Cil, COR, mat } from "./maquete";

type V3 = [number, number, number];

export const PISTA = {
  larg: 20,        // comprimento da pista, no eixo X
  fundo: 13,       // profundidade do diorama, no eixo Z
  raias: 6,
  passo: 1.45,     // largura de uma raia
  alturaBase: 1.2,
};

export const raiaZ = (i: number) => (i - (PISTA.raias - 1) / 2) * PISTA.passo;

const geo = (() => {
  const c = new Map<string, THREE.BufferGeometry>();
  return (k: string, f: () => THREE.BufferGeometry) => {
    if (!c.has(k)) c.set(k, f());
    return c.get(k)!;
  };
})();

/** Bloco de partida: a cunha de onde o atleta arranca. */
export const BlocoPartida: React.FC<{ p: V3; destaque?: boolean }> = ({ p, destaque = false }) => (
  <group position={p}>
    <Caixa s={[0.52, 0.06, 0.46]} p={[0, 0.03, 0]} m={mat(destaque ? COR.vermelho : "#8E909C", { metal: 0.3 })} canto={0.02} />
    <Caixa s={[0.3, 0.22, 0.1]} p={[-0.1, 0.14, 0]} r={[0.5, 0, 0]} m={mat(destaque ? COR.vermelho : "#C2C3CC")} canto={0.02} />
    <Caixa s={[0.3, 0.22, 0.1]} p={[0.16, 0.12, 0]} r={[0.42, 0, 0]} m={mat(destaque ? COR.vermelho : "#C2C3CC")} canto={0.02} />
  </group>
);

/** Cancela de prazo: fechada bloqueia a raia, aberta libera. `abre` vai de 0 a 1. */
export const Cancela: React.FC<{ p: V3; abre: number }> = ({ p, abre }) => (
  <group position={p}>
    <Cil r1={0.08} h={1.1} p={[0, 0.55, 0]} m={mat("#6E707C", { metal: 0.5 })} seg={12} />
    <group position={[0, 1.0, 0]} rotation={[0, 0, (abre * Math.PI) / 2.25]}>
      <Caixa s={[2.5, 0.12, 0.12]} p={[1.25, 0, 0]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.35 })} canto={0.04} />
      {[0.5, 1.2, 1.9].map((x) => (
        <Caixa key={x} s={[0.3, 0.125, 0.125]} p={[x, 0, 0]} m={mat(COR.branco)} canto={0.04} />
      ))}
    </group>
  </group>
);

/** Cronometro de pista, deitado sobre a raia. `t` em segundos move o ponteiro. */
export const Cronometro: React.FC<{ p: V3; e?: number; t: number }> = ({ p, e = 1, t }) => (
  <group position={p} scale={e}>
    <Cil r1={1.05} h={0.26} p={[0, 0.13, 0]} r={[0, 0, 0]} m={mat("#17181E", { metal: 0.6, rough: 0.35 })} seg={40} />
    <Cil r1={0.94} h={0.06} p={[0, 0.27, 0]} m={mat("#F4F4F6", { liso: true })} seg={40} />
    <Cil r1={0.16} h={0.3} p={[0, 1.18, 0]} m={mat("#9FA0AA", { metal: 0.7 })} seg={16} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return (
        <Caixa key={i} s={[0.07, 0.03, 0.16]} canto={0.01}
          p={[Math.sin(a) * 0.76, 0.31, Math.cos(a) * 0.76]}
          r={[0, -a, 0]} m={mat(i % 3 === 0 ? COR.vermelho : "#4A4B55")} />
      );
    })}
    {/* ponteiro: uma volta a cada 6 s */}
    <group rotation={[0, -(t / 6) * Math.PI * 2, 0]}>
      <Caixa s={[0.05, 0.035, 0.72]} p={[0, 0.33, 0.3]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.5 })} canto={0.01} />
    </group>
    <Cil r1={0.08} h={0.05} p={[0, 0.35, 0]} m={mat(COR.vermelho)} seg={16} />
  </group>
);

/** Espelho de corpo inteiro em pe sobre a pista, com moldura vermelha. */
export const EspelhoPista: React.FC<{ p: V3; larg?: number; alt?: number; giro?: number }> = ({
  p, larg = 1.5, alt = 2.6, giro = 0,
}) => (
  <group position={p} rotation={[0, giro, 0]}>
    <Caixa s={[larg + 0.12, 0.08, 0.12]} p={[0, alt + 0.04, 0]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.4 })} canto={0.03} />
    <Caixa s={[larg + 0.12, 0.08, 0.12]} p={[0, 0.04, 0]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.4 })} canto={0.03} />
    {[-1, 1].map((s) => (
      <Caixa key={s} s={[0.08, alt, 0.12]} p={[(s * (larg + 0.04)) / 2, alt / 2, 0]} m={mat(COR.vermelho, { em: COR.vermelho, emi: 0.4 })} canto={0.03} />
    ))}
    <mesh position={[0, alt / 2, 0]} material={mat(COR.vidro, { metal: 0.95, rough: 0.08, liso: true })}
      geometry={geo("esp", () => new THREE.PlaneGeometry(1, 1))} scale={[larg, alt, 1]} />
  </group>
);

/** Arquibancada: degraus ao fundo, so para dar escala de estadio. */
const Arquibancada: React.FC<{ z: number; viradaPara: number }> = ({ z, viradaPara }) => (
  <group position={[0, 0, z]}>
    {[0, 1, 2, 3].map((i) => (
      <Caixa key={i} s={[PISTA.larg - 2, 0.34, 0.9]} canto={0.04}
        p={[0, 0.17 + i * 0.34, viradaPara * (0.5 + i * 0.9)]}
        m={mat(i % 2 ? "#2A2B33" : "#23242B")} />
    ))}
  </group>
);

/** Refletor de estadio nos quatro cantos. */
const Refletor: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cil r1={0.1} h={5.2} p={[0, 2.6, 0]} m={mat("#4A4B55", { metal: 0.6 })} seg={10} />
    <Caixa s={[1.5, 0.75, 0.22]} p={[0, 5.3, 0]} m={mat("#2A2B33")} canto={0.04} />
    {[-0.5, 0, 0.5].map((x) => (
      <Caixa key={x} s={[0.4, 0.55, 0.1]} p={[x, 5.3, 0.14]} canto={0.03}
        m={mat(COR.luz, { em: COR.luz, emi: 1.5, liso: true })} />
    ))}
  </group>
);

/**
 * O diorama inteiro: base, piso, raias, blocos de partida, linha de chegada,
 * arquibancadas e refletores. `livre` e a raia em destaque (vermelha).
 */
export const Diorama: React.FC<{ livre?: number; blocos?: boolean }> = ({ livre = 2, blocos = true }) => {
  const { larg, fundo, raias, passo } = PISTA;
  const linhas = useMemo(() => {
    const o: React.ReactNode[] = [];
    for (let i = 0; i <= raias; i++) {
      const z = (i - raias / 2) * passo;
      o.push(
        <mesh key={`r${i}`} position={[0, 0.013, z]} rotation={[-Math.PI / 2, 0, 0]} material={mat(COR.faixa)}>
          <planeGeometry args={[larg - 1.2, 0.045]} />
        </mesh>,
      );
    }
    return o;
  }, [larg, raias, passo]);
  return (
    <group>
      <Caixa s={[larg + 1.6, PISTA.alturaBase, fundo + 1.6]} p={[0, -PISTA.alturaBase / 2, 0]} m={mat(COR.base)} canto={0.35} />
      {/* piso da pista: vermelho escuro, como tartan de verdade */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow
        material={mat("#3A1016", { rough: 0.95 })}>
        <planeGeometry args={[larg, raias * passo + 0.5]} />
      </mesh>
      {/* grama do miolo, so para a pista nao virar um retangulo chapado */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, raias * passo / 2 + 2.6]} receiveShadow
        material={mat("#1E2A22", { rough: 1 })}>
        <planeGeometry args={[larg - 2, 4]} />
      </mesh>
      {linhas}
      {/* raia em destaque */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, raiaZ(livre)]} receiveShadow
        material={mat("#5A121C", { rough: 0.9, em: COR.vermelho, emi: 0.12 })}>
        <planeGeometry args={[larg - 1.2, passo - 0.08]} />
      </mesh>
      {/* linha de chegada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[larg / 2 - 1.4, 0.014, 0]} material={mat(COR.branco)}>
        <planeGeometry args={[0.16, raias * passo]} />
      </mesh>
      {blocos && Array.from({ length: raias }, (_, i) => (
        <BlocoPartida key={i} p={[-larg / 2 + 1.5, 0.015, raiaZ(i)]} destaque={i === livre} />
      ))}
      <Arquibancada z={-raias * passo / 2 - 1.4} viradaPara={-1} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <Refletor key={`${sx}${sz}`} p={[sx * (larg / 2 - 0.8), 0, sz * (fundo / 2 - 0.8)]} />
      )))}
    </group>
  );
};

/** Luz do estadio: chave quente alta, recorte vermelho e preenchimento frio. */
export const LuzPista: React.FC = () => (
  <>
    <hemisphereLight args={["#DDE3F5", "#241A1C", 0.5]} />
    <ambientLight intensity={0.3} />
    <directionalLight position={[14, 20, 12]} intensity={2.6} color="#FFF3E2" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20}
      shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={70}
      shadow-bias={-0.0004} shadow-normalBias={0.03} />
    <directionalLight position={[-16, 8, -12]} intensity={0.85} color="#FF3044" />
    <pointLight position={[0, 6, 8]} intensity={40} distance={30} decay={1.7} color="#FF5566" />
    {/* preenchimento na ponta da largada: sem ele os blocos de partida sumiam no preto */}
    <pointLight position={[-8, 3.4, 4]} intensity={55} distance={22} decay={1.8} color="#FFE6D0" />
  </>
);
