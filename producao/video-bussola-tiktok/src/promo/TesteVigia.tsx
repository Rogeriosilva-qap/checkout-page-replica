// Banco de prova do personagem do Reel do vigia. Nao vai para o ar: existe para conferir
// enquadramento e expressao antes de montar o Reel inteiro, porque camera dentro da
// geometria foi o defeito que mais custou tempo nas cenas 3D anteriores.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACESFilmicToneMapping } from "three";
import { Cadeira, Mesa, Pessoa } from "../tres/concurseiro";
import { Contorno } from "../tres/luz";
import { Placa } from "../tres/maquete";

type V3 = [number, number, number];
// A TELA fica no lado -Z do monitor, de frente para quem senta. Entao TODA camera que
// precisa ver o rosto ou a tela tem de estar em -Z OU entre a pessoa (z=0) e o monitor
// (z=1,14). Camera em +Z so enxerga as costas do monitor: foi o erro da primeira volta.
const ANG: { cam: V3; alvo: V3; susto: number; giro?: number }[] = [
  // Em 0 e 1 a camera passa RENTE a borda do monitor: o raio ate o rosto cruza z=1,14
  // em x~1,24, e o monitor so vai ate x=1,15. Menos que isso e o monitor tapa o rosto.
  { cam: [3.9, 2.05, 2.5], alvo: [0.1, 1.70, 0.05], susto: 0, giro: 1.05 },  // 0: rosto, neutro
  { cam: [3.9, 2.05, 2.5], alvo: [0.1, 1.70, 0.05], susto: 1, giro: 1.05 },  // 1: mesmo, assustado
  { cam: [3.3, 2.9, -4.2], alvo: [0.55, 2.02, 1.05], susto: 1 },  // 2: sobre o ombro, tela
  { cam: [3.9, 2.9, -4.3], alvo: [0, 1.25, 0.35], susto: 1 },    // 3: plano aberto
];

export const TesteVigia: React.FC = () => {
  const i = Math.min(ANG.length - 1, Math.floor(useCurrentFrame() / 30));
  const a = ANG[i];
  return (
    <AbsoluteFill style={{ background: "#0E0E11" }}>
      <ThreeCanvas width={1080} height={1920} shadows
        camera={{ fov: 42, near: 0.1, far: 90, position: a.cam }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.3 }}>
        <Mira alvo={a.alvo} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[3.5, 5, 6]} intensity={2.2} castShadow
          shadow-mapSize={[1024, 1024]} shadow-bias={-0.0012} shadow-normalBias={0.03} />
        <Contorno escala={2} forca={2.8} />
        <Cadeira p={[0, 0, -0.5]} />
        <Pessoa susto={a.susto} digita={0} giroCabeca={a.giro ?? 0} />
        <Mesa tela={
          <Placa texto={"Tenho medo de que\na prova seja dificil."} w={2.1} h={1.2}
            p={[0, 0, -0.06]} r={[0, Math.PI, 0]} bg="#11131A" cor="#F4F4F6" px={92} brilho={0.5} />
        } />
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#121318" roughness={1} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Aponta a camera para o alvo: o ThreeCanvas so aceita a posicao pela prop. */
const Mira: React.FC<{ alvo: V3 }> = ({ alvo }) => {
  const { camera } = require("@react-three/fiber").useThree();
  camera.lookAt(alvo[0], alvo[1], alvo[2]);
  return null;
};
