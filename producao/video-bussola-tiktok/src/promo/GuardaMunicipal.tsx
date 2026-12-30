// Video para quem mira concurso de guarda / policia municipal, posicionando a
// plataforma inteira (simulado, questoes, caderno de erros, ficha, dossie) e nao
// so o simulado.
//
// POR QUE ESTE VIDEO NAO EXPLICA A EMENDA: o perfil ja tem PoliciaMunicipal3D,
// que percorre a EC 142/2026 inteira (requisitos, acreditacao, concurso publico).
// Repetir seria gastar alcance com o mesmo assunto. Aqui a emenda entra em UMA
// cena, como motivo para o concurso valer mais, e o assunto e o volume de
// editais abertos e o que o aluno usa para treinar.
//
// NUMEROS CONFERIDOS, um a um, antes de gravar:
//  - Editais abertos citados pelo nome: Campinas (Vunesp, 100 vagas imediatas,
//    edital 02/2026, inscricoes ate 08/01/2027), Balneario Camboriu (FURB, 90),
//    Parnaiba (IGEDUC), Imperatriz (FSADU), Campina Grande (IDECAN), Tanquinho
//    (IPGE), Senges, Monte Mor. A narracao diz "mais de dez com inscricao
//    aberta", sustentado pela propria lista, e NAO "o concurso que mais sai no
//    pais" nem media mensal: nao existe levantamento que prove isso.
//  - Previstos para 2027 sao ditos como PREVISTOS, porque nao tem edital.
//  - Caldas Novas (prova de 06/12/2026, Instituto Avalia) e caso publicado pela
//    propria plataforma, com a metodologia e o aviso de que nao garante
//    aprovacao; o aviso aparece na tela.
//  - "mais de 53 mil questoes comentadas" e numero da propria plataforma.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  FPS, f, fim, linhaDoTempo, Voz, Trilha, Titulo, Legenda, Handle, Fundo,
} from "./alerta-kit";
import { C, FONT, MONO } from "../theme";
import N from "../data/narracao-gm.json";
import { Base, Cidade, Luzes, Viatura } from "../tres/maquete";

type V3 = [number, number, number];

const CENAS = [
  { id: "cena-01", base: 3.0 }, { id: "cena-02", base: 3.0 }, { id: "cena-03", base: 3.0 },
  { id: "cena-04", base: 3.0 }, { id: "cena-05", base: 3.0 }, { id: "cena-06", base: 3.0 },
  { id: "cena-07", base: 3.0 }, { id: "cena-08", base: 3.0 }, { id: "cena-09", base: 4.2 },
];
const TL = linhaDoTempo(CENAS, N as never, 0.25, 0.6);
export const TOTAL_GM = Math.round(fim(TL) * FPS);
const S: Record<string, { ini: number; dur: number; fala: number }> = Object.fromEntries(
  TL.map((t) => [t.id, t]),
);

// So duas cenas em 3D: a cidade e cara de renderizar e as listas pedem tela limpa.
const TRES = ["cena-02", "cena-06"];
const OLHO: Record<string, { de: V3; para: V3; alvo: V3 }> = {
  "cena-02": { de: [-7.4, 7.0, 9.6], para: [-5.2, 6.2, 8.8], alvo: [1.2, 1.4, -1.0] },
  "cena-06": { de: [6.6, 5.4, 9.2], para: [4.4, 4.6, 8.4], alvo: [-1.0, 1.6, -1.4] },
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

const Cena3D: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <ThreeCanvas width={1080} height={1920} shadows
      camera={{ fov: 42, near: 0.4, far: 160 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.3 }}>
      <color attach="background" args={[C.bg]} />
      <fog attach="fog" args={[C.bg, 26, 70]} />
      <ambientLight intensity={0.25} />
      <Luzes />
      <Camera id={id} />
      <Cidade base={<Base placa="POLÍCIA MUNICIPAL" giro={0} />} />
      {id === "cena-06" && <Viatura p={[4.2, 0, 1.0]} ry={Math.PI / 2} e={1.4} nome="MUNICIPAL" />}
    </ThreeCanvas>
    {/* escurece topo e rodape para o texto respirar sobre a maquete */}
    <AbsoluteFill style={{
      background: "linear-gradient(rgba(14,14,17,.92) 16%, rgba(14,14,17,.35) 40%, transparent 56%, transparent 70%, rgba(14,14,17,.88) 88%)",
    }} />
  </AbsoluteFill>
);

/** Lista que entra item a item, no ritmo da fala. O detalhe vai em uma linha
    PROPRIA, embaixo do nome: ao lado, em mono vermelho pequeno, ele sumia no
    preto e nomes longos como "Balneario Camboriu" quebravam o alinhamento. */
const Lista: React.FC<{ id: string; itens: string[]; topo: number; passo?: number; size?: number }> = ({
  id, itens, topo, passo = 11, size = 62,
}) => {
  const fr = useCurrentFrame();
  const ini = f(S[id].fala) + 6;
  return (
    <div style={{ position: "absolute", left: 76, right: 76, top: topo }}>
      {itens.map((it, i) => {
        const a = interpolate(fr, [ini + i * passo, ini + i * passo + 8], [0, 1], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        });
        // junta o que vier depois do primeiro ponto: "Campinas · 100 vagas · Vunesp"
        // perdia a banca quando so se liam dois pedacos.
        const [nome, ...resto] = it.split("·").map((x) => x.trim());
        const detalhe = resto.join(" · ");
        return (
          <div key={it} style={{
            marginBottom: detalhe ? 34 : 22,
            opacity: a, transform: `translateX(${(1 - a) * 46}px)`,
          }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <span style={{ color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: size * 0.6 }}>▸</span>
              <span style={{
                fontFamily: FONT, fontWeight: 900, fontSize: size, color: "#fff",
                letterSpacing: -1.5, lineHeight: 1.02,
              }}>{nome}</span>
            </div>
            {detalhe ? (
              <div style={{
                marginLeft: size * 0.6 + 16, marginTop: 6,
                fontFamily: MONO, fontWeight: 700, fontSize: size * 0.48,
                color: "rgba(255,255,255,.78)", letterSpacing: 0.3,
              }}>{detalhe}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const Mono: React.FC<{ t: React.ReactNode; topo: number; at: number; size?: number }> = ({ t, topo, at, size = 34 }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{
      position: "absolute", left: 80, right: 80, top: topo, textAlign: "center",
      fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.45,
      color: "rgba(255,255,255,.78)", letterSpacing: 0.5,
      opacity: interpolate(fr, [at, at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    }}>{t}</div>
  );
};

export const GuardaMunicipal: React.FC = () => {
  const fr = useCurrentFrame();
  const id = TL.find((t) => fr < f(t.ini + t.dur))?.id ?? TL[TL.length - 1].id;
  return (
    <AbsoluteFill>
      {TRES.includes(id) ? <Cena3D id={id} /> : <Fundo />}
      <Handle />

      {id === "cena-01" ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 520 }}>
          <Titulo t={"ACHA QUE NÃO TEM *CONCURSO* ABRINDO?"} size={104} at={f(S["cena-01"].ini) + 4} />
        </div>
      ) : null}

      {id === "cena-02" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
            <Titulo t={"*GUARDA MUNICIPAL*"} size={108} at={f(S["cena-02"].ini) + 4} />
          </div>
          <Mono t={"mais de 10 com inscrição aberta agora"} topo={520} at={f(S["cena-02"].fala) + 14} size={46} />
        </>
      ) : null}

      {id === "cena-03" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
            <Titulo t={"INSCRIÇÃO *ABERTA*"} size={92} at={f(S["cena-03"].ini) + 4} />
          </div>
          <Lista id="cena-03" topo={600} size={66} passo={38} itens={[
            "CAMPINAS · 100 vagas · Vunesp",
            "BALNEÁRIO CAMBORIÚ · 90 vagas · FURB",
          ]} />
        </>
      ) : null}

      {id === "cena-04" ? (
        <Lista id="cena-04" topo={420} size={66} passo={13} itens={[
          "PARNAÍBA · PI", "IMPERATRIZ · MA", "CAMPINA GRANDE · PB",
          "TANQUINHO · BA", "SENGÉS · PR", "MONTE MOR · SP",
        ]} />
      ) : null}

      {id === "cena-05" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
            <Titulo t={"PREVISTOS PARA *2027*"} size={92} at={f(S["cena-05"].ini) + 4} />
          </div>
          <Lista id="cena-05" topo={600} size={62} passo={15} itens={[
            "GOIÂNIA", "RECIFE", "BELÉM", "TERESINA", "BELO HORIZONTE", "FORTALEZA",
          ]} />
          <Mono t={"anunciados ou autorizados · ainda sem edital"} topo={1260} at={f(S["cena-05"].fala) + 70} />
        </>
      ) : null}

      {id === "cena-06" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
            <Titulo t={"AGORA ESTÁ NA *CONSTITUIÇÃO*"} size={88} at={f(S["cena-06"].ini) + 4} />
          </div>
          <Mono t={"Emenda Constitucional 142, de 3/12/2026"} topo={540} at={f(S["cena-06"].fala) + 10} size={38} />
        </>
      ) : null}

      {id === "cena-07" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 330 }}>
            <Titulo t={"CALDAS NOVAS · *06/12/2026*"} size={70} at={f(S["cena-07"].ini) + 4} />
          </div>
          <div style={{
            position: "absolute", left: 0, right: 0, top: 520, textAlign: "center",
            fontFamily: FONT, fontWeight: 900, fontSize: 300, lineHeight: 1,
            color: C.red, fontStyle: "italic", letterSpacing: -14,
            opacity: interpolate(fr, [f(S["cena-07"].fala) + 40, f(S["cena-07"].fala) + 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}>16/60</div>
          <Mono t={"questões praticamente iguais às do nosso simulado"} topo={900} at={f(S["cena-07"].fala) + 58} size={40} />
          <Mono t={"comparação só com material publicado antes da prova · não garante aprovação"} topo={1250} at={f(S["cena-07"].fala) + 80} size={28} />
        </>
      ) : null}

      {id === "cena-08" ? (
        <Lista id="cena-08" topo={360} size={56} passo={22} itens={[
          "SIMULADO · do último edital",
          "53 MIL QUESTÕES · comentadas",
          "CADERNO DE ERROS · o erro volta",
          "FICHA TÁTICA · revisa numa tela",
          "DOSSIÊ · PDF pra imprimir",
        ]} />
      ) : null}

      {id === "cena-09" ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 660 }}>
            <Titulo t={"GRUPO DE ESTUDO *DE GRAÇA*"} size={96} at={f(S["cena-09"].ini) + 4} />
          </div>
          <Mono t={"link na bio"} topo={980} at={f(S["cena-09"].fala) + 26} size={46} />
        </>
      ) : null}

      {TL.map((t) => <Voz key={t.id} N={N as never} id={t.id} at={t.fala} />)}
      <Trilha arquivo="trilha-gm.wav" total={TOTAL_GM} vol={0.1} />
      <Legenda N={N as never} tl={TL} y={1430} />
    </AbsoluteFill>
  );
};
