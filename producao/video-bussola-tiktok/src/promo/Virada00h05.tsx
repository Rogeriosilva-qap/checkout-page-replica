// "00h05" — video de virada de ano.
//
// A premissa e do Rogerio: enquanto a cidade solta fogos, tem gente sentada estudando.
// O video nao promete aprovacao nem desconto; e peca de marca, nao de oferta, e so no
// fim chama para o material.
//
// DESENHO DA CENA. A pessoa estuda DE FRENTE para a janela, e a camera fica quase
// sempre ATRAS dela. Isso nao e escolha de gosto: figura low-poly denuncia na hora pelo
// rosto, e contraluz de janela transforma a mesma figura em SILHUETA, que e o que o olho
// aceita como real. Por isso o rosto nunca aparece e `susto` fica em zero.
//
// AS DUAS LUZES. A luminaria e a luz principal, quente e parada. Os fogos entram pela
// janela, frios e pulsando, e projetam a sombra do caixilho na parede do fundo. A cena
// inteira vive dessa disputa; o resto do quarto fica em preto com informacao, nunca em
// preto esmagado (ver exposicao do tone mapping, abaixo de 1,1 de proposito).
//
// Paleta do perfil (preto e vermelho) na camada 2D, por ser conteudo do perfil de
// concursos. A cupula da luminaria e vermelha de proposito: e o vermelho da marca
// aparecendo como objeto da cena, nao como adesivo por cima.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { FPS, f, fim, linhaDoTempo, Voz, Titulo, Legenda, Handle } from "./alerta-kit";
import N from "../data/narracao-virada.json";
import {
  QUARTO, Casca, MesaEstudo, Luminaria, Caderno, Fone, Caneca, Cama,
  CadeiraSimples, Contato, Estudante, LuzQuarto, LuzFogos, CeuFogos, estouros, type Estouro,
} from "../tres/quarto";

type V3 = [number, number, number];

// Ar so na abertura, no estouro grande e no fecho. O miolo corre no tamanho da fala,
// como no video da idade: entrada 0,12 s e sobra 0,22 s.
const CENAS = [
  { id: "cena-01", base: 3.0 }, { id: "cena-02", base: 0 }, { id: "cena-03", base: 0 },
  { id: "cena-04", base: 0 }, { id: "cena-05", base: 0 }, { id: "cena-06", base: 3.2 },
  { id: "cena-07", base: 0 }, { id: "cena-08", base: 0 }, { id: "cena-09", base: 3.2 },
  { id: "cena-10", base: 3.8 },
];
const TL = linhaDoTempo(CENAS, N as never, 0.12, 0.22);
export const TOTAL_00H05 = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);
const TOTAL_S = fim(TL);

// Quem senta afunda 0,095: assim a mao de `Pessoa`, que nasce fixa em y = 1,16, encosta
// na superficie do tampo (1,02 + metade da espessura = 1,065) em vez de flutuar acima.
const TOPO = QUARTO.mesa.tampo + 0.0175;      // superficie do tampo
const NOTA: V3 = [0.04, TOPO + 0.003, 0.86];  // caderno aberto, sob a luminaria
const SENTA: V3 = [0, 0, 0.25];               // quem senta, perto da mesa

type Olho = { de: V3; para: V3; alvo: V3 };
// O quarto e pequeno (x de -2,6 a 2,6; z de -2,4 a 2,1), entao a camera anda pouco:
// deslocamento grande aqui vira enjoo, nao movimento. Os alvos sao sempre a mesa, a
// janela ou a silhueta, nunca o meio do quarto.
const OLHO: Record<string, Olho> = {
  // 1. abre no detalhe: so a luminaria e o caderno. Distancia de 0,55 m.
  "cena-01": { de: [-0.50, 1.50, -1.34], para: [-0.44, 1.45, -1.14], alvo: [0.06, 1.18, 1.06] },
  // 2. de baixo para a janela: "a cidade inteira olhando pro ceu"
  "cena-02": { de: [0.82, 1.38, 0.28], para: [0.72, 1.45, 0.44], alvo: [-0.10, 1.82, 1.30] },
  // 3. o plano que resume tudo: nuca, mesa, luminaria, janela, nessa ordem.
  //    A 1,7 m a cabeca ocupa 17% da altura do quadro e os ombros 55% da largura.
  "cena-03": { de: [-0.45, 1.52, -1.25], para: [-0.32, 1.45, -0.98], alvo: [0, 1.12, 1.10] },
  // 4. por cima do ombro direito
  "cena-04": { de: [0.62, 1.38, -0.45], para: [0.50, 1.32, -0.22], alvo: [0.10, 1.00, 1.00] },
  // 5. de perfil contra a janela: aqui ele e silhueta pura
  "cena-05": { de: [1.25, 1.18, 0.55], para: [1.12, 1.16, 0.42], alvo: [-0.20, 1.05, 0.45] },
  // 6. a janela no estouro grande
  "cena-06": { de: [-0.10, 1.25, -0.50], para: [0.02, 1.30, -0.20], alvo: [0, 1.80, 1.30] },
  // 7. volta para a poca de luz no caderno
  "cena-07": { de: [0.42, 1.52, -1.40], para: [0.32, 1.46, -1.14], alvo: [0.02, 1.10, 1.12] },
  // 8. o mais aberto que o quarto permite
  "cena-08": { de: [-1.35, 1.75, -1.55], para: [-1.15, 1.68, -1.40], alvo: [0.05, 1.05, 0.95] },
  // 9. aproximacao lenta por tras, para o fecho
  "cena-09": { de: [-0.35, 1.45, -1.10], para: [-0.24, 1.38, -0.80], alvo: [0, 1.20, 1.20] },
  // 10. aberto, com espaco em cima para a chamada
  "cena-10": { de: [-0.50, 1.55, -1.30], para: [-0.40, 1.50, -1.15], alvo: [0, 1.15, 1.05] },
};

// Fogos: lista fixa para o video inteiro, mais tres estouros postos a mao nos momentos
// em que a fala pede ("olhando pro ceu" e "primeiro de janeiro"). Sem esses tres, o
// hash as vezes deixava justo essas duas cenas no escuro.
const FOGOS: Estouro[] = [
  ...estouros(34, TOTAL_S),
  { t0: S["cena-02"].fala + 0.45, dur: 2.6, cor: "#FFE1A6", p: [-3.2, 8.2, 24], raio: 3.0, n: 52 },
  { t0: S["cena-02"].fala + 1.55, dur: 2.2, cor: "#8AD7FF", p: [4.0, 7.6, 30], raio: 2.4, n: 44 },
  { t0: S["cena-06"].fala + 0.30, dur: 3.0, cor: "#FFF3D6", p: [0.6, 9.6, 21], raio: 3.6, n: 60 },
  { t0: S["cena-06"].fala + 1.05, dur: 2.8, cor: "#FF8A5C", p: [-4.2, 7.4, 25], raio: 2.6, n: 48 },
  { t0: S["cena-06"].fala + 1.70, dur: 2.6, cor: "#8AD7FF", p: [5.0, 9.2, 28], raio: 2.4, n: 44 },
  { t0: S["cena-02"].fala + 0.95, dur: 2.6, cor: "#FFB03A", p: [2.8, 9.8, 26], raio: 2.4, n: 44 },
];

const Camera: React.FC<{ id: string }> = ({ id }) => {
  const { camera } = useThree();
  const fr = useCurrentFrame();
  const o = OLHO[id];
  const t = interpolate(fr, [f(S[id].ini), f(S[id].ini + S[id].dur)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  // suavizado nas pontas: camera que arranca e para seco le como animacao, nao como mao
  const s = t * t * (3 - 2 * t);
  camera.position.set(
    o.de[0] + (o.para[0] - o.de[0]) * s,
    o.de[1] + (o.para[1] - o.de[1]) * s,
    o.de[2] + (o.para[2] - o.de[2]) * s,
  );
  camera.lookAt(o.alvo[0], o.alvo[1], o.alvo[2]);
  // Tremor de mao bem menor que no video da pista: ali a camera estava a 12 de
  // distancia, aqui esta a 2. A mesma amplitude, de perto, vira terremoto.
  const seg = fr / FPS;
  const A = 0.0045;
  camera.position.x += Math.sin(seg * 2.9) * A + Math.sin(seg * 6.7 + 1.3) * A * 0.4;
  camera.position.y += Math.sin(seg * 2.3 + 1.1) * A * 0.34 + Math.sin(seg * 5.3 + 0.4) * A * 0.12;
  camera.position.z += Math.sin(seg * 1.9 + 2.2) * A * 0.45;
  camera.updateProjectionMatrix();
  return null;
};

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;            // tempo do video inteiro: os fogos nao reiniciam a cada corte
  return (
    <>
      <Camera id={id} />
      <LuzQuarto />
      <LuzFogos lista={FOGOS} t={t} />
      <CeuFogos lista={FOGOS} t={t} />
      <Casca />
      <Cama p={[-1.25, 0, -0.35]} />
      <MesaEstudo>
        <Luminaria p={[0.44, TOPO, 1.02]} alvo={NOTA} />
        <Caderno p={NOTA} giro={-0.06} />
        <Fone p={[-0.42, TOPO + 0.037, 1.05]} giro={0.5} />
      {/* sombras de contato dos objetos de mesa: sem elas tudo le como flutuando */}
      <Contato p={[-0.42, TOPO, 1.05]} larg={0.20} prof={0.17} />
      <Contato p={[-0.24, TOPO, 0.80]} larg={0.13} prof={0.13} />
      <Contato p={[0.04, TOPO, 0.86]} larg={0.52} prof={0.40} />
        <Caneca p={[-0.24, TOPO, 0.80]} />
      </MesaEstudo>
      <CadeiraSimples p={[0, 0, 0.18]} />
      {/* oclusao de contato: sem ela os moveis ficam colados por cima do piso */}
      <Contato p={[0, 0, 1.0]} larg={1.55} prof={0.85} />
      <Contato p={[0, 0, 0.18]} larg={0.62} prof={0.62} />
      <Contato p={[-1.25, 0, -0.35]} larg={1.15} prof={2.15} />
      <Contato p={[0.1, 0, 0.62]} larg={0.5} prof={0.42} />
      <Estudante p={SENTA} t={t} />
    </>
  );
};

const Cena3D: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#07080C" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, near: 0.05, far: 140, position: [0, 1.5, -1.2] }}
      gl={{ antialias: true, toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.05 }}>
      <color attach="background" args={["#07080C"]} />
      <Palco id={id} />
    </ThreeCanvas>
    {/* escurece topo e rodape para o texto respirar; mais suave que nos outros videos,
        porque aqui a propria cena ja e escura e duas camadas escuras fecham o quadro */}
    <AbsoluteFill style={{
      background: "linear-gradient(rgba(7,8,12,.80) 9%, rgba(7,8,12,.14) 26%, transparent 42%, transparent 78%, rgba(7,8,12,.78) 94%)",
    }} />
  </AbsoluteFill>
);

/** Grao de pelicula e vinheta. Mais grao que nos outros videos: cena escura filmada de
    verdade TEM ruido de sensor, e cena escura limpa demais e o que mais entrega CG. */
const Pelicula: React.FC = () => {
  const fr = useCurrentFrame();
  const semente = fr % 13;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.13 }}>
        <filter id={`graoV${semente}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={semente} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#graoV${semente})`} />
      </svg>
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse 70% 56% at 50% 44%, rgba(0,0,0,0) 56%, rgba(0,0,0,.34) 100%)",
      }} />
    </AbsoluteFill>
  );
};

export const Virada00h05: React.FC = () => {
  const fr = useCurrentFrame();
  const atual = TL.find((c) => fr >= f(c.ini) && fr < f(c.ini + c.dur)) ?? TL[TL.length - 1];
  return (
    <AbsoluteFill style={{ background: "#07080C" }}>
      <Cena3D id={atual.id} />
      <Pelicula />
      {atual.id === "cena-01" && (
        <Titulo t="00h05" size={200} at={f(S["cena-01"].ini) + 6} style={{ top: 300 }} />
      )}
      {atual.id === "cena-06" && (
        <Titulo t="1º DE JANEIRO NÃO APROVA NINGUÉM" size={74} destaque="#FFFFFF"
          at={f(S["cena-06"].fala) + 4} style={{ top: 268 }} />
      )}
      <Legenda N={N as never} tl={TL} y={1430} />
      <Handle />
      {TL.map((c) => <Voz key={c.id} N={N as never} id={c.id} at={c.fala} />)}
    </AbsoluteFill>
  );
};
