// Composicao pessoal, fora do perfil de concursos: sem marca d'agua do @, sem CTA,
// sem link, e com paleta propria de madrugada virando dia — a mesma licenca que a
// composicao da borracharia tomou.
//
// O roteiro e as fotos ficam fora deste repositorio, que e publico. Esta composicao
// so descreve cenas, camera e tempo; o texto falado vem de src/data/narracao-naldo.json
// e as imagens de public/familia, ambos nao versionados.
//
// A cena usa UMA figura repetida: `bracos`=1 cruza os bracos e `giro` vira as costas.
// Sao as mesmas duas figuras o filme inteiro, mudando de postura.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Casa, Cerca, Pe, Irmao, Terreno, LuzRosto, ROCA } from "../tres/roca";
import { Contorno } from "../tres/luz";
import { FPS, f, fim, linhaDoTempo, Voz, Trilha, Titulo, Legenda } from "./alerta-kit";
import N from "../data/narracao-naldo.json";

type V3 = [number, number, number];

const CENAS = [
  { id: "cena-01", base: 3.2 }, { id: "cena-02", base: 2.4 }, { id: "cena-03", base: 3.2 },
  { id: "cena-04", base: 3.0 }, { id: "cena-05", base: 3.0 }, { id: "cena-06", base: 3.0 },
  { id: "cena-07", base: 3.0 }, { id: "cena-08", base: 3.2 }, { id: "cena-09", base: 5.4 },
  { id: "cena-10", base: 3.4 },
];
const TL = linhaDoTempo(CENAS, N as never);
export const TOTAL_NALDO = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);

// aurora: 0 e madrugada fechada, 1 e o sol ja no horizonte. Sobe junto com a historia.
// Enquadramento: fov 42 em 1080x1920 ve ~0,432 x distancia de largura. Os dois irmaos
// ocupam ~1,8 de largura, entao plano de corpo inteiro dos dois pede camera a 5 ou mais.
// A primeira versao tinha camera a 3 e cortava cabeca; estas distancias foram medidas.
//
// `giro` 0 = olhando para +Z (camera). -PI/2 e +PI/2 poem os dois de costas um para o
// outro, cada um olhando para um lado: e assim que a briga aparece sem texto nenhum.
const OLHO: Record<string, {
  de: V3; para: V3; alvo: V3; aurora: number; bracos: number;
  giroA: number; giroB: number; vira?: boolean; acesa: boolean; luz?: V3;
}> = {
  // plano aberto: a fazenda inteira, os dois pequenos perto da cerca
  "cena-01": { de: [8.5, 5.0, 12.5], para: [7.2, 4.4, 10.8], alvo: [-1.0, 1.6, -4.5], aurora: 0.0, bracos: 0, giroA: 0, giroB: 0, acesa: true },
  // a janela acesa, de perto. Os irmaos ficam atras da camera, fora do quadro.
  "cena-02": { de: [2.2, 2.6, 0.6], para: [1.5, 2.4, -0.4], alvo: [-1.6, 1.4, -6.9], aurora: 0.05, bracos: 0, giroA: 0, giroB: 0, acesa: true },
  // os dois, corpo inteiro, ainda de madrugada
  "cena-03": { de: [2.9, 2.3, 6.6], para: [2.3, 2.15, 5.9], alvo: [0, 1.15, 0], aurora: 0.12, bracos: 0, giroA: 0.3, giroB: -0.3, acesa: true },
  // a briga: de costas um pro outro, cada um olhando para um lado
  "cena-04": { de: [1.0, 2.1, 6.4], para: [0.7, 2.05, 6.0], alvo: [0, 1.15, 0], aurora: 0.2, bracos: 1, giroA: -Math.PI / 2, giroB: Math.PI / 2, acesa: false },
  "cena-05": { de: [0.8, 1.95, 5.8], para: [0.5, 1.9, 5.4], alvo: [0, 1.2, 0], aurora: 0.3, bracos: 1, giroA: -Math.PI / 2, giroB: Math.PI / 2, acesa: false },
  // a virada: os dois se voltam para a frente, lado a lado
  "cena-06": { de: [0.5, 1.95, 5.6], para: [0.2, 1.9, 5.2], alvo: [0, 1.25, 0], aurora: 0.5, bracos: 1, giroA: -Math.PI / 2, giroB: Math.PI / 2, vira: true, acesa: false },
  // de costas para a camera, os dois olhando o sol nascer
  "cena-07": { de: [0.35, 2.4, 7.6], para: [0.2, 2.35, 6.8], alvo: [0.9, 1.25, -20], aurora: 0.82, bracos: 0, giroA: Math.PI, giroB: Math.PI, acesa: false, luz: [1.5, 3.2, -5] },
  // parabens, de frente, com o sol ja no horizonte atras
  "cena-08": { de: [1.4, 2.0, 6.0], para: [1.0, 1.95, 5.5], alvo: [0, 1.25, 0], aurora: 1.0, bracos: 0, giroA: 0.12, giroB: -0.12, acesa: false },
  // a piada dos sete picoles
  "cena-09": { de: [1.0, 1.95, 5.4], para: [1.5, 2.0, 5.8], alvo: [0, 1.25, 0], aurora: 1.0, bracos: 0, giroA: 0.12, giroB: -0.12, acesa: false },
  "cena-10": { de: [1.5, 2.0, 5.8], para: [1.8, 2.05, 6.1], alvo: [0, 1.25, 0], aurora: 1.0, bracos: 0, giroA: 0.12, giroB: -0.12, acesa: false },
};

const Camera: React.FC<{ id: string }> = ({ id }) => {
  const { camera } = useThree();
  const fr = useCurrentFrame();
  const o = OLHO[id];
  const t = interpolate(fr, [f(S[id].ini), f(S[id].ini + S[id].dur)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const p = o.de.map((v, i) => v + (o.para[i] - v) * t) as V3;
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(new THREE.Vector3(...o.alvo));
  camera.updateProjectionMatrix();
  return null;
};

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const o = OLHO[id];
  // na cena 06 os dois VIRAM: a rotacao corre dentro da propria cena, e e a virada que
  // conta "hoje a gente nao briga mais" sem precisar de texto nenhum.
  const v = o.vira
    ? interpolate(fr, [f(S[id].fala + 0.6), f(S[id].fala + 2.1)], [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const gA = o.giroA + (0 - o.giroA) * v;
  const gB = o.giroB + (0 - o.giroB) * v;
  const br = o.bracos * (1 - v);
  return (
    <>
      <Camera id={id} />
      <ambientLight intensity={0.3 + 0.25 * o.aurora} color="#9FB4D8" />
      <hemisphereLight args={["#6E86B5", "#2A211B", 0.55]} />
      <Contorno escala={2.4} forca={1.9} />
      <LuzRosto aurora={o.aurora} de={o.luz ?? [2.4, 3.0, 6.0]} />
      <Terreno aurora={o.aurora} />
      <Casa p={[-1.6, 0, -7]} acesa={o.acesa} />
      <Cerca p={[-6.5, 0, -2.6]} n={12} passo={1.15} />
      <Pe p={[4.2, 0, -5.2]} e={1.15} />
      <Pe p={[-5.6, 0, -6.4]} e={0.95} clara />
      <Pe p={[6.4, 0, -9]} e={1.3} clara />
      <Irmao p={[-0.62, 0, 0]} giro={gA} bracos={br} camisa={ROCA.camisaA} />
      <Irmao p={[0.62, 0, 0]} giro={gB} bracos={br} camisa={ROCA.camisaB} e={0.96} />
    </>
  );
};

/**
 * Foto real com movimento lento de camera (zoom e deriva). As fotos da familia NAO
 * entram no repositorio, que e publico: ficam em public/familia, que esta no .gitignore,
 * e o video que as contem tambem. `de` e `ate` vao de 0 a 1 e descrevem o trecho do
 * movimento que ESTA cena ocupa, para duas cenas seguidas lerem como um plano so.
 */
const Foto: React.FC<{ arquivo: string; ini: number; dur: number; zoom?: [number, number]; desloca?: number; sobe?: number }> = ({
  arquivo, ini, dur, zoom = [1.06, 1.16], desloca = 0, sobe = 0,
}) => {
  const fr = useCurrentFrame();
  const t = interpolate(fr, [f(ini), f(ini + dur)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const z = zoom[0] + (zoom[1] - zoom[0]) * t;
  const op = interpolate(fr, [f(ini), f(ini) + 9], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "#0E1017", opacity: op }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={staticFile(arquivo)} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${z}) translate(${desloca * t}px, ${sobe}px)`,
        }} />
      </AbsoluteFill>
      {/* escurece topo e base: sem isso o titulo e a legenda somem sobre a foto */}
      <AbsoluteFill style={{
        background: "linear-gradient(to bottom, rgba(10,12,18,.72) 0%, rgba(10,12,18,0) 26%, rgba(10,12,18,0) 56%, rgba(10,12,18,.80) 86%)",
      }} />
    </AbsoluteFill>
  );
};

const Cena: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#0E1017" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, position: [0, 2, 4] }}
      gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.25 }}>
      <Palco id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const Naldo: React.FC = () => {
  const fr = useCurrentFrame();
  const atual = TL.find((t) => fr >= f(t.ini) && fr < f(t.ini + t.dur)) ?? TL[TL.length - 1];
  const id = atual.id;
  return (
    <AbsoluteFill style={{ background: "#0E1017" }}>
      {id === "cena-03" ? (
        <Foto arquivo="familia/pescaria.jpg" ini={S["cena-03"].ini} dur={S["cena-03"].dur}
          zoom={[1.22, 1.40]} desloca={-30} sobe={-120} />
      ) : id === "cena-09" || id === "cena-10" ? (
        <Foto arquivo="familia/naldo.jpg"
          ini={S["cena-09"].ini} dur={S["cena-09"].dur + S["cena-10"].dur}
          zoom={[1.03, 1.14]} desloca={18} />
      ) : (
        <Cena id={id} />
      )}
      {TL.map((t) => <Voz key={t.id} N={N as never} id={t.id} at={t.fala} />)}
      <Trilha arquivo="trilha-naldo.wav" total={TOTAL_NALDO} vol={0.11} />

      {id === "cena-09" ? (
        <Titulo t={"PARABÉNS, *NALDO*"} size={110} at={f(S["cena-09"].ini) + 6}
          destaque="#FFC46B"
          style={{ position: "absolute", left: 70, right: 70, top: 220 }} />
      ) : null}
      {/* a piada precisa de marca na tela: sem isso ela so existe no audio */}
      {id === "cena-10" ? (
        <Titulo t={"SÓ *SETE PICOLÉ* 🍦"} size={104} at={f(S["cena-10"].fala) + 10}
          destaque="#FFC46B"
          style={{ position: "absolute", left: 60, right: 60, top: 250 }} />
      ) : null}

      <Legenda N={N as never} tl={TL} y={1430} destaque="#FFC46B" />
    </AbsoluteFill>
  );
};
