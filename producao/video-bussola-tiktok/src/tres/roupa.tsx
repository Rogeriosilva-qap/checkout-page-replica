// Kit 3D "roupa": vestuario procedural para as figuras humanas das cenas 3D.
//
// POR QUE ISTO EXISTE: o corpo de `quarto.tsx` (Estudante) e de `concurseiro.tsx` e uma
// pilha de capsulas de UMA cor so. Sem gola, sem carcela, sem punho e sem cinto, a
// silhueta nao tem NENHUMA aresta horizontal nem vertical, e o olho le boneco de
// massinha pintado, nao pessoa vestida. O que conserta isso nao e mais poligono no
// corpo: e uma borda de tecido nos quatro lugares onde o olho procura roupa.
//
// ESCALA: 1 unidade = 1 METRO, igual ao resto. Medidas de vestuario reais:
//   pe de gola (colarinho) 3,7 cm de altura; bico de gola 6,8 cm
//   carcela 3,5 cm de largura, 0,6 cm de relevo; botao 11,4 mm (18 linhas), 2 mm grosso
//   espacamento entre botoes 9,0 cm
//   punho 6,5 cm de altura, folga de 6 mm sobre o pulso
//   cinto 3,5 cm de largura, fivela 4,2 x 3,4 cm, 8 mm de espessura
//   bolso chapado de peito 11 x 13 cm, pala 2,8 cm
//   manga 18% mais larga que o braco (e essa folga que vira ruga no cotovelo)
//
// CUSTO: render por --gl=swangle, OpenGL por software. Duas regras que valem mais que
// qualquer detalhe bonito:
//   1. detalhe de roupa NAO projeta sombra. `Caixa` e `Cil` de maquete.tsx ligam
//      castShadow na marra, entao aqui os detalhes usam <mesh> cru com castShadow
//      desligado. Um botao de 11 mm no shadow map nao rende um pixel e custa um
//      desenho inteiro no passe de sombra.
//   2. costura e vinco de PANO vao na TEXTURA, nao na geometria. Gola, carcela, punho,
//      cinto e bolso sao geometria porque mudam a SILHUETA; costura de ombro, costura
//      lateral, pesponto e barra nao mudam silhueta nenhuma e saem de graca no canvas.
//
// DETERMINISMO: nada de Math.random. O ruido de trama vem de hash inteiro e as texturas
// sao fabricadas uma vez e cacheadas por chave, senao cada processo de render do Remotion
// desenha um tecido diferente e o video pisca.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];

/** Medidas do corpo de `quarto.tsx` (Estudante), para a roupa nascer colada nele. */
export const ANATOMIA = {
  ombro: 0.545,      // pivo do ombro acima do pivo do quadril
  ombroX: 0.17,      // meia-distancia entre ombros
  peitoR: 0.162,     // raio do tronco no peito
  cinturaR: 0.134,   // raio do tronco na cintura
  troncoH: 0.47,
  troncoY: 0.355,    // centro do tronco acima do quadril
  quadrilR: 0.148,
  pescocoR: 0.049,
  pescocoY: 0.600,   // centro do pescoco acima do quadril
  braco: 0.30,
  ante: 0.28,
  pulsoR: 0.030,
  folgaManga: 1.18,  // manga 18% mais larga que o braco
};

const G = new Map<string, THREE.BufferGeometry>();
const geo = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {
  if (!G.has(k)) G.set(k, f());
  return G.get(k) as T;
};

// ---------------------------------------------------------------------------
// TEXTURA DE TECIDO
// ---------------------------------------------------------------------------
// O canvas 2D e a MESA DE DESENHO: nele sai um campo de ALTURA em cinza (trama + costura
// + pesponto). Depois o campo vira normalMap e roughnessMap lidos de volta uma unica vez
// com getImageData. O canvas nunca vai direto como normalMap: normal e um VETOR
// codificado em RGB, e mandar cinza para la da uma superficie azulada e plana.
//
// A TRAMA E DE PROPOSITO GRANDE DEMAIS. Popelina real tem ~43 fios/cm; num plano medio o
// tronco ocupa ~200 px de largura, entao fio real daria ~0,1 px por fio, que em raster
// por software, sem filtro anisotropico decente, vira chuvisco e FERVE quando a camera
// anda. Aqui o passo de fio na superficie fica em 5 mm (8 px num ladrilho de 128 px que
// cobre 8 cm), ou seja 3 a 5 vezes mais grosso que o pano de verdade. E o mesmo truque
// de quem faz maquete: o tecido da miniatura e sempre de trama exagerada, senao some.
const campoCanvas = (n: number, desenha: (x: CanvasRenderingContext2D, n: number) => void) => {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const x = c.getContext("2d")!;
  x.fillStyle = "#808080";
  x.fillRect(0, 0, n, n);
  desenha(x, n);
  return x.getImageData(0, 0, n, n).data;
};

/** Trama de tela (plain weave): urdume vertical e trama horizontal alternando por cima
 *  e por baixo em xadrez. Cada fio e um degrade claro no meio e escuro na borda, que e
 *  como um fio cilindrico reflete de fato. */
const tramaTela = (x: CanvasRenderingContext2D, n: number, fio: number) => {
  const faixa = (x0: number, y0: number, w: number, h: number, vert: boolean, alto: boolean) => {
    const g = vert ? x.createLinearGradient(x0, 0, x0 + w, 0) : x.createLinearGradient(0, y0, 0, y0 + h);
    const c = alto ? ["#6E6E6E", "#C6C6C6", "#6E6E6E"] : ["#5E5E5E", "#9C9C9C", "#5E5E5E"];
    g.addColorStop(0, c[0]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[2]);
    x.fillStyle = g; x.fillRect(x0, y0, w, h);
  };
  for (let i = 0; i < n; i += fio) faixa(i, 0, fio, n, true, true);        // urdume inteiro
  for (let j = 0; j < n; j += fio)                                          // trama por cima em xadrez
    for (let i = 0; i < n; i += fio)
      if (((i / fio) + (j / fio)) % 2 === 0) faixa(i, j, fio, fio, false, true);
};

/** Pesponto: duas linhas de ponto corrido, como em gola, carcela, punho e barra.
 *  `u` e `v` em 0..1; passa uma das duas e deixa a outra indefinida. */
type Costura = { u?: number; v?: number; dupla?: boolean };
const pespontar = (x: CanvasRenderingContext2D, n: number, cs: Costura[]) => {
  for (const c of cs) {
    const linha = (d: number, escuro: boolean) => {
      x.fillStyle = escuro ? "#3C3C3C" : "#D2D2D2";
      for (let t = 0; t < n; t += 5) {                 // ponto corrido: 3 px cheio, 2 vazio
        if (c.u !== undefined) x.fillRect(Math.round(c.u * n) + d, t, 1, 3);
        else x.fillRect(t, Math.round((1 - (c.v ?? 0)) * n) + d, 3, 1);
      }
    };
    linha(0, true); linha(1, false);                    // vinco + brilho do lado de baixo
    if (c.dupla) { linha(5, true); linha(6, false); }    // a segunda carreira, 5 px ao lado
  }
};

/** Campo de altura -> normalMap em espaco tangente (X em R, Y em G, Z em B). */
const normalDoCampo = (d: Uint8ClampedArray, n: number, forca: number, ru: number, rv: number) => {
  const alt = (x: number, y: number) => d[(((y + n) % n) * n + ((x + n) % n)) * 4] / 255;
  const out = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (alt(x + 1, y) - alt(x - 1, y)) * forca;
    const dy = (alt(x, y + 1) - alt(x, y - 1)) * forca;
    const l = Math.hypot(-dx, -dy, 1), i = (y * n + x) * 4;
    out[i] = ((-dx / l) * 0.5 + 0.5) * 255;
    out[i + 1] = ((-dy / l) * 0.5 + 0.5) * 255;
    out[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
    out[i + 3] = 255;
  }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(ru, rv);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

/** Campo de altura -> roughnessMap numa FAIXA ESTREITA em volta da rugosidade base.
 *  Mapa de 0 a 1 inteiro da pano encharcado em mancha; pano real varia pouco: o fio por
 *  cima da trama reflete um tico mais que o fio por baixo, e acabou. */
const rugoDoCampo = (d: Uint8ClampedArray, n: number, base: number, amp: number, ru: number, rv: number) => {
  const out = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const v = Math.min(1, Math.max(0, base + (d[i * 4] / 255 - 0.5) * 2 * amp)) * 255;
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v; out[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(ru, rv);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
};

export type OpcoesTecido = {
  /** rugosidade base. 0,82 popelina de camisa; 0,90 la de calca; 0,55 couro/PU. */
  rough?: number;
  /** passo do fio em PIXEL do ladrilho de 128. 8 = passo de 5 mm na superficie. */
  fio?: number;
  /** repeticao do ladrilho na peca: [volta, altura]. Ver NOTA DE REPEAT abaixo. */
  rep?: [number, number];
  /** forca do relevo. 0,35 a 0,50. Acima disso a trama ferve quando a camera anda. */
  forca?: number;
  /** costuras desenhadas no mesmo campo, de graca. */
  costuras?: Costura[];
  /** DoubleSide, para casca aberta (gola, colete, jaqueta sem forro). */
  doisLados?: boolean;
  /** tecido encorpado (la, brim): menos relevo de fio, mais variacao larga. */
  amp?: number;
};

const CACHE_TECIDO = new Map<string, THREE.MeshStandardMaterial>();
/**
 * Material de tecido. NOTA DE REPEAT: o ladrilho cobre 8 cm de superficie, entao
 * rep = [perimetro_da_peca / 0,08 , altura_da_peca / 0,08]. Para o tronco do Estudante
 * (perimetro 2*PI*0,148 = 0,93; altura 0,47) da [12, 6], que e o padrao aqui.
 */
export const tecido = (cor: string, o: OpcoesTecido = {}) => {
  const {
    rough = 0.82, fio = 8, rep = [12, 6], forca = 0.42,
    costuras = [], doisLados = false, amp = 0.09,
  } = o;
  const k = JSON.stringify([cor, rough, fio, rep, forca, costuras, doisLados, amp]);
  if (!CACHE_TECIDO.has(k)) {
    const n = 128;
    const campo = campoCanvas(n, (x) => { tramaTela(x, n, fio); pespontar(x, n, costuras); });
    CACHE_TECIDO.set(k, new THREE.MeshStandardMaterial({
      color: cor,
      roughness: rough,
      // metalness de pano e ZERO. O `mat()` de maquete.tsx entrega 0,05 por padrao, e
      // esses 5% sao o bastante para algodao pegar um lustro de plastico na luz de key.
      metalness: 0,
      normalMap: normalDoCampo(campo, n, forca, rep[0], rep[1]),
      normalScale: new THREE.Vector2(1, 1),
      roughnessMap: rugoDoCampo(campo, n, rough, amp, rep[0], rep[1]),
      side: doisLados ? THREE.DoubleSide : THREE.FrontSide,
      // NAO empurrar roughness para 1,0: em 1,0 a GGX vira Lambert puro e o pano le como
      // feltro/massinha, que e exatamente o defeito que esta roupa veio consertar. A
      // faixa util de algodao fosco e 0,78 a 0,88.
    }));
  }
  return CACHE_TECIDO.get(k)!;
};

/** Couro de cinto e de sapato: rugosidade baixa, trama fina, realce visivel. */
export const couro = (cor = "#2A2024") =>
  tecido(cor, { rough: 0.48, fio: 4, rep: [18, 2], forca: 0.3, amp: 0.05 });
/** Metal escovado de fivela. */
const CACHE_MET = new Map<string, THREE.MeshStandardMaterial>();
export const metalFosco = (cor = "#9A9AA4") => {
  if (!CACHE_MET.has(cor)) CACHE_MET.set(cor, new THREE.MeshStandardMaterial({
    color: cor, roughness: 0.34, metalness: 0.8,
  }));
  return CACHE_MET.get(cor)!;
};

// ---------------------------------------------------------------------------
// PECAS AVULSAS
// ---------------------------------------------------------------------------
/** mesh de DETALHE: sem sombra, que e a regra 1 do cabecalho. */
const Det: React.FC<{
  g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3;
}> = ({ g, m, p, r, s }) => (
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s}
    castShadow={false} receiveShadow={false} />
);

/** Casca conica aberta: a base de gola, punho, cinto, colete e jaqueta.
 *  theta=0 aponta para +Z (x = r sin t, z = r cos t), ou seja para a FRENTE da figura;
 *  por isso o vao da gola e da lapela se abre com thetaStart = vao/2. */
const cascaGeo = (r1: number, r2: number, h: number, vao: number, seg = 20) =>
  geo(`casca${r1}|${r2}|${h}|${vao}|${seg}`, () => new THREE.CylinderGeometry(
    r1, r2, h, seg, 1, true, vao / 2, Math.PI * 2 - vao,
  ));

/**
 * GOLA de camisa social: pe (colarinho) + folha caida + dois bicos.
 * `p` e a BASE do pescoco no referencial do tronco: em `quarto.tsx`,
 * [0, ANATOMIA.ombro + 0.02, 0.014].
 */
export const Gola: React.FC<{ cor: string; p: V3; vao?: number }> = ({ cor, p, vao = 0.9 }) => {
  const m = tecido(cor, { rep: [6, 1], doisLados: true, costuras: [{ v: 0.22 }] });
  const PE = 0.037, FOLHA = 0.032;                   // 3,7 cm de pe, 3,2 cm de folha
  const rPe = ANATOMIA.pescocoR + 0.008;             // folga de 8 mm no pescoco
  return (
    <group position={p}>
      {/* pe do colarinho: sobe reto, levissimamente aberto */}
      <Det g={cascaGeo(rPe + 0.002, rPe, PE, vao)} m={m} p={[0, PE / 2, 0]} />
      {/* folha: cai por fora, abrindo de rPe ate rPe+2,6 cm, que e o que poe SOMBRA
          no ombro e faz o pescoco deixar de ser um cano emendado no tronco */}
      <Det g={cascaGeo(rPe + 0.001, rPe + 0.026, FOLHA, vao + 0.2)} m={m} p={[0, PE * 0.42, 0]} />
      {/* bicos: 6,8 cm deitados no peito, 26 graus abertos do centro */}
      {[-1, 1].map((l) => (
        <Det key={l} m={m}
          g={geo("bico", () => new RoundedBoxGeometry(0.023, 0.005, 0.068, 1, 0.0022))}
          p={[l * 0.028, PE * 0.12, rPe + 0.028]}
          r={[0.52, l * -0.46, 0]} />
      ))}
    </group>
  );
};

/**
 * CARCELA com botoes. Segue a conicidade do tronco: o tronco vai de `rTopo` a `rBase`
 * entre `yTopo` e `yBase`, entao a tira inclina pelo mesmo angulo, senao descola do peito
 * embaixo e afunda em cima — defeito que aparece exatamente nos planos medios.
 */
export const Carcela: React.FC<{
  cor: string; corBotao?: string; yTopo: number; yBase: number;
  rTopo?: number; rBase?: number; botoes?: number;
}> = ({
  cor, corBotao = "#E8E8EE", yTopo, yBase,
  rTopo = ANATOMIA.peitoR, rBase = ANATOMIA.cinturaR, botoes = 4,
}) => {
  const m = tecido(cor, { rep: [1, 6], costuras: [{ u: 0.18, dupla: true }] });
  const mb = metalFosco(corBotao);
  const h = yTopo - yBase;
  const incl = Math.atan2(rTopo - rBase, h);          // conicidade do tronco
  const zMeio = (rTopo + rBase) / 2;
  const yMeio = (yTopo + yBase) / 2;
  return (
    <group position={[0, yMeio, zMeio - 0.004]} rotation={[incl, 0, 0]}>
      {/* tira de 3,5 cm de largura e 6 mm de relevo: o relevo e o que cria a ARESTA
          vertical no centro do peito, e e ela que diz de imediato frente e costas num
          plano aberto, onde nao se ve rosto nenhum */}
      <Det m={m} g={geo(`carc${h}`, () => new RoundedBoxGeometry(0.035, h, 0.006, 1, 0.0025))} />
      {Array.from({ length: botoes }, (_, i) => {
        // 9,0 cm entre botoes, a partir de 5 cm abaixo do topo da carcela
        const y = h / 2 - 0.05 - i * 0.09;
        if (y < -h / 2) return null;
        return (
          <Det key={i} m={mb} p={[0, y, 0.004]} r={[Math.PI / 2, 0, 0]}
            g={geo("botao", () => new THREE.CylinderGeometry(0.0057, 0.0057, 0.002, 10))} />
        );
      })}
    </group>
  );
};

/** BOLSO chapado de peito com pala. 11 x 13 cm, 5 cm ao lado da carcela. */
export const Bolso: React.FC<{ cor: string; p: V3; lado?: number }> = ({ cor, p, lado = -1 }) => {
  const m = tecido(cor, { rep: [2, 2], costuras: [{ v: 0.12 }] });
  return (
    <group position={[p[0] + lado * 0.062, p[1], p[2]]}>
      <Det m={m} g={geo("bolso", () => new RoundedBoxGeometry(0.11, 0.13, 0.004, 1, 0.0018))} />
      <Det m={m} p={[0, 0.072, 0.002]}
        g={geo("pala", () => new RoundedBoxGeometry(0.112, 0.028, 0.005, 1, 0.002))} />
    </group>
  );
};

/** Um osso vestido: cilindro girado de A para B. Usado pela manga. */
const aponta = (a: V3, b: V3) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const comp = Math.hypot(d[0], d[1], d[2]) || 1e-4;
  return {
    comp,
    meio: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3,
    rx: Math.atan2(Math.hypot(d[0], d[2]), d[1]),
    ry: Math.atan2(d[0], d[2]),
  };
};

/**
 * VINCO: anel achatado cruzando o membro, para sugerir ruga SEM simulacao de pano.
 * `t` e a posicao ao longo de A->B (0 a 1), `r` o raio do membro ali.
 * O anel e girado para ficar perpendicular ao osso e depois ACHATADO em 0,5 no eixo do
 * osso: ruga de pano e uma crista comprida e rasa, nunca um donut.
 */
export const Vinco: React.FC<{
  a: V3; b: V3; t: number; r: number; m: THREE.Material; tubo?: number; giro?: number;
}> = ({ a, b, t, r, m, tubo = 0.0035, giro = 0 }) => {
  const { rx, ry } = aponta(a, b);
  const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[rx, 0, 0]}>
        <Det m={m} s={[1, 0.5, 1]} r={[Math.PI / 2, 0, giro]}
          g={geo(`vinco${r}|${tubo}`, () => new THREE.TorusGeometry(r, tubo, 6, 14))} />
      </group>
    </group>
  );
};

/** PUNHO: casca de 6,5 cm no fim do antebraco, com 6 mm de folga e um botao. */
export const Punho: React.FC<{ cor: string; cotovelo: V3; mao: V3; corBotao?: string }> = ({
  cor, cotovelo, mao, corBotao = "#E8E8EE",
}) => {
  const m = tecido(cor, { rep: [3, 1], costuras: [{ v: 0.18 }, { v: 0.82 }] });
  const { comp, rx, ry } = aponta(cotovelo, mao);
  const H = 0.065;
  const r = ANATOMIA.pulsoR + 0.006;
  // centro do punho a 3,5 cm antes da mao, medido sobre o proprio osso
  const t = Math.max(0, 1 - 0.035 / comp);
  const p: V3 = [
    cotovelo[0] + (mao[0] - cotovelo[0]) * t,
    cotovelo[1] + (mao[1] - cotovelo[1]) * t,
    cotovelo[2] + (mao[2] - cotovelo[2]) * t,
  ];
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[rx, 0, 0]}>
        <Det m={m} g={cascaGeo(r, r + 0.002, H, 0, 16)} />
        <Det m={metalFosco(corBotao)} p={[r * 0.75, H * 0.1, r * 0.66]} r={[0, 0, Math.PI / 2]}
          g={geo("botao", () => new THREE.CylinderGeometry(0.0057, 0.0057, 0.002, 10))} />
      </group>
    </group>
  );
};

/**
 * MANGA LONGA sobre um braco ja resolvido por IK. Recebe os TRES pontos que o
 * `ikBraco` de `quarto.tsx` ja produz: ombro S, cotovelo E e mao H.
 *
 * ONDE O PANO FRANZE DE VERDADE, e o que cada coisa aqui resolve:
 *   - AXILA: pregas diagonais saindo da cava em direcao ao centro do peito, 10 a 15 cm,
 *     a 30-45 graus da vertical. Nao da para fazer com anel; sai no normalMap do TRONCO
 *     (ver `CamisaSocial`), nunca em geometria.
 *   - COTOVELO: 3 a 5 pregas de compressao na parte INTERNA da dobra, espacadas 3 a 4 cm,
 *     de 4 a 8 mm de profundidade. Sao os 3 `Vinco` abaixo, postos no lado de dentro.
 *   - OMBRO: a manga e mais larga que o braco; o degrau de raio na cava (0,057 da esfera
 *     do ombro contra 0,051*1,18 da manga) ja basta.
 *   - PULSO: a manga para no punho, e a folga acumulada franze logo acima dele.
 */
export const MangaLonga: React.FC<{
  cor: string; S: V3; E: V3; H: V3; lado: number; punho?: boolean;
}> = ({ cor, S, E, H, lado, punho = true }) => {
  const m = tecido(cor, { rep: [4, 4], costuras: [{ u: 0.5 }] });
  const f = ANATOMIA.folgaManga;
  const sup = aponta(S, E), inf = aponta(E, H);
  return (
    <group>
      {/* cava: esfera um pouco maior que o ombro do corpo, com costura de cava pesponta */}
      <Det m={m} p={S} g={geo("cava", () => new THREE.SphereGeometry(0.0605, 14, 10))} />
      <group position={sup.meio} rotation={[0, sup.ry, 0]}>
        <group rotation={[sup.rx, 0, 0]}>
          <Det m={m} g={geo("mgSup", () => new THREE.CylinderGeometry(
            0.051 * f, 0.041 * f, ANATOMIA.braco, 14, 1))} />
        </group>
      </group>
      {/* cotovelo: 3 pregas de compressao, 3,5 cm entre elas, do lado de dentro da dobra */}
      {[0.86, 0.95, 1.0].map((t, i) => (
        <Vinco key={t} a={S} b={E} t={t} r={0.041 * f + 0.0012 * i} m={m}
          tubo={0.0032 + 0.0008 * i} giro={lado * 0.18} />
      ))}
      <group position={inf.meio} rotation={[0, inf.ry, 0]}>
        <group rotation={[inf.rx, 0, 0]}>
          <Det m={m} g={geo("mgInf", () => new THREE.CylinderGeometry(
            0.041 * f, 0.034 * f, ANATOMIA.ante * 0.88, 14, 1))} />
        </group>
      </group>
      {/* franzido logo antes do punho: a folga de 18% tem de ir para algum lugar */}
      <Vinco a={E} b={H} t={0.80} r={0.034 * f} m={m} tubo={0.0038} />
      {punho && <Punho cor={cor} cotovelo={E} mao={H} />}
    </group>
  );
};

/**
 * CAMISA SOCIAL (so o que vai DENTRO do grupo que inclina o tronco: gola, carcela,
 * bolso e os vincos do tronco). A manga e separada porque em `quarto.tsx` o braco vive
 * FORA desse grupo, e pendurar manga aqui faria ela girar junto com a respiracao.
 *
 * `metida` = camisa para dentro da calca: sem barra, e com 5 franzidos verticais na
 * cintura, que e onde o pano sobrando de fato se amontoa.
 */
export const CamisaSocial: React.FC<{
  cor: string; corBotao?: string; bolso?: boolean; metida?: boolean;
}> = ({ cor, corBotao = "#E8E8EE", bolso = true, metida = true }) => {
  const A = ANATOMIA;
  // costuras que vao de GRACA no campo de altura do tronco:
  //   v=0,97 costura de ombro/pala; u=0,25 e u=0,75 costuras laterais;
  //   as pregas da AXILA nao cabem num pesponto reto e por isso entram como
  //   `axilas` abaixo, em geometria minima.
  const m = tecido(cor, {
    rep: [12, 6],
    costuras: [{ v: 0.965, dupla: true }, { u: 0.25 }, { u: 0.75 }],
  });
  const yGola = A.ombro + 0.02;
  const yCarcelaTopo = A.ombro - 0.01;
  const yCarcelaBase = metida ? 0.14 : 0.02;
  return (
    <group>
      {/* O TRONCO em si continua sendo o cilindro do corpo; a camisa so acrescenta a
          casca da pala, que e o que quebra o cano liso na altura do peito. */}
      <Det m={m} p={[0, A.ombro - 0.06, 0]}
        g={cascaGeo(A.peitoR + 0.004, A.peitoR + 0.001, 0.10, 0, 20)} />
      <Gola cor={cor} p={[0, yGola, 0.014]} />
      <Carcela cor={cor} corBotao={corBotao} yTopo={yCarcelaTopo} yBase={yCarcelaBase} />
      {bolso && <Bolso cor={cor} p={[0, A.ombro - 0.14, A.peitoR - 0.004]} />}
      {/* AXILA: duas pregas de arrasto por lado, diagonais, da cava para o centro do
          peito. Sao cilindros finissimos e achatados; de perto sao so cristas, e e assim
          que prega de arrasto se comporta. */}
      {[-1, 1].map((l) => [0, 1].map((k) => (
        <Det key={`${l}${k}`} m={m}
          p={[l * (0.11 - k * 0.03), A.ombro - 0.13 - k * 0.045, A.peitoR - 0.03 + k * 0.004]}
          r={[0.2, l * 0.5, l * (0.72 + k * 0.18)]} s={[1, 1, 0.45]}
          g={geo("prega", () => new THREE.CylinderGeometry(0.0035, 0.002, 0.105, 6, 1))} />
      )))}
      {/* cintura: 5 franzidos verticais da camisa metida na calca, 2 cm de largura */}
      {metida && [-2, -1, 0, 1, 2].map((k) => (
        <Det key={k} m={m}
          p={[Math.sin(k * 0.42) * (A.cinturaR - 0.006), 0.185, Math.cos(k * 0.42) * (A.cinturaR - 0.006)]}
          r={[0, -k * 0.42, 0]} s={[1, 1, 0.5]}
          g={geo("franz", () => new THREE.CylinderGeometry(0.0042, 0.0028, 0.075, 6, 1))} />
      ))}
    </group>
  );
};

/**
 * COLETE: casca aberta na frente, 3 cm mais larga que o tronco, com barra em bico.
 * Usar quando a cena pedir uma segunda camada sem gastar manga.
 */
export const Colete: React.FC<{ cor: string; corBotao?: string; botoes?: number }> = ({
  cor, corBotao = "#1C1C22", botoes = 4,
}) => {
  const A = ANATOMIA;
  const m = tecido(cor, { rough: 0.88, rep: [12, 5], doisLados: true, costuras: [{ u: 0.5 }, { v: 0.04 }] });
  const r1 = A.peitoR + 0.012, r2 = A.cinturaR + 0.016;
  const H = 0.40;                                   // cava 6 cm abaixo do ombro ate o quadril
  const yC = A.ombro - 0.075 - H / 2;
  return (
    <group>
      <Det m={m} p={[0, yC, 0]} g={cascaGeo(r1, r2, H, 0.62, 20)} />
      {/* bico da barra na frente: 4 cm abaixo da barra reta */}
      <Det m={m} p={[0, yC - H / 2 - 0.012, r2 * 0.88]} r={[0.1, 0, Math.PI / 4]}
        g={geo("bicoBarra", () => new THREE.BoxGeometry(0.028, 0.028, 0.006))} />
      {Array.from({ length: botoes }, (_, i) => {
        const y = yC + H / 2 - 0.07 - i * 0.075;
        const t = (y - (yC - H / 2)) / H;
        const r = r2 + (r1 - r2) * t;
        return (
          <Det key={i} m={metalFosco(corBotao)} p={[0.014, y, r * 0.96]} r={[Math.PI / 2, 0, 0]}
            g={geo("botao", () => new THREE.CylinderGeometry(0.0057, 0.0057, 0.002, 10))} />
        );
      })}
    </group>
  );
};

/** JAQUETA leve: colete + manga + lapela. `lapela` em graus de abertura. */
export const Jaqueta: React.FC<{ cor: string; lapela?: boolean }> = ({ cor, lapela = true }) => {
  const A = ANATOMIA;
  const m = tecido(cor, { rough: 0.74, rep: [12, 6], doisLados: true, costuras: [{ u: 0.5 }, { v: 0.965 }] });
  const r1 = A.peitoR + 0.018, r2 = A.cinturaR + 0.026;
  const H = 0.46;
  const yC = A.ombro - 0.03 - H / 2;
  return (
    <group>
      <Det m={m} p={[0, yC, 0]} g={cascaGeo(r1, r2, H, 0.5, 20)} />
      {/* barra: o debrum da bainha, 2,5 cm, ligeiramente maior que o corpo da peca.
          E o unico lugar onde a barra vale geometria: peca SOLTA tem barra visivel na
          silhueta; camisa metida na calca nao tem barra nenhuma. */}
      <Det m={m} p={[0, yC - H / 2 + 0.012, 0]} g={cascaGeo(r2 + 0.004, r2 + 0.006, 0.025, 0.5, 20)} />
      {lapela && [-1, 1].map((l) => (
        <Det key={l} m={m} p={[l * 0.055, A.ombro - 0.105, r1 - 0.012]}
          r={[0.16, l * -0.34, l * 0.26]}
          g={geo("lapela", () => new RoundedBoxGeometry(0.055, 0.145, 0.006, 1, 0.0025))} />
      ))}
    </group>
  );
};

/**
 * CALCA com cinto. Substitui a cor chapada das pernas por: cos de cintura + cinto +
 * fivela + vinco do quadril sentado.
 * `sentado` liga as pregas que so existem com o quadril a 90 graus.
 */
export const CalcaComCinto: React.FC<{
  cor: string; corCinto?: string; corFivela?: string; sentado?: boolean;
}> = ({ cor, corCinto = "#2A2024", corFivela = "#9A9AA4", sentado = true }) => {
  const A = ANATOMIA;
  const mc = tecido(cor, { rough: 0.9, fio: 6, rep: [10, 4], amp: 0.07, costuras: [{ u: 0.5 }, { u: 0.0 }] });
  const mCouro = couro(corCinto);
  const rCint = A.quadrilR - 0.004;
  return (
    <group>
      {/* cos: 4 cm de cavalo de cintura, um degrau claro acima do cinto */}
      <Det m={mc} p={[0, 0.125, 0]} g={cascaGeo(rCint + 0.003, rCint + 0.001, 0.04, 0, 20)} />
      {/* cinto: 3,5 cm, 8 mm de relevo. Esta e a ARESTA HORIZONTAL mais barata do
          personagem inteiro e a que mais conserta proporcao em plano aberto: sem ela,
          tronco e perna sao um tubo so e a figura perde a cintura. */}
      <Det m={mCouro} p={[0, 0.118, 0]} g={cascaGeo(rCint + 0.008, rCint + 0.008, 0.035, 0, 24)} />
      {/* passadores: 5 tiras de 1 cm */}
      {[-2, -1, 0, 1, 2].map((k) => (
        <Det key={k} m={mCouro}
          p={[Math.sin(k * 0.5) * (rCint + 0.009), 0.12, Math.cos(k * 0.5) * (rCint + 0.009)]}
          r={[0, -k * 0.5, 0]}
          g={geo("passador", () => new THREE.BoxGeometry(0.01, 0.045, 0.004))} />
      ))}
      {/* fivela 4,2 x 3,4 cm: um quadro vazado, nao uma chapa */}
      <group position={[0.012, 0.118, rCint + 0.012]}>
        {[[0, 0.016, 0.042, 0.005], [0, -0.016, 0.042, 0.005],
          [0.0185, 0, 0.005, 0.037], [-0.0185, 0, 0.005, 0.037]].map(([x, y, w, h], i) => (
          <Det key={i} m={metalFosco(corFivela)} p={[x, y, 0]}
            g={geo(`fiv${w}|${h}`, () => new THREE.BoxGeometry(w, h, 0.007))} />
        ))}
      </group>
      {sentado && [-1, 1].map((l) => (
        <group key={l}>
          {/* DOBRA DO QUADRIL SENTADO: um vinco horizontal atravessando a frente da coxa
              bem na prega da virilha. No corpo real a coxa sentada ainda ACHATA sob o
              peso (por isso o Estudante deve levar scale y 0,88 na coxa), e o pano sobra
              em 2 pregas sobre a perna. */}
          <Det m={mc} p={[0.085 * l, A.quadrilR * 0.02 + 0.03, 0.085]}
            r={[0, 0, Math.PI / 2]} s={[1, 1, 0.42]}
            g={geo("vincoCoxa", () => new THREE.CylinderGeometry(0.005, 0.005, 0.15, 6, 1))} />
          <Det m={mc} p={[0.085 * l, 0.022, 0.20]}
            r={[0, 0, Math.PI / 2]} s={[1, 1, 0.42]}
            g={geo("vincoCoxa2", () => new THREE.CylinderGeometry(0.0042, 0.0042, 0.13, 6, 1))} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------
// CENA DE DELEGACIA (noite)
// ---------------------------------------------------------------------------
/**
 * Paletas de roupa NEUTRA e GENERICA para a cena de delegacia.
 *
 * REGRA DURA: nenhuma peca aqui leva farda, brasao, distintivo, divisa, tarjeta, platina,
 * patch de ombro ou letreiro de qualquer especie. Nao use `Placa` de maquete.tsx em
 * NENHUMA peca de roupa. Em particular: nada de vermelho #E3192B em vestuario — o
 * vermelho e da camada grafica do perfil e, posto numa roupa, le como identidade
 * visual de corporacao.
 *
 * Quem diz "delegacia" e o CENARIO, nao a roupa: balcao, monitor velho, pilha de papel,
 * armario de aco, relogio de parede, lampada fluorescente. A roupa so precisa ser
 * plausivel e nao chamar atencao.
 */
export const GUARDA_ROUPA = {
  /** Escrivao a mesa: camisa de manga longa lisa, mangas dobradas, metida na calca. */
  escrivao: {
    camisa: "#5A6478",      // azul-cinza dessaturado
    botao: "#D7D9E0",
    calca: "#23242B",
    cinto: "#2A2024",
    fivela: "#8E8E98",
  },
  /** Escrivao alternativo, mais claro, para quando o fundo for escuro demais. */
  escrivaoClaro: {
    camisa: "#CFCCC2",
    botao: "#E8E8EE",
    calca: "#2B2C33",
    cinto: "#34262A",
    fivela: "#9A9AA4",
  },
  /** Quem esta de pe: camisa escura lisa + colete liso, calca igual. */
  dePe: {
    camisa: "#343A46",
    botao: "#262A33",
    colete: "#1F2128",
    calca: "#1E1F25",
    cinto: "#241E21",
    fivela: "#7E7E88",
  },
} as const;
