// "O mesmo caso, tres crimes diferentes" — questao de Direito Penal sobre o
// enquadramento da transmissao de HIV.
//
// PONTO DE VISTA. O caso chega pelos AUTOS, numa delegacia, e nao pela encenacao do
// ato. Isso e decisao editorial antes de ser estetica: o video e sobre TIPIFICAR, que
// e onde o aluno vai estar na prova, e encenar o ato poria uma pessoa vivendo com HIV
// no papel de vilao, que e assunto nenhum desta questao.
//
// NENHUM ROSTO DE FRENTE. O modelo nao sustenta plano frontal: ver o teste lado a lado
// em out/teste/rosto-liso-x-rosto-com-feicao.png. As cameras ficam atras, de lado, ou
// em cima da mesa, olhando o documento. Os dois planos que mais contam sao de cima,
// direto na folha, onde nao existe rosto nenhum para sustentar.
//
// O QUE NAO PODE SER DITO esta em producao/quiz/hiv-penal/QUESTAO-HIV.md. Em resumo:
// nao dizer que "cai o art. 130" como se fosse pacifico, nao dizer que o STJ errou ao
// falar em lesao "grave", e nao dizer "nao tem cura" seco, mas "nao ha cura disponivel".
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { FPS, f, fim, linhaDoTempo, Voz, Legenda, Handle } from "./alerta-kit";
import N from "../data/narracao-hiv.json";
import {
  SALA, Casca, MesaDeleg, Monitor, Teclado, Autos, Caneta, Arquivo, CadeiraDeleg,
  Calha, LuzDelegacia, PlacaSetor, TOPO,
} from "../tres/delegacia";
import { Luminaria, Contato, Estudante } from "../tres/quarto";

type V3 = [number, number, number];

// A cena 3 leva 3 s a mais: e a pausa da enquete, que precisa de tempo real para a
// pessoa parar o video. As outras correm no tamanho da fala.
const CENAS = [
  { id: "cena-01", base: 1.2 }, { id: "cena-02", base: 0 }, { id: "cena-03", base: 3.0 },
  { id: "cena-04", base: 0 }, { id: "cena-05", base: 0.8 }, { id: "cena-06", base: 0 },
  { id: "cena-07", base: 0 }, { id: "cena-08", base: 1.5 },
];
const TL = linhaDoTempo(CENAS, N as never, 0.12, 0.22);
export const TOTAL_HIV = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);

const SENTA: V3 = [0, 0, 0.25];
const FOLHA: V3 = [-0.14, TOPO + 0.003, 0.86];

type Olho = { de: V3; para: V3; alvo: V3 };
const OLHO: Record<string, Olho> = {
  // 1. aberto: estabelece a sala. Calha acesa, janela, arquivos, a mesa ao fundo.
  "cena-01": { de: [-1.58, 1.74, -1.98], para: [-1.42, 1.68, -1.74], alvo: [0.05, 1.05, 1.02] },
  // 2. sobre o ombro direito, na folha: os fatos chegando aos autos
  "cena-02": { de: [0.30, 1.78, -1.14], para: [0.24, 1.72, -0.94], alvo: [-0.08, 0.84, 0.92] },
  // 3. a pergunta: recua para caber os quatro cards na tela
  "cena-03": { de: [-0.46, 1.58, -1.34], para: [-0.36, 1.52, -1.14], alvo: [0.05, 1.06, 1.04] },
  // 4. DE CIMA, direto na folha. Sem rosto, e a 1,15 m a pasta inteira cabe no quadro.
  "cena-04": { de: [-0.14, 1.88, 0.80], para: [-0.14, 1.84, 0.84], alvo: [-0.14, 0.75, 0.87] },
  // 5. o gabarito sendo anotado: sobre o ombro, um pouco mais alto que a 2
  "cena-05": { de: [0.38, 1.82, -1.04], para: [0.30, 1.76, -0.86], alvo: [-0.08, 0.86, 0.94] },
  // 6. de cima de novo: e aqui que a primeira linha e riscada
  "cena-06": { de: [-0.12, 1.80, 0.86], para: [-0.16, 1.78, 0.82], alvo: [-0.14, 0.75, 0.87] },
  // 7. medio pela esquerda: entra quem esta de pe, de costas, e a sala respira
  "cena-07": { de: [-1.30, 1.56, -0.80], para: [-1.16, 1.50, -0.62], alvo: [0.30, 1.00, 0.82] },
  // 8. o mais aberto, com espaco em cima para a chamada final
  "cena-08": { de: [-1.48, 1.82, -2.08], para: [-1.32, 1.76, -1.88], alvo: [0.10, 1.00, 0.98] },
};

const Camera: React.FC<{ id: string }> = ({ id }) => {
  const { camera } = useThree();
  const fr = useCurrentFrame();
  const o = OLHO[id];
  const t = interpolate(fr, [f(S[id].ini), f(S[id].ini + S[id].dur)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const s = t * t * (3 - 2 * t);
  camera.position.set(
    o.de[0] + (o.para[0] - o.de[0]) * s,
    o.de[1] + (o.para[1] - o.de[1]) * s,
    o.de[2] + (o.para[2] - o.de[2]) * s,
  );
  camera.lookAt(o.alvo[0], o.alvo[1], o.alvo[2]);
  const seg = fr / FPS;
  const A = 0.0040;
  camera.position.x += Math.sin(seg * 2.9) * A + Math.sin(seg * 6.7 + 1.3) * A * 0.4;
  camera.position.y += Math.sin(seg * 2.3 + 1.1) * A * 0.34 + Math.sin(seg * 5.3 + 0.4) * A * 0.12;
  camera.position.z += Math.sin(seg * 1.9 + 2.2) * A * 0.45;
  camera.updateProjectionMatrix();
  return null;
};

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  // Uma pessoa so, de madrugada. Cheguei a montar uma segunda figura de pe (EmPe, em
  // tres/delegacia.tsx), mas com fov 42 em retrato o campo horizontal tem 24 graus: de
  // qualquer posicao util ela caia fora do quadro. E a sala vazia diz melhor "fim da
  // noite na delegacia", que e justamente a primeira frase da narracao.
  return (
    <>
      <Camera id={id} />
      <LuzDelegacia />
      <Casca />
      <Calha p={[0, SALA.teto - 0.10, 0.10]} />
      <Arquivo p={[-2.15, 0, -0.55]} giro={Math.PI / 2} n={4} />
      {/* Em retrato com fov 42, a parede da janela so aparece numa faixa de x -0,45 a
          1,27. Fora disso nao adianta decorar: nao entra em quadro nenhum. A placa e o
          armario de processos estao DENTRO dessa faixa, e sao o que diz reparticao. */}
      <Arquivo p={[1.12, 0, 1.34]} giro={Math.PI} n={4} />
      <PlacaSetor p={[1.00, 1.76, SALA.frente - 0.012]} giro={Math.PI} />
      <MesaDeleg>
        <Luminaria p={[0.74, TOPO, 1.22]} alvo={FOLHA} />
        <Monitor p={[-0.60, TOPO, 1.16]} giro={0.38} />
        <Teclado p={[-0.60, TOPO, 1.04]} giro={0.22} />
        <Autos p={FOLHA} giro={-0.07} />
        <Caneta p={[0.34, TOPO, 0.72]} giro={0.5} />
      </MesaDeleg>
      {/* sombras de contato: sem elas tudo le como colado por cima */}
      <Contato p={[-0.14, TOPO, 0.86]} larg={0.56} prof={0.42} />
      <Contato p={[-0.60, TOPO, 1.16]} larg={0.30} prof={0.26} />
      <Contato p={[-0.60, TOPO, 1.04]} larg={0.46} prof={0.19} />
      <Contato p={[0, 0, 1.0]} larg={1.85} prof={1.0} />
      <Contato p={[0, 0, 0.18]} larg={0.70} prof={0.70} />
      <Contato p={[-2.15, 0, -0.55]} larg={0.72} prof={0.57} />
      <Contato p={[1.12, 0, 1.34]} larg={0.72} prof={0.57} />
      <CadeiraDeleg p={[0, 0, 0.18]} giro={0.04} />
      <Estudante p={SENTA} t={t} />
    </>
  );
};

const Cena3D: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#090B10" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, near: 0.05, far: 60, position: [0, 1.5, -1.2] }}
      gl={{ antialias: true, toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.06 }}>
      <color attach="background" args={["#090B10"]} />
      <Palco id={id} />
    </ThreeCanvas>
    <AbsoluteFill style={{
      background: "linear-gradient(rgba(9,11,16,.82) 10%, rgba(9,11,16,.16) 27%, transparent 43%, transparent 76%, rgba(9,11,16,.80) 94%)",
    }} />
  </AbsoluteFill>
);

const Pelicula: React.FC = () => {
  const fr = useCurrentFrame();
  const semente = fr % 13;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
        <filter id={`graoH${semente}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={semente} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#graoH${semente})`} />
      </svg>
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse 70% 56% at 50% 44%, rgba(0,0,0,0) 56%, rgba(0,0,0,.36) 100%)",
      }} />
    </AbsoluteFill>
  );
};

export const CasoHIV: React.FC = () => {
  const fr = useCurrentFrame();
  const atual = TL.find((c) => fr >= f(c.ini) && fr < f(c.ini + c.dur)) ?? TL[TL.length - 1];
  return (
    <AbsoluteFill style={{ background: "#090B10" }}>
      <Cena3D id={atual.id} />
      <Pelicula />
      <Legenda N={N as never} tl={TL} y={1420} />
      <Handle />
      {TL.map((c) => <Voz key={c.id} N={N as never} id={c.id} at={c.fala} />)}
    </AbsoluteFill>
  );
};
