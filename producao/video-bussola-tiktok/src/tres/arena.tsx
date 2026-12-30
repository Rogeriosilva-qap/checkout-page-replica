// Kit 3D da arena: pista de corrida com raias e um espelho de corpo inteiro.
//
// Feito para o video sobre a idade maxima nos concursos de PM e Bombeiros. USA a paleta
// do perfil — preto #0E0E11, vermelho #E3192B, branco — ao contrario do kit da roca, que
// e de video pessoal. Tudo aqui e escuro, e o vermelho entra como luz de contorno e como
// marcacao de raia: e o que da a cara do perfil sem precisar de logotipo na cena.
//
// Orientacao: a pista corre no eixo Z, do fundo (-Z) para a camera (+Z). Uma figura com
// `giro` = 0 olha para +Z, ou seja, para a camera. Para correr "para a frente" na pista a
// figura olha para -Z, com giro = Math.PI.
//
// Enquadramento (fov 42, 1080x1920): a largura visivel e ~0,432 x distancia e a altura
// ~0,768 x distancia. Uma figura de 1,8 de altura so cabe inteira a partir de uns 4 de
// distancia; a 3 a cabeca sai do quadro.
import React from "react";
import * as THREE from "three";
import { Caixa, Cil, mat } from "./maquete";

type V3 = [number, number, number];

export const ARENA = {
  chao: "#131318",
  chaoLonge: "#0E0E11",
  raia: "#E3192B",
  raiaFria: "#2A2A33",
  vermelho: "#E3192B",
  branco: "#F4F4F6",
  vidro: "#171720",
  moldura: "#E3192B",
};

/**
 * Piso escuro que some no preto ao longe, para a pista nao ter uma borda visivel onde o
 * chao acaba. O fog da cena faz o resto do trabalho.
 */
export const Piso: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]} receiveShadow>
    <planeGeometry args={[80, 90]} />
    <meshStandardMaterial color={ARENA.chao} roughness={0.92} metalness={0.05} />
  </mesh>
);

/**
 * Raias da pista: linhas paralelas correndo em Z. `destaque` e o indice da raia do aluno,
 * que sai em vermelho; as outras ficam num cinza frio, para a dele puxar o olho sozinha.
 */
export const Raias: React.FC<{ n?: number; larg?: number; destaque?: number }> = ({
  n = 5, larg = 1.5, destaque = 2,
}) => {
  const linhas: React.ReactElement[] = [];
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * larg;
    // uma linha e o limite entre duas raias: ela e "quente" se encosta na raia do aluno
    const quente = i === destaque || i === destaque + 1;
    linhas.push(
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, -16]}>
        <planeGeometry args={[quente ? 0.07 : 0.045, 78]} />
        <meshStandardMaterial
          color={quente ? ARENA.raia : ARENA.raiaFria}
          emissive={quente ? ARENA.raia : "#000000"}
          emissiveIntensity={quente ? 0.3 : 0}
          roughness={0.7}
        />
      </mesh>,
    );
  }
  return <group>{linhas}</group>;
};

/** Centro em X de uma raia, contando da esquerda. Serve para posicionar as figuras. */
export const raiaX = (i: number, n = 5, larg = 1.5) => (i - n / 2 + 0.5) * larg;

/**
 * Figura em pe, de silhueta. `cabeca` gira so a cabeca, para o aluno olhar para o lado
 * sem virar o corpo — e esse o gesto do video: correr olhando para a raia do vizinho.
 * `tom` escurece a figura inteira, para as concorrentes ficarem em segundo plano.
 */
export const Figura: React.FC<{
  p?: V3; giro?: number; cabeca?: number; tom?: number; passo?: number; e?: number;
}> = ({ p = [0, 0, 0], giro = 0, cabeca = 0, tom = 1, passo = 0, e = 1 }) => {
  const c = (hex: string) => {
    const k = new THREE.Color(hex); k.multiplyScalar(tom); return `#${k.getHexString()}`;
  };
  const corpo = mat(c("#4E505C"), { rough: 0.78 });
  const pele = mat(c("#8C8E9C"), { rough: 0.72 });
  // passo vai de -1 a 1 e abre as pernas e os bracos em oposicao, como numa passada
  const a = passo * 0.42;
  return (
    <group position={p} rotation={[0, giro, 0]} scale={e}>
      {/* pernas */}
      <Cil r1={0.1} h={0.78} p={[-0.13, 0.39, Math.sin(a) * 0.3]} r={[a, 0, 0]} m={corpo} seg={10} />
      <Cil r1={0.1} h={0.78} p={[0.13, 0.39, Math.sin(-a) * 0.3]} r={[-a, 0, 0]} m={corpo} seg={10} />
      {/* tronco */}
      <Caixa s={[0.54, 0.7, 0.3]} p={[0, 1.11, 0]} m={corpo} canto={0.12} />
      {/* bracos, em oposicao as pernas */}
      <Cil r1={0.075} h={0.6} p={[-0.34, 1.12, Math.sin(-a) * 0.26]} r={[-a, 0, 0.06]} m={corpo} seg={10} />
      <Cil r1={0.075} h={0.6} p={[0.34, 1.12, Math.sin(a) * 0.26]} r={[a, 0, -0.06]} m={corpo} seg={10} />
      {/* pescoco e cabeca; a cabeca gira sozinha */}
      <Cil r1={0.095} h={0.12} p={[0, 1.52, 0]} m={pele} seg={10} />
      <group position={[0, 1.78, 0]} rotation={[0, cabeca, 0]}>
        <mesh castShadow material={pele}><sphereGeometry args={[0.26, 20, 16]} /></mesh>
      </group>
    </group>
  );
};

/**
 * Espelho de corpo inteiro: moldura vermelha e um vidro escuro. O reflexo NAO e calculado
 * — nao ha refletor disponivel no projeto. Quem monta a cena poe uma segunda Figura do
 * outro lado do vidro, espelhada, e e isso que o olho le como reflexo. O vidro fica
 * levemente transparente para a figura de tras aparecer atraves dele.
 */
export const Espelho: React.FC<{ p?: V3; larg?: number; alt?: number }> = ({
  p = [0, 0, 0], larg = 1.5, alt = 2.6,
}) => (
  <group position={p}>
    <mesh position={[0, alt / 2, 0]}>
      <planeGeometry args={[larg, alt]} />
      <meshStandardMaterial
        color="#20212B" roughness={0.3} metalness={0.6}
        transparent opacity={0.3} side={THREE.DoubleSide}
      />
    </mesh>
    {/* moldura: quatro barras finas em vermelho, o unico ponto quente da cena */}
    {[
      { s: [larg + 0.1, 0.05, 0.045] as V3, p: [0, alt + 0.03, 0] as V3 },
      { s: [larg + 0.1, 0.05, 0.045] as V3, p: [0, -0.03, 0] as V3 },
      { s: [0.05, alt + 0.1, 0.045] as V3, p: [-larg / 2 - 0.03, alt / 2, 0] as V3 },
      { s: [0.05, alt + 0.1, 0.045] as V3, p: [larg / 2 + 0.03, alt / 2, 0] as V3 },
    ].map((b, i) => (
      <mesh key={i} position={b.p}>
        <boxGeometry args={b.s} />
        <meshStandardMaterial
          color={ARENA.moldura} emissive={ARENA.moldura} emissiveIntensity={0.5} roughness={0.5}
        />
      </mesh>
    ))}
  </group>
);

/**
 * Luz da arena. Escura por natureza: uma chave fraca de cima e duas luzes vermelhas de
 * contorno nas laterais, que e o que desenha a silhueta contra o preto. `quente` sobe o
 * vermelho — serve para a cena do espelho, que e o clima do fecho.
 */
export const LuzArena: React.FC<{ quente?: number }> = ({ quente = 0 }) => (
  <>
    <ambientLight intensity={0.52} color="#9AA0B8" />
    {/* chave branca alta e proxima: e ela que faz a figura existir contra o preto */}
    <directionalLight position={[3.2, 8, 6]} intensity={1.5} color="#D8DCEC" castShadow
      shadow-mapSize={[1024, 1024]} />
    {/* preenchimento frio do lado oposto, para a silhueta nao ficar chapada */}
    <directionalLight position={[-4, 3.5, 2]} intensity={0.45} color="#6E78A0" />
    {/* contorno vermelho: a assinatura do perfil. Perto o bastante para marcar a borda. */}
    <pointLight position={[-3.0, 2.0, 1.2]} intensity={26 + quente * 30} color={ARENA.vermelho} distance={14} decay={1.6} />
    <pointLight position={[3.0, 2.0, 1.2]} intensity={20 + quente * 26} color={ARENA.vermelho} distance={14} decay={1.6} />
  </>
);
