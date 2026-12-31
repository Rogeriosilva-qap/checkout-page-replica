// Pista de atletismo em MAQUETE, no mesmo vocabulario da cidade de src/tres/maquete.tsx.
//
// POR QUE SEM NENHUMA PESSOA: a maquete da cidade funciona porque predio feito de
// caixa de fato parece predio de maquete - o estilo e o assunto combinam. Pessoa
// feita de caixa, nao: le como boneco inacabado. Entao a ideia do video passa por
// OBJETOS - raia, bloco de partida, cancela, cronometro, espelho - e a pessoa fica
// de fora do quadro, que e onde ela nao atrapalha.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Caixa, Cil, COR, mat } from "./maquete";
import { alturaQuadril, ik2, marcha, pePorFase } from "./marcha";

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
    <Cil r1={0.13} h={0.24} p={[0, 0.15, -1.12]} r={[Math.PI / 2, 0, 0]} m={mat("#9FA0AA", { metal: 0.7 })} seg={16} />
    <Cil r1={0.07} h={0.16} p={[0, 0.15, -1.3]} r={[Math.PI / 2, 0, 0]} m={mat("#6E707C", { metal: 0.8 })} seg={12} />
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

/**
 * O vidro do espelho: escuro e translucido, para a copia espelhada que fica
 * atras dele aparecer tingida, como reflexo.
 *
 * Duas tentativas anteriores falharam. Plano metalico opaco saia chapado de
 * preto, porque a cena nao tem mapa de ambiente e nao havia o que refletir. O
 * Reflector do three, que faz uma segunda passada de render, saiu transparente
 * aqui: dava para ver a arquibancada atravessando o espelho. O reflexo e
 * geometria: uma segunda figura do outro lado do vidro, virada ao contrario.
 */
const Vidro: React.FC<{ larg: number; alt: number }> = ({ larg, alt }) => (
  <mesh position={[0, alt / 2, 0]} scale={[larg, alt, 1]}
    geometry={geo("esp", () => new THREE.PlaneGeometry(1, 1))}>
    <meshStandardMaterial color="#0C0F16" metalness={0.85} roughness={0.14}
      transparent opacity={0.52} side={THREE.DoubleSide} />
  </mesh>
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
    <Vidro larg={larg} alt={alt} />
  </group>
);

/**
 * O atleta: figura em escala de maquete, mas com os detalhes que fazem o olho
 * ler PESSOA e nao manequim - ombro, mao, calcado, cabelo e roupa separada da
 * pele por cor.
 *
 * Detalhe nao e o mesmo que tamanho. O boneco de caixa da primeira versao
 * falhava por duas razoes somadas: nao tinha junta nenhuma E aparecia grande no
 * quadro. Aqui a figura ganhou junta, mao, tenis e roupa, e as cameras foram
 * afastadas para uns 12 a 14, onde 1,72 de altura ocupa cerca de um sexto da
 * tela. Nessa escala o detalhe se le e a simplificacao nao incomoda.
 *
 * `passo` vai de -1 a 1 e abre pernas e bracos em oposicao; `corre` dobra o
 * joelho da perna de tras e inclina o tronco.
 */
export const Atleta: React.FC<{
  p: V3;
  giro?: number;
  /** velocidade em unidades de cena por segundo; 0 = parado em pe */
  v?: number;
  /** distancia ja percorrida; e ela que define a fase, nao o relogio */
  dist?: number;
  e?: number;
}> = ({ p, giro = 0, v = 0, dist = 0, e = 1 }) => {
  const PELE = mat("#C9A68A", { rough: 0.72 });
  const CAMISA = mat("#23242B", { rough: 0.8 });
  const CALCAO = mat("#15161B", { rough: 0.85 });
  const TENIS = mat(COR.vermelho, { rough: 0.5 });
  const SOLA = mat("#E6E7EC", { rough: 0.6 });
  const CABELO = mat("#17181C", { rough: 0.9 });

  const QUADRIL = 0.9, OMBRO = 1.42;
  const COXA = 0.44, CANELA = 0.44;
  /** altura do tornozelo com a sola no chao */
  const CHAO = 0.09;

  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = marcha(v);
  const parado = v < 0.06;
  // Parado nao e estatua: respira e troca o peso de perna devagar. Duas ondas
  // de periodo diferente, para a volta nao cair sempre no mesmo lugar.
  const tp = fr / fps;
  const respira = parado ? Math.sin(tp * 1.45) : 0;
  const peso = parado ? Math.sin(tp * 0.62 + 0.8) : 0;
  // A FASE VEM DA DISTANCIA, nao do relogio: assim o pe fica preso no chao
  // mesmo que a velocidade mude, que e o ponto todo do foot locking.
  const passada = Math.max(1e-6, m.passo * 2);
  const fase = parado ? 0 : ((dist / passada) % 1 + 1) % 1;

  const alturaBase = parado ? CHAO + (COXA + CANELA) * 0.985 : alturaQuadril(m, COXA + CANELA, CHAO);
  // Andando o quadril sobe no meio do apoio (o corpo passa por cima da perna);
  // correndo ele AFUNDA no apoio e sobe no voo. Dai o sinal trocado.
  const osc = parado ? 0 : (m.osc / 2) * (m.anda ? 1 : -1) * Math.cos(4 * Math.PI * (fase - m.D / 2));
  const quadrilY = alturaBase + osc + respira * 0.008;

  const balanco = parado ? peso * 0.09 : Math.sin(2 * Math.PI * fase);
  const torcao = -0.2 * balanco * (m.anda ? 0.6 : 1);
  // Overlapping action: o cabelo chega atrasado. Nao ha numero publicado de
  // quantos quadros - a conferencia do levantamento marcou isso como lacuna -
  // entao 0,09 s e escolha minha, nao dado.
  const atrasoFase = parado ? 0 : 0.09 / m.T;
  const torcaoAtras = parado ? 0 : -0.2 * Math.sin(2 * Math.PI * (fase - atrasoFase)) * (m.anda ? 0.6 : 1);
  const arrasto = torcaoAtras - torcao;

  const perna = (lado: number) => {
    const f = fase + (lado > 0 ? 0 : 0.5);
    const pe = parado
      ? { z: 0, y: CHAO, tornozelo: 0, apoio: 1 }
      : pePorFase(m, f, CHAO);
    const r = ik2(COXA, CANELA, pe.z, pe.y - quadrilY);
    return (
      <group position={[0.085 * lado, QUADRIL, 0]} rotation={[r.coxa, 0, 0]}>
        {/* calcao cobrindo o alto da coxa */}
        <Cil r1={0.1} r2={0.082} h={0.2} p={[0, -0.1, 0]} m={CALCAO} seg={14} />
        <Cil r1={0.072} r2={0.055} h={0.26} p={[0, -0.31, 0]} m={PELE} seg={14} />
        <group position={[0, -COXA, 0]} rotation={[r.joelho, 0, 0]}>
          <mesh position={[0, -0.02, 0]} material={PELE}
            geometry={geo("jol", () => new THREE.SphereGeometry(0.058, 12, 10))} />
          {/* panturrilha mais cheia em cima que no tornozelo */}
          <Cil r1={0.056} r2={0.038} h={0.42} p={[0, -0.21, 0]} m={PELE} seg={14} />
          {/* tornozelo de verdade: o pe pousa de calcanhar e sai pela ponta */}
          <group position={[0, -CANELA, 0]} rotation={[pe.tornozelo, 0, 0]}>
            <Caixa s={[0.105, 0.075, 0.19]} p={[0, -0.0245, 0.035]} m={TENIS} canto={0.03} />
            <Caixa s={[0.1, 0.055, 0.1]} p={[0, -0.0375, 0.15]} m={TENIS} canto={0.035} />
            {/* solado: a faixa clara embaixo e o que faz ler tenis */}
            <Caixa s={[0.112, 0.028, 0.29]} p={[0, -0.076, 0.07]} m={SOLA} canto={0.012} />
          </group>
        </group>
      </group>
    );
  };

  const braco = (lado: number) => {
    const giroOmbro = -0.62 * balanco * lado - (m.anda ? 0.05 : 0.2);
    const cotovelo = m.anda
      ? 0.25 + 0.35 * Math.max(0, balanco * lado)
      : 0.3 + 0.95 + 0.45 * Math.max(0, balanco * lado);
    return (
      <group position={[lado * 0.175, OMBRO, 0]} rotation={[giroOmbro, 0, lado * 0.12]}>
        <mesh material={PELE} geometry={geo("omb", () => new THREE.SphereGeometry(0.056, 12, 10))} />
        <Cil r1={0.052} r2={0.042} h={0.28} p={[0, -0.15, 0]} m={PELE} seg={12} />
        <group position={[0, -0.3, 0]} rotation={[-cotovelo, 0, 0]}>
          <mesh material={PELE} geometry={geo("cot", () => new THREE.SphereGeometry(0.042, 10, 8))} />
          <Cil r1={0.04} r2={0.032} h={0.26} p={[0, -0.14, 0]} m={PELE} seg={12} />
          <mesh position={[0, -0.3, 0]} material={PELE} scale={[0.8, 1.15, 0.6]}
            geometry={geo("mao", () => new THREE.SphereGeometry(0.044, 10, 8))} />
        </group>
      </group>
    );
  };

  return (
    <group position={[p[0], p[1] + quadrilY - QUADRIL, p[2]]} rotation={[0, giro, 0]} scale={e}>
      <group rotation={[m.inclina + respira * 0.012, torcao, parado ? peso * 0.022 : 0]}>
        {/* tronco em duas partes: regata por cima, cos do calcao embaixo */}
        <Cil r1={0.168} r2={0.14} h={0.4} p={[0, QUADRIL + 0.32, 0]} m={CAMISA} seg={18} />
        <Cil r1={0.14} r2={0.125} h={0.14} p={[0, QUADRIL + 0.07, 0]} m={CALCAO} seg={18} />
        {/* gola e cavas: o pescoco e os ombros saindo da regata */}
        <Cil r1={0.052} h={0.11} p={[0, OMBRO + 0.055, 0]} m={PELE} seg={12} />
        <group rotation={[0, -torcao * 0.8, 0]}>
          <mesh position={[0, OMBRO + 0.2, 0]} castShadow material={PELE} scale={[1, 1.12, 1.04]}
            geometry={geo("cab", () => new THREE.SphereGeometry(0.108, 20, 16))} />
          {/* O cabelo chega atrasado em relacao a cabeca: overlapping action.
              O PIVO TEM DE SER A CABECA. Estava no centro do grupo do corpo, la
              embaixo: com a calota a 1,6 de altura, um giro de 0,11 radiano
              jogava o cabelo 17 cm para o lado, e a cabeca toda tem 21 cm de
              largura. Lia como peruca escorregando, nao como cabelo. */}
          <group position={[0, OMBRO + 0.2, 0]} rotation={[0, arrasto * 2.0, arrasto * 1.0]}>
            {/* volume atras: so a calota deixava a nuca reta e o perfil nao lia */}
            <mesh position={[0, -0.015, -0.055]} material={CABELO} scale={[0.95, 1.0, 0.8]}
              geometry={geo("nuca", () => new THREE.SphereGeometry(0.1, 16, 12))} />
            {/* cabelo: calota um pouco maior que o cranio, aberta na frente */}
            <mesh position={[0, 0.035, -0.012]} material={CABELO} scale={[1.03, 0.78, 1.03]}
              geometry={geo("cbl", () => new THREE.SphereGeometry(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI / 1.85))} />
          </group>
          {/* orelhas: dois pontos pequenos que ajudam a ler o perfil de lado */}
          {[-1, 1].map((l) => (
            <mesh key={l} position={[l * 0.105, OMBRO + 0.2, -0.005]} material={PELE} scale={[0.5, 1, 0.8]}
              geometry={geo("ore", () => new THREE.SphereGeometry(0.032, 10, 8))} />
          ))}
        </group>
        {braco(1)}{braco(-1)}
      </group>
      {perna(1)}{perna(-1)}
    </group>
  );
};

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
