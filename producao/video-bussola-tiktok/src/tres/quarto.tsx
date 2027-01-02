// Kit 3D "quarto as 00h05": o quarto de um estudante na virada do ano.
//
// ESCALA: 1 unidade = 1 METRO. Isto e o centro de tudo e foi o erro da primeira versao.
// A primeira tentativa reaproveitou a figura de concurseiro.tsx, que e CARICATA: a
// cabeca dela tem 0,84 de diametro. Num quarto de 4 m aquilo vira uma bola, e em
// silhueta le como desenho animado, nunca como pessoa. Aqui a figura segue as
// proporcoes do Atleta de pista-maquete.tsx, que sao humanas de verdade:
//   cabeca raio 0,108 (21,6 cm de diametro)   coxa 0,44    canela 0,44
//   quadril em pe 0,90    ombro 1,42    altura total ~1,73 m
// Com isso toda medida do quarto pode ser a medida real, conferivel:
//   mesa de escrita 0,75 de altura, assento 0,45, pe-direito 2,55, janela de 1,40x1,35
//   com peitoril a 0,95. Sao as faixas usuais de mobiliario e de alvenaria residencial.
//
// AS DUAS LUZES, que sao a historia: a LUMINARIA quente, baixa e parada, de quem ficou;
// e os FOGOS frios e pulsando, de quem saiu. O caixilho da janela projeta sombra na
// parede do fundo a cada estouro, e e essa sombra que convence mais que o proprio fogo.
//
// FOGOS: o que e fato e o que e estimativa.
//   FATO: fogos de consumo estouram a cerca de 30 a 120 m de altura e pecas de
//   espetaculo a cerca de 180 a 365 m (regra pratica de ~30 m por polegada de calibre).
//   O som chega DEPOIS da luz: a 343 m/s, um estouro a 600 m atrasa 1,75 s e a 1 km,
//   2,9 s. Por isso clarao e estrondo nunca andam juntos aqui.
//   SEM NUMERO PUBLICADO, declarado e nao inventado: quanto tempo dura o brilho de um
//   estouro e com que cadencia os estouros se sucedem numa virada de ano em cidade
//   brasileira. A envoltoria (subida 0,09 s, decaimento exponencial de constante 0,62 s)
//   e ESTIMATIVA ajustada a olho, nao medida.
//   Altura: redapplefireworks.com/blogs/we-love-fireworks/how-high-do-fireworks-go e
//   fireengineering.com/firefighting/fireworks-and-their-hazards (shell de 6" ~ 700 ft).
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Caixa, Cil, mat } from "./maquete";

type V3 = [number, number, number];

const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { if (!G.has(k)) G.set(k, f()); return G.get(k)!; };
/** hash inteiro -> [0,1). Deterministico: Math.random faria cada quadro sortear outro ceu. */
const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const QUARTO = {
  larg: 3.6,            // x de -1.8 a 1.8
  fundo: -1.9,          // parede atras de quem senta
  frente: 1.3,          // parede da janela
  teto: 2.55,
  jan: { larg: 1.4, alt: 1.35, peitoril: 0.95, cx: 0 },
  mesa: { tampo: 0.73, larg: 1.3, prof: 0.6, cz: 1.0 },
  assento: 0.455,
};

export const COR_Q = {
  parede: "#262A33", paredeFria: "#2C3240", piso: "#342A22",
  madeira: "#4A3A2C", tampo: "#56422F", metal: "#596070",
  papel: "#CFC9B8", cupula: "#C6462F", luzQuente: "#FFAE59", cama: "#2B2F3A",
  pele: "#C9A68A", camisa: "#23242B", cabelo: "#17181C",
};

// ---------------------------------------------------------------- fogos

export type Estouro = { t0: number; dur: number; cor: string; p: V3; raio: number; n: number };

/** Cor por composto: estroncio vermelho, bario verde, cobre azul, sodio amarelo,
    magnesio/titanio branco. Puxado para o quente, que e o que domina virada de cidade. */
const CORES_FOGO = ["#FFD98A", "#FF8A5C", "#FF5C6E", "#8AD7FF", "#A9FF9C", "#FFF3D6", "#FFB03A"];

export const estouros = (quantos: number, ate: number, semente = 7): Estouro[] =>
  Array.from({ length: quantos }, (_, i) => {
    const a = h(i * 3.17 + semente), b = h(i * 7.31 + semente), c = h(i * 11.7 + semente);
    const d = h(i * 5.09 + semente), e = h(i * 13.3 + semente);
    return {
      t0: -1.2 + ate * Math.pow(a, 0.85) + b * 0.5,
      dur: 1.5 + c * 1.6,
      cor: CORES_FOGO[Math.floor(d * CORES_FOGO.length) % CORES_FOGO.length],
      // Em metros: estouros de 9 a 26 m alem da janela e de 6 a 17 m de altura. Sao
      // mais perto e mais baixos que a realidade de proposito: a 300 m de distancia um
      // estouro ocuparia uns poucos pixels e o video nao teria fogo nenhum na tela.
      p: [(b - 0.5) * 17, 4.5 + c * 7.0, 21 + e * 17] as V3,
      raio: 2.0 + d * 2.5,
      n: 38 + Math.floor(e * 18),
    };
  });

/** Envoltoria de UM estouro: subida rapida, decaimento exponencial, tremulacao.
    Os tres numeros sao estimativa declarada no cabecalho, nao medida publicada. */
export const brilho = (e: Estouro, t: number) => {
  const dt = t - e.t0;
  if (dt < 0 || dt > e.dur + 1.2) return 0;
  const SOBE = 0.09, TAU = 1.25;
  const base = dt < SOBE ? dt / SOBE : Math.exp(-(dt - SOBE) / TAU);
  const trem = 0.86 + 0.14 * Math.sin(dt * 37 + e.t0 * 9) * Math.sin(dt * 13.7);
  return Math.max(0, Math.min(1, base * trem));
};

/** Um estouro: estrelas que abrem e caem, mais um halo aditivo atras.
    `toneMapped={false}` e o que faz o fogo aparecer: sem isso o tone mapping ACES puxa
    o brilho para dentro da faixa da cena escura e o estouro vira um pontinho cinza.
    Foi exatamente o que aconteceu na primeira versao. */
const Estrela: React.FC<{ e: Estouro; t: number }> = ({ e, t }) => {
  const b = brilho(e, t);
  if (b <= 0.004) return null;
  const dt = Math.max(0, t - e.t0);
  const abre = Math.min(1, Math.sqrt(dt / 0.75));
  const queda = 1.1 * dt * dt;
  const m = new THREE.MeshBasicMaterial({
    color: e.cor, transparent: true, opacity: Math.min(1, Math.pow(b, 1.45) * 2.6), toneMapped: false,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const halo = new THREE.MeshBasicMaterial({
    color: e.cor, transparent: true, opacity: b * 0.1, toneMapped: false,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  // o estouro comeca BRANCO e so depois assume a cor do sal metalico
  const nucleo = new THREE.MeshBasicMaterial({
    color: "#FFFFFF", transparent: true, opacity: Math.max(0, b - 0.5) * 1.9, toneMapped: false,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  return (
    <group position={e.p}>
      <mesh material={halo} geometry={geo("bola", () => new THREE.SphereGeometry(1, 14, 12))}
        scale={e.raio * (0.28 + abre * 0.22)} />
      <mesh material={nucleo} geometry={geo("bola", () => new THREE.SphereGeometry(1, 14, 12))}
        scale={e.raio * (0.12 + abre * 0.2)} />
      {Array.from({ length: e.n }, (_, k) => {
        const u = h(k * 2.11 + e.t0 * 31), v = h(k * 4.57 + e.t0 * 17);
        const fi = Math.acos(1 - 2 * u), te = 2 * Math.PI * v;
        const r = e.raio * abre * (0.65 + 0.35 * h(k * 8.9 + e.t0));
        const px = r * Math.sin(fi) * Math.cos(te);
        const py = r * Math.cos(fi) - queda;
        const pz = r * Math.sin(fi) * Math.sin(te);
        // alongada na direcao de fuga: le como risco de fogo, nao como confete
        const estica = 1 + abre * 2.4;
        return (
          <mesh key={k} material={m}
            geometry={geo("estrela", () => new THREE.SphereGeometry(0.125, 6, 5))}
            position={[px, py, pz]}
            scale={[1, estica, 1]}
            rotation={[Math.atan2(Math.hypot(px, pz), py), 0, 0]} />
        );
      })}
    </group>
  );
};

/** Ceu, cidade ao longe e os estouros: tudo isto vive ALEM da janela. */
export const CeuFogos: React.FC<{ lista: Estouro[]; t: number }> = ({ lista, t }) => (
  <>
    <mesh position={[0, 10, 52]} geometry={geo("ceu", () => new THREE.PlaneGeometry(110, 60))}>
      <meshBasicMaterial color="#070C18" toneMapped={false} />
    </mesh>
    {Array.from({ length: 30 }, (_, i) => {
      const a = h(i * 9.13), b = h(i * 3.71), c = h(i * 6.29);
      const alt = 3 + a * 11;
      return (
        <group key={i} position={[(b - 0.5) * 34, alt / 2 - 2.5, 26 + c * 14]}>
          <mesh geometry={geo("predio", () => new THREE.BoxGeometry(1, 1, 1))} scale={[2 + c * 3, alt, 2]}>
            <meshBasicMaterial color="#0A0F1A" toneMapped={false} />
          </mesh>
          {Array.from({ length: 8 }, (_, k) => (
            h(i * 17.3 + k * 4.4) > 0.5 ? (
              <mesh key={k}
                position={[(h(i + k * 2.3) - 0.5) * (1.6 + c * 2.2), -alt / 2 + 0.6 + k * (alt / 9), 1.02]}
                geometry={geo("jlpred", () => new THREE.PlaneGeometry(0.2, 0.26))}>
                <meshBasicMaterial color="#FFCE8A" transparent opacity={0.6} toneMapped={false} />
              </mesh>
            ) : null
          ))}
        </group>
      );
    })}
    {lista.map((e, i) => <Estrela key={i} e={e} t={t} />)}
  </>
);

/** A luz que os estouros jogam DENTRO do quarto, de fora da janela para dentro, para
    que o caixilho projete sombra na parede do fundo. */
export const LuzFogos: React.FC<{ lista: Estouro[]; t: number; forca?: number }> = ({ lista, t, forca = 1 }) => {
  let soma = 0, r = 0, g = 0, bl = 0;
  const c = new THREE.Color();
  for (const e of lista) {
    const b = brilho(e, t);
    if (b <= 0.004) continue;
    const peso = b * Math.pow(14 / Math.max(8, e.p[2]), 2);
    soma += peso; c.set(e.cor);
    r += c.r * peso; g += c.g * peso; bl += c.b * peso;
  }
  if (soma <= 0.002) return null;
  const cor = new THREE.Color(r / soma, g / soma, bl / soma);
  const I = Math.min(2.4, soma) * forca;
  const J = QUARTO.jan;
  return (
    <spotLight
      position={[J.cx, J.peitoril + J.alt * 0.6, QUARTO.frente + 1.1]}
      target-position={[0, 0.55, -1.0]}
      angle={1.05} penumbra={0.5} intensity={I * 150} decay={2}
      color={cor} castShadow
      shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02}
    />
  );
};

// ---------------------------------------------------------------- quarto

export const Janela: React.FC = () => {
  const cx = mat(COR_Q.metal, { rough: 0.55, metal: 0.35 });
  const J = QUARTO.jan;
  const y0 = J.peitoril, y1 = J.peitoril + J.alt, bar = 0.05;
  return (
    <group position={[J.cx, 0, QUARTO.frente]}>
      <mesh position={[0, (y0 + y1) / 2, 0.008]} geometry={geo("vidro", () => new THREE.PlaneGeometry(1, 1))}
        scale={[J.larg, J.alt, 1]}>
        <meshStandardMaterial color="#8FA8C8" transparent opacity={0.018} roughness={0.55}
          metalness={0} side={THREE.DoubleSide} />
      </mesh>
      {[y0 - bar / 2, y1 + bar / 2].map((y, i) => (
        <mesh key={`h${i}`} position={[0, y, 0]} castShadow material={cx}
          geometry={geo("cxh", () => new RoundedBoxGeometry(J.larg + bar * 2, bar, 0.12, 2, 0.012))} />
      ))}
      {[-J.larg / 2 - bar / 2, 0, J.larg / 2 + bar / 2].map((x, i) => (
        <mesh key={`v${i}`} position={[x, (y0 + y1) / 2, 0]} castShadow material={cx}
          geometry={geo("cxv", () => new RoundedBoxGeometry(bar, J.alt, 0.12, 2, 0.012))} />
      ))}
      <mesh position={[0, y0 + J.alt * 0.5, 0]} castShadow material={cx}
        geometry={geo("cxt", () => new RoundedBoxGeometry(J.larg, bar * 0.8, 0.12, 2, 0.012))} />
      <Caixa s={[J.larg + 0.3, 0.05, 0.2]} p={[0, y0 - 0.055, -0.06]} m={mat(COR_Q.parede, { rough: 0.9 })} canto={0.012} />
    </group>
  );
};

export const Casca: React.FC = () => {
  const par = mat(COR_Q.parede, { rough: 0.93 });
  const parF = mat(COR_Q.paredeFria, { rough: 0.93 });
  const piso = mat(COR_Q.piso, { rough: 0.8 });
  const L = QUARTO.larg, J = QUARTO.jan, P = QUARTO.frente - QUARTO.fundo;
  const cz = (QUARTO.frente + QUARTO.fundo) / 2;
  const y0 = J.peitoril, y1 = J.peitoril + J.alt;
  const lado = (L - J.larg) / 2;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, cz]} receiveShadow material={piso}
        geometry={geo("piso", () => new THREE.PlaneGeometry(L, P))} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, QUARTO.teto, cz]} receiveShadow material={par}
        geometry={geo("teto", () => new THREE.PlaneGeometry(L, P))} />
      <mesh position={[0, QUARTO.teto / 2, QUARTO.fundo]} receiveShadow material={par}
        geometry={geo("pfundo", () => new THREE.PlaneGeometry(L, QUARTO.teto))} />
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-L / 2, QUARTO.teto / 2, cz]} receiveShadow material={par}
        geometry={geo("plat", () => new THREE.PlaneGeometry(P, QUARTO.teto))} />
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[L / 2, QUARTO.teto / 2, cz]} receiveShadow material={par}
        geometry={geo("plat", () => new THREE.PlaneGeometry(P, QUARTO.teto))} />
      {/* parede da janela em quatro pedacos em volta do vao */}
      <mesh rotation={[0, Math.PI, 0]} position={[-J.larg / 2 - lado / 2, QUARTO.teto / 2, QUARTO.frente]}
        receiveShadow material={parF} geometry={geo("pja", () => new THREE.PlaneGeometry(lado, QUARTO.teto))} />
      <mesh rotation={[0, Math.PI, 0]} position={[J.larg / 2 + lado / 2, QUARTO.teto / 2, QUARTO.frente]}
        receiveShadow material={parF} geometry={geo("pja", () => new THREE.PlaneGeometry(lado, QUARTO.teto))} />
      <mesh rotation={[0, Math.PI, 0]} position={[J.cx, y0 / 2, QUARTO.frente]} receiveShadow material={parF}
        geometry={geo("pjc", () => new THREE.PlaneGeometry(J.larg, y0))} />
      <mesh rotation={[0, Math.PI, 0]} position={[J.cx, (y1 + QUARTO.teto) / 2, QUARTO.frente]} receiveShadow
        material={parF} geometry={geo("pjd", () => new THREE.PlaneGeometry(J.larg, QUARTO.teto - y1))} />
      <Janela />
    </>
  );
};

export const Luminaria: React.FC<{ p: V3; alvo?: V3; forca?: number }> = ({
  p, alvo = [0, QUARTO.mesa.tampo, 0.85], forca = 1,
}) => {
  const met = mat(COR_Q.metal, { rough: 0.42, metal: 0.55 });
  const cup = mat(COR_Q.cupula, { rough: 0.6 });
  return (
    <group position={p}>
      <Cil r1={0.1} r2={0.115} h={0.018} p={[0, 0.009, 0]} m={met} seg={20} />
      <Cil r1={0.013} h={0.26} p={[0, 0.14, 0]} r={[0.16, 0, 0]} m={met} seg={8} />
      <Cil r1={0.012} h={0.2} p={[0, 0.28, -0.075]} r={[-0.95, 0, 0]} m={met} seg={8} />
      <group position={[0, 0.33, -0.15]} rotation={[0.62, 0, 0]}>
        <Cil r1={0.042} r2={0.12} h={0.12} m={cup} seg={20} />
        <mesh position={[0, -0.052, 0]} rotation={[Math.PI / 2, 0, 0]}
          geometry={geo("miolo", () => new THREE.CircleGeometry(0.108, 20))}>
          <meshBasicMaterial color="#FFE2AE" toneMapped={false} />
        </mesh>
      </group>
      <spotLight position={[0, 0.315, -0.135]}
        target-position={[alvo[0] - p[0], alvo[1] - p[1], alvo[2] - p[2]]}
        angle={0.95} penumbra={0.76} intensity={95 * forca} decay={2}
        color={COR_Q.luzQuente} castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.015} />
      {/* derrame da cupula para cima, que tinge o proprio braco e o tampo em volta */}
      <pointLight position={[0, 0.31, -0.13]} intensity={2.2 * forca} decay={2} color={COR_Q.luzQuente} />
    </group>
  );
};

/** Caderno aberto A4: 21 x 29,7 cm por folha, aberto = 42 cm de largura. */
export const Caderno: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => {
  const papel = mat(COR_Q.papel, { rough: 0.95 });
  const tinta = mat("#4E5565", { rough: 0.95 });
  return (
    <group position={p} rotation={[0, giro, 0]}>
      {[-1, 1].map((lado) => (
        <group key={lado} position={[lado * 0.105, 0, 0]} rotation={[0, 0, lado * 0.012]}>
          <Caixa s={[0.21, 0.006, 0.297]} m={papel} canto={0.002} />
          {Array.from({ length: 12 }, (_, k) => (
            <mesh key={k} position={[(h(k * 3.3 + lado) - 0.5) * 0.03, 0.0037, -0.115 + k * 0.021]}
              material={tinta} rotation={[-Math.PI / 2, 0, 0]}
              geometry={geo(`li${k}${lado}`, () => new THREE.PlaneGeometry(0.13 + h(k * 7.7 + lado) * 0.05, 0.0026))} />
          ))}
        </group>
      ))}
      <Caixa s={[0.014, 0.007, 0.297]} p={[0, 0.0006, 0]} m={mat("#241F1A", { rough: 0.95 })} canto={0.002} />
      <Cil r1={0.0065} h={0.14} p={[0.09, 0.01, 0.085]} r={[0, 0.35, Math.PI / 2]}
        m={mat("#1B1D24", { rough: 0.4, metal: 0.3 })} seg={8} />
    </group>
  );
};

export const Fone: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => {
  const c = mat("#17181E", { rough: 0.7 });
  return (
    <group position={p} rotation={[0, giro, 0.22]}>
      <Cil r1={0.045} h={0.022} p={[0, 0, 0.05]} r={[Math.PI / 2, 0, 0]} m={c} seg={16} />
      <Cil r1={0.045} h={0.022} p={[0, 0, -0.05]} r={[Math.PI / 2, 0, 0]} m={c} seg={16} />
      <mesh position={[0, 0.048, 0]} material={c} rotation={[Math.PI / 2, 0, 0]}
        geometry={geo("arco", () => new THREE.TorusGeometry(0.05, 0.008, 8, 18, Math.PI))} />
    </group>
  );
};

export const Caneca: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cil r1={0.042} r2={0.038} h={0.095} p={[0, 0.047, 0]} m={mat("#B9BAC2", { rough: 0.45 })} seg={16} />
    <mesh position={[0.05, 0.05, 0]} material={mat("#B9BAC2", { rough: 0.45 })}
      geometry={geo("asa", () => new THREE.TorusGeometry(0.022, 0.006, 7, 14))} />
    <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#2A1C12", { rough: 0.3 })}
      geometry={geo("cafe", () => new THREE.CircleGeometry(0.036, 16))} />
  </group>
);

export const MesaEstudo: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const M = QUARTO.mesa;
  const tampo = mat(COR_Q.tampo, { rough: 0.68 });
  const pe = mat(COR_Q.madeira, { rough: 0.8 });
  return (
    <group>
      <Caixa s={[M.larg, 0.035, M.prof]} p={[0, M.tampo, M.cz]} m={tampo} canto={0.008} />
      {[-M.larg / 2 + 0.06, M.larg / 2 - 0.06].map((x) => (
        <React.Fragment key={x}>
          <Caixa s={[0.04, M.tampo - 0.018, 0.04]} p={[x, (M.tampo - 0.018) / 2, M.cz - M.prof / 2 + 0.05]} m={pe} canto={0.008} />
          <Caixa s={[0.04, M.tampo - 0.018, 0.04]} p={[x, (M.tampo - 0.018) / 2, M.cz + M.prof / 2 - 0.05]} m={pe} canto={0.008} />
        </React.Fragment>
      ))}
      {children}
    </group>
  );
};

/** Cadeira simples de madeira: assento 0,45, encosto ate 0,88. */
export const CadeiraSimples: React.FC<{ p: V3 }> = ({ p }) => {
  const m = mat(COR_Q.madeira, { rough: 0.82 });
  const A = QUARTO.assento;
  return (
    <group position={p}>
      <Caixa s={[0.42, 0.035, 0.42]} p={[0, A, 0]} m={m} canto={0.01} />
      <Caixa s={[0.42, 0.43, 0.035]} p={[0, A + 0.215, -0.195]} r={[-0.09, 0, 0]} m={m} canto={0.01} />
      {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z], i) => (
        <Caixa key={i} s={[0.035, A, 0.035]} p={[x, A / 2, z]} m={m} canto={0.008} />
      ))}
    </group>
  );
};

export const Cama: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => {
  const pano = mat(COR_Q.cama, { rough: 0.97 });
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Caixa s={[0.9, 0.2, 1.9]} p={[0, 0.3, 0]} m={pano} canto={0.04} />
      <Caixa s={[0.92, 0.06, 1.92]} p={[0, 0.42, 0]} m={mat("#323744", { rough: 0.97 })} canto={0.03} />
      <Caixa s={[0.5, 0.12, 0.32]} p={[0, 0.51, -0.72]} m={mat("#3A4050", { rough: 0.97 })} canto={0.06} />
      <Caixa s={[0.95, 0.5, 0.05]} p={[0, 0.45, -0.95]} m={mat(COR_Q.madeira, { rough: 0.85 })} canto={0.02} />
      {[[-0.42, -0.9], [0.42, -0.9], [-0.42, 0.9], [0.42, 0.9]].map(([x, z], i) => (
        <Caixa key={i} s={[0.06, 0.2, 0.06]} p={[x, 0.1, z]} m={mat(COR_Q.madeira, { rough: 0.85 })} canto={0.01} />
      ))}
    </group>
  );
};

/**
 * Estudante SENTADO, em medidas de antropometria publicada (ver tabela no cabecalho
 * do modulo e as fontes abaixo). Olha para +Z, como o resto das cenas.
 *
 * NUMEROS (adulto P50 masculino, em metros):
 *   altura popliteal 0,430 -> assento 0,455 (com 25 mm de calcado)
 *   tampo de ESCRITA 0,711-0,762 -> 0,73; diferenca tampo-assento 0,275
 *   ombro sentado 0,603 acima do assento; olho sentado 0,804 acima do assento
 *   braco 0,363 (ombro-cotovelo); cotovelo-ponta do dedo 0,480
 *   altura do joelho sentado 0,553; nadega-popliteo 0,502 (assento util 0,45)
 *   quadril, joelho e tornozelo perto de 90 graus
 *   INCLINACAO DE TRONCO em trabalho de mesa: 29,9 +/- 13,6 graus em cadeira comum.
 *     A primeira versao usava 15 graus e lia como alguem ereto de mais, de posado.
 *   flexao extra da CABECA: 15 a 25 graus abaixo do tronco; teto de 40, senao a nuca
 *     le como pescoco quebrado no close.
 *   distancia olho-papel na leitura: 0,40 +/- 0,09
 *   variacao da propria pessoa na mesma postura: cabeca 9,4 graus, tronco 10,2 graus
 *     -> e essa a licenca para a respiracao, limitada a ~5 graus.
 *
 * O BRACO fica FORA do grupo que inclina o tronco. Dentro dele, a mao girava junto com
 * o tronco e saia de cima da mesa a cada respiracao; o ombro e recalculado a mao.
 * O cotovelo vem de IK de dois ossos, com o polo apontando para baixo e para fora,
 * que e para onde o cotovelo de quem escreve de fato cai.
 */
const ikBraco = (S: V3, H: V3, L1: number, L2: number, lado: number) => {
  const d: V3 = [H[0] - S[0], H[1] - S[1], H[2] - S[2]];
  const bruto = Math.hypot(d[0], d[1], d[2]);
  const eps = 1e-3;
  const dist = Math.min(Math.max(bruto, Math.abs(L1 - L2) + eps), L1 + L2 - eps);
  const u: V3 = [d[0] / bruto, d[1] / bruto, d[2] / bruto];
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist);
  const alt = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  // polo: para baixo e para fora do corpo
  const polo: V3 = [lado * 0.6, -0.8, 0];
  const pu = polo[0] * u[0] + polo[1] * u[1] + polo[2] * u[2];
  let perp: V3 = [polo[0] - pu * u[0], polo[1] - pu * u[1], polo[2] - pu * u[2]];
  const pn = Math.hypot(perp[0], perp[1], perp[2]) || 1;
  perp = [perp[0] / pn, perp[1] / pn, perp[2] / pn];
  const E: V3 = [
    S[0] + u[0] * a + perp[0] * alt,
    S[1] + u[1] * a + perp[1] * alt,
    S[2] + u[2] * a + perp[2] * alt,
  ];
  return E;
};

/** Um osso desenhado de A ate B: cilindro girado para apontar de um ao outro. */
const Osso: React.FC<{ a: V3; b: V3; r1: number; r2: number; m: THREE.Material }> = ({ a, b, r1, r2, m }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const comp = Math.hypot(d[0], d[1], d[2]) || 1e-4;
  const meio: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const rx = Math.atan2(Math.hypot(d[0], d[2]), d[1]);
  const ry = Math.atan2(d[0], d[2]);
  return (
    <group position={meio} rotation={[0, ry, 0]}>
      <group rotation={[rx, 0, 0]}>
        <Cil r1={r1} r2={r2} h={comp} m={m} seg={12} />
      </group>
    </group>
  );
};

/**
 * `colete` entra DENTRO do grupo que inclina o tronco, em coordenadas locais do
 * tronco (centro em y = 0,355): so assim ele acompanha a respiracao e a inclinacao
 * em vez de flutuar atras das costas. Opcional — sem ele nada muda nos videos antigos.
 */
export const Estudante: React.FC<{ p: V3; t: number; incl?: number; colete?: React.ReactNode }> = ({ p, t, incl = 0.38, colete }) => {
  const PELE = mat(COR_Q.pele, { rough: 0.72 });
  const CAMISA = mat(COR_Q.camisa, { rough: 0.86 });
  const CALCA = mat("#1A1B21", { rough: 0.9 });
  const CABELO = mat(COR_Q.cabelo, { rough: 0.93 });
  const TENIS = mat("#2A2C34", { rough: 0.62 });

  const A = QUARTO.assento;               // 0,455
  const COXA = 0.44, CANELA = 0.44;
  const OMBRO = 0.545;                    // ombro acima do pivo do quadril
  const BRACO = 0.30, ANTE = 0.28;        // ombro-cotovelo e cotovelo-mao
  const TOPO = QUARTO.mesa.tampo + 0.0175;

  // respiracao e micro-ajuste, dentro dos ~5 graus que a literatura permite
  const resp = Math.sin(t * 1.22) * 0.055;
  const escreve = Math.sin(t * 2.1) * 0.016 + Math.sin(t * 0.79) * 0.011;
  const inclT = incl + resp * 0.5;

  // Ombro recalculado a mao, porque o braco vive FORA do grupo que inclina o tronco.
  // O "+ A" e indispensavel: o tronco esta dentro de um grupo deslocado para a altura
  // do assento, mas o braco nao esta. Sem somar A aqui, ombro e mao nascem 45,5 cm
  // abaixo do lugar e o braco fica pendurado ao lado da cadeira, que era o membro
  // claro que aparecia solto no rodape das cenas abertas.
  const oy = OMBRO - 0.02, oz = 0.02;
  const sy = A + oy * Math.cos(inclT) - oz * Math.sin(inclT);
  const sz = oy * Math.sin(inclT) + oz * Math.cos(inclT);

  const perna = (lado: number) => (
    <group position={[0.085 * lado, A, 0]} rotation={[-(Math.PI / 2 - 0.1), 0, 0]}>
      <Cil r1={0.097} r2={0.073} h={COXA} p={[0, -COXA / 2, 0]} m={CALCA} seg={14} />
      <group position={[0, -COXA, 0]} rotation={[(Math.PI / 2 - 0.1) - 0.08, 0, 0]}>
        <mesh position={[0, -0.02, 0]} material={CALCA}
          geometry={geo("jol", () => new THREE.SphereGeometry(0.06, 12, 10))} />
        <Cil r1={0.057} r2={0.041} h={CANELA} p={[0, -CANELA / 2, 0]} m={CALCA} seg={14} />
        <group position={[0, -CANELA, 0]}>
          <Caixa s={[0.095, 0.068, 0.17]} p={[0, -0.024, 0.035]} m={TENIS} canto={0.024} />
          <Caixa s={[0.1, 0.02, 0.255]} p={[0, -0.066, 0.055]} m={mat("#D8DAE2", { rough: 0.62 })} canto={0.009} />
        </group>
      </group>
    </group>
  );

  const braco = (lado: number, mao: V3) => {
    const S: V3 = [0.17 * lado, sy, sz];
    const E = ikBraco(S, mao, BRACO, ANTE, lado);
    return (
      <group>
        <mesh position={S} material={CAMISA}
          geometry={geo("omb", () => new THREE.SphereGeometry(0.057, 12, 10))} />
        <Osso a={S} b={E} r1={0.051} r2={0.039} m={CAMISA} />
        <mesh position={E} material={CAMISA}
          geometry={geo("cot", () => new THREE.SphereGeometry(0.041, 12, 10))} />
        <Osso a={E} b={mao} r1={0.039} r2={0.030} m={CAMISA} />
        {/* punho: o pouco de pele que aparece entre a manga e a mao */}
        <mesh position={[(E[0] + mao[0] * 3) / 4, (E[1] + mao[1] * 3) / 4, (E[2] + mao[2] * 3) / 4]}
          material={PELE} geometry={geo("punho", () => new THREE.SphereGeometry(0.031, 10, 8))} />
        <mesh position={mao} material={PELE} scale={[0.85, 0.62, 1.2]}
          geometry={geo("mao", () => new THREE.SphereGeometry(0.047, 14, 11))} />
      </group>
    );
  };

  // Maos no tampo. A direita escreve e passeia um pouco; a esquerda segura a folha.
  // TOPO ja esta em altura de mundo e o grupo da pessoa nao desloca em Y, entao aqui
  // nao se subtrai A: subtrair era o que enterrava a mao na altura do assento.
  const maoY = TOPO + 0.042;
  const maoDir: V3 = [0.10 + escreve * 1.6, maoY, 0.60 + escreve * 0.9];
  const maoEsq: V3 = [-0.32, maoY, 0.52];

  return (
    <group position={p}>
      {perna(1)}{perna(-1)}
      {/* tronco e cabeca inclinam; os bracos nao, porque as maos ficam na mesa */}
      <group position={[0, A, 0]} rotation={[inclT, escreve * 0.4, 0]}>
        <Cil r1={0.148} r2={0.128} h={0.15} p={[0, 0.075, 0]} m={CALCA} seg={16} />
        <Cil r1={0.162} r2={0.134} h={0.47} p={[0, 0.355, 0]} m={CAMISA} seg={16} />
        {colete}
        <Cil r1={0.049} h={0.075} p={[0, OMBRO + 0.055, 0.014]} m={PELE} seg={12} />
        {/* cabeca: 15 a 25 graus abaixo do tronco, nunca alem de 40 no total */}
        <group position={[0, OMBRO + 0.2, 0.025]} rotation={[0.3 + resp * 0.5, escreve * 1.2, 0]}>
          <mesh material={PELE} scale={[1, 1.12, 1.04]}
            geometry={geo("cab", () => new THREE.SphereGeometry(0.108, 20, 16))} />
          <mesh position={[0, 0.035, -0.012]} material={CABELO} scale={[1.03, 0.8, 1.03]}
            geometry={geo("cbl", () => new THREE.SphereGeometry(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI / 1.85))} />
          <mesh position={[0, -0.012, -0.055]} material={CABELO} scale={[0.95, 1, 0.8]}
            geometry={geo("nuca", () => new THREE.SphereGeometry(0.1, 16, 12))} />
          {[-0.105, 0.105].map((x) => (
            <mesh key={x} position={[x, -0.005, -0.005]} material={PELE} scale={[0.5, 1, 0.8]}
              geometry={geo("orelha", () => new THREE.SphereGeometry(0.032, 12, 10))} />
          ))}
        </group>
      </group>
      {braco(1, maoDir)}{braco(-1, maoEsq)}
    </group>
  );
};

/**
 * Luz de base do quarto. Three.js nao calcula luz indireta, e a AUSENCIA de luz
 * rebatida e o defeito numero um que faz interior 3D parecer render. Aqui ela e
 * falseada com tres fontes fracas, nas proporcoes de refletancia de tabela
 * (ASHRAE/IES: teto ~80%, parede ~50%, piso ~20%):
 *   - rebote do tampo e do piso, quente, vindo de baixo;
 *   - rebote da parede atras da mesa, quente e mais fraco;
 *   - ceu pela janela, frio e constante, que e o que a cidade devolve.
 * A razao key:fill fica perto de 8:1, que e a faixa de low-key noturno.
 */
export const LuzQuarto: React.FC<{ forca?: number }> = ({ forca = 1 }) => (
  <>
    {/* ceu da cidade pela janela: frio, constante, nunca apaga */}
    <hemisphereLight args={["#2E3C5C", "#171210", 0.22 * forca]} />
    <ambientLight intensity={0.06 * forca} color="#49536F" />
    {/* rebote quente do tampo para cima: e ele que desenha o queixo e o peito */}
    <pointLight position={[0.2, 0.80, 0.95]} intensity={2.6 * forca} decay={2} color="#FFB877" />
    {/* rebote da parede da janela, mais fraco (parede devolve ~50%) */}
    <pointLight position={[0.35, 1.25, 1.2]} intensity={1.5 * forca} decay={2} color="#FFC9A0" />
    {/* devolucao da parede de tras: so o suficiente para a figura ter volume */}
    <pointLight position={[0.3, 1.62, -1.35]} intensity={9 * forca} decay={2} color="#7B8CB4" />
    {/* frio entrando pela janela mesmo sem estouro */}
    <directionalLight position={[0.4, 1.7, 4]} intensity={0.95 * forca} color="#8DA6D6" />
    {/* segunda de recorte, mais rasante, pelo lado da janela */}
    <directionalLight position={[2.2, 1.5, 3.2]} intensity={0.45 * forca} color="#A8BEE6" />
  </>
);

/** Sombra de contato: o pozinho escuro que ancora um objeto no chao. Sem oclusao de
    ambiente os moveis ficam "colados por cima" do piso, que e defeito classico de CG.
    Plano deitado com textura radial e mistura multiplicativa, 2 mm acima do piso. */
const texContato = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    // fundo TRANSPARENTE e gradiente de preto com alfa. A versao anterior pintava o
    // fundo de branco e contava com mistura multiplicativa, que saiu como quadrado
    // branco no render; alfa normal nao depende do modo de mistura.
    const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.5, "rgba(0,0,0,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();

export const Contato: React.FC<{ p: V3; larg: number; prof?: number }> = ({ p, larg, prof }) => (
  <mesh position={[p[0], p[1] + 0.002, p[2]]} rotation={[-Math.PI / 2, 0, 0]}
    geometry={geo("contato", () => new THREE.PlaneGeometry(1, 1))} scale={[larg, prof ?? larg, 1]}>
    <meshBasicMaterial map={texContato()} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);
