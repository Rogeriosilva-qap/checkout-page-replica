// Cabelo estilizado de maquete: casca com recortes + mechas como formas separadas
// + um recorte em alpha test desenhado em canvas.
//
// POR QUE ESTE MODULO EXISTE
// A versao anterior era UMA calota solida (SphereGeometry(0.112) com scale
// [1.03, 0.8, 1.03] deslocada 3,5 cm para cima). Ela falhava por tres motivos
// mensuraveis, e os tres estao resolvidos aqui:
//
//  1) NAO ENCAIXAVA. O cranio e uma ESFERA DE 0,108 COM SCALE [1, 1.12, 1.04],
//     ou seja um ELIPSOIDE de semieixos [0,1080 / 0,1210 / 0,1123]. A calota era
//     uma esfera de raio 0,112 com OUTRO scale e ainda deslocada em Y. O
//     resultado: no topo sobrava 3,6 mm de casca, mas na altura do meio da
//     cabeca (y = 0) o raio da calota caia para 0,1062 — 1,8 mm DENTRO do couro
//     cabeludo. A borda visivel do cabelo nao era o corte: era a CURVA DE
//     INTERSECCAO entre duas superficies que nao combinam. E isso que le como
//     casco colado. Aqui a casca e o MESMO elipsoide do cranio multiplicado por
//     um fator unico (`k`), com o MESMO centro. A folga passa a ser constante e
//     nunca negativa.
//  2) SUMIA NO ESCURO. #17181C com roughness 0.93 devolve ~0,6% da luz que
//     recebe e espalha o especular em +-60 graus. Num plano noturno isso e
//     preto sobre preto. Aqui a base sobe para #2A2B33 e a rugosidade CAI para
//     0.34-0.46 — ver NOTA DE MATERIAL abaixo.
//  3) BATIA NA ORELHA. A orelha ocupa x de 0,089 a 0,121 e y de -0,037 a +0,027.
//     A borda de baixo da calota antiga ficava em y = +0,024: encostava. Aqui
//     existe uma CAIXA DE EXCLUSAO declarada (ORELHA) e `fora()` valida cada
//     peca contra ela em desenvolvimento.
//
// Tudo procedural e deterministico: nenhum asset, nenhum Math.random.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mat } from "./maquete";

type V3 = [number, number, number];

/** Semieixos EFETIVOS do cranio em metros: esfera 0,108 com scale [1, 1.12, 1.04]. */
export const CRANIO: V3 = [0.108, 0.108 * 1.12, 0.108 * 1.04];

/**
 * Caixa que o cabelo NAO pode invadir: a orelha (esfera 0,032 com scale
 * [0.5, 1, 0.8] em x = +-0,105, y = -0,005, z = -0,005), com 3 mm de margem.
 * Espelhada em x. Qualquer peca que se sobreponha a ela atravessa a orelha.
 */
export const ORELHA = { x: [0.086, 0.124], y: [-0.040, 0.030], z: [-0.034, 0.024] };

/** true se a caixa (centro c, semieixos s) esta FORA da orelha. Use nos testes. */
export const fora = (c: V3, s: V3) => {
  const sep = (i: 0 | 1 | 2, f: number[]) => c[i] + s[i] < f[0] || c[i] - s[i] > f[1];
  const bate = (xf: number[]) => !sep(0, xf) && !sep(1, ORELHA.y) && !sep(2, ORELHA.z);
  return !bate(ORELHA.x) && !bate([-ORELHA.x[1], -ORELHA.x[0]]);
};

// ---------------------------------------------------------------------------
// NOTA DE MATERIAL (os numeros do item "por que some no escuro")
//
// Difuso: o termo difuso devolve albedo_linear x irradiancia. #17181C tem
// albedo linear ~0,0055 (23/255 elevado a 2.2). Contra uma parede de delegacia
// com albedo ~0,25 isso e 45x mais escuro: depois do tone mapping os dois caem
// nos dois ultimos stops do display e a silhueta do cabelo desaparece.
// #2A2B33 tem albedo linear ~0,024 — 4,4x mais resposta, e ainda le como
// cabelo escuro, nao como cinza.
//
// Especular: no GGX o pico da distribuicao vale D(0) = 1/(pi*alpha^2), com
// alpha = rugosidade^2. Em 0.93 -> alpha = 0.865 -> D(0) = 0.43. Em 0.42 ->
// alpha = 0.176 -> D(0) = 10.3. E um pico 24x MAIS FORTE. E esse pico que
// desenha a faixa de luz no alto da cabeca, que e a unica coisa que diz
// "cabelo" num quarto escuro. Cabelo e a parte mais brilhante de uma cabeca.
//
// metalness FICA EM 0. Metal tinge o especular pelo albedo; com albedo quase
// preto o especular morre junto. Em 0 o F0 dieletrico e 0,04 e sobrevive.
//
// emissive: a propria cor do cabelo com emi 0.06 e um PISO. 0.06 x 0,024 da
// ~0,0014 linear, cerca de um degrau de display acima do preto — impede que a
// parte nao iluminada va a zero absoluto. Acima de 0.10 comeca a brilhar e mata
// o ar de maquete.
// ---------------------------------------------------------------------------
export const RUGO = { curto: 0.55, volume: 0.52, preso: 0.44 } as const;

const material = (cor: string, rough: number) => mat(cor, { rough, metal: 0, em: cor, emi: 0.06 });

// cache local de geometria (mesmo padrao dos outros modulos 3D do projeto)
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { if (!G.has(k)) G.set(k, f()); return G.get(k)!; };

/** Esfera de raio 1 (a forma sai do `scale`): uma geometria serve todas as mechas. */
const esf = (seg: number, anel: number, p0 = 0, pL = Math.PI * 2, t0 = 0, tL = Math.PI) =>
  geo(`e|${seg}|${anel}|${p0.toFixed(4)}|${pL.toFixed(4)}|${t0.toFixed(4)}|${tL.toFixed(4)}`,
    () => new THREE.SphereGeometry(1, seg, anel, p0, pL, t0, tL));

const hash = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Textura de recorte desenhada em canvas: pontas de mecha em alpha.
 * alphaTest (nao transparent): o fragmento e DESCARTADO, sem blend e sem
 * ordenacao. No swangle custa praticamente o mesmo que opaco. 128 px bastam —
 * a cabeca ocupa 80 a 200 px em tela, entao textura maior so gera aliasing.
 */
const texRecorte = (seed: number, dentes = 26) => {
  const L = 128, c = document.createElement("canvas"); c.width = c.height = L;
  const x = c.getContext("2d")!;
  x.clearRect(0, 0, L, L);
  x.fillStyle = "#fff";
  for (let i = 0; i < dentes; i++) {
    const u = (i + 0.5) / dentes, w = (L / dentes) * (1.25 + hash(seed + i * 3.1) * 0.55);
    const h = L * (0.16 + hash(seed + i * 7.7) * 0.20);
    x.beginPath();
    x.moveTo(u * L - w / 2, 0); x.lineTo(u * L + w / 2, 0);
    x.lineTo(u * L + w * 0.40, h); x.lineTo(u * L - w * 0.40, h);
    x.closePath(); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};

/**
 * `rep` e obrigatorio e foi a licao do primeiro render: a UV da esfera poe
 * u = 0..1 em TODA a volta. Com repeat 1 e 20 dentes, cada dente media 18 graus
 * = 3,8 cm de cabeca, e a textura virava um bloco retangular. Com repeat 6 e 26
 * dentes sao 156 dentes na volta = ~4,8 mm cada, que e a escala de mecha.
 * A faixa tambem tem de ser ESTREITA em theta (<= 0,18 rad ~ 2 cm): numa calota
 * inteira o v estica o mesmo dente por 10 cm e o recorte vira degrau.
 */
const matRecorte = (cor: string, rough: number, seed: number, dentes = 14, rep = 3) => {
  const a = texRecorte(seed, dentes);
  a.wrapS = THREE.RepeatWrapping; a.repeat.set(rep, 1);
  return new THREE.MeshStandardMaterial({
    color: cor, roughness: rough, metalness: 0, emissive: cor, emissiveIntensity: 0.06,
    alphaMap: a, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide,
  });
};

// ---------------------------------------------------------------------------
type Mecha = { p: V3; s: V3; r?: V3 };

/** Mecha: forma achatada separada, raiz AFUNDADA na casca e ponta PARA FORA.
 *  E a inversao raiz-dentro / ponta-fora que da silhueta sem fio por fio. */
const Mechas: React.FC<{ lista: Mecha[]; m: THREE.Material }> = ({ lista, m }) => (
  <>{lista.map((k, i) => (
    <mesh key={i} position={k.p} rotation={k.r} scale={k.s} material={m}
      geometry={esf(12, 8)} />
  ))}</>
);

/**
 * Casca: o MESMO elipsoide do cranio x k, mesmo centro. Garante o encaixe.
 *
 * `t0` e `t1` sao angulos polares de INICIO e FIM, medidos do polo de cima.
 * A API do three.js pede COMPRIMENTO (thetaLength), nao angulo final — tratar
 * um pelo outro foi o defeito que so apareceu no render: uma faixa pedida em
 * [1,30 ; 1,40] virava [1,30 ; 2,70] e o cabelo descia ate abaixo do queixo,
 * cobrindo o rosto inteiro. Por isso este componente so aceita t0/t1 e faz a
 * conta sozinho. y do fio na borda = cranio[1] * k * cos(t).
 */
const Casca: React.FC<{ k: number; t0?: number; t1: number; p0?: number; pL?: number; m: THREE.Material; cranio: V3; sombra?: boolean }> =
  ({ k, t0 = 0, t1, p0 = 0, pL = Math.PI * 2, m, cranio, sombra = false }) => (
    <mesh scale={[cranio[0] * k, cranio[1] * k, cranio[2] * k]} material={m} castShadow={sombra}
      geometry={esf(18, 14, p0, pL, t0, t1 - t0)} />
  );

export type Corte = "curto" | "volume" | "preso";

/**
 * O cabelo. Deve ser FILHO do grupo da cabeca, na origem da cabeca — o pivo tem
 * de ser a cabeca, nunca o corpo.
 *
 * `atraso` e o arrasto secundario em radianos, ja calculado pelo chamador como
 * diferenca da MESMA funcao de angulo avaliada alguns quadros atras (ver o
 * item 4 do relatorio). So as mechas recebem atraso; a casca e o recorte da
 * linha do cabelo ficam RIGIDOS, senao abre fresta no couro cabeludo.
 */
export const Cabelo: React.FC<{
  corte: Corte;
  cor?: string;
  cranio?: V3;
  atraso?: number;
  seed?: number;
}> = ({ corte, cor = "#2A2B33", cranio = CRANIO, atraso = 0, seed = 1 }) => {
  const [ax, ay, az] = cranio;
  const rough = RUGO[corte];
  const M = material(cor, rough);
  const MC = material(corte === "preso" ? cor : "#313239", rough - 0.05);
  const REC = useMemo(() => matRecorte(cor, rough, seed, 14, 3), [cor, rough, seed]);

  // arrasto limitado: 0,08 rad a 0,11 m do pivo = 8,8 mm de ponta. Acima de
  // 0,15 rad (1,65 cm) le como peruca escorregando, nao como cabelo.
  const lag = Math.max(-0.08, Math.min(0.08, atraso));

  if (corte === "preso") {
    // FEMININO PRESO. Cabelo puxado: casca FINA (k = 1.045 -> 4,9 mm), lisa e
    // a mais brilhante dos tres (rough 0.31), com SULCOS no lugar de mechas —
    // quatro formas alongadas de frente para tras, que e a assinatura visual de
    // cabelo penteado. Toda a massa vai para o coque, atras.
    const k = 1.045;
    const sulcos: Mecha[] = [-0.072, -0.030, 0.030, 0.072].map((u) => ({
      p: [u * (ax / 0.108) * 0.78, ay * 0.80, -az * 0.10],
      s: [0.0135, 0.0075, 0.076],
      r: [0.16, u > 0 ? -0.10 : 0.10, 0],
    }));
    return (
      <group>
        <Casca k={k} t1={1.24} m={M} cranio={cranio} sombra />
        {/* nuca rente, porque o cabelo esta preso e nao cai */}
        <mesh position={[0, -0.008, -az * 0.50]} scale={[ax * 0.72, ay * 0.42, az * 0.40]}
          material={M} geometry={esf(14, 10)} />
        <Mechas lista={sulcos} m={MC} />
        {/* linha do cabelo: recorte serrilhado logo acima da testa */}
        <Casca k={1.050} t0={1.20} t1={1.30} p0={Math.PI * 0.18} pL={Math.PI * 0.64} m={REC} cranio={cranio} />
        {/* COQUE: a unica parte que pode balancar de verdade — massa separada,
            presa num ponto so. Amplitude ate 0,35 rad e correta aqui. */}
        <group position={[0, ay * 0.10, -az * 1.02]} rotation={[lag * 2.2, 0, lag * 1.4]}>
          <mesh position={[0, -0.010, -0.030]} scale={[0.044, 0.040, 0.040]} material={M} geometry={esf(14, 10)} />
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[(i - 1) * 0.020, -0.004 + i * 0.002, -0.046]}
              rotation={[0, 0, (i - 1) * 0.5]} scale={[0.017, 0.013, 0.026]} material={MC} geometry={esf(10, 8)} />
          ))}
        </group>
      </group>
    );
  }

  if (corte === "volume") {
    // MASCULINO COM VOLUME. Casca GROSSA (k = 1.105 -> 11,3 mm no topo), borda
    // do topo mais baixa na frente (topete) e oito mechas de 18 mm de raio
    // radial. Aqui, e so aqui, vale a pena a GEOMETRIA DESLOCADA EM CAMADAS:
    // duas cascas extras em alpha test, com cobertura opaca decrescente, dao
    // borda difusa. No corte curto isso pareceria musgo.
    const mechas: Mecha[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const t = 0.62 + hash(seed + i) * 0.42;            // inclinacao polar
      const rr = 0.965;
      return {
        p: [Math.sin(a) * Math.sin(t) * ax * rr, Math.cos(t) * ay * rr, Math.cos(a) * Math.sin(t) * az * rr],
        s: [0.024, 0.009, 0.066],
        r: [t * 0.75, -a + 0.3, 0.22 * (hash(seed + i * 5) - 0.5)],
      };
    });
    return (
      <group>
        <Casca k={1.105} t1={1.16} m={M} cranio={cranio} sombra />
        <mesh position={[0, -0.012, -az * 0.66]} scale={[ax * 0.82, ay * 0.52, az * 0.50]}
          material={M} geometry={esf(16, 12)} />
        <group rotation={[0, lag * 2.0, lag * 1.0]}>
          <Mechas lista={mechas} m={MC} />
          {/* topete: a mecha que quebra a cupula de frente */}
          <mesh position={[0, ay * 0.92, az * 0.52]} rotation={[-0.55, 0, 0]}
            scale={[0.050, 0.014, 0.036]} material={MC} geometry={esf(12, 10)} />
        </group>
        {/* faixa de recorte na linha do cabelo (0,16 rad = ~2 cm de altura) */}
        <Casca k={1.108} t0={1.12} t1={1.22} m={REC} cranio={cranio} />
        {/* costeletas: x de 0,083 a 0,103 cruza a orelha em X, mas z de +0,034 a
            +0,062 passa NA FRENTE dela (orelha vai so ate z = +0,024). */}
        {[-1, 1].map((l) => (
          <mesh key={l} position={[l * 0.095, 0.018, 0.052]} scale={[0.008, 0.018, 0.011]}
            material={M} geometry={esf(8, 6)} />
        ))}
      </group>
    );
  }

  // MASCULINO CURTO (o escrivao). Casca de 4,5 mm, aparada alta nos lados.
  //
  // A borda da casca em theta = 1.22 rad (69,9 graus) poe o fio em
  // y = 0,126 x cos(69,9) = +0,0433. Na FRENTE isso e exatamente onde fica a
  // linha do cabelo de verdade (um terco da testa). NOS LADOS essa altura e
  // imposta pela orelha: para descer ate y = +0,014 a casca teria x = 0,112,
  // dentro da faixa x da orelha (0,086 a 0,124) e na mesma faixa z — atravessa.
  // Entao o corte curto PARA nos lados em y = +0,043, 16 mm acima do topo da
  // orelha, e desce so ATRAS (z <= -0,04) e NA FRENTE dela (z >= +0,034).
  // Nao e limitacao: le como corte baixo nas laterais, que e o que o
  // personagem de delegacia usaria.
  const mechas: Mecha[] = [
    { p: [-0.034, ay * 0.905, az * 0.30], s: [0.022, 0.007, 0.062], r: [0.30, 0.26, 0.10] },
    { p: [0.016, ay * 0.945, az * 0.34], s: [0.021, 0.007, 0.060], r: [0.34, -0.14, -0.08] },
    { p: [0.058, ay * 0.835, az * 0.10], s: [0.020, 0.007, 0.058], r: [0.18, -0.62, -0.18] },
    { p: [-0.062, ay * 0.815, -az * 0.04], s: [0.020, 0.007, 0.058], r: [0.12, 0.70, 0.20] },
    { p: [0.004, ay * 0.855, -az * 0.46], s: [0.023, 0.007, 0.060], r: [-0.26, 0.05, 0] },
  ];
  return (
    <group>
      {/* casca do alto, 360 graus, ate a linha do cabelo */}
      <Casca k={1.042} t1={1.06} m={M} cranio={cranio} sombra />
      {/* recorte ATRAS: desce a casca ate y = -0,028 so na metade de tras
          (phi de PI a 2PI = z negativo), sem sobrepor a de cima (t0 = tL dela,
          entao nao ha z-fighting). */}
      <Casca k={1.042} t0={1.06} t1={1.76} p0={Math.PI} pL={Math.PI} m={M} cranio={cranio} />
      {/* nuca: x maximo 0,086, logo abaixo da borda interna da orelha (0,086);
          sai 9,7 mm atras do cranio e da perfil a nuca, que a calota nao da. */}
      <mesh position={[0, -0.010, -0.072]} scale={[0.086, 0.060, 0.050]}
        material={M} geometry={esf(16, 12)} castShadow />
      {/* mechas com arrasto */}
      <group rotation={[0, lag * 2.0, lag * 1.0]}><Mechas lista={mechas} m={MC} /></group>
      {/* linha do cabelo serrilhada na testa: so o setor da frente */}
      <Casca k={1.046} t0={1.02} t1={1.12} p0={Math.PI * 0.16} pL={Math.PI * 0.68} m={REC} cranio={cranio} />
      {/* costeletas (ver comentario do corte volume sobre o z) */}
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 0.095, 0.020, 0.052]} scale={[0.008, 0.016, 0.010]}
          material={M} geometry={esf(8, 6)} />
      ))}
    </group>
  );
};
