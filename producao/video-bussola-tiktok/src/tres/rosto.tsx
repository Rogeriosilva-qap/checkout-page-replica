// ROSTO procedural para a figura de maquete (cabeca = esfera r 0.108 escalada [1, 1.12, 1.04]).
//
// PROBLEMA: esfera lisa le como manequim em plano medio. A correcao NAO e detalhe, e
// SOMBRA: o que faz um rosto ler a 1,5-3 m e um punhado de arestas que quebram a luz
// (arco superciliar, dorso do nariz, margem palpebral, linha dos labios, sulco mentual).
//
// ESCALA: metros reais. O cranio do projeto nao e humano: 216 mm de largura contra
// 152 mm reais (eu-eu masculino). Em ALTURA, porem, ele bate: 0.108*2*1.12 = 242 mm
// contra 232 mm reais (vertex-gnathion). Por isso TODA a grade VERTICAL aqui usa
// antropometria publicada sem correcao, e so as medidas HORIZONTAIS levam o fator k.
//
// FONTES das medidas (Farkas, Anthropometry of the Head and Face, 2a ed., adulto
// masculino norte-americano P50, em mm; e literatura de oftalmologia):
//   cabeca: eu-eu 152 | g-op 195 | vertex-gnathion 232 | vertex-trichion 45
//   face:   n-gn 122 | trichion-gnathion 187
//   olho:   IPD 63 (DP 3,5) | en-en 33 | ex-en (fenda) 31 | altura da fenda 11
//           globo 24 de diametro | iris visivel 12 | cornea 11,7 | pupila mesopica 4-5
//   nariz:  al-al 34 | n-sn 54 | sn-prn (projecao) 21
//   boca:   ch-ch 52 em repouso | sn-sto 22
//   orelha: sa-sba 63 | largura 36 | eixo inclinado 15-20 graus para tras
// CANON classico, que as medidas acima confirmam:
//   linha dos olhos na METADE da altura da cabeca (aqui da 50,4%)
//   trichion-glabela-subnasale-gnathion em TERCOS iguais (aqui 65 mm cada, fecha exato)
//   largura alar ~= distancia intercantal (34 vs 33)
//   largura da boca ~= 1,5 x largura alar (52 vs 51)
//   orelha do nivel da sobrancelha ao nivel da base do nariz (aqui 63 mm, bate)
//
// CUSTO: swangle gasta em PIXEL e em LUZ, nao em triangulo. O rosto inteiro aqui da
// ~5 mil triangulos por cabeca, o que nao se mede. O que custaria caro seria shader,
// pos-processamento ou mais uma luz com sombra. Nao ha nenhum dos tres.
import React from "react";
import * as THREE from "three";
import { Caixa, mat } from "./maquete";

type V3 = [number, number, number];

const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { if (!G.has(k)) G.set(k, f()); return G.get(k)!; };
/** hash -> [0,1). Deterministico: Math.random faria cada quadro sortear outro rosto. */
const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- o cranio que ja existe
/** Semi-eixos do cranio do projeto: SphereGeometry(0.108) com scale [1, 1.12, 1.04]. */
export const CRANIO = { a: 0.108, b: 0.108 * 1.12, c: 0.108 * 1.04 };

/** z da superficie do cranio em (x,y). `folga` > 0 afasta da pele, < 0 afunda. */
export const sup = (x: number, y: number, folga = 0) => {
  const t = 1 - (x / CRANIO.a) ** 2 - (y / CRANIO.b) ** 2;
  return CRANIO.c * Math.sqrt(Math.max(0, t)) + folga;
};
/** Guinada que alinha o +Z de uma peca com a normal do cranio em (x,y). */
const normalY = (x: number, y: number) =>
  Math.atan2(x / (CRANIO.a * CRANIO.a), sup(x, y) / (CRANIO.c * CRANIO.c));

// ---------------------------------------------------------------- a grade do rosto
/**
 * Tudo em metros, no espaco LOCAL do grupo da cabeca (origem no centro do cranio).
 * Os Y saem dos tercos canonicos; os X, de Farkas multiplicados por K.
 * K = 1,30: o cranio e 42% mais largo que o humano, entao a feicao de tamanho real
 * fica espremida no centro e sobra bochecha dos dois lados. Cabeca grande com olho
 * pequeno le como manequim; cabeca grande com olho grande le como boneco.
 */
// As POSICOES seguem K, mas os TAMANHOS das pecas tambem precisam: nariz e bochecha
// de tamanho humano real num cranio 42% maior leem como miniatura colada no rosto.
const K = 1.30;
/** O olho leva um fator maior que o resto: cabeca grande pede olho grande. */
const K_OLHO = 1.40;
export const F = {
  vertex: +0.1210,
  trichion: +0.0740,   // 45 mm abaixo do vertex
  glabela: +0.0090,    // 1o terco da face
  olho: -0.0010,       // pupila: 50,4% da altura da cabeca, a partir do vertex
  sobrancelha: +0.0115, // 12 mm acima da pupila (homem tem sobrancelha baixa)
  subnasale: -0.0560,  // 2o terco
  stomion: -0.0790,    // sn-sto 22 mm
  labioMental: -0.0990,
  pogonion: -0.1080,
  gnathion: -0.1210,   // 3o terco: fecha no polo inferior do elipsoide

  ipd: 0.063 * K / 2,          // 0.0334  -> pupila em x = +/- 0.0334
  intercantal: 0.033 * K / 2,  // 0.0175  -> canto interno
  fenda: 0.031 * K_OLHO,       // 0.0434  -> comprimento da fenda palpebral
  alar: 0.034 * K / 2,         // 0.0180  -> asa do nariz
  boca: 0.052 * K / 2,         // 0.0276  -> canto da boca
  orelhaY: -0.0200,            // centro entre sobrancelha (+0.0115) e subnasale (-0.0560)
  orelhaZ: -0.0180,
};

// globo ocular
const R_GLOBO = 0.0144;   // 24 mm reais, ampliado para o cranio de maquete
const R_IRIS = 0.0076;    // a iris cresce junto, senao some dentro da esclera
const R_PUPILA = 0.0029;  // 4,7 mm mesopico (delegacia a noite), na mesma proporcao
const R_PALP = 0.01525;   // palpebra: casca 0,85 mm maior que o globo

// ---------------------------------------------------------------- piscar
/**
 * FATO (Bentivoglio et al., Mov Disord 1997): em repouso o adulto pisca ~17 vezes por
 * minuto (intervalo medio 3,5 s), cai para ~4,5/min lendo e sobe para ~26/min
 * conversando. A duracao de uma piscada completa fica entre 100 e 400 ms, com o
 * FECHAMENTO mais rapido que a abertura (~85 ms contra ~185 ms).
 * ESTIMATIVA declarada, nao medida: a forma exata da curva e a fracao de piscadas em
 * par (aqui 18%). O intervalo e assimetrico de proposito - intervalo periodico e o
 * erro que mais denuncia piscada falsa, porque o olho humano nunca pisca no compasso.
 */
export const RITMO = { repouso: 3.5, lendo: 13.3, conversando: 2.3 } as const;

/** Abertura 0 (aberto) -> 1 (fechado). Total de 300 ms. */
const perfil = (tau: number) => {
  if (tau < 0 || tau >= 0.3) return 0;
  if (tau < 0.085) return (tau / 0.085) ** 0.75;          // fecha em 85 ms
  if (tau < 0.115) return 1;                              // fica fechado 30 ms
  const u = (tau - 0.115) / 0.185;                        // abre em 185 ms
  return 1 - u * u * (3 - 2 * u);
};

/**
 * Amplitude da piscada no instante `t` (segundos). Deterministica: nao ha estado nem
 * Math.random, so um somatorio de intervalos a partir de t=0. No pior quadro de um
 * video de 75 s isso da ~22 voltas de laco.
 * `semente` tem de ser DIFERENTE por personagem, senao os dois piscam juntos - que e o
 * defeito mais visivel de todos, porque ninguem pisca em sincronia com outra pessoa.
 */
export const piscada = (t: number, semente: number, medio: number = RITMO.repouso) => {
  let T = h(semente * 3.7) * medio;  // defasagem inicial, para nao comecarem iguais
  let a = 0;
  for (let k = 0; k < 4096 && T < t + 0.01; k++) {
    a = Math.max(a, perfil(t - T));
    // par de piscadas: ~18% das piscadas vem em dupla, 330 ms depois
    if (h(k * 5.27 + semente * 2.13) < 0.18) a = Math.max(a, perfil(t - T - 0.33));
    // intervalo assimetrico com media `medio`: 1,05 s de piso + cauda longa
    const u = h(k * 1.713 + semente * 9.41);
    T += (medio - 1.05) / 0.37 * u ** 1.7 + 1.05;
    if (T > t + 0.5) break;
  }
  return a;
};

// ---------------------------------------------------------------- pecas curvas
/**
 * Arco de caixinhas deitado na superficie do cranio. Serve sobrancelha, labio, boca e
 * sulco mentual: uma caixa RETA de 50 mm num cranio de 216 mm fura a pele nas pontas
 * (a corda fica 4 mm atras do centro), e e isso que faz adesivo colado no rosto.
 */
const Arco: React.FC<{
  cx?: number; y: number; meia: number; n?: number;
  alt: number; prof: number; folga?: number;
  /** quanto as PONTAS sobem (+) em relacao ao centro, em metros */
  arco?: number;
  /** subida LINEAR do lado +x para o lado -x: usar lado=+/-1 para espelhar */
  incl?: number; lado?: number;
  m: THREE.Material; canto?: number;
}> = ({ cx = 0, y, meia, n = 5, alt, prof, folga = 0, arco = 0, incl = 0, lado = 1, m, canto }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const x = cx + u * meia * lado;
      const yy = y + arco * u * u + incl * u;
      return (
        <Caixa
          key={i}
          s={[(2 * meia) / Math.max(1, n - 1) * 1.25, alt, prof]}
          p={[x, yy, sup(x, yy, folga)]}
          r={[0, normalY(x, yy), 0]}
          m={m}
          canto={canto ?? Math.min(alt, prof) * 0.42}
        />
      );
    })}
  </>
);

// ---------------------------------------------------------------- o olho
/**
 * DIRECAO DO OLHAR sem animacao cara: dois grupos aninhados, guinada no de fora e
 * inclinacao no de dentro. Nao se usa lookAt: lookAt depende de matriz de mundo
 * atualizada e em render quadro a quadro a ordem de atualizacao nao esta garantida -
 * da tremulacao. Aqui a rotacao e NUMERO PURO, calculado no render, e o resultado do
 * quadro 300 e identico em qualquer processo.
 *
 * VERGENCIA e o detalhe que separa olhar de olho de vidro: cada olho mira o alvo a
 * PARTIR DA PROPRIA ORBITA. Para um papel a 40 cm, com IPD 63 mm, cada olho converge
 * atan(0,0315/0,40) = 4,5 graus. Mirando de um pivo unico sai o olhar paralelo morto.
 *
 * LIMITE: na vida real o olho sozinho resolve +/-15 a 20 graus; alem disso a CABECA
 * gira junto. Por isso o excedente volta em `sobra` para quem chama girar o pescoco.
 * Sem esse limite o globo roda demais, aparece esclera demais e o olho fica esbugalhado.
 */
const LIM_GUINADA = 0.30;  // 17 graus
const LIM_CIMA = 0.17;     // 10 graus para cima
const LIM_BAIXO = 0.26;    // 15 graus para baixo (o olho desce mais do que sobe)

export const mira = (alvoLocal: V3, olhoLocal: V3) => {
  const dx = alvoLocal[0] - olhoLocal[0];
  const dy = alvoLocal[1] - olhoLocal[1];
  const dz = Math.max(1e-4, alvoLocal[2] - olhoLocal[2]);
  const guinada = Math.atan2(dx, dz);
  const incl = -Math.atan2(dy, Math.hypot(dx, dz));
  const g = Math.max(-LIM_GUINADA, Math.min(LIM_GUINADA, guinada));
  const i = Math.max(-LIM_CIMA, Math.min(LIM_BAIXO, incl));
  return { guinada: g, incl: i, sobra: [guinada - g, incl - i] as [number, number] };
};

const Olho: React.FC<{
  lado: number;          // +1 direita da cena, -1 esquerda
  alvo: V3;              // alvo no espaco LOCAL da cabeca
  fecha: number;         // 0..1, vem de piscada()
  pele: THREE.Material;
  iris?: string;
  assim?: number;        // assimetria em metros (nenhum rosto e simetrico)
}> = ({ lado, alvo, fecha, pele, iris = "#6B4A2E", assim = 0 }) => {
  const ox = lado * F.ipd;
  const oy = F.olho + assim;
  // o globo fica ATRAS da pele: a cornea aflora, o resto e orbita
  const oz = sup(ox, oy) - R_GLOBO + 0.0045;
  const { guinada, incl } = mira(alvo, [ox, oy, oz]);

  const ESCLERA = mat("#DED7CB", { rough: 0.22, liso: true });     // nunca #FFF: esclera branca pura e o tell no 1
  const LIMBO = mat("#2A1A10", { rough: 0.3, liso: true });
  const IRIS = mat(iris, { rough: 0.18, liso: true });
  const PUPILA = mat("#090608", { rough: 0.1, liso: true });
  const BRILHO = mat("#FFFFFF", { rough: 0.1, liso: true, em: "#FFF6E2", emi: 2.4, semTom: true });
  const MARGEM = mat("#34201A", { rough: 0.85, liso: true });
  const PALP = mat("#B5927A", { rough: 0.78, liso: true });                    // pele da palpebra, 12% mais escura: e a sombra da orbita que o render nao calcula

  return (
    <group position={[ox, oy, oz]}>
      {/* ---- globo, que gira; guinada fora, inclinacao dentro: sem ambiguidade de ordem de Euler */}
      <group rotation={[0, guinada, 0]}>
        <group rotation={[incl, 0, 0]}>
          <mesh material={ESCLERA} geometry={geo("globo", () => new THREE.SphereGeometry(R_GLOBO, 16, 12))} />
          {/* iris em CALOTA, nao em disco: disco plano erra 1,6 mm na borda e aparece de perfil */}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={LIMBO}
            geometry={geo("limbo", () => new THREE.SphereGeometry(R_GLOBO + 0.00006, 16, 6, 0, Math.PI * 2, 0, Math.asin((R_IRIS + 0.0004) / R_GLOBO)))} />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={IRIS}
            geometry={geo("iris", () => new THREE.SphereGeometry(R_GLOBO + 0.00014, 14, 6, 0, Math.PI * 2, 0, Math.asin(R_IRIS / R_GLOBO)))} />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={PUPILA}
            geometry={geo("pupila", () => new THREE.SphereGeometry(R_GLOBO + 0.00022, 12, 4, 0, Math.PI * 2, 0, Math.asin(R_PUPILA / R_GLOBO)))} />
        </group>
      </group>

      {/* ---- catchlight: FICA NA ORBITA, nao no globo. Preso ao globo o brilho escorrega
              junto com o olhar, que e erro que se ve na hora. Sem catchlight o olho morre. */}
      <mesh position={[-lado * 0.0046, 0.0052, 0.01095]} material={BRILHO}
        geometry={geo("catch", () => new THREE.SphereGeometry(0.00105, 8, 6))} />

      {/* ---- palpebra superior: casca esferica girando em torno do centro do globo,
              que e exatamente como a palpebra de verdade corre sobre a cornea.
              thetaLength fixo no valor FECHADO e a rotacao e que abre: geometria cacheada,
              zero alocacao por quadro. */}
      <group rotation={[-0.92 * (1 - fecha) + incl * 0.55, 0, 0]}>
        <mesh material={PALP}
          geometry={geo("palpS", () => new THREE.SphereGeometry(R_PALP, 18, 10, 0, Math.PI * 2, 0, 1.871))} />
        {/* margem palpebral: a linha mais escura do rosto inteiro. 0,6 mm de tubo = 2 px a 3 m */}
        <mesh position={[0, R_PALP * Math.cos(1.871), 0]} rotation={[Math.PI / 2, 0, 0]} material={MARGEM}
          geometry={geo("margS", () => new THREE.TorusGeometry(R_PALP * Math.sin(1.871), 0.00062, 4, 26))} />
      </group>

      {/* ---- palpebra inferior: sobe so ~1,5 mm na piscada (12% do curso da de cima) */}
      <group rotation={[-0.117 * fecha + incl * 0.18, 0, 0]}>
        <mesh material={PALP}
          geometry={geo("palpI", () => new THREE.SphereGeometry(R_PALP - 0.00008, 16, 8, 0, Math.PI * 2, Math.PI - 1.39, 1.39))} />
        <mesh position={[0, -(R_PALP - 0.00008) * Math.cos(1.39), 0]} rotation={[Math.PI / 2, 0, 0]} material={MARGEM}
          geometry={geo("margI", () => new THREE.TorusGeometry((R_PALP - 0.00008) * Math.sin(1.39), 0.00045, 4, 22))} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- o rosto inteiro
export const Rosto: React.FC<{
  /** segundos. Use frame/fps, nunca Date.now(). */
  t: number;
  /** semente do personagem: DIFERENTE por personagem (piscada e assimetria). */
  semente: number;
  /** alvo do olhar no espaco LOCAL da cabeca. Default: 2 m a frente, altura do olho. */
  alvo?: V3;
  pele: THREE.Material;
  cabelo: THREE.Material;
  iris?: string;
  /** media de intervalo entre piscadas: RITMO.lendo para quem escreve na mesa. */
  ritmo?: number;
}> = ({ t, semente, alvo = [0, 0, 2], pele, cabelo, iris, ritmo = RITMO.repouso }) => {
  const fecha = piscada(t, semente, ritmo);
  // ASSIMETRIA: 1,2 mm de diferenca entre as sobrancelhas e 0,7 mm no canto da boca.
  // Simetria perfeita e sinal de boneco; o olho pega isso sem saber o que pegou.
  const as1 = (h(semente * 17.3) - 0.5) * 0.0024;
  const as2 = (h(semente * 29.1) - 0.5) * 0.0014;

  const OSSO = pele;
  const SOMBRA = mat("#9C7A64", { rough: 0.86, liso: true });   // pele rebaixada: sulcos e fundo de narina
  const LABIO = mat("#A86F62", { rough: 0.6, liso: true });     // vermelhao, nunca vermelho de batom
  const FENDA = mat("#3A251E", { rough: 0.9, liso: true });     // a linha da boca; #000 le como buraco furado
  const NARINA = mat("#2A1C16", { rough: 0.95, liso: true });

  return (
    <group>
      {/* ======== MANDIBULA: o cranio esferico nao tem maxilar, e e a SILHUETA que
           denuncia manequim de perfil. Elipsoide achatado, mais ESTREITO que o cranio
           (no humano o cranio e sempre mais largo que a mandibula) e projetado 15 mm
           para a frente. Fecha em baixo exatamente no gnathion. */}
      <mesh position={[0, -0.0720, 0.0300]} material={OSSO} scale={[0.92, 0.62, 1.0]} castShadow
        geometry={geo("mand", () => new THREE.SphereGeometry(0.078, 20, 14))} />
      {/* mento: o osso do queixo, 5 mm proud da mandibula */}
      <mesh position={[0, F.pogonion + 0.0015, 0.0877]} material={OSSO} scale={[1.05, 0.8, 0.75]}
        geometry={geo("mento", () => new THREE.SphereGeometry(0.025, 14, 10))} />
      {/* sulco mentual: 1,5 mm afundado. Sem ele o queixo e uma bola na bola. */}
      <Arco y={F.labioMental} meia={0.0292} n={11} alt={0.0058} prof={0.0104} folga={-0.0062} arco={0.0014} m={SOMBRA} />

      {/* ======== MALAR: a luz de delegacia vem de cima; sem zigomatico a face e um ovo.
           5,8 mm proud, que e o que pega a luz chave e desenha a bochecha. */}
      {[1, -1].map((l) => (
        <mesh key={l} position={[l * 0.065, -0.020, 0.082]} material={OSSO} scale={[1.0, 0.62, 0.55]}
          geometry={geo("malar", () => new THREE.SphereGeometry(0.0375, 14, 10))} />
      ))}

      {/* ======== ARCO SUPERCILIAR (osso): 3 mm proud. Esta aresta e a que mais
           trabalha - ela que poe a orbita na sombra e cria o OLHO sem carvar nada. */}
      {[1, -1].map((l) => (
        <Arco key={l} lado={l} cx={l * (F.intercantal + F.fenda / 2)} y={F.glabela} meia={F.fenda * 0.62} n={11}
          alt={0.0137} prof={0.0176} folga={-0.0038} arco={0.0012} incl={0.0016} m={OSSO} />
      ))}

      {/* ======== SOBRANCELHA (pelo): maior contraste do rosto. A 3 m ela le antes do olho.
           Do canto interno ate pouco alem do externo: ~50 mm. */}
      {[1, -1].map((l) => (
        <Arco key={l} lado={l} cx={l * 0.0452} y={F.sobrancelha + (l > 0 ? as1 : -as1)} meia={0.0262} n={13}
          alt={0.0094} prof={0.0117} folga={-0.0020} arco={0.0010} incl={0.0020} m={cabelo} canto={0.0030} />
      ))}

      {/* ======== OLHOS */}
      <Olho lado={+1} alvo={alvo} fecha={fecha} pele={pele} iris={iris} assim={+as2 * 0.4} />
      <Olho lado={-1} alvo={alvo} fecha={fecha} pele={pele} iris={iris} assim={-as2 * 0.4} />

      {/* ======== NARIZ: 5 pecas. Dorso + ponta + 2 asas + 2 narinas.
           Projecao da ponta: 21 mm alem do subnasale (sn-prn de Farkas). */}
      <Caixa s={[0.0224, 0.0657, 0.0260]} p={[0, -0.0215, 0.1064]} r={[-0.173, 0, 0]} m={OSSO} canto={0.0101} />
      <mesh position={[0, -0.0442, 0.1121]} material={OSSO} scale={[1.0, 0.9, 1.0]}
        geometry={geo("pta", () => new THREE.SphereGeometry(0.0124, 14, 10))} />
      {[1, -1].map((l) => (
        <mesh key={l} position={[l * 0.0129, -0.0528, 0.1040]} material={OSSO} scale={[0.95, 0.82, 1.05]}
          geometry={geo("asa", () => new THREE.SphereGeometry(0.0101, 12, 9))} />
      ))}
      {[1, -1].map((l) => (
        <mesh key={l} position={[l * 0.0094, -0.0566, 0.1054]} material={NARINA} scale={[1, 0.55, 1.25]}
          geometry={geo("nar", () => new THREE.SphereGeometry(0.0039, 8, 6))} />
      ))}

      {/* ======== BOCA: fenda escura + vermelhao de cima e de baixo. Sem dente nenhum,
           sem abertura: buraco preto sem lingua e o atalho mais rapido para o vale. */}
      <Arco y={F.stomion + as2} meia={F.boca} n={6} alt={0.0026} prof={0.0060} folga={-0.0024} arco={-0.0016} m={FENDA} canto={0.0009} />
      <Arco y={F.stomion + 0.0062} meia={F.boca * 0.88} n={5} alt={0.0070} prof={0.0082} folga={-0.0031} arco={-0.0022} m={LABIO} canto={0.0026} />
      <Arco y={F.stomion - 0.0082} meia={F.boca * 0.80} n={5} alt={0.0098} prof={0.0105} folga={-0.0038} arco={-0.0016} m={LABIO} canto={0.0038} />

      {/* ======== ORELHA: 63 mm de comprimento, da sobrancelha ate a base do nariz,
           eixo inclinado 17 graus para tras, 6,6 mm afastada do cranio.
           A esfera r 0.032 que estava ali tinha 32 mm: metade de uma orelha. */}
      {[1, -1].map((l) => (
        <group key={l} position={[l * 0.1060, F.orelhaY, F.orelhaZ]} rotation={[-0.30, 0, 0]}>
          <mesh material={OSSO} scale={[0.18, 1.0, 0.58]}
            geometry={geo("ore", () => new THREE.SphereGeometry(0.0315, 12, 14))} />
          <mesh position={[-l * 0.0042, -0.002, 0.004]} material={SOMBRA} scale={[0.16, 0.92, 0.60]}
            geometry={geo("concha", () => new THREE.SphereGeometry(0.0180, 10, 10))} />
        </group>
      ))}
    </group>
  );
};
