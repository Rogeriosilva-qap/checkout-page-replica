import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { COR_OFICINA as K, Camada, CintasAco, SECAO, CARCACA, SecaoDidatica, TampaCorte, Taloes } from "../tres/pneu";

const GOMO = Math.PI * 0.55;
// varredura: quatro rotacoes em Y para achar qual poe a face cortada de frente
const VISTAS = [0.10, 0.10, 0.10, 0.10];   // vista escolhida; recuo da secao varia abaixo

export const TestePneu: React.FC = () => {
  const f = useCurrentFrame();
  const giroY = VISTAS[f % VISTAS.length];
  return (
    <AbsoluteFill style={{ background: K.fundo }}>
      <ThreeCanvas width={1080} height={1920}
        camera={{ fov: 42, near: 0.1, far: 140, position: [-0.30, 0, 3.7] }}
        gl={{ antialias: true }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 4, 6]} intensity={2.4} />
        <directionalLight position={[-4, -1, 3]} intensity={1.0} color={K.verde} />
        <directionalLight position={[4, -3, 2]} intensity={0.7} color={K.vermelho} />
        <group rotation={[0.20, giroY, 0]}>
          <group position={[-1.63, 0, 0]}>
            <group rotation={[0, Math.PI / 2, 0]}>
              <Camada pontos={SECAO} cor={K.borracha} corte={GOMO} />
              <Camada pontos={CARCACA} cor={K.lona} corte={GOMO} rugosidade={0.5} metal={0.25} />
              <CintasAco corte={GOMO} intensidade={0.5} />
              <Taloes corte={GOMO} />
              <TampaCorte angulo={0} cor={K.borrachaClara} />
              <SecaoDidatica angulo={0} recuo={0.014} />
              <TampaCorte angulo={GOMO} cor={K.borrachaClara} />
            </group>
          </group>
        </group>
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 50, top: 120, color: K.branco,
        fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 60 }}>
        secao didatica
      </div>
    </AbsoluteFill>
  );
};
