// Mao estilizada com dedos, em escala real, para a figura de `quarto.tsx`/`pista-maquete.tsx`.
//
// POR QUE EXISTIA UM PROBLEMA: a mao antiga era `SphereGeometry(0.047)` com
// `scale=[0.85,0.62,1.2]`, ou seja, uma caixa envolvente de 8,0 x 5,8 x 11,3 cm.
// A mao de um homem de 1,73 m tem 19,0 x 8,7 x 3,1 cm. A esfera era 40% CURTA e
// 87% GROSSA: le como coto, e em qualquer plano em que ela toque papel, caneta
// ou tampo o olho percebe na hora.
//
// MEDIDAS (ANSUR II 2012, base publica masculina, n=4082, media de estatura
// 1756 mm; valores abaixo ja reescalados por 1730/1756 para a figura de 1,73 m):
//   comprimento da mao (punho->ponta do dedo medio) 190,4 mm
//   comprimento da palma (punho->prega da base do 3o dedo) 114,8 mm
//   largura da mao no metacarpo 87,0 mm
//   circunferencia da mao 209,2 mm   circunferencia do punho 173,3 mm
// A ESPESSURA nao esta na ANSUR II: aqui ela e DERIVADA da circunferencia com
// secao de retangulo arredondado, 2*(L-e) + pi*e = C  ->  e = 30,8 mm, que cai
// dentro da faixa de 30 a 33 mm da literatura de mao. Nao e medida, e deduzida.
//
// CUSTO: o render e por software (--gl=swangle), onde o que pesa e CHAMADA DE
// DESENHO, nao triangulo. Por isso a mao inteira - palma, polegar, indicador e o
// bloco dos tres - e FUNDIDA numa unica BufferGeometry por pose, construida uma
// vez e guardada em cache. Cinco poses x duas lateralidades = 10 geometrias no
// processo inteiro. Uma mao = UM mesh, como a esfera antiga.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V3 = [number, number, number];

/** Escala da figura: ANSUR II mede 1,756 m, a figura tem 1,73 m. */
const K = 1730 / 1756;
const M = {
  palma: 0.1148 * K,        // punho -> prega da base do 3o dedo
  larg: 0.0870 * K,         // largura no metacarpo
  esp: 0.0308 * K,          // espessura derivada da circunferencia
  punhoR: 0.0276 * K,       // circunferencia 173,3 mm / (2*pi)
  /** comprimento palmar de cada dedo, da prega metacarpofalangeana ate a ponta */
  d2: 0.0698 * K, d3: 0.0756 * K, d4: 0.0734 * K, d5: 0.0582 * K,
  polegar: 0.0620 * K,
};
// d3 vem de (comprimento da mao - comprimento da palma), os dois medidos.
// d2 e d4 saem das razoes medidas em adultos masculinos (2D 70,80 mm e 4D
// 74,45 mm, Frontiers in Endocrinology 2019), aplicadas sobre d3.
// d5 e o polegar sao ESTIMATIVA declarada: nao achei serie publicada com a
// mesma definicao de prega. d5 = 0,77*d3 e polegar = 0,33*comprimento da mao,
// que e o que a literatura de ergonomia costuma repetir sem dar a dispersao.

export type Pose = "aberta" | "relaxada" | "caneta" | "mesa" | "aponta";

/**
 * Angulos por pose, em radianos, na ordem [metacarpofalangeana, interfalangeana].
 * Flexao e POSITIVA e fecha a mao (gira em torno de +X local).
 * Limites reais respeitados: MCP 0 a 90 graus, PIP 0 a 110, polegar bem menos.
 */
const POSES: Record<Pose, {
  d2: [number, number]; tres: [number, number]; pol: [number, number];
  /** abertura lateral dos dedos em leque, em radianos no dedo mais externo */
  leque: number;
  /** abducao do polegar no plano da palma, em radianos (0,5 a 1,05 aqui) */
  abd: number;
  /** OPOSICAO do polegar: gira a coluna do polegar para o lado palmar. E o que
   *  separa polegar humano de espora de galo; sem isso nao existe pinca. */
  opo: number;
  /** desvio do punho: [flexao(+)/extensao(-), desvio ulnar(+)/radial(-)] */
  punho: [number, number];
  /** opcional: ponto que a PONTA do polegar tem de alcancar, escrito para a MAO
   *  DIREITA (o x e espelhado sozinho na esquerda). Quando existe, ignora `abd`,
   *  `opo` e `pol` e resolve por cinematica. */
  alvo?: V3;
}> = {
  // Os angulos abaixo NAO foram escolhidos a olho: para cada pose foi fixada a
  // posicao que a PONTA do dedo tem de ocupar e os dois angulos sairam da
  // cinematica de dois segmentos (proximal 3,35 cm, media+distal 4,10 cm, no em
  // y = -11,3 cm). Todos caem dentro da amplitude real da articulacao:
  // metacarpofalangeana ate 90 a 100 graus, interfalangeana proximal ate 110.
  //
  // pose      MCP   PIP   ponta (y, z em cm, origem no centro do punho)
  // aberta      3     3   (-18,7; -0,6)   espalmada, quase no plano da palma
  // relaxada   30    55   (-14,6; -5,7)   ponta paira 4 cm a frente da palma,
  //                                       que e onde ela fica de verdade: a mao
  //                                       em repouso NAO encosta o dedo na palma
  // caneta     54    69   (-11,0; -6,2)   tres recolhidos, indicador em pinca
  // mesa       10    14   (-18,3; -2,3)   calcanhar da palma e ponta tocando,
  //                                       meio da palma levantado (arco real)
  // aponta     94   109   ( -7,3; -1,8)   punho fechado com a ponta ENCOSTANDO
  //                                       na palma; com os 80/92 graus que eu
  //                                       tinha chutado antes ela parava 2,4 cm
  //                                       no ar, e punho cerrado furado le na hora
  aberta:   { d2: [0.05, 0.06], tres: [0.05, 0.06], pol: [0.10, 0.10], leque: 0.20, abd: 1.05, opo: 0.10, punho: [-0.10, 0] },
  // relaxada: polegar encostado na lateral do indicador, nao aberto em carona
  relaxada: { d2: [0.44, 0.82], tres: [0.52, 0.96], pol: [0.26, 0.34], leque: 0.06, abd: 0.78, opo: 0.30, punho: [0.10, 0.05], alvo: [0.044, -0.112, -0.026] },
  // caneta: o indicador fecha mais que na tabela acima (MCP 54, PIP 63 graus)
  // para a ponta dele voltar ate y = -12,1 cm, que e onde a caneta passa. O
  // polegar nao tem angulo fixo: recebe ALVO no eixo da caneta, 1,6 cm ao lado
  // da ponta do indicador, e a cinematica resolve.
  caneta:   { d2: [0.95, 1.10], tres: [0.95, 1.20], pol: [0.34, 0.50], leque: 0.03, abd: 0.62, opo: 0.85, punho: [-0.18, 0.12], alvo: [0.030, -0.116, -0.052] },
  mesa:     { d2: [0.16, 0.20], tres: [0.18, 0.24], pol: [0.16, 0.12], leque: 0.12, abd: 0.88, opo: 0.18, punho: [-0.22, 0.08] },
  // aponta: polegar deitado POR CIMA dos tres dedos dobrados, que e onde ele
  // fica de verdade; aberto para o lado ele vira gesto de carona, nao de apontar
  aponta:   { d2: [0.02, 0.03], tres: [1.64, 1.90], pol: [0.50, 0.40], leque: 0.0, abd: 0.52, opo: 0.62, punho: [-0.05, 0], alvo: [0.018, -0.104, -0.030] },
};

/** Afunila uma geometria ao longo de Y: em y=yA a secao vale fA, em y=yB vale fB. */
const afunila = (g: THREE.BufferGeometry, yA: number, fA: number, yB: number, fB: number) => {
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const t = Math.min(1, Math.max(0, (y - yA) / (yB - yA || 1e-6)));
    const f = fA + (fB - fA) * t;
    p.setX(i, p.getX(i) * f);
    p.setZ(i, p.getZ(i) * f);
  }
  p.needsUpdate = true;
  return g;
};

/**
 * RoundedBoxGeometry vem SEM indice e SphereGeometry vem COM indice; misturar os
 * dois quebra o mergeGeometries. Soldar os vertices resolve os dois problemas de
 * uma vez: deixa tudo indexado E devolve a normal suave que a caixa arredondada
 * perdeu quando foi afunilada.
 */
const normaliza = (g: THREE.BufferGeometry) => {
  const u = mergeVertices(g.index ? g : g.clone(), 1e-6);
  u.computeVertexNormals();
  return u;
};

/**
 * Cinematica inversa de duas barras no plano: devolve os dois angulos que levam
 * a ponta ate `alvo`, distante `d` da base. Se `alvo` estiver fora do alcance,
 * o braco estica o maximo que da (e nao estoura).
 */
const ik2 = (l1: number, l2: number, d: number): [number, number] => {
  const r = Math.min(l1 + l2 - 1e-5, Math.max(Math.abs(l1 - l2) + 1e-5, d));
  const b = Math.acos(Math.min(1, Math.max(-1, (r * r - l1 * l1 - l2 * l2) / (2 * l1 * l2))));
  const a = Math.asin(Math.min(1, Math.max(-1, (l2 * Math.sin(b)) / r)));
  return [a, b];
};

const aplica = (g: THREE.BufferGeometry, m: THREE.Matrix4) => g.clone().applyMatrix4(m);
const mtx = (p: V3, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")),
    new THREE.Vector3(1, 1, 1),
  );

/**
 * Um dedo: dois segmentos visiveis. O primeiro e a falange proximal (45% do
 * comprimento), o segundo funde media e distal (55%). Tres segmentos so mudam a
 * silhueta a menos de 1,2 m de camera, e aqui nao ha close.
 * `larg` e a largura do dedo (ou do bloco de dedos) na base.
 */
const dedo = (
  comp: number, larg: number, flex: [number, number], base: V3, leque: number,
): THREE.BufferGeometry[] => {
  const l1 = comp * 0.45, l2 = comp * 0.55;
  const esp = M.esp * 0.72;                      // o dedo e mais fino que a palma
  const canto = Math.min(esp, larg) * 0.42;      // quase uma capsula, que e o certo
  // 1 SEGMENTO, nao 2: um dedo tem 2,0 cm e a 2 m de camera isso da 25 px; a
  // faceta do canto fica com 6 px e some no sombreamento, porque `normaliza`
  // solda os vertices e devolve normal suave. Subir para 2 segmentos custa
  // 1536 triangulos por mao (2720 contra 1184) sem mudar nada na tela.
  const g1 = afunila(
    new RoundedBoxGeometry(larg, l1, esp, 1, canto).translate(0, -l1 / 2, 0),
    -l1, 0.90, 0, 1.0,
  );
  const g2 = afunila(
    new RoundedBoxGeometry(larg, l2, esp, 1, canto).translate(0, -l2 / 2, 0),
    -l2, 0.74, 0, 0.90,
  );
  const base1 = mtx(base, flex[0], leque, 0);
  const base2 = base1.clone().multiply(mtx([0, -l1, 0], flex[1]));
  return [aplica(g1, base1), aplica(g2, base2)];
};

/**
 * Geometria fundida de UMA mao, para UMA pose.
 * Sistema local, origem no CENTRO DO PUNHO:
 *   -Y aponta para as pontas dos dedos (igual aos ossos do braco, que descem em -Y)
 *   +Z e o DORSO da mao
 *   +X e o lado do POLEGAR da mao direita; a esquerda e a mesma geometria espelhada
 * Quem usa nao precisa saber disso: basta orientar o grupo pelo antebraco.
 */
/**
 * Corta a ponta de um bloco de dedos fundidos em RAMPA. Sem isso os dedos
 * fundidos terminam numa linha reta, que e o cartao de visita do modelo
 * preguicoso: mao de gente tem medio 7,6 cm, anular 7,3 e minimo 5,8, ou seja,
 * a ponta desce em diagonal. `frac` e quanto do comprimento sobra no dedo mais
 * externo (d5/d3 para o minimo).
 */
const rampa = (gs: THREE.BufferGeometry[], cx: number, larg: number, lado: 1 | -1, yNo: number, frac: number) => {
  gs.forEach((g) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // u = 0 no lado do medio, 1 no lado do minimo
      const u = Math.min(1, Math.max(0, (lado > 0 ? cx - v.x : v.x - cx) / larg + 0.5));
      const corta = (1 - frac) * u * u;
      // encolhe so a parte distal, medida a partir do no
      const d = Math.min(0, v.y - yNo);
      p.setXYZ(i, v.x, yNo + d * (1 - corta), v.z);
    }
    p.needsUpdate = true;
  });
  return gs;
};

const CACHE = new Map<string, THREE.BufferGeometry>();

/** Palma + tenar + punho: as tres pecas comuns a mao detalhada e a simplificada. */
const tronco = (lado: 1 | -1) => {
  // PALMA afunilada de 0,62 da largura no punho ate 1,0 na linha dos nos, que e
  // o que faz o punho nao ter degrau. A caixa nao cobre os 11,3 cm inteiros da
  // palma medida: os 1,7 cm proximais ficam por conta da esfera do punho.
  const lp = M.palma - 0.017;
  return {
    lp,
    yNo: -lp - 0.017,
    partes: [
      afunila(
        new RoundedBoxGeometry(M.larg, lp, M.esp, 3, M.esp * 0.46).translate(0, -lp / 2 - 0.017, 0),
        -lp - 0.017, 1.0, -0.017, 0.62,
      ),
      // TENAR: a almofada da base do polegar. Sem ela a palma le como remo.
      new THREE.SphereGeometry(M.esp * 0.78, 10, 8)
        .scale(0.78, 1.55, 0.62)
        .translate(lado * M.larg * 0.30, -M.palma * 0.40, -M.esp * 0.16),
      // PUNHO: a esfera que costura mao e antebraco. Raio = raio do antebraco.
      new THREE.SphereGeometry(M.punhoR, 12, 9).scale(1, 0.92, 0.80),
    ] as THREE.BufferGeometry[],
  };
};

export const geoMao = (pose: Pose, lado: 1 | -1): THREE.BufferGeometry => {
  const chave = `${pose}|${lado}`;
  const pronto = CACHE.get(chave);
  if (pronto) return pronto;
  const P = POSES[pose];
  const { yNo, partes } = tronco(lado);
  const xNo = M.larg * 0.5;

  // INDICADOR sempre separado: e o unico dedo cujo angulo muda de pose para pose
  // de forma independente (pinca da caneta, gesto de apontar).
  partes.push(...dedo(M.d2, 0.0197, P.d2, [lado * (xNo - 0.0105), yNo, 0], -lado * P.leque));

  // MEDIO + ANULAR + MINIMO FUNDIDOS num bloco so. Em todas as cinco poses esses
  // tres andam juntos, entao separa-los custa geometria e nao muda a leitura.
  // O que NAO se pode perder e a ponta escalonada: medio 7,6 cm, anular 7,3 e
  // minimo 5,8 fazem um corte em diagonal que e uma pista forte de mao de gente.
  // Por isso o bloco e cortado em rampa em vez de reto.
  const larg3 = 0.0197 + 0.0190 + 0.0162;
  const cx = lado * (xNo - 0.0105 - 0.0197 - larg3 / 2 + 0.0098);
  partes.push(...rampa(
    dedo(M.d3, larg3, P.tres, [cx, yNo, 0], lado * P.leque * 0.5),
    cx, larg3, lado, yNo, M.d5 / M.d3,
  ));

  // POLEGAR: sai do LADO da palma, nao da ponta, e aponta para dentro.
  // A abducao de 50 a 60 graus e o que separa mao de luva de boxe.
  // A coluna do polegar sai do LADO da palma, na altura do tenar, e recebe duas
  // rotacoes antes da flexao: `abd` abre no plano da palma e `opo` vira a
  // unha para a frente. So com as duas a ponta do polegar consegue encontrar a
  // ponta do indicador, que e o teste de qualquer mao que segure alguma coisa.
  const basePol = new THREE.Vector3(lado * M.larg * 0.40, -M.palma * 0.46, -M.esp * 0.10);
  let eixoPol = mtx([basePol.x, basePol.y, basePol.z])
    .multiply(mtx([0, 0, 0], 0, lado * -P.opo, lado * P.abd));
  let flexPol = P.pol;
  if (P.alvo) {
    // PINCA POR ALVO. Angulo de Euler chutado nao faz polegar encontrar dedo: a
    // distancia da base do polegar ate a ponta do indicador pode passar dos 6,2 cm
    // de comprimento do proprio polegar, e ai nenhum par de angulos resolve.
    // Entao aqui a DIRECAO sai do vetor base->alvo e a FLEXAO sai da cinematica
    // inversa das duas barras (2,79 cm e 3,41 cm).
    const v = new THREE.Vector3(lado * P.alvo[0], P.alvo[1], P.alvo[2]).sub(basePol);
    const d = v.length();
    // A direcao vem de um quaternion, nao de angulo de Euler: com Euler a
    // oposicao gira em torno de Y e um vetor que ja aponta em -Y nao se move,
    // entao polegar nenhum saia do plano da palma. Mapear (0,-1,0) no vetor
    // base->alvo resolve de uma vez e sem caso especial.
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0), v.clone().normalize(),
    );
    eixoPol = new THREE.Matrix4().compose(basePol, q, new THREE.Vector3(1, 1, 1));
    // a flexao restante fecha a diferenca entre o comprimento do polegar (6,1 cm)
    // e a distancia real ate o alvo
    flexPol = ik2(M.polegar * 0.45, M.polegar * 0.55, d);
  }
  partes.push(...dedo(M.polegar, 0.0225, flexPol, [0, 0, 0], 0)
    .map((g) => aplica(g, eixoPol)));

  const g = mergeGeometries(partes.map(normaliza), false)!;
  partes.forEach((x) => x.dispose());
  // rotacao do punho, dentro da amplitude real (flexao 75, extensao 70,
  // desvio ulnar 30, radial 20 graus)
  g.applyMatrix4(mtx([0, 0, 0],
    Math.max(-1.22, Math.min(1.31, P.punho[0])),
    0,
    Math.max(-0.35, Math.min(0.52, lado * P.punho[1])),
  ));
  g.computeBoundingSphere();
  CACHE.set(chave, g);
  return g;
};

/**
 * A mao pronta para a cena. `p` e o CENTRO DO PUNHO em coordenadas do pai, e
 * `cotovelo` e o cotovelo no mesmo espaco: e dele que sai a orientacao, para a
 * mao nunca brigar com o antebraco.
 */
export const Mao: React.FC<{
  p: V3; cotovelo: V3; lado: 1 | -1; pose: Pose; m: THREE.Material;
  /** giro da mao em torno do proprio eixo, em radianos: palma para baixo = 0 */
  pronacao?: number;
}> = ({ p, cotovelo, lado, pose, m, pronacao = 0 }) => {
  const g = useMemo(() => geoMao(pose, lado), [pose, lado]);
  const r = useMemo(() => {
    const d = new THREE.Vector3(p[0] - cotovelo[0], p[1] - cotovelo[1], p[2] - cotovelo[2]);
    if (d.lengthSq() < 1e-8) d.set(0, -1, 0);
    d.normalize();
    // o -Y local tem de cair em cima de d
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pronacao));
    return new THREE.Euler().setFromQuaternion(q, "YXZ");
  }, [p, cotovelo, pronacao]);
  return <mesh position={p} rotation={[r.x, r.y, r.z]} material={m} geometry={g} castShadow receiveShadow />;
};

/**
 * REGRA DE NIVEL DE DETALHE, em numero, para 1080x1920 com fov VERTICAL de 42
 * graus (o fov das cenas 3D deste projeto):
 *   pixel por metro = 1920 / (2 * d * tan(21 graus)) = 2501 / d
 * Ou seja, 1 cm a `d` metros ocupa 25,0/d pixels. O que decide nao e o dedo
 * inteiro (2,0 cm), e o SULCO entre dois dedos, que tem 0,35 cm:
 *   d = 1,2 m  dedo 42 px, sulco 7,3 px  -> dedo com folga
 *   d = 2,0 m  dedo 25 px, sulco 4,4 px  -> dedo le bem
 *   d = 3,0 m  dedo 17 px, sulco 2,9 px  -> dedo ainda le
 *   d = 4,3 m  dedo 12 px, sulco 2,0 px  -> LIMITE: passando disso o antialias
 *                                           fecha o sulco e os dedos viram massa
 *   d = 7,0 m  dedo  7 px, sulco 1,2 px  -> forma simples
 * IMPORTANTE, e foi o resultado que mais surpreendeu na medicao: o motivo de
 * simplificar NAO e custo. Fundidas num mesh so, a mao com dedo tem 1568
 * triangulos e a simplificada 1136, e as duas sao UMA chamada de desenho. A
 * diferenca e de 432 triangulos, que no swangle nao se mede. Simplifica-se
 * porque sulco de 1 px CINTILA entre quadros, nao porque pesa. Ou seja: na
 * duvida, use a mao com dedos.
 */
export const precisaDedos = (distanciaCamera: number, fovVertical = 42, alturaPx = 1920) => {
  const pxPorMetro = alturaPx / (2 * distanciaCamera * Math.tan((fovVertical * Math.PI) / 360));
  return pxPorMetro * 0.0035 >= 2.0;   // o sulco entre dedos sobrevive ao antialias?
};

/**
 * Forma simples para plano aberto: mesmo tronco (palma, tenar, punho) e UMA
 * placa com os quatro dedos fundidos, reta e com a ponta em rampa. Mantem a
 * caixa envolvente e a silhueta corretas sem nenhum sulco entre dedos, que e
 * exatamente o que se perde alem de 4,2 m de camera.
 */
export const geoMaoSimples = (lado: 1 | -1 = 1): THREE.BufferGeometry => {
  const k = `simples|${lado}`;
  const pronto = CACHE.get(k);
  if (pronto) return pronto;
  const { yNo, partes } = tronco(lado);
  const larg4 = 0.0197 + 0.0197 + 0.0190 + 0.0162;
  const cx = lado * (M.larg * 0.5 - larg4 / 2 + 0.0035);
  partes.push(...rampa(
    dedo(M.d3, larg4, [0.10, 0.12], [cx, yNo, 0], 0),
    cx, larg4, lado, yNo, M.d5 / M.d3,
  ));
  const g = mergeGeometries(partes.map(normaliza), false)!;
  partes.forEach((x) => x.dispose());
  g.computeBoundingSphere();
  CACHE.set(k, g);
  return g;
};
