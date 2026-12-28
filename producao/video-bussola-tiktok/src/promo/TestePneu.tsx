import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { COR_OFICINA as K, malhaPneuRodando, pontoNoFlanco, Taloes } from "../tres/pneu";

const CARGA = 1;
const CHAO = -1.80;

export const TestePneu: React.FC = () => {
  const f = useCurrentFrame();
  const giro = f * 0.055;                       // o pneu roda; o achatamento fica no chao
  const malha = React.useMemo(() => malhaPneuRodando(CARGA), []);
  return (
    <AbsoluteFill style={{ background: K.fundo }}>
      <ThreeCanvas width={1080} height={1920}
        camera={{ fov: 42, near: 0.1, far: 140, position: [0, 0.1, 10.2] }} gl={{ antialias: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 7]} intensity={2.2} />
        <directionalLight position={[-5, 1, 4]} intensity={0.9} color={K.verde} />
        <directionalLight position={[4, -3, 3]} intensity={0.6} color={K.vermelho} />
        {/* eixo do perfil e Y; girar PI/2 em X poe o pneu em pe e leva phi=0 para o chao */}
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={malha}>
            <meshStandardMaterial color={K.borracha} roughness={0.9} side={2} />
          </mesh>
          <Taloes />
          {/* blocos da banda: giram com o pneu e afundam ao passar pelo contato */}
          {Array.from({ length: 28 }, (_, k) => {
            const th = giro + (k / 28) * Math.PI * 2;
            const [x, y, z] = pontoNoFlanco(th, CARGA, 0.44, 1.971, 0);
            return (
              <mesh key={k} position={[x, y, z]} rotation={[0, -th, 0]}>
                <boxGeometry args={[0.075, 0.46, 0.05]} />
                <meshStandardMaterial color="#101014" roughness={0.95} />
              </mesh>
            );
          })}
          {/* marca no flanco: entra e sai do contato, que e o "dobra e desdobra" */}
          {[-1, 1].map((lado) => {
            const [x, y, z] = pontoNoFlanco(giro, CARGA, 0.44, 1.491, lado * 0.637);
            return (
              <mesh key={lado} position={[x, y, z]}>
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshStandardMaterial color={K.vermelho} emissive={K.vermelho} emissiveIntensity={1.4} />
              </mesh>
            );
          })}
        </group>
        <mesh position={[0, CHAO, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 8]} />
          <meshStandardMaterial color="#17171C" roughness={1} />
        </mesh>
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 64, top: 150, color: "#fff",
        fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 46 }}>
        rodando · quadro {f}
      </div>
    </AbsoluteFill>
  );
};
