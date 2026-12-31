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
import { Diorama, LuzPista, PISTA, raiaZ, Cancela, Cronometro, EspelhoPista } from "../tres/pista-maquete";
import { COR } from "../tres/maquete";

type V3 = [number, number, number];

// RITMO: a primeira versao deixava 1,26 s de silencio medio entre uma fala e a
// seguinte, e 2,15 s no pior caso. Para Reel isso arrasta. As duracoes minimas
// foram quase todas a zero, para a cena durar o tamanho da fala, e a entrada e a
// sobra cairam para 0,12 s e 0,22 s: cerca de um terco de segundo entre falas.
// Ficam com minimo so a abertura e o fecho, que precisam de ar para o cartao ler.
const CENAS = [
  { id: "cena-01", base: 2.6 }, { id: "cena-02", base: 0 }, { id: "cena-03", base: 0 },
  { id: "cena-04", base: 0 }, { id: "cena-05", base: 0 }, { id: "cena-06", base: 2.0 },
  { id: "cena-07", base: 0 }, { id: "cena-08", base: 0 }, { id: "cena-09", base: 3.0 },
];
const TL = linhaDoTempo(CENAS, N as never, 0.12, 0.22);
export const TOTAL_IDADE = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);

const TRES = ["cena-03", "cena-04", "cena-05", "cena-06", "cena-07", "cena-08"];

type Olho = { de: V3; para: V3; alvo: V3 };
// Camera sempre ao longo da pista, nao atravessada: em 1080x1920 a largura visivel
// e so 0,432 x a distancia, entao o que cabe no quadro vertical e a PROFUNDIDADE.
// De lado, a maquete de 20 de comprimento so caberia inteira a 46 de distancia, e
// ai ja nao se le como maquete, se le como mapa.
const OLHO: Record<string, Olho> = {
  // rente aos blocos de partida, raia por raia: "vai ter mais gente na disputa"
  // de lado e um pouco acima, para a FILEIRA de blocos aparecer: rente a raia so se
  // via um bloco, e a fala e "vai ter mais gente na disputa".
  "cena-03": { de: [-12.8, 2.3, 7.4], para: [-10.6, 1.8, 5.8], alvo: [-8.0, 0.4, 0] },
  // a cancela abrindo sobre a raia: a chance que ontem nao existia
  "cena-04": { de: [-7.4, 2.7, 6.6], para: [-5.2, 2.2, 5.2], alvo: [-1.4, 1.0, 0] },
  // o cronometro deitado na raia: o prazo que o aluno de 25 ganhou
  "cena-05": { de: [-2.8, 2.4, 5.4], para: [-0.8, 1.9, 4.0], alvo: [1.8, 0.6, 0] },
  // plano de maquete, com a borda da base a vista: o sol brilha pra todo mundo
  "cena-06": { de: [-15.5, 9.4, 12.6], para: [-12.2, 8.0, 10.4], alvo: [0, 0.4, 0] },
  // travelling lateral atravessando as raias: "olha pro lado o quanto voce quiser"
  "cena-07": { de: [-4.6, 1.5, 6.2], para: [3.4, 1.5, 6.2], alvo: [-3.2, 0.55, 0] },
  // o espelho sozinho na raia em destaque
  "cena-08": { de: [-6.0, 2.1, 4.8], para: [-4.0, 1.7, 3.6], alvo: [0, 1.2, 0] },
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
  camera.updateProjectionMatrix();
  return null;
};

const RAIA = 2; // a raia em destaque, a do aluno

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const seg = (fr - f(S[id].ini)) / FPS;
  const abre = id === "cena-04"
    ? interpolate(seg, [0.6, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : id === "cena-03" ? 0 : 1;
  return (
    <>
      <Camera id={id} />
      <fog attach="fog" args={["#0E0E11", 22, 64]} />
      <LuzPista />
      <Diorama livre={RAIA} blocos={id !== "cena-08"} />
      {(id === "cena-03" || id === "cena-04") && (
        <Cancela p={[-2.2, 0.015, raiaZ(RAIA) - PISTA.passo / 2]} abre={abre} />
      )}
      {id === "cena-05" && <Cronometro p={[2.0, 0.015, raiaZ(RAIA)]} e={0.95} t={seg} />}
      {id === "cena-08" && <EspelhoPista p={[0.4, 0.015, raiaZ(RAIA)]} giro={-Math.PI / 2} larg={1.3} alt={2.3} />}
    </>
  );
};

const Cena3D: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#0E0E11" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, near: 0.3, far: 140, position: [0, 2.5, 7] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.3 }}>
      <color attach="background" args={["#0E0E11"]} />
      <Palco id={id} />
    </ThreeCanvas>
    {/* escurece topo e rodape para o texto respirar sobre a maquete */}
    <AbsoluteFill style={{
      background: "linear-gradient(rgba(14,14,17,.92) 15%, rgba(14,14,17,.3) 38%, transparent 54%, transparent 72%, rgba(14,14,17,.9) 90%)",
    }} />
  </AbsoluteFill>
);

export const Idade35: React.FC = () => {
  const fr = useCurrentFrame();
  const id = TL.find((t) => fr < f(t.ini + t.dur))?.id ?? TL[TL.length - 1].id;
  const prog = Math.min(1, Math.max(0, (fr - f(S[id].ini)) / Math.max(1, f(S[id].dur))));
  return (
    <AbsoluteFill>
      {TRES.includes(id) ? <Cena3D id={id} /> : <Fundo />}
      <Handle />

      {/* Avanco lento sobre o texto da cena. Sem isso os cartoes ficavam imoveis
          entre uma cena e outra, que foi a outra queixa do ritmo. */}
      <AbsoluteFill style={{
        transform: `scale(${1 + 0.055 * prog}) translateY(${-20 * prog}px)`,
        transformOrigin: "50% 45%",
      }}>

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

      </AbsoluteFill>

      {TL.map((t) => <Voz key={t.id} N={N as never} id={t.id} at={t.fala} />)}
      <Trilha arquivo="trilha-virada-2027.wav" total={TOTAL_IDADE} vol={0.1} />
      <Legenda N={N as never} tl={TL} y={1430} />
    </AbsoluteFill>
  );
};
