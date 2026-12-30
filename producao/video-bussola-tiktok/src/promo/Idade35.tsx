// Video sobre a Lei 15.598/2026, que fixou em 35 anos a idade maxima de ingresso nas
// policias militares e nos corpos de bombeiros militares dos Estados e do DF.
//
// FATO CONFERIDO no texto oficial do Planalto antes de produzir. O inciso XI acrescentado
// ao art. 13 da Lei 14.751/2023 diz, literalmente: "ter, na data da publicacao do edital
// do concurso publico, no maximo 35 (trinta e cinco) anos, ou, no caso dos oficiais
// medicos, de saude ou de outras especializacoes eventualmente existentes em ambito
// estadual ou distrital, 40 (quarenta) anos."
//
// O ALCANCE E ESTREITO e o video diz isso na fala E na tela: vale para PM e Corpo de
// Bombeiros Militar. NAO alcanca Policia Civil, Policia Federal, PRF, Policia Penal nem
// guarda municipal. Dizer "concursos policiais" seria errado e renderia correcao nos
// comentarios.
//
// A tese e do Rogerio: a mudanca e boa para quem passou dos 30 e tambem para o aluno
// jovem, que ganha prazo; e o obstaculo de cada um nao e o outro candidato.
//
// Paleta do perfil (preto e vermelho), por ser conteudo do perfil de concursos.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  FPS, f, fim, linhaDoTempo, Voz, Trilha, Titulo, Legenda, Handle, Fundo,
} from "./alerta-kit";
import N from "../data/narracao-idade.json";
import { ARENA, Piso, Raias, raiaX, Figura, Espelho, LuzArena } from "../tres/arena";

type V3 = [number, number, number];

const LARG = 1.2;          // largura da raia
const EU = raiaX(2, 5, LARG); // raia do aluno: a do meio

const CENAS = [
  { id: "cena-01", base: 3.6 }, { id: "cena-02", base: 3.0 }, { id: "cena-03", base: 3.0 },
  { id: "cena-04", base: 3.0 }, { id: "cena-05", base: 3.0 }, { id: "cena-06", base: 3.4 },
  { id: "cena-07", base: 3.0 }, { id: "cena-08", base: 3.0 }, { id: "cena-09", base: 4.0 },
];
const TL = linhaDoTempo(CENAS, N as never, 0.25, 0.75);
export const TOTAL_IDADE = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);

const TRES = ["cena-03", "cena-04", "cena-05", "cena-06", "cena-07", "cena-08"];
const PISTA = ["cena-03", "cena-04", "cena-05", "cena-06"];

type Olho = { de: V3; para: V3; alvo: V3; quente: number };
const OLHO: Record<string, Olho> = {
  // Camera afastada: a 7 de distancia a figura saia cortada na coxa. Pela regra do
  // enquadramento (altura visivel ~0,768 x distancia) uma figura de 1,8 so sobra espaco
  // em volta a partir de uns 9.
  // olhando para a raia do lado, que e o gesto de quem reclama da concorrencia
  "cena-03": { de: [1.7, 3.0, 9.8], para: [1.2, 2.95, 8.9], alvo: [0, 1.0, -2.2], quente: 0.1 },
  // os vizinhos de raia
  "cena-04": { de: [-2.0, 2.8, 9.4], para: [-1.4, 2.75, 8.5], alvo: [0, 1.0, -2.2], quente: 0.15 },
  // a pista aberta a frente: o "prazo" de que a narracao fala
  "cena-05": { de: [0, 3.2, 10.8], para: [0, 3.1, 9.7], alvo: [0, 1.0, -5.0], quente: 0.2 },
  // plano aberto, todas as raias: o sol brilha para todo mundo
  "cena-06": { de: [0, 5.2, 13.4], para: [0, 5.0, 12.4], alvo: [0, 0.7, -7.0], quente: 0.3 },
  // Espelho visto POR TRAS DO OMBRO: a camera fica atras do aluno e olha para dentro do
  // espelho, onde o reflexo encara de volta. De lado, como estava antes, o reflexo lia
  // como uma segunda pessoa ao lado, e nao como reflexo.
  "cena-07": { de: [0.2, 1.95, 7.1], para: [0.1, 1.9, 6.6], alvo: [0, 1.15, 0], quente: 0.75 },
  "cena-08": { de: [0.1, 1.85, 6.6], para: [0, 1.8, 6.2], alvo: [0, 1.2, 0], quente: 1.0 },
};

const Camera: React.FC<{ id: string }> = ({ id }) => {
  const { camera } = useThree();
  const fr = useCurrentFrame();
  const o = OLHO[id];
  const t = interpolate(fr, [f(S[id].ini), f(S[id].ini + S[id].dur)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  camera.position.set(
    o.de[0] + (o.para[0] - o.de[0]) * t,
    o.de[1] + (o.para[1] - o.de[1]) * t,
    o.de[2] + (o.para[2] - o.de[2]) * t,
  );
  camera.lookAt(o.alvo[0], o.alvo[1], o.alvo[2]);
  return null;
};

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const o = OLHO[id];
  const naPista = PISTA.includes(id);
  // passada: oscila as pernas e os bracos para a figura nao ficar parada feito estatua
  const passo = Math.sin((fr / FPS) * 5.4);
  // na cena 03 a cabeca vira para a raia do lado e volta devagar
  const vira = id === "cena-03"
    ? interpolate(fr, [f(S["cena-03"].ini), f(S["cena-03"].ini + 1.2)], [0, -0.85], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      })
    : 0;
  return (
    <>
      <Camera id={id} />
      <fog attach="fog" args={[ARENA.chaoLonge, 7, 26]} />
      <LuzArena quente={o.quente} />
      <Piso />
      {naPista ? (
        <>
          <Raias n={5} larg={LARG} destaque={2} />
          {/* o aluno, de costas, correndo para o fundo da pista */}
          <Figura p={[EU, 0, 0]} giro={Math.PI} cabeca={vira} passo={passo} />
          {/* concorrentes, mais escuras: estao na cena, mas nao sao o assunto */}
          <Figura p={[raiaX(1, 5, LARG), 0, -0.9]} giro={Math.PI} tom={0.52} passo={Math.sin((fr / FPS) * 5.4 + 1.1)} />
          <Figura p={[raiaX(3, 5, LARG), 0, -0.4]} giro={Math.PI} tom={0.52} passo={Math.sin((fr / FPS) * 5.4 + 2.3)} />
          <Figura p={[raiaX(0, 5, LARG), 0, -1.8]} giro={Math.PI} tom={0.34} passo={Math.sin((fr / FPS) * 5.4 + 0.4)} />
          <Figura p={[raiaX(4, 5, LARG), 0, -1.4]} giro={Math.PI} tom={0.34} passo={Math.sin((fr / FPS) * 5.4 + 3.0)} />
        </>
      ) : (
        <>
          {/* O espelho de perfil, visto de lado, com as duas figuras SIMETRICAS em volta.
              E a simetria que o olho le como reflexo: por tras do ombro, ou de lado com
              as figuras desalinhadas, as duas liam como duas pessoas diferentes. Aqui o
              espelho fica de fio, virado 90 graus, e aparece como uma linha vermelha
              vertical exatamente no meio das duas. */}
          <group rotation={[0, Math.PI / 2, 0]}>
            <Espelho p={[0, 0, 0]} larg={1.9} alt={2.8} />
          </group>
          <Figura p={[0.92, 0, 0]} giro={-Math.PI / 2} />
          <Figura p={[-0.92, 0, 0]} giro={Math.PI / 2} tom={0.82} />
        </>
      )}
    </>
  );
};

const Cena3D: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: ARENA.chaoLonge }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, position: [0, 2.5, 7] }}
      gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.3 }}>
      <Palco id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const Idade35: React.FC = () => {
  const fr = useCurrentFrame();
  const id = TL.find((t) => fr < f(t.ini + t.dur))?.id ?? TL[TL.length - 1].id;
  return (
    <AbsoluteFill>
      {TRES.includes(id) ? <Cena3D id={id} /> : <Fundo />}
      <Handle />

      {id === "cena-01" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 480 }}>
            <Titulo t={"MUDOU A *IDADE*"} size={118} at={f(S["cena-01"].ini) + 4} />
          </div>
          <div style={{
            position: "absolute", left: 0, right: 0, top: 700, textAlign: "center",
            fontFamily: "Inter", fontWeight: 900, fontSize: 420, lineHeight: 1,
            color: "#E3192B", fontStyle: "italic",
            opacity: interpolate(fr, [f(S["cena-01"].ini) + 14, f(S["cena-01"].ini) + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>35</div>
        </>
      ) : null}

      {/* o alcance tem de aparecer na TELA, nao so na legenda do post */}
      {id === "cena-02" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 420 }}>
            <Titulo t={"LEI *15.598/2026*"} size={104} at={f(S["cena-02"].ini) + 4} />
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 640 }}>
            <Titulo t={"VALE PARA *PM* E *BOMBEIROS MILITARES*"} size={74} at={f(S["cena-02"].ini) + 16} />
          </div>
          <div style={{
            position: "absolute", left: 80, right: 80, top: 960, textAlign: "center",
            fontFamily: "JetBrains Mono", fontWeight: 700, fontSize: 34, lineHeight: 1.45,
            color: "rgba(255,255,255,.62)", letterSpacing: 0.5,
            opacity: interpolate(fr, [f(S["cena-02"].ini) + 30, f(S["cena-02"].ini) + 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>
            não alcança PC · PF · PRF · Polícia Penal · GM
            <br />idade conferida na data do edital
          </div>
        </>
      ) : null}

      {id === "cena-06" ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
          <Titulo t={"O SOL BRILHA PRA *TODO MUNDO*"} size={92} at={f(S["cena-06"].fala) + 4} />
        </div>
      ) : null}

      {id === "cena-08" ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 280 }}>
          <Titulo t={"O OBSTÁCULO NÃO É O *OUTRO*"} size={88} at={f(S["cena-08"].ini) + 6} />
        </div>
      ) : null}

      {id === "cena-09" ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 760 }}>
          <Titulo t={"ESTUDA. *ATÉ PASSAR.*"} size={126} at={f(S["cena-09"].ini) + 4} />
        </div>
      ) : null}

      {TL.map((t) => <Voz key={t.id} N={N as never} id={t.id} at={t.fala} />)}
      <Trilha arquivo="trilha-virada-2027.wav" total={TOTAL_IDADE} vol={0.1} />
      <Legenda N={N as never} tl={TL} y={1430} />
    </AbsoluteFill>
  );
};
