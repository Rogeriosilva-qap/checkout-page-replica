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
import { Diorama, LuzPista, PISTA, raiaZ, Cancela, Cronometro, EspelhoPista, Atleta } from "../tres/pista-maquete";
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
  { id: "cena-07", base: 0 }, { id: "cena-08", base: 0 }, { id: "cena-09", base: 2.4 },
  { id: "cena-10", base: 3.4 },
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
  "cena-03": { de: [-14.2, 3.0, 9.2], para: [-12.2, 2.5, 7.8], alvo: [-8.2, 0.6, 0] },
  // a cancela abrindo sobre a raia: a chance que ontem nao existia
  "cena-04": { de: [-10.2, 3.6, 12.2], para: [-7.0, 3.2, 11.2], alvo: [-1.4, 1.0, 0] },
  // o cronometro deitado na raia: o prazo que o aluno de 25 ganhou
  "cena-05": { de: [-3.8, 3.5, 13.0], para: [0.8, 3.1, 11.8], alvo: [1.6, 0.9, 0.5] },
  // plano de maquete, com a borda da base a vista: o sol brilha pra todo mundo
  "cena-06": { de: [-15.5, 9.4, 12.6], para: [-12.2, 8.0, 10.4], alvo: [0, 0.4, 0] },
  // travelling lateral atravessando as raias: "olha pro lado o quanto voce quiser"
  "cena-07": { de: [-6.4, 2.8, 11.8], para: [1.6, 2.8, 11.8], alvo: [-3.2, 0.55, 0] },
  // o espelho sozinho na raia em destaque
  "cena-08": { de: [-10.5, 2.9, 2.9], para: [-8.5, 2.5, 2.3], alvo: [0.6, 1.15, -0.725] },
};

// Uma figura so, do tamanho de figura de maquete, na raia em destaque. Onde ela
// corre, a posicao em X vem do tempo da cena; onde ela espera, fica parada.
// Agora o percurso sai da VELOCIDADE, nao o contrario. Antes eu escolhia dois
// pontos, e a distancia dividida pelo tempo dava velocidades de 0,74 a 3,50 por
// segundo enquanto a perna balancava sempre na mesma cadencia - a definicao de
// patinar. Cada cena ganha a velocidade que a fala pede, e o trecho vem dela.
const PERCURSO: Record<string, { de: number; v: number }> = {
  "cena-04": { de: -6.2, v: 3.0 },  // atravessa a cancela correndo
  "cena-05": { de: -3.0, v: 1.5 },  // passa pelo cronometro num passo firme
  "cena-06": { de: -5.0, v: 3.5 },  // plano aberto, corrida de verdade
  "cena-07": { de: -4.6, v: 1.4 },  // olhando para o lado, entao anda
};

const RAIA = 2; // a raia em destaque, a do aluno

// Em 1080x1920 a largura visivel e so 0,432 x a distancia: a 8,5 de distancia cabem
// 3,7 de largura. Com alvo fixo, o atleta correndo saia de quadro em poucos quadros.
// Nas cenas de corrida a camera PERSEGUE ele; o plano aberto da cena 06 mantem alvo
// fixo, porque ali o assunto e a maquete inteira, nao a figura.
const SEGUE = ["cena-04", "cena-07"];
const andado = (id: string, t: number) => {
  const c = PERCURSO[id];
  return c ? c.v * S[id].dur * t : 0;
};
const xAtleta = (id: string, t: number) => {
  const c = PERCURSO[id];
  return c ? c.de + andado(id, t) : 0;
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
  if (SEGUE.includes(id)) {
    camera.lookAt(xAtleta(id, t), 0.95, raiaZ(RAIA));
  } else {
    camera.lookAt(o.alvo[0], o.alvo[1], o.alvo[2]);
  }
  // Tremor de mao: somas de senos em frequencias que nao fecham entre si, para o
  // padrao nao repetir no olho. Vem do numero do quadro, nunca de sorteio, senao
  // cada quadro renderizado em paralelo tremeria para um lado.
  const seg = fr / FPS;
  const A = 0.028;
  camera.position.x += Math.sin(seg * 2.9) * A + Math.sin(seg * 6.7 + 1.3) * A * 0.45;
  camera.position.y += Math.sin(seg * 2.3 + 1.1) * A * 0.38 + Math.sin(seg * 5.3 + 0.4) * A * 0.14;
  camera.position.z += Math.sin(seg * 1.9 + 2.2) * A * 0.5;
  camera.updateProjectionMatrix();
  return null;
};

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const seg = (fr - f(S[id].ini)) / FPS;
  const t = interpolate(fr, [f(S[id].ini), f(S[id].ini + S[id].dur)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const abre = id === "cena-04"
    ? interpolate(seg, [0.5, 1.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : id === "cena-03" ? 0 : 1;
  const corrida = PERCURSO[id];
  return (
    <>
      <Camera id={id} />
      <fog attach="fog" args={["#0E0E11", 22, 64]} />
      <LuzPista />
      <Diorama livre={RAIA} blocos={id !== "cena-08"} />
      {(id === "cena-03" || id === "cena-04") && (
        <Cancela p={[-2.2, 0.015, raiaZ(RAIA) - PISTA.passo / 2]} abre={abre} />
      )}
      {/* fora da raia do atleta: na raia dele, o corredor passava por cima */}
      {id === "cena-05" && <Cronometro p={[2.6, 0.015, raiaZ(RAIA) + 2.5]} e={0.95} t={seg} />}
      {id === "cena-08" && <EspelhoPista p={[0.6, 0.015, raiaZ(RAIA)]} giro={-Math.PI / 2} larg={1.5} alt={2.4} />}

      {/* parada nos blocos, esperando a largada */}
      {id === "cena-03" && (
        <Atleta p={[-8.1, 0.015, raiaZ(RAIA)]} giro={Math.PI / 2} v={0} />
      )}
      {/* De frente para o espelho, e o reflexo dele do outro lado do vidro.
          O espelho esta em x = 0,6, entao a imagem de quem esta em x = -1,0 cai
          em x = 2,2, virada ao contrario. O vidro escuro por cima tinge a copia
          e ela le como reflexo, nao como segunda pessoa. */}
      {id === "cena-08" && (
        <>
          <Atleta p={[-1.2, 0.015, raiaZ(RAIA) - 1.0]} giro={Math.PI / 2} v={0} />
          <Atleta p={[2.4, 0.015, raiaZ(RAIA) - 1.0]} giro={-Math.PI / 2} v={0} />
        </>
      )}
      {corrida && (
        <Atleta p={[xAtleta(id, t), 0.015, raiaZ(RAIA)]} giro={Math.PI / 2}
          v={corrida.v} dist={andado(id, t)} />
      )}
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

/** Grao de pelicula e vinheta. O grao muda de desenho a cada quadro, pelo numero
    do quadro, para nao congelar como sujeira na lente. */
const Pelicula: React.FC = () => {
  const fr = useCurrentFrame();
  const semente = fr % 13;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.09 }}>
        <filter id={`grao${semente}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={semente} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grao${semente})`} />
      </svg>
      <AbsoluteFill style={{
        background: "radial-gradient(ellipse 74% 60% at 50% 46%, rgba(0,0,0,0) 56%, rgba(0,0,0,.38) 100%)",
      }} />
    </AbsoluteFill>
  );
};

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

      {id === "cena-10" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 620 }}>
            <Titulo t={"VOCÊ NÃO PRECISA FAZER ISSO *SOZINHO*"} size={88} at={f(S["cena-10"].ini) + 4} />
          </div>
          <div style={{
            position: "absolute", left: 0, right: 0, top: 980, textAlign: "center",
            fontFamily: "JetBrains Mono", fontWeight: 700, fontSize: 46, letterSpacing: 1,
            color: "#E3192B",
            opacity: interpolate(fr, [f(S["cena-10"].fala) + 54, f(S["cena-10"].fala) + 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>link na bio</div>
        </>
      ) : null}

      </AbsoluteFill>

      <Pelicula />

      {TL.map((t) => <Voz key={t.id} N={N as never} id={t.id} at={t.fala} />)}
      <Trilha arquivo="trilha-virada-2027.wav" total={TOTAL_IDADE} vol={0.1} />
      <Legenda N={N as never} tl={TL} y={1430} />
    </AbsoluteFill>
  );
};
