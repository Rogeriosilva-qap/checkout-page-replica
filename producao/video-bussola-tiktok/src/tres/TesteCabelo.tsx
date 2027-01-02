// Composicao so para conferir os tres cortes num plano medio de delegacia a noite.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { mat } from "./maquete";
import { Contorno } from "./luz";
import { Cabelo, CRANIO, Corte } from "./cabelo";

const Cabeca: React.FC<{ x: number; corte: Corte; giro: number }> = ({ x, corte, giro }) => (
  <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
    <mesh material={mat("#C9A68A", { rough: 0.72 })} scale={[1, 1.12, 1.04]}>
      <sphereGeometry args={[0.108, 20, 16]} />
    </mesh>
    {[-1, 1].map((l) => (
      <mesh key={l} position={[l * 0.105, -0.005, -0.005]} material={mat("#C9A68A", { rough: 0.72 })} scale={[0.5, 1, 0.8]}>
        <sphereGeometry args={[0.032, 12, 10]} />
      </mesh>
    ))}
    <Cabelo corte={corte} />
    <mesh position={[0, -0.16, 0.01]} material={mat("#23242B", { rough: 0.86 })}>
      <cylinderGeometry args={[0.16, 0.13, 0.22, 16]} />
    </mesh>
    <mesh position={[0, -0.07, 0.014]} material={mat("#C9A68A", { rough: 0.72 })}>
      <cylinderGeometry args={[0.049, 0.049, 0.075, 12]} />
    </mesh>
  </group>
);

export const TesteCabelo: React.FC = () => (
  <AbsoluteFill style={{ background: "#0E0E11" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 30, position: [0, 0.0, 1.55] }}
      gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>
      <hemisphereLight args={["#2E3C5C", "#171210", 0.22]} />
      <ambientLight intensity={0.06} color="#49536F" />
      {/* luminaria quente da delegacia, em cima e a esquerda */}
      <pointLight position={[-0.7, 1.2, 0.5]} intensity={9} decay={2} color="#FFC089" />
      {/* contraluz fria: 1,8 m atras, 2,0 acima -> I/d2 = 14/7.2 ~ 1.9 */}
      <pointLight position={[0.5, 0.7, -1.6]} intensity={14} decay={2} color="#9FB6E8" />
      <directionalLight position={[-1.8, 2.0, -3.4]} intensity={2.2} color="#9FB6E8" />
      <Contorno escala={0.4} forca={0.9} />
      {/* parede atras, para conferir se o cabelo separa do fundo */}
      <mesh position={[0, 0, -0.9]} material={mat("#3A3B44", { rough: 0.95 })}>
        <planeGeometry args={[4, 3]} />
      </mesh>
      
      <Cabeca x={-0.22} corte="curto" giro={0.4} />
      <Cabeca x={0} corte="volume" giro={0} />
      <Cabeca x={0.22} corte="preso" giro={-0.4} />
      
    </ThreeCanvas>
  </AbsoluteFill>
);
