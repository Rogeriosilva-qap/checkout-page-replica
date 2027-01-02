// Comparacao lado a lado: a cabeca lisa de hoje contra a cabeca com feicao.
// Mesma camera, mesma luz, mesma distancia do plano medio que a delegacia vai usar.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { mat } from "./maquete";
import { Cabelo } from "./cabelo";
import { Rosto, RITMO } from "./rosto";

const PELE = mat("#C9A68A", { rough: 0.72 });
const CABELO = mat("#2A2B33", { rough: 0.55, liso: true });

const Cabeca: React.FC<{ x: number; comRosto: boolean }> = ({ x, comRosto }) => (
  <group position={[x, 0, 0]}>
    <mesh material={PELE} scale={[1, 1.12, 1.04]}>
      <sphereGeometry args={[0.108, 24, 18]} />
    </mesh>
    {comRosto && <Rosto t={2.4} semente={7} alvo={[0, -0.02, 1.4]} pele={PELE} cabelo={CABELO} ritmo={RITMO.repouso} />}
    <Cabelo corte="curto" />
    <mesh position={[0, -0.085, 0.012]} material={PELE}>
      <cylinderGeometry args={[0.049, 0.052, 0.09, 14]} />
    </mesh>
    <mesh position={[0, -0.20, 0.01]} material={mat("#23242B", { rough: 0.86 })}>
      <cylinderGeometry args={[0.17, 0.14, 0.24, 18]} />
    </mesh>
  </group>
);

export const TesteRosto: React.FC = () => (
  <AbsoluteFill style={{ background: "#0E0E11" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 30, position: [0, 0.0, 1.9] }}
      gl={{ toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.05 }}>
      {/* teto frio da delegacia */}
      <hemisphereLight args={["#34405C", "#14100E", 0.30]} />
      {/* principal: luminaria de mesa, quente, em cima e a esquerda */}
      <spotLight position={[-0.85, 0.95, 0.75]} angle={0.9} penumbra={0.8}
        intensity={26} decay={2} color="#FFC089" castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.014} />
      {/* preenchimento frio do outro lado, fraco */}
      <pointLight position={[1.1, 0.35, 0.9]} intensity={3.2} decay={2} color="#8FA6D6" />
      {/* contorno: e o que separa a silhueta do fundo numa cena escura */}
      <spotLight position={[0.7, 0.9, -1.5]} angle={1.0} penumbra={0.9}
        intensity={22} decay={2} color="#CFE0FF" />
      <mesh position={[0, 0, -1.0]} material={mat("#33343C", { rough: 0.95 })} receiveShadow>
        <planeGeometry args={[5, 4]} />
      </mesh>
      <Cabeca x={-0.155} comRosto={false} />
      <Cabeca x={+0.155} comRosto={true} />
    </ThreeCanvas>
  </AbsoluteFill>
);
