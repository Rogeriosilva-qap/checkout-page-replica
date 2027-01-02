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
  SALA, Casca, MesaDeleg, Monitor, Teclado, Caneta, Arquivo, CadeiraDeleg,
  Calha, LuzDelegacia, PlacaSetor, Dossie, ColetePolicia, TOPO,
} from "../tres/delegacia";
import { Luminaria, Contato, Estudante } from "../tres/quarto";

type V3 = [number, number, number];
type Narr = { cenas: Record<string, { duracao: number }> };

const ENTRA = 0.12, SOBRA = 0.22;
// ATENCAO: o `base` de linhaDoTempo e um MINIMO, nao uma soma. Passar base: 3 numa cena
// que ja tem 8 s de fala nao acrescenta nada. Por isso o tempo a mais entra aqui, somado
// a duracao real da fala. A cena 3 leva 3 s de sobra porque e a pausa da enquete: sem
// tempo de relogio a pessoa nao consegue parar o video para responder.
const EXTRA: Record<string, number> = {
  "cena-01": 1.2, "cena-03": 3.0, "cena-05": 0.8, "cena-08": 1.5,
};
const CENAS = ["cena-01", "cena-02", "cena-03", "cena-04", "cena-05", "cena-06", "cena-07", "cena-08"]
  .map((id) => ({
    id,
    base: ENTRA + (N as never as Narr).cenas[id].duracao + SOBRA + (EXTRA[id] ?? 0),
  }));
const TL = linhaDoTempo(CENAS, N as never, ENTRA, SOBRA);
export const TOTAL_HIV = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);

const SENTA: V3 = [0, 0, 0.25];
const FOLHA: V3 = [-0.06, TOPO + 0.003, 0.95];

type Olho = { de: V3; para: V3; alvo: V3 };
const OLHO: Record<string, Olho> = {
  // 1. aberto: estabelece a sala. Calha acesa, janela, arquivos, a mesa ao fundo.
  "cena-01": { de: [-1.58, 1.74, -1.98], para: [-1.42, 1.68, -1.74], alvo: [0.05, 1.05, 1.02] },
  // 2. sobre o ombro direito, na folha: os fatos chegando aos autos
  "cena-02": { de: [0.30, 1.78, -1.14], para: [0.24, 1.72, -0.94], alvo: [-0.02, 0.84, 0.99] },
  // 3. a pergunta: recua para caber os quatro cards na tela
  "cena-03": { de: [-0.46, 1.58, -1.34], para: [-0.36, 1.52, -1.14], alvo: [0.05, 1.06, 1.04] },
  // 4. DE CIMA, direto na folha. Sem rosto, e a 1,15 m a pasta inteira cabe no quadro.
  "cena-04": { de: [-0.06, 1.88, 1.07], para: [-0.06, 1.84, 1.03], alvo: [-0.06, 0.75, 0.95] },
  // 5. FECHA na pagina do enquadramento: e aqui que o X cai na alternativa C
  "cena-05": { de: [0.050, 1.46, 1.04], para: [0.055, 1.42, 1.01], alvo: [0.055, 0.755, 0.958] },
  // 6. mesma pagina, outro angulo: tira-se o resultado e o X anda para a B
  "cena-06": { de: [0.068, 1.41, 1.03], para: [0.042, 1.38, 1.00], alvo: [0.055, 0.755, 0.958] },
  // 7. abre de novo, sobre o ombro: o dossie fica pequeno, mas o "?" e grande e le
  "cena-07": { de: [0.38, 1.82, -1.04], para: [0.30, 1.76, -0.86], alvo: [-0.02, 0.86, 1.00] },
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

/**
 * O estado do dossie, quadro a quadro. Os tempos sao relativos a FALA de cada cena,
 * nao ao inicio dela: o X tem que cair na palavra, nao no corte.
 *   cena-05  o caso como veio     -> X na C
 *   cena-06  tira-se o resultado  -> riscam-se as linhas do exame, X anda para a B
 *   cena-07  tira-se o dolo       -> risca-se a ocultacao, e nem a doutrina fecha: "?"
 *   cena-08  volta o caso como veio
 */
const estadoDossie = (id: string, t: number): { marca: string | null; riscos: number[] } => {
  const d = t - S[id]?.fala;
  if (id === "cena-05") return { marca: d > 0.8 ? "C" : null, riscos: [] };
  if (id === "cena-06") return { marca: d > 4.2 ? "B" : d > 0 ? "C" : "C", riscos: d > 1.6 ? [6, 7] : [] };
  if (id === "cena-07") return { marca: d > 3.0 ? "?" : "B", riscos: d > 1.4 ? [2] : [6, 7] };
  if (id === "cena-08") return { marca: "C", riscos: [] };
  return { marca: null, riscos: [] };
};

const Palco: React.FC<{ id: string }> = ({ id }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const dossie = estadoDossie(id, t);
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
      <PlacaSetor p={[0.93, 1.76, SALA.frente - 0.012]} giro={Math.PI} />
      <MesaDeleg>
        <Luminaria p={[0.74, TOPO, 1.22]} alvo={FOLHA} />
        <Monitor p={[-0.60, TOPO, 1.16]} giro={0.38} />
        <Teclado p={[-0.60, TOPO, 1.04]} giro={0.22} />
        <Dossie p={FOLHA} giro={-0.07} marca={dossie.marca} riscos={dossie.riscos} />
        <Caneta p={[0.34, TOPO, 0.72]} giro={0.5} />
      </MesaDeleg>
      {/* sombras de contato: sem elas tudo le como colado por cima */}
      <Contato p={[-0.06, TOPO, 0.95]} larg={0.56} prof={0.42} />
      <Contato p={[-0.60, TOPO, 1.16]} larg={0.30} prof={0.26} />
      <Contato p={[-0.60, TOPO, 1.04]} larg={0.46} prof={0.19} />
      <Contato p={[0, 0, 1.0]} larg={1.85} prof={1.0} />
      <Contato p={[0, 0, 0.18]} larg={0.70} prof={0.70} />
      <Contato p={[-2.15, 0, -0.55]} larg={0.72} prof={0.57} />
      <Contato p={[1.12, 0, 1.34]} larg={0.72} prof={0.57} />
      <CadeiraDeleg p={[0, 0, 0.18]} giro={0.04} />
      <Estudante p={SENTA} t={t} colete={<ColetePolicia />} />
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

/**
 * As quatro alternativas, na cena da pergunta. Sem elas os 3 s de pausa viram tela
 * morta: quem para o video precisa ter o que LER. Entram uma a uma, no ritmo em que a
 * narracao as diz, e ficam ate o fim da cena.
 */
const Alternativas: React.FC = () => {
  const fr = useCurrentFrame();
  const ini = f(S["cena-03"].fala);
  const itens = [
    ["A", "Perigo de contágio venéreo", "art. 130"],
    ["B", "Perigo de contágio de moléstia grave", "art. 131"],
    ["C", "Lesão corporal gravíssima", "art. 129, § 2º, II"],
    ["D", "Tentativa de homicídio", "art. 121 c/c 14, II"],
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 72, right: 72, top: 560 }}>
        {itens.map(([l, t, a], i) => {
          const at = ini + Math.round((1.15 + i * 1.45) * FPS);
          const e = interpolate(fr, [at, at + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={l} style={{
              display: "flex", alignItems: "center", gap: 22, marginBottom: 20, width: "100%",
              boxSizing: "border-box",
              opacity: e, transform: `translateX(${(1 - e) * 34}px)`,
              background: "rgba(9,11,16,.80)", border: "2px solid rgba(255,255,255,.14)",
              borderRadius: 18, padding: "20px 24px",
            }}>
              <span style={{
                fontFamily: "JetBrains Mono, monospace", fontWeight: 700, fontSize: 40,
                color: "#E3192B", width: 44, flexShrink: 0,
              }}>{l}</span>
              {/* flex:1 + minWidth:0 e o que deixa o texto QUEBRAR em vez de empurrar o
                  cartao para fora da margem: sem minWidth:0 um filho de flex nunca
                  encolhe abaixo do proprio conteudo. */}
              <span style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 40, color: "#fff", lineHeight: 1.12 }}>{t}</span>
                <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 500, fontSize: 27, color: "#9AA3B2", marginTop: 6 }}>{a}</span>
              </span>
            </div>
          );
        })}
      </div>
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
      {atual.id === "cena-03" && <Alternativas />}
      <Legenda N={N as never} tl={TL} y={1420} />
      <Handle />
      {TL.map((c) => <Voz key={c.id} N={N as never} id={c.id} at={c.fala} />)}
    </AbsoluteFill>
  );
};
