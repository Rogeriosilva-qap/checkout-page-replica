// Reel da borracharia Pai e Filhos (Crixas-GO): como se conserta a lateral de um pneu.
// Identidade verde e vermelha da logo deles. NAO usa a paleta nem a marca do perfil de concursos.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Vector2 } from "three";
import { FONT, MONO } from "../theme";
import { manchaDeContato, mapaNormal, mapaRugosidade } from "../tres/texturas";
import { COR_OFICINA as K, Camada, CintasAco, SECAO, CARCACA, malhaPneuRodando, pontoNoFlanco, Roda,
  SecaoDidatica, TampaCorte, Taloes } from "../tres/pneu";

import { VOICE_DELAY, type Narr } from "../kit";
import narrJson from "../data/narracao-borracharia.json";

const narr = narrJson as unknown as Narr;
const PAD = 8;   // respiro depois de cada fala
/** Quantos frames uma cena ocupa, a partir da duracao real da narracao. */
const frames = (voz: string) => Math.ceil(narr.cenas[voz].duracao * 30) + VOICE_DELAY + PAD;
const semAcento = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Frame em que uma palavra da narracao comeca a ser dita, dentro da cena.
 *  Ancorar os cortes na fala, e nao em numeros fixos, faz a cena se ajustar sozinha a
 *  qualquer voz: foi trocar de locutor para os numeros fixos saírem do lugar. */
const naPalavra = (voz: string, palavra: string, respiro = 0) => {
  const alvo = semAcento(palavra);
  const w = narr.cenas[voz].palavras.find((x) => semAcento(x.text).replace(/[^a-z0-9]/g, "").includes(alvo));
  return w ? Math.round(VOICE_DELAY + (w.start + respiro) * 30) : 0;
};

const GOMO = Math.PI * 0.55;
export const WPP = "(62) 98224-6014";
export const ARROBA = "@paiefilhoscentroautomotivo";

const ease = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

/** Luz comum a todas as cenas 3D. */
const Luz: React.FC = () => (
  <>
    <ambientLight intensity={0.85} />
    <directionalLight position={[3, 4, 6]} intensity={2.4} />
    <directionalLight position={[-4, -1, 3]} intensity={1.0} color={K.verde} />
    <directionalLight position={[4, -3, 2]} intensity={0.7} color={K.vermelho} />
  </>
);

const Palco: React.FC<{ cam: [number, number, number]; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ fov: 42, near: 0.1, far: 140, position: cam }}
    gl={{ antialias: true }}>
    <Luz />
    {children}
  </ThreeCanvas>
);

/** Gomo em corte, ja centrado na propria secao e pronto para inclinar. */
const GomoEmCorte: React.FC<{ incl?: number; giroY?: number; didatica?: boolean }> = ({
  incl = 0.20, giroY = 0.10, didatica = true,
}) => (
  <group rotation={[incl, giroY, 0]}>
    <group position={[-1.63, 0, 0]}>
      <group rotation={[0, Math.PI / 2, 0]}>
        <Camada pontos={SECAO} cor={K.borracha} corte={GOMO} />
        <Camada pontos={CARCACA} cor={K.lona} corte={GOMO} rugosidade={0.5} metal={0.25} />
        <CintasAco corte={GOMO} intensidade={0.5} />
        <Taloes corte={GOMO} />
        <TampaCorte angulo={0} cor={K.borrachaClara} />
        <TampaCorte angulo={GOMO} cor={K.borrachaClara} />
        {didatica ? <SecaoDidatica angulo={0} recuo={0.014} /> : null}
      </group>
    </group>
  </group>
);

const Titulo: React.FC<{ children: React.ReactNode; top?: number; cor?: string; tam?: number }> = ({
  children, top = 250, cor = K.branco, tam = 86,
}) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, fontFamily: FONT, fontWeight: 900,
    fontSize: tam, lineHeight: 1.0, letterSpacing: -2.5, color: cor, textTransform: "uppercase" }}>
    {children}
  </div>
);

const Etiqueta: React.FC<{ children: React.ReactNode; cor?: string }> = ({ children, cor = K.verde }) => (
  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: K.branco,
    background: cor, padding: "10px 18px", borderRadius: 6, textTransform: "uppercase" }}>
    {children}
  </span>
);

export const Fundo: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: K.fundo }}>
    <AbsoluteFill style={{ background:
      `radial-gradient(900px 1300px at 50% 42%, rgba(18,160,74,.13), transparent 70%),
       radial-gradient(700px 900px at 78% 86%, rgba(211,32,39,.10), transparent 70%)` }} />
    {children}
  </AbsoluteFill>
);


/** Foto real da oficina, preenchendo o quadro, com aproximacao lenta. */
const FotoReal: React.FC<{ arq: string; zoom?: [number, number]; dur?: number }> = ({
  arq, zoom = [1.06, 1.18], dur = 200,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(arq)} style={{ width: "100%", height: "100%", objectFit: "cover",
        transform: `scale(${interpolate(f, [0, dur], zoom, { extrapolateRight: "clamp" })})` }} />
      <AbsoluteFill style={{ background:
        "linear-gradient(to bottom, rgba(11,11,13,.82) 0%, rgba(11,11,13,.12) 34%, rgba(11,11,13,.18) 60%, rgba(11,11,13,.92) 100%)" }} />
    </AbsoluteFill>
  );
};

const CHAO = -1.80;

/** Texturas geradas uma vez por processo. Sem isso cada frame refaz 512x512 pixels de
 *  ruido quatro vezes, o que custa mais que a propria cena. */
const TEX = {
  normal: mapaNormal(512, 22, 2.6, 4, 11, 18, 3),
  rugo: mapaRugosidade(512, 6, 0.58, 0.99, 3, 29, 9, 2),
  escala: new Vector2(0.4, 0.4),
  contato: manchaDeContato(256, 2.4),
  escalaMetal: new Vector2(0.18, 0.18),
};

/** Pneu rodando com o achatamento no contato. O achatamento fica parado no chao e a
 *  borracha passa por ele -- que e o que acontece de verdade. */
const PneuRodando: React.FC<{ giro: number; carga?: number; manchao?: boolean; marca?: boolean;
  setas?: number; calombos?: number; calomboCor?: string }> = ({ giro, carga = 1, manchao = false,
  marca = true, setas = 0, calombos = 0, calomboCor = K.vermelho }) => {
  const malha = React.useMemo(() => malhaPneuRodando(carga), [carga]);
  const naSuperficie = (th: number, r0: number, y0: number) => pontoNoFlanco(th, carga, 0.44, r0, y0);
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={malha}>
        <meshStandardMaterial color={K.borracha} roughness={0.92} side={2}
          normalMap={TEX.normal} normalScale={TEX.escala} roughnessMap={TEX.rugo} />
      </mesh>
      <group rotation={[0, giro, 0]}><Roda /></group>
      {/* escurecimento onde o pneu encosta no chao */}
      <mesh position={[0, CHAO + 0.012, 0.0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[3.4, 2.6]} />
        <meshBasicMaterial map={TEX.contato} transparent opacity={0.85} depthWrite={false} />
      </mesh>
      {/* Calombos: quando a lona arrebenta em varios pontos, a borracha do flanco estufa ali.
          E esse o sinal que condena um pneu que rodou vazio, e nao o fato de ter rodado vazio. */}
      {calombos > 0 ? Array.from({ length: Math.round(calombos) }, (_, k) => {
        const th = giro + 0.9 + k * 1.7;
        const [x, y, z] = naSuperficie(th, 1.60 + (k % 2) * 0.11, 0.637);
        return (
          <group key={k} position={[x, y, z]}>
            <mesh scale={[1, 1, 0.6]}>
              <sphereGeometry args={[0.24 + (k % 2) * 0.05, 20, 14]} />
              <meshStandardMaterial color="#4A4A56" roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <ringGeometry args={[0.30 + (k % 2) * 0.05, 0.345 + (k % 2) * 0.05, 28]} />
              <meshStandardMaterial color={calomboCor} emissive={calomboCor}
                emissiveIntensity={1.3} side={2} />
            </mesh>
          </group>
        );
      }) : null}
      <Taloes />
      {Array.from({ length: 30 }, (_, k) => {
        const th = giro + (k / 30) * Math.PI * 2;
        const [x, y, z] = naSuperficie(th, 1.971, 0);
        return (
          <mesh key={k} position={[x, y, z]} rotation={[0, -th, 0]}>
            <boxGeometry args={[0.085, 0.44, 0.075]} />
            <meshStandardMaterial color="#3C3C47" roughness={0.95} />
          </mesh>
        );
      })}
      {marca ? [-1, 1].map((lado) => {
        const [x, y, z] = naSuperficie(giro, 1.491, lado * 0.637);
        return (
          <mesh key={lado} position={[x, y, z]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial color={K.vermelho} emissive={K.vermelho} emissiveIntensity={1.5} />
          </mesh>
        );
      }) : null}
      {/* O manchao vai na face do flanco, que olha para o +Y local (a camera), e nao para
          o +Z. Sem o giro de -PI/2 ele fica deitado para baixo e some. */}
      {manchao ? (() => {
        const [x, y, z] = naSuperficie(giro, 1.498, 0.637);
        return (
          <group position={[x, y, z]} rotation={[0, -giro, 0]}>
            <group rotation={[-Math.PI / 2, 0, 0]}>
              <mesh scale={[1.3, 1, 1]}>
                <circleGeometry args={[0.29, 40]} />
                <meshStandardMaterial color="#4E4E5A" roughness={0.72} side={2} />
              </mesh>
              {[-0.17, -0.06, 0.06, 0.17].map((d, i) => {
                const meia = 0.29 * 1.3 * Math.sqrt(Math.max(0.05, 1 - (d / 0.29) ** 2));
                return (
                  <mesh key={i} position={[0, d, 0.008]}>
                    <boxGeometry args={[meia * 2, 0.035, 0.006]} />
                    <meshStandardMaterial color={K.lona} emissive={K.lona} emissiveIntensity={0.7} />
                  </mesh>
                );
              })}
              {/* setas apontando para os dois taloes */}
              {setas > 0 ? [1, -1].map((ld) => (
                <mesh key={ld} position={[0, ld * 0.255, 0.02]} rotation={[0, 0, ld > 0 ? 0 : Math.PI]}>
                  <coneGeometry args={[0.055, 0.13, 3]} />
                  <meshStandardMaterial color={K.vermelho} emissive={K.vermelho} emissiveIntensity={setas} />
                </mesh>
              )) : null}
            </group>
          </group>
        );
      })() : null}
    </group>
  );
};

const Chao: React.FC = () => (
  <mesh position={[0, CHAO, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[16, 9]} />
    <meshStandardMaterial color="#0D0D10" roughness={1} />
  </mesh>
);

// ---------------------------------------------------------------- cena 1
/** Abre com a foto real do corte. O 3D explica; a foto prova. */
const C1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Fundo>
      <FotoReal arq="oficina/pneu-corte.jpg" zoom={[1.05, 1.16]} dur={frames("cena-01")} />
      <div style={{ position: "absolute", left: 80, bottom: 430, opacity: ease(f, 6, 24, 0, 1) }}>
        <Etiqueta cor={K.vermelho}>corte no flanco · 255/55 R20</Etiqueta>
      </div>
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 2
/** Vender novo renderia mais. Sem numeros: nenhum preco foi informado. */
const C2: React.FC = () => {
  const f = useCurrentFrame();
  const Card: React.FC<{ x: number; t: string; s: string; cor: string; risc?: boolean; d: number }> = ({ x, t, s, cor, risc, d }) => (
    <div style={{ position: "absolute", left: x, top: 560, width: 420, opacity: ease(f, d, d + 18, 0, 1),
      transform: `translateY(${ease(f, d, d + 18, 26, 0)}px)` }}>
      <div style={{ border: `5px solid ${cor}`, borderRadius: 20, padding: "42px 30px", background: "rgba(0,0,0,.45)" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: K.branco, lineHeight: 1,
          textTransform: "uppercase", letterSpacing: -2, textDecoration: risc ? "line-through" : "none",
          textDecorationThickness: risc ? 8 : undefined, textDecorationColor: K.vermelho }}>{t}</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: cor, marginTop: 20, lineHeight: 1.35, whiteSpace: "pre-line" }}>{s}</div>
      </div>
    </div>
  );
  return (
    <Fundo>
      <Titulo top={250}>Aro 20<br />de Ranger</Titulo>
      <Card x={80} t="Vender novo" s={"A GENTE\nGANHARIA MAIS"} cor={K.vermelho} risc d={30} />
      <Card x={580} t="Consertar" s={"FICA UM\nSERVIÇO BOM"} cor={K.verde} d={75} />
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 3
/** O coracao do video, em tres tempos: o pneu rodando (a lateral trabalha), o corte
 *  transversal (a cinta de aco so existe na banda) e de novo rodando (dobra e desdobra). */
const C3: React.FC = () => {
  const f = useCurrentFrame();
  // entra no corte quando ele diz "cinta" e volta a rodar quando diz "dobra"
  const aCinta = naPalavra("cena-03", "cinta", -0.7);
  const aDobra = naPalavra("cena-03", "dobra", -0.5);
  const noCorte = f >= aCinta && f < aDobra;
  const z = interpolate(f, [aCinta, aDobra], [5.4, 4.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Fundo>
      {noCorte ? (
        <Palco cam={[-0.26, 0, z]}>
          <GomoEmCorte incl={0.20} giroY={0.10} />
        </Palco>
      ) : (
        <Palco cam={[0, -0.10, 10.2]}>
          <PneuRodando giro={f * 0.055} />
          <Chao />
        </Palco>
      )}

      {!noCorte && f < aCinta ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 250, opacity: ease(f, 14, 40, 0, 1) }}>
          <Etiqueta cor={K.vermelho}>flanco</Etiqueta>
          <Titulo top={0} tam={74}><span style={{ position: "relative", top: 18 }}>
            É a parte que<br />mais trabalha</span></Titulo>
        </div>
      ) : null}

      {noCorte ? (
        <>
          <div style={{ position: "absolute", left: 80, top: 230, opacity: ease(f, aCinta + 4, aCinta + 26, 0, 1) }}>
            <Etiqueta cor="#4A4F5A">banda de rodagem</Etiqueta>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: K.branco, marginTop: 14,
              letterSpacing: -2, lineHeight: 1 }}>TEM CINTA<br />DE AÇO</div>
          </div>
          <div style={{ position: "absolute", left: 80, top: 1300, opacity: ease(f, naPalavra("cena-03", "rodagem", -0.3), naPalavra("cena-03", "rodagem", -0.3) + 24, 0, 1) }}>
            <Etiqueta cor={K.vermelho}>flanco</Etiqueta>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: K.vermelho, marginTop: 14,
              letterSpacing: -2, lineHeight: 1 }}>NÃO TEM.</div>
          </div>
        </>
      ) : null}

      {f >= aDobra ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1270, opacity: ease(f, aDobra + 6, aDobra + 28, 0, 1) }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 72, color: K.branco,
            letterSpacing: -2.5, lineHeight: 1, textTransform: "uppercase" }}>
            Dobra e desdobra<br /><span style={{ color: K.vermelho }}>a cada volta</span>
          </div>
        </div>
      ) : null}
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 4
const C4: React.FC = () => {
  const f = useCurrentFrame();
  const acende = ease(f, 60, 120, 0, 1);
  return (
    <Fundo>
      <Palco cam={[0, 0, 9.2]}>
        <group rotation={[ease(f, 0, 110, -0.75, -0.18), ease(f, 0, 110, -0.6, 0.22), 0]}>
          {/* corpo do manchao, com espessura e bordo chanfrado */}
          <mesh scale={[1.5, 1, 1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.05, 1.18, 0.14, 48]} />
            <meshStandardMaterial color={K.borrachaClara} roughness={0.82} />
          </mesh>
          {/* as lonas por dentro: a "linhagem" que faz dele carcaca, nao remendo */}
          {[-0.76, -0.45, -0.15, 0.15, 0.45, 0.76].map((y, i) => {
            const meia = 1.5 * Math.sqrt(Math.max(0.03, 1 - (y / 1.02) ** 2));
            return (
              <mesh key={i} position={[0, y, 0.076]}>
                <boxGeometry args={[meia * 2, 0.048, 0.01]} />
                <meshStandardMaterial color={K.lona} emissive={K.lona} emissiveIntensity={0.55 * acende} />
              </mesh>
            );
          })}
        </group>
      </Palco>
      <Titulo top={230} tam={78}>Não é remendo<br />colado</Titulo>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1360, opacity: ease(f, 115, 145, 0, 1) }}>
        <Etiqueta>manchão com lona</Etiqueta>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: K.branco, marginTop: 16,
          letterSpacing: -2, lineHeight: 1.03 }}>A MESMA LINHAGEM<br />QUE O PNEU TEM</div>
      </div>
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 5
/** O manchao ja no flanco, passando pelo contato e dobrando junto com o pneu.
 *  E esta a frase da narracao: "ele dobra junto, em vez de descolar na borda". */
const C5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Fundo>
      {/* o grupo sobe para que a area de contato, onde o manchao dobra, caia no meio do quadro */}
      {/* o pneu inteiro no quadro: o espectador precisa acompanhar o manchao dando a volta
          e afundando ao passar pelo chao */}
      <Palco cam={[0, -0.10, 10.2]}>
        <PneuRodando giro={f * 0.042} manchao marca={false} setas={ease(f, 30, 80, 0, 1.6)} />
        <Chao />
      </Palco>
      <Titulo top={230} tam={78}>As setas apontam<br /><span style={{ color: K.vermelho }}>para o talão</span></Titulo>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1390, opacity: ease(f, 150, 190, 0, 1),
        fontFamily: MONO, fontWeight: 700, fontSize: 36, color: K.branco, lineHeight: 1.4 }}>
        ELE DOBRA JUNTO COM O PNEU,<br />EM VEZ DE DESCOLAR NA BORDA
      </div>
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 6
/** Vulcanizacao: calor, tempo e pressao. O termostato liga e desliga para nao haver reversao. */
const C6: React.FC = () => {
  const f = useCurrentFrame();
  const fecha = ease(f, 10, 70, 1.5, 0.16);
  const ligado = Math.sin(f / 9) > 0 && f > 90;
  // o contador so comeca a andar quando ele diz "tres horas", e e linear: relogio com
  // aceleracao de animacao marca hora errada
  const aHoras = naPalavra("cena-06", "horas", -0.4);
  const horas = Math.min(3, Math.floor(interpolate(f, [aHoras, frames("cena-06") - 30], [0, 3.999],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  // trecho em que ele avisa que nao serve qualquer maquina
  const aQualquer = naPalavra("cena-06", "qualquer", -0.5);
  const aCerta = naPalavra("cena-06", "certa", 0.9);
  const naMaquinaErrada = f >= aQualquer && f < aCerta;
  return (
    <Fundo>
      <Palco cam={[0, 0, 10.4]}>
        {/* vista de tres quartos: de frente a prensa fechada vira so uma barra chapada */}
        <group rotation={[0.26, 0.52, 0]}>
          {[1, -1].map((lado) => (
            <group key={lado} position={[0, lado * fecha, 0]}>
              <mesh castShadow receiveShadow><boxGeometry args={[3.0, 0.5, 2.0]} />
                <meshStandardMaterial color="#44444F" metalness={0.82} roughness={0.29}
                  normalMap={TEX.normal} normalScale={TEX.escalaMetal} /></mesh>
              {/* colunas da prensa, para ler como maquina e nao como bloco */}
              {[-1.25, 1.25].map((x) => (
                <mesh key={x} position={[x, -lado * 0.5, -0.8]}>
                  <cylinderGeometry args={[0.10, 0.10, 1.6, 12]} />
                  <meshStandardMaterial color="#55555F" metalness={0.85} roughness={0.3} /></mesh>
              ))}
            </group>
          ))}
          {/* o pedaco do pneu entre os pratos */}
          <mesh castShadow receiveShadow><boxGeometry args={[1.8, 0.26, 1.3]} />
            <meshStandardMaterial color={K.borrachaClara} roughness={0.92}
              normalMap={TEX.normal} normalScale={TEX.escala}
              emissive={ligado ? "#5A1008" : "#000000"} emissiveIntensity={ligado ? 0.5 : 0} /></mesh>
          {/* O calor nao pinta a maquina inteira de vermelho: ele sai pela juncao dos
              pratos, que e por onde se ve de verdade. Antes o brilho cobria tudo e a
              prensa lia como um tijolo vermelho. */}
          {ligado ? (
            <mesh><boxGeometry args={[3.04, 0.10, 2.04]} />
              <meshStandardMaterial color={K.vermelho} emissive={K.vermelho}
                emissiveIntensity={2.2} transparent opacity={0.55} /></mesh>
          ) : null}
        </group>
      </Palco>
      <Titulo top={230} tam={80}>Não é cola.<br /><span style={{ color: K.verde }}>É vulcanização.</span></Titulo>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1180, display: "flex", gap: 18,
        opacity: ease(f, 80, 110, 0, 1) }}>
        {["CALOR", "TEMPO", "PRESSÃO"].map((t) => (
          <span key={t} style={{ flex: 1, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34,
            color: K.branco, border: `3px solid ${K.verde}`, borderRadius: 10, padding: "16px 0" }}>{t}</span>
        ))}
      </div>
      {naMaquinaErrada ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1310,
          opacity: ease(f, aQualquer, aQualquer + 18, 0, 1) }}>
          <Etiqueta cor={K.vermelho}>não serve qualquer máquina</Etiqueta>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: K.branco, marginTop: 16,
            letterSpacing: -2, lineHeight: 1.03 }}>
            A DE <span style={{ color: K.vermelho }}>CÂMARA DE AR</span><br />NÃO AGUENTA
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1330,
          opacity: ease(f, 110, 140, 0, 1) * (f >= aCerta ? ease(f, aCerta, aCerta + 16, 0, 1) : 1) }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, color: K.branco, lineHeight: 1,
            letterSpacing: -4 }}>{horas}h <span style={{ fontSize: 48, color: K.verde }}>NA MÁQUINA CERTA</span></div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: ligado ? K.vermelho : "#6A6A74",
            marginTop: 14, letterSpacing: 2 }}>
            {ligado ? "● AQUECENDO" : "○ DESLIGADA — PARA NÃO QUEIMAR"}
          </div>
        </div>
      )}
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 7
/** Medir antes. A tabela aparece como conceito: linhas em barra, sem numeros inventados. */
const C7: React.FC = () => {
  const f = useCurrentFrame();
  const linha = Math.min(3, Math.floor(interpolate(f, [110, 210], [0, 3.99],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <Fundo>
      <Palco cam={[-0.26, 0, 4.4]}>
        <GomoEmCorte incl={0.18} giroY={0.10} />
        {/* As cotas C x R foram removidas: soltas ao lado do corte e sem rotulo,
            liam como falha de render. O titulo e a tabela ja dizem que se mede antes. */}
      </Palco>
      <Titulo top={220} tam={82}>Primeiro<br /><span style={{ color: K.verde }}>mede.</span></Titulo>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1140, opacity: ease(f, 100, 130, 0, 1) }}>
        <Etiqueta>tabela do fabricante</Etiqueta>
        <div style={{ marginTop: 18, border: "3px solid #2E2E38", borderRadius: 14, overflow: "hidden" }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 22px",
              background: i === linha ? "rgba(18,160,74,.22)" : "transparent",
              borderTop: i ? "2px solid #22222A" : "none" }}>
              <div style={{ width: 150, height: 18, borderRadius: 4,
                background: i === linha ? K.verde : "#33333D" }} />
              <div style={{ flex: 1, height: 18, borderRadius: 4,
                background: i === linha ? "rgba(18,160,74,.55)" : "#2A2A33" }} />
            </div>
          ))}
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: K.branco, marginTop: 22,
          letterSpacing: 1 }}>O CORTE DECIDE O MANCHÃO.<br />
          <span style={{ color: K.vermelho }}>NÃO É OLHÔMETRO.</span></div>
      </div>
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 8
/** O que condena, em quatro tempos. Rodar vazio NAO condena sozinho, e calombo tambem nao:
 *  um calombo so se recupera, refazendo a linhagem. O que condena e o pneu que rodou murcho
 *  e estufou em varios pontos. O cliente corrigiu as duas coisas em 28/12. */
const C8: React.FC = () => {
  const f = useCurrentFrame();
  const aAco = naPalavra("cena-08", "aco", -0.5);
  const aTalao = naPalavra("cena-08", "talao", -0.5);
  const aVazio = naPalavra("cena-08", "vazio", -1.2);
  const aUm = naPalavra("cena-08", "sozinho", -1.1);
  const aVarios = naPalavra("cena-08", "varios", -1.5);

  const itens: [number, string, string][] = [
    [aAco, "Corte que pega", "o aço da banda"],
    [aTalao, "Avaria", "no talão"],
  ];
  const noPneu = f >= aUm;
  return (
    <Fundo>
      {noPneu ? (
        <Palco cam={[0, -0.10, 11.4]}>
          <group rotation={[0, 0.5, 0]}>
            <PneuRodando giro={f * 0.045} marca={false}
              calombos={f >= aVarios ? 3 : 1}
              calomboCor={f >= aVarios ? K.vermelho : K.verde} />
          </group>
          <Chao />
        </Palco>
      ) : null}

      <Titulo top={230} tam={84}>Quando não dá,<br />a gente <span style={{ color: K.vermelho }}>fala que não dá.</span></Titulo>

      {f < aVazio ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 700 }}>
          {itens.map(([q, a1, b1], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 34,
              opacity: ease(f, q, q + 18, 0, 1), transform: `translateX(${ease(f, q, q + 18, -40, 0)}px)` }}>
              <div style={{ width: 92, height: 92, borderRadius: 14, background: "rgba(211,32,39,.16)",
                border: `4px solid ${K.vermelho}`, display: "flex", alignItems: "center",
                justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: K.vermelho,
                flexShrink: 0 }}>✕</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: K.branco, lineHeight: 1.02,
                letterSpacing: -1.6, textTransform: "uppercase" }}>{a1}<br />{b1}</div>
            </div>
          ))}
        </div>
      ) : null}

      {/* rodou vazio nao e um X: e um ponto de interrogacao, que o teste responde */}
      {f >= aVazio && f < aUm ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 760,
          opacity: ease(f, aVazio, aVazio + 18, 0, 1) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ width: 92, height: 92, borderRadius: 14, background: "rgba(216,169,63,.16)",
              border: `4px solid ${K.lona}`, display: "flex", alignItems: "center",
              justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: K.lona,
              flexShrink: 0 }}>?</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: K.branco, lineHeight: 1.02,
              letterSpacing: -1.6, textTransform: "uppercase" }}>Rodou vazio<br />nem sempre condena</div>
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, color: K.lona, marginTop: 40,
            letterSpacing: 2 }}>A GENTE TESTA ANTES.</div>
        </div>
      ) : null}

      {/* um calombo so: tem conserto */}
      {f >= aUm && f < aVarios ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1270,
          opacity: ease(f, aUm + 8, aUm + 30, 0, 1) }}>
          <Etiqueta cor={K.verde}>um calombo só</Etiqueta>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: K.branco, marginTop: 16,
            letterSpacing: -2.4, lineHeight: 1.02 }}>
            <span style={{ color: K.verde }}>DÁ PRA RECUPERAR:</span><br />REFAZ A LINHAGEM
          </div>
        </div>
      ) : null}

      {/* varios calombos: a carcaca arrebentou em varios pontos */}
      {f >= aVarios ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1270,
          opacity: ease(f, aVarios + 8, aVarios + 30, 0, 1) }}>
          <Etiqueta cor={K.vermelho}>rodou murcho e estufou em vários pontos</Etiqueta>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: K.branco, marginTop: 16,
            letterSpacing: -2.4, lineHeight: 1.02 }}>
            VÁRIOS CALOMBOS:<br /><span style={{ color: K.vermelho }}>AÍ NÃO DÁ.</span>
          </div>
        </div>
      ) : null}
    </Fundo>
  );
};

// ---------------------------------------------------------------- cena 9
const C9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Fundo>
      {/* o reparo de verdade, pronto, atras da frase */}
      <FotoReal arq="oficina/pneu-reparado.jpg" zoom={[1.04, 1.14]} dur={frames("cena-09")} />
      <AbsoluteFill style={{ background: "rgba(11,11,13,.58)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 560 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 88, color: K.branco, lineHeight: 1.0,
          letterSpacing: -3, textTransform: "uppercase", opacity: ease(f, 10, 40, 0, 1) }}>
          Consertar é bom<br />pro seu bolso.
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 88, lineHeight: 1.0, letterSpacing: -3,
          textTransform: "uppercase", marginTop: 44, color: K.vermelho, opacity: ease(f, 85, 125, 0, 1) }}>
          Mas ninguém aqui<br />vai arriscar<br />a sua família.
        </div>
      </div>
    </Fundo>
  );
};



// ---------------------------------------------------------------- cena 10
const C10: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Fundo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex",
        justifyContent: "center", opacity: ease(f, 0, 22, 0, 1),
        transform: `scale(${ease(f, 0, 30, 0.88, 1)})` }}>
        <Img src={staticFile("oficina/logo-pai-e-filhos.png")} style={{ width: 620 }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1140, textAlign: "center",
        opacity: ease(f, 24, 48, 0, 1) }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: K.branco, letterSpacing: -1.5,
          textTransform: "uppercase", lineHeight: 1.05 }}>
          Centro automotivo<br />e borracharia
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: K.verde, marginTop: 26,
          letterSpacing: 3 }}>CRIXÁS · GO — DESDE 2013</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: K.branco, marginTop: 34,
          letterSpacing: -1 }}>{WPP}</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#9A9AA4", marginTop: 14 }}>
          {ARROBA}
        </div>
      </div>
    </Fundo>
  );
};

// ---------------------------------------------------------------- montagem
import { Audio } from "remotion";
import { buildCaps, Captions, starts, total, type Scene } from "../kit";

const cena = (id: string, voz: string): Scene => ({ id, voz, frames: frames(voz) });

export const CENAS_BORRACHARIA: Scene[] = [
  cena("c1", "cena-01"), cena("c2", "cena-02"), cena("c3", "cena-03"), cena("c4", "cena-04"),
  cena("c5", "cena-05"), cena("c6", "cena-06"), cena("c7", "cena-07"), cena("c8", "cena-08"),
  cena("c9", "cena-09"), cena("c10", "cena-10"),
];
export const TOTAL_BORRACHARIA = total(CENAS_BORRACHARIA);

const CORPO: Record<string, React.FC> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6, c7: C7, c8: C8, c9: C9, c10: C10 };

// palavras que a legenda destaca em vermelho
const CHAVES = ["lixo", "lateral", "aco", "dobra", "manchao", "lona", "talao", "vulcanizacao",
  "calor", "tempo", "pressao", "queima", "mede", "tabela", "olhometro", "condena", "familia", "2013"];

/** Trechos (em segundos) em que ha narracao, para a trilha abaixar sob a voz. */
const FALAS: [number, number][] = (() => {
  const st = starts(CENAS_BORRACHARIA);
  return CENAS_BORRACHARIA.map((c, i) => {
    const v = c.voz ? narr.cenas[c.voz] : undefined;
    return v ? [(st[i] + VOICE_DELAY) / 30, (st[i] + VOICE_DELAY) / 30 + v.duracao] : null;
  }).filter(Boolean) as [number, number][];
})();

export const Borracharia: React.FC = () => {
  const st = starts(CENAS_BORRACHARIA);
  const caps = React.useMemo(() => buildCaps(CENAS_BORRACHARIA, narr, CHAVES), []);
  return (
    <AbsoluteFill style={{ background: K.fundo }}>
      {CENAS_BORRACHARIA.map((s, i) => {
        const Corpo = CORPO[s.id];
        return (
          <Sequence key={s.id} from={st[i]} durationInFrames={s.frames} name={s.id}>
            <Corpo />
          </Sequence>
        );
      })}
      <Captions caps={caps} accent={K.vermelho} y={1620} />
      <Audio src={staticFile("trilha-borracharia.wav")} volume={(fr) => {
        const tt = fr / 30;
        let perto = Infinity;
        for (const [a, b] of FALAS) perto = Math.min(perto, tt < a ? a - tt : tt > b ? tt - b : 0);
        const base = interpolate(perto, [0, 0.25], [0.16, 0.40], { extrapolateRight: "clamp" });
        return base * interpolate(fr, [TOTAL_BORRACHARIA - 45, TOTAL_BORRACHARIA], [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      }} />
      {CENAS_BORRACHARIA.map((s, i) =>
        s.voz && narr.cenas[s.voz] ? (
          <Sequence key={`v${s.id}`} from={st[i] + VOICE_DELAY}
            durationInFrames={Math.ceil(narr.cenas[s.voz].duracao * 30) + 2}>
            <Audio src={staticFile(narr.cenas[s.voz].arquivo)} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- capa
/** Capa do post: sem legenda queimada, com o gancho e a cidade, que e o que faz parar o rolagem. */
export const CapaBorracharia: React.FC = () => (
  <Fundo>
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile("oficina/pneu-corte.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(11,11,13,.88) 0%, rgba(11,11,13,.25) 30%, transparent 46%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
      <Img src={staticFile("oficina/logo-pai-e-filhos.png")} style={{ width: 300 }} />
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(11,11,13,.94) 26%, transparent 52%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 190 }}>
      <Etiqueta cor={K.vermelho}>conserto de pneu · crixás – go</Etiqueta>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, color: K.branco, lineHeight: 0.94,
        letterSpacing: -5, textTransform: "uppercase", marginTop: 22 }}>
        Esse pneu<br />ia pro <span style={{ color: K.vermelho }}>lixo</span>.
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: K.verde, marginTop: 26,
        letterSpacing: 2 }}>255/55 R20 · A LATERAL TEM CONSERTO</div>
    </div>
  </Fundo>
);
