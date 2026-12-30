// Reel "Cargo de vigia, prova de português": o meme do concurseiro revoltado com análise
// sintática, virado em aula de oração subordinada substantiva completiva nominal.
//
// Cuidados de conteúdo, que valem mais que a piada:
// - A piada é com o NÍVEL DE EXIGÊNCIA DA BANCA, nunca com quem presta concurso para
//   vigia. Nenhuma linha trata o cargo ou o candidato como menor.
// - O vídeo USA um trecho do áudio que viralizou, a pedido do Rogerio: 9,4 s, de 15,05 s
//   a 24,40 s do arquivo que ele mandou. O corte foi escolhido pelos vales de silêncio,
//   para não cortar palavra pela metade, e fica ENTRE os dois palavrões do áudio (há um
//   em 13–15 s e outro a partir de 35 s). Só o áudio é usado: a edição em vídeo que ele
//   mandou tem marca d'água de outra conta (@maguiladoportugues) e não entra.
// - Ninguém é identificável no áudio e o vídeo não atribui a fala a nenhuma pessoa.
// - O áudio original não tem autenticidade confirmada: a coluna do Jornal da USP que o
//   analisou admite que pode ser ficção. Por isso o vídeo diz apenas "um áudio que
//   viralizou", sem afirmar que existiu concurso com essa questão, sem banca e sem ano.
// - Nada de promessa de aprovação, desconto no Pix ou número inventado.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ACESFilmicToneMapping } from "three";
import narrJson from "../data/narracao-vigia.json";
import { C, FONT, MONO } from "../theme";
import { Cadeira, Mesa, Pessoa } from "../tres/concurseiro";
import { Contorno } from "../tres/luz";
import { Placa } from "../tres/maquete";
import { f, fim, Handle, Legenda, linhaDoTempo, Narr, Titulo, Trilha, Voz } from "./alerta-kit";

const N = narrJson as unknown as Narr;
const IDS = ["cena-01", "cena-02", "cena-03", "cena-04", "cena-05", "cena-06", "cena-07", "cena-08", "cena-09"];
const TL = linhaDoTempo(IDS.map((id) => ({ id, base: 2 })), N, 0.2, 0.3);
const S = Object.fromEntries(TL.map((c) => [c.id, c])) as Record<string, (typeof TL)[number]>;
export const TOTAL_VIGIA = f(fim(TL));

type V3 = [number, number, number];
/** Instante (s) em que a enésima palavra que casa com `re` é falada na cena. */
const em = (id: string, re: RegExp, n = 0) => {
  const w = N.cenas[id].palavras.filter((x) => re.test(x.text))[n];
  return w ? S[id].fala + w.start : S[id].ini;
};
const cena = (t: number) => {
  for (let i = TL.length - 1; i >= 0; i--) if (t >= TL[i].ini) return TL[i].id;
  return TL[0].id;
};

// ---------------------------------------------------------------------------------
// Câmeras. A TELA fica no lado -Z do monitor. Então câmera em +Z vê as costas do
// monitor, e nunca o rosto nem a tela. Para ver o rosto, a pessoa gira a cabeça.
const OLHO: Record<string, { de: V3; para: V3; alvo: V3; susto: number; giro: number }> = {
  // cena-01 é o áudio original: a câmera abre no plano aberto e fecha no rosto enquanto
  // ele lê a questão, para o susto bater junto com a última alternativa.
  "cena-01": { de: [5.2, 3.25, -6.7], para: [4.5, 3.05, -6.0], alvo: [0.95, 1.92, 0.7], susto: 1, giro: 0.45 },
  "cena-02": { de: [3.3, 3.3, -4.3], para: [3.0, 3.2, -4.0], alvo: [1.0, 2.05, 1.05], susto: 0.4, giro: 0 },
  "cena-03": { de: [3.1, 3.25, -4.1], para: [2.9, 3.2, -3.9], alvo: [1.0, 2.05, 1.05], susto: 0, giro: 0 },
  "cena-04": { de: [3.1, 3.25, -4.1], para: [2.9, 3.2, -3.9], alvo: [1.0, 2.05, 1.05], susto: 0, giro: 0 },
  "cena-05": { de: [3.0, 3.2, -4.0], para: [2.8, 3.15, -3.8], alvo: [1.0, 2.05, 1.05], susto: 0, giro: 0 },
  "cena-06": { de: [3.0, 3.2, -4.0], para: [2.7, 3.15, -3.7], alvo: [1.0, 2.05, 1.05], susto: 0, giro: 0 },
  "cena-07": { de: [3.9, 2.05, 2.5], para: [3.5, 2.0, 2.3], alvo: [0.1, 1.70, 0.05], susto: 0, giro: 1.05 },
  "cena-08": { de: [3.7, 2.05, 2.4], para: [3.4, 2.0, 2.2], alvo: [0.1, 1.70, 0.05], susto: 0, giro: 1.0 },
  "cena-09": { de: [4.5, 3.0, -5.9], para: [4.9, 3.1, -6.3], alvo: [0.9, 1.85, 0.6], susto: 0, giro: 0.4 },
};

const Camera: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / 30;
  const { camera } = useThree();
  const id = cena(t);
  const o = OLHO[id], c = S[id];
  const k = Math.min(1, Math.max(0, (t - c.ini) / Math.max(0.1, c.dur)));
  camera.position.set(
    o.de[0] + (o.para[0] - o.de[0]) * k,
    o.de[1] + (o.para[1] - o.de[1]) * k,
    o.de[2] + (o.para[2] - o.de[2]) * k,
  );
  camera.lookAt(o.alvo[0], o.alvo[1], o.alvo[2]);
  return null;
};

/** Conteúdo da tela do monitor, por cena. */
const TELA: Record<string, { txt: string; bg: string; cor: string }> = {
  "cena-01": { txt: "Tenho certeza de que\nseremos felizes.", bg: "#11131A", cor: "#F4F4F6" },
  "cena-02": { txt: "de que seremos felizes\n\noração subordinada\nsubstantiva — qual?", bg: "#11131A", cor: "#F4F4F6" },
  "cena-03": { txt: "Quero que você passe.\n\ncompleta o VERBO\n= objetiva", bg: "#11131A", cor: "#F4F4F6" },
  "cena-04": { txt: "completa um NOME\ncom preposição\n\n= completiva nominal", bg: "#11131A", cor: "#F4F4F6" },
  "cena-05": { txt: "Tenho CERTEZA de que\nseremos felizes.\n\ncerteza = nome", bg: "#11131A", cor: "#F4F4F6" },
  "cena-06": { txt: "ORAÇÃO SUBORDINADA\nSUBSTANTIVA\nCOMPLETIVA NOMINAL", bg: "#0F2418", cor: "#6BE49A" },
  "cena-07": { txt: "TREINO", bg: "#11131A", cor: "#F4F4F6" },
  "cena-08": { txt: "TREINO", bg: "#11131A", cor: "#F4F4F6" },
  "cena-09": { txt: "SIMULADO NO\nESTILO DA BANCA", bg: "#2A0B0F", cor: "#F4F4F6" },
};

const Palco: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / 30;
  const id = cena(t);
  const o = OLHO[id], tela = TELA[id];
  return (
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, near: 0.1, far: 90, position: [4, 3, -4] }}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.3 }}>
      <Camera />
      <ambientLight intensity={0.2} />
      <directionalLight position={[3.5, 5, 6]} intensity={2.2} castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0012} shadow-normalBias={0.03} />
      <Contorno escala={2} forca={2.8} />
      <Cadeira p={[0, 0, -0.5]} />
      <Pessoa susto={o.susto} digita={t * 7} giroCabeca={o.giro} />
      <Mesa xMonitor={["cena-01","cena-02","cena-03","cena-04","cena-05","cena-06","cena-09"].includes(id) ? 1.0 : 0} brilhoTela={id === "cena-06" ? "#1E4A32" : id === "cena-09" ? "#3A1118" : "#1C2740"} tela={
        <Placa texto={tela.txt} w={2.15} h={1.26} p={[0, 0, -0.06]} r={[0, Math.PI, 0]}
          bg={tela.bg} cor={tela.cor} px={96} brilho={0.55} />
      } />
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#121318" roughness={1} />
      </mesh>
    </ThreeCanvas>
  );
};

const Etiqueta: React.FC<{ t: string; top: number }> = ({ t, top }) => (
  <div style={{ position: "absolute", left: 60, top, fontFamily: MONO, fontWeight: 700,
    fontSize: 30, color: C.red, letterSpacing: 2 }}>{t}</div>
);

export const Vigia: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / 30;
  const id = cena(t);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Palco />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,14,17,.92) 0%, rgba(14,14,17,0) 26%, rgba(14,14,17,0) 68%, rgba(14,14,17,.95) 100%)" }} />
      <Handle />
      {id === "cena-01" ? (<>
        <Etiqueta t="// ÁUDIO QUE VIRALIZOU" top={230} />
        <Titulo t={"ALGUÉM SABE A *RESPOSTA*?"} size={86} at={f(S["cena-01"].ini) + 10}
          style={{ position: "absolute", left: 60, right: 60, top: 282 }} />
      </>) : null}
      {id === "cena-06" ? (
        <Titulo t={"COMPLETIVA NOMINAL"} size={90} at={f(em("cena-06", /completiva/i))}
          style={{ position: "absolute", left: 60, right: 60, top: 250, color: "#22B35E" }} />
      ) : null}
      {id === "cena-07" ? (
        <Titulo t={"A PIADA É COM A *BANCA*"} size={86} at={f(em("cena-07", /piada/))}
          style={{ position: "absolute", left: 60, right: 60, top: 250 }} />
      ) : null}
      {id === "cena-08" ? (
        <Titulo t={"QUEM PASSA *TREINOU* ISSO"} size={82} at={f(em("cena-08", /treinou/))}
          style={{ position: "absolute", left: 60, right: 60, top: 250 }} />
      ) : null}
      {id === "cena-09" ? (
        <Titulo t={"GABARITO *COMENTADO*"} size={84} at={f(em("cena-09", /gabarito/i))}
          style={{ position: "absolute", left: 60, right: 60, top: 250 }} />
      ) : null}
      <Legenda N={N} tl={TL} y={1430} />
      <Trilha arquivo="trilha-vigia.wav" total={TOTAL_VIGIA} vol={0.085} />
      {TL.map((c) => <Voz key={c.id} N={N} id={c.id} at={c.fala} />)}
    </AbsoluteFill>
  );
};
