// Fundo limpo do quarto de "00h05", para usar como base de imagem de feed.
//
// Existe separado do Reel de proposito: o Reel carrega titulo, legenda e handle na
// camada 2D, e um quadro extraido dele vem com texto gravado. Aqui so a cena 3D sai,
// em 4:5 (1080x1350), que e o formato que mais ocupa a tela no feed do Instagram.
//
// O tempo e FIXO: uma imagem nao tem linha do tempo, entao os fogos sao postos a mao
// no instante em que estao no auge, em vez de depender de onde o hash cair.
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  QUARTO, Casca, MesaEstudo, Luminaria, Caderno, Fone, Caneca, Cama,
  CadeiraSimples, Contato, Estudante, LuzQuarto, LuzFogos, CeuFogos, type Estouro,
} from "../tres/quarto";

type V3 = [number, number, number];
export const LARG_FUNDO = 1080;
export const ALT_FUNDO = 1350;

const TOPO = QUARTO.mesa.tampo + 0.0175;
const NOTA: V3 = [0.04, TOPO + 0.003, 0.86];
const SENTA: V3 = [0, 0, 0.25];

const T = 6.0;  // instante congelado

// Estouros postos a mao, todos dentro do cone da janela (+-15 graus) e na altura que a
// linha de visada desta camera alcanca. Escalonados para o quadro ter fogo em tres
// estagios ao mesmo tempo: um abrindo, um no auge, um caindo.
const FOGOS: Estouro[] = [
  { t0: T - 0.18, dur: 2.8, cor: "#FFF1CE", p: [-1.8, 8.6, 22], raio: 3.2, n: 58 },
  { t0: T - 0.95, dur: 3.0, cor: "#FFAE4A", p: [3.6, 7.2, 27], raio: 2.8, n: 50 },
  { t0: T - 1.70, dur: 2.6, cor: "#8AD7FF", p: [-4.6, 9.4, 30], raio: 2.6, n: 44 },
  { t0: T - 2.40, dur: 2.4, cor: "#FF7A66", p: [1.2, 6.2, 24], raio: 2.2, n: 38 },
  { t0: T - 0.09, dur: 2.6, cor: "#FFFFFF", p: [4.6, 6.4, 25], raio: 2.6, n: 48 },
  { t0: T - 0.40, dur: 2.8, cor: "#FFD36B", p: [0.4, 9.8, 28], raio: 3.0, n: 54 },
];

const Camera: React.FC<{ alto?: boolean }> = ({ alto = false }) => {
  const { camera } = useThree();
  // por cima do ombro esquerdo, fechado o bastante para cortar abaixo do tampo:
  // a mesa e a janela ficam no terco de baixo e sobra ceu em cima, que e onde o texto entra
  if (alto) { camera.position.set(-0.40, 1.50, -1.46); camera.lookAt(0.20, 1.30, 1.10); }
  else { camera.position.set(-0.46, 1.44, -0.92); camera.lookAt(0.06, 1.22, 1.08); }
  camera.updateProjectionMatrix();
  return null;
};

const Palco: React.FC<{ alto?: boolean }> = ({ alto }) => (
  <>
    <Camera alto={alto} />
    <LuzQuarto />
    <LuzFogos lista={FOGOS} t={T} />
    <CeuFogos lista={FOGOS} t={T} />
    <Casca />
    <Cama p={[-1.25, 0, -0.35]} />
    <MesaEstudo>
      <Luminaria p={[0.44, TOPO, 1.02]} alvo={NOTA} />
      <Caderno p={NOTA} giro={-0.06} />
      <Fone p={[-0.42, TOPO + 0.037, 1.05]} giro={0.5} />
      <Caneca p={[-0.24, TOPO, 0.80]} />
      <Contato p={[-0.42, TOPO, 1.05]} larg={0.20} prof={0.17} />
      <Contato p={[-0.24, TOPO, 0.80]} larg={0.13} prof={0.13} />
      <Contato p={[0.04, TOPO, 0.86]} larg={0.52} prof={0.40} />
    </MesaEstudo>
    <CadeiraSimples p={[0, 0, 0.18]} />
    <Contato p={[0, 0, 1.0]} larg={1.55} prof={0.85} />
    <Contato p={[0, 0, 0.18]} larg={0.62} prof={0.62} />
    <Contato p={[-1.25, 0, -0.35]} larg={1.15} prof={2.15} />
    <Estudante p={SENTA} t={T} />
  </>
);

export const ViradaFundoAlto: React.FC = () => (
  <AbsoluteFill style={{ background: "#07080C" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 40, near: 0.05, far: 140, position: [0, 1.5, -1.2] }}
      gl={{ antialias: true, toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.05 }}>
      <color attach="background" args={["#07080C"]} />
      <Palco alto />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const ViradaFundo: React.FC = () => (
  <AbsoluteFill style={{ background: "#07080C" }}>
    <ThreeCanvas width={LARG_FUNDO} height={ALT_FUNDO} shadows
      camera={{ fov: 44, near: 0.05, far: 140, position: [0, 1.5, -1.2] }}
      gl={{ antialias: true, toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.05 }}>
      <color attach="background" args={["#07080C"]} />
      <Palco />
    </ThreeCanvas>
  </AbsoluteFill>
);
