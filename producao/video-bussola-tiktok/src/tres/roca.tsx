// Kit 3D da roca: casa simples, cerca, arvores, morro e duas figuras em pe.
//
// Feito para o video de aniversario do irmao do Rogerio. NAO usa a paleta do perfil de
// concursos (preto e vermelho) de proposito: e video de familia, nao conteudo do perfil,
// igual ao Reel da borracharia. A paleta aqui e de madrugada virando dia — azul frio no
// ceu, terra quente embaixo, e a luz da janela como unico ponto morno no comeco.
//
// Orientacao: a casa fica em -Z e as figuras olham para +Z quando `giro` = 0. A camera
// trabalha em +Z para ver rosto, e em -Z para ver as costas e a casa ao fundo.
import React from "react";
import * as THREE from "three";
import { Caixa, Cil, mat } from "./maquete";

type V3 = [number, number, number];

export const ROCA = {
  terra: "#3B2E26",
  terraClara: "#4A3A2E",
  parede: "#D8CDBD",
  telhado: "#7A4034",
  madeira: "#6B5443",
  folha: "#3E5240",
  folhaClara: "#566E52",
  morro: "#2A3340",
  luzJanela: "#FFCE7B",
  pele: "#C98B63",
  camisaA: "#2E4A6B",
  camisaB: "#6B4030",
  cabelo: "#17181D",
  calca: "#23252C",
};

/** Casa de fazenda: corpo, telhado de duas aguas, porta e janela que pode estar acesa. */
export const Casa: React.FC<{ p?: V3; acesa?: boolean; e?: number }> = ({ p = [0, 0, 0], acesa = true, e = 1 }) => {
  const parede = mat(ROCA.parede, { rough: 0.95 });
  const telha = mat(ROCA.telhado, { rough: 0.9 });
  const mad = mat(ROCA.madeira, { rough: 0.95 });
  return (
    <group position={p} scale={e}>
      <Caixa s={[3.2, 1.9, 2.4]} p={[0, 0.95, 0]} m={parede} canto={0.02} />
      {/* telhado: duas caixas finas inclinadas, encontrando na cumeeira */}
      <Caixa s={[1.95, 0.1, 2.75]} p={[-0.82, 2.33, 0]} r={[0, 0, 0.56]} m={telha} canto={0.01} />
      <Caixa s={[1.95, 0.1, 2.75]} p={[0.82, 2.33, 0]} r={[0, 0, -0.56]} m={telha} canto={0.01} />
      {/* porta */}
      <Caixa s={[0.62, 1.25, 0.08]} p={[-0.75, 0.62, 1.22]} m={mad} canto={0.02} />
      {/* janela: o unico ponto morno da cena de madrugada */}
      <Caixa s={[0.72, 0.62, 0.08]} p={[0.78, 1.15, 1.22]} m={mad} canto={0.02} />
      <mesh position={[0.78, 1.15, 1.28]}>
        <planeGeometry args={[0.6, 0.5]} />
        <meshStandardMaterial
          color={acesa ? ROCA.luzJanela : "#1B1E26"}
          emissive={acesa ? ROCA.luzJanela : "#000000"}
          emissiveIntensity={acesa ? 1.5 : 0}
          toneMapped={false}
        />
      </mesh>
      {acesa ? <pointLight position={[0.78, 1.15, 1.9]} intensity={2.4} distance={5} color={ROCA.luzJanela} /> : null}
    </group>
  );
};

/** Mourao de cerca com duas travessas; repetido ao longo de X. */
export const Cerca: React.FC<{ p?: V3; n?: number; passo?: number }> = ({ p = [0, 0, 0], n = 8, passo = 1.1 }) => {
  const mad = mat(ROCA.madeira, { rough: 0.98 });
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => (
        <Cil key={i} r1={0.055} h={0.9} p={[i * passo, 0.45, 0]} m={mad} seg={6} />
      ))}
      <Caixa s={[(n - 1) * passo, 0.05, 0.05]} p={[((n - 1) * passo) / 2, 0.72, 0]} m={mad} canto={0.01} />
      <Caixa s={[(n - 1) * passo, 0.05, 0.05]} p={[((n - 1) * passo) / 2, 0.42, 0]} m={mad} canto={0.01} />
    </group>
  );
};

/** Arvore da roca, mais alta e menos redonda que a da cidade. */
export const Pe: React.FC<{ p: V3; e?: number; clara?: boolean }> = ({ p, e = 1, clara = false }) => (
  <group position={p} scale={e}>
    <Cil r1={0.1} r2={0.15} h={1.5} p={[0, 0.75, 0]} m={mat(ROCA.madeira, { rough: 0.98 })} seg={7} />
    <mesh position={[0, 1.85, 0]} castShadow material={mat(clara ? ROCA.folhaClara : ROCA.folha, { rough: 0.97 })}>
      <icosahedronGeometry args={[0.78, 1]} />
    </mesh>
    <mesh position={[0.32, 1.45, 0.2]} castShadow material={mat(ROCA.folha, { rough: 0.97 })}>
      <icosahedronGeometry args={[0.46, 1]} />
    </mesh>
  </group>
);

/**
 * Irmao em pe. `bracos` vai de 0 (soltos ao lado do corpo) a 1 (cruzados na frente) —
 * e assim a MESMA figura conta a briga e a paz, sem trocar de modelo.
 * `giro` roda a figura no eixo Y: e com ele que os dois viram de costas um pro outro.
 */
export const Irmao: React.FC<{
  p?: V3; giro?: number; bracos?: number; camisa?: string; e?: number; cabecaY?: number;
}> = ({ p = [0, 0, 0], giro = 0, bracos = 0, camisa = ROCA.camisaA, e = 1, cabecaY = 0 }) => {
  const pele = mat(ROCA.pele, { rough: 0.86 });
  const roupa = mat(camisa, { rough: 0.95 });
  const calca = mat(ROCA.calca, { rough: 0.95 });
  const cab = mat(ROCA.cabelo, { rough: 0.95 });
  // braco: um cilindro so do ombro a mao. Com `bracos`=1 a mao vem para a frente do
  // peito e o cotovelo sobe: le como braco cruzado sem precisar de segundo segmento.
  const braco = (lado: number) => {
    const ombro: V3 = [lado * 0.3, 1.28, 0];
    const mao: V3 = bracos > 0.5
      ? [lado * 0.1, 1.12, 0.26]
      : [lado * 0.35, 0.68, 0.03];
    const d: V3 = [mao[0] - ombro[0], mao[1] - ombro[1], mao[2] - ombro[2]];
    const comp = Math.hypot(d[0], d[1], d[2]);
    const meio: V3 = [(ombro[0] + mao[0]) / 2, (ombro[1] + mao[1]) / 2, (ombro[2] + mao[2]) / 2];
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), new THREE.Vector3(d[0], d[1], d[2]).normalize(),
    );
    const eu = new THREE.Euler().setFromQuaternion(q);
    return (
      <>
        <Cil r1={0.078} h={comp} p={meio} r={[eu.x, eu.y, eu.z]} m={roupa} seg={10} />
        <mesh position={mao} castShadow material={pele}>
          <sphereGeometry args={[0.082, 12, 10]} />
        </mesh>
      </>
    );
  };
  return (
    <group position={p} rotation={[0, giro, 0]} scale={e}>
      <Cil r1={0.1} h={0.78} p={[-0.13, 0.39, 0]} m={calca} seg={10} />
      <Cil r1={0.1} h={0.78} p={[0.13, 0.39, 0]} m={calca} seg={10} />
      <Caixa s={[0.56, 0.72, 0.32]} p={[0, 1.12, 0]} m={roupa} canto={0.12} />
      {braco(-1)}
      {braco(1)}
      <Cil r1={0.1} h={0.12} p={[0, 1.54, 0]} m={pele} seg={10} />
      <group position={[0, 1.85, 0]} rotation={[cabecaY, 0, 0]}>
        <mesh castShadow material={pele}><sphereGeometry args={[0.27, 20, 16]} /></mesh>
        <mesh position={[0, 0.07, -0.03]} castShadow material={cab}>
          <sphereGeometry args={[0.272, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        </mesh>
        <mesh position={[0, 0.0, -0.02]} rotation={[-Math.PI / 2, 0, 0]} castShadow material={cab}>
          <sphereGeometry args={[0.274, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
        </mesh>
        {/* olhos: ficam no plano z=+0,19, dentro do raio da secao (sqrt(0,27²-0,19²)=0,19) */}
        <mesh position={[-0.082, 0.015, 0.245]}><sphereGeometry args={[0.05, 14, 12]} />
          <meshStandardMaterial color="#F6F6F8" roughness={0.35} /></mesh>
        <mesh position={[0.082, 0.015, 0.245]}><sphereGeometry args={[0.05, 14, 12]} />
          <meshStandardMaterial color="#F6F6F8" roughness={0.35} /></mesh>
        <mesh position={[-0.082, 0.012, 0.282]}><sphereGeometry args={[0.027, 12, 10]} />
          <meshStandardMaterial color="#15161B" roughness={0.5} /></mesh>
        <mesh position={[0.082, 0.012, 0.282]}><sphereGeometry args={[0.027, 12, 10]} />
          <meshStandardMaterial color="#15161B" roughness={0.5} /></mesh>
        {/* sobrancelha: sem ela o rosto fica sem expressao nenhuma a esta distancia */}
        <mesh position={[-0.082, 0.085, 0.235]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.085, 0.018, 0.03]} />
          <meshStandardMaterial color="#1E1F26" roughness={0.9} /></mesh>
        <mesh position={[0.082, 0.085, 0.235]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.085, 0.018, 0.03]} />
          <meshStandardMaterial color="#1E1F26" roughness={0.9} /></mesh>
      </group>
    </group>
  );
};

/**
 * Luz de rosto, vinda do lado da camera. Sem ela as figuras ficam silhueta preta e o
 * video perde justamente o que importa: a cara dos dois. Tem um piso proprio, para o
 * rosto continuar legivel mesmo na cena de madrugada fechada.
 */
export const LuzRosto: React.FC<{ aurora?: number; de?: V3 }> = ({ aurora = 0, de = [2.4, 3.0, 6.0] }) => (
  <>
    <directionalLight position={de} intensity={0.75 + 1.25 * aurora}
      color={new THREE.Color("#BFD2F2").lerp(new THREE.Color("#FFD2A0"), aurora)} />
    <directionalLight position={[-de[0] * 0.7, de[1] * 0.8, de[2]]} intensity={0.3 + 0.4 * aurora} color="#CFE0FF" />
  </>
);

/** Chao de terra, morro ao fundo e o ceu. `aurora` 0 = madrugada, 1 = sol nascendo. */
export const Terreno: React.FC<{ aurora?: number }> = ({ aurora = 0 }) => {
  const ceuBaixo = new THREE.Color("#1B2436").lerp(new THREE.Color("#E8955A"), aurora);
  return (
    <>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color={ROCA.terra} roughness={1} />
      </mesh>
      {/* morros: so silhueta, para o horizonte nao ficar vazio */}
      {[[-9, -16, 5.5], [3, -19, 7], [13, -15, 4.5]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -1.2, z]} material={mat(ROCA.morro, { rough: 1 })}>
          <sphereGeometry args={[r, 18, 12]} />
        </mesh>
      ))}
      {/* faixa de ceu junto ao horizonte: e ela que vira laranja no fim */}
      <mesh position={[0, 1.5, -34]}>
        <planeGeometry args={[90, 13]} />
        <meshBasicMaterial color={ceuBaixo} toneMapped={false} />
      </mesh>
      {aurora > 0.02 ? (
        <>
          <mesh position={[2.5, 1.2, -31]}>
            <circleGeometry args={[2.6 * aurora, 32]} />
            <meshBasicMaterial color="#FFD9A0" toneMapped={false} transparent opacity={aurora} />
          </mesh>
          <directionalLight position={[2.5, 3, -20]} intensity={2.6 * aurora} color="#FFB36B" />
        </>
      ) : null}
    </>
  );
};
