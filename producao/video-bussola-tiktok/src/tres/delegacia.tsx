// DELEGACIA a noite, em metros reais.
//
// DESENHO DA CENA. O ponto de vista e de quem TIPIFICA, nao de quem praticou: o caso
// chega pelos autos, em cima da mesa. Por isso o heroi da cena e a FOLHA, e nao uma
// pessoa. Isso nao e so escolha editorial: o rosto deste modelo nao sustenta plano
// frontal (ver out/teste/rosto-liso-x-rosto-com-feicao.png), entao a camera fica
// sempre atras, de lado, ou na mesa.
//
// AS TRES LUZES. Fluorescente de teto, fria e parada, que da o ar de reparticao. A
// luminaria de mesa, quente, que e a luz principal e poe a folha em evidencia. E um
// contorno frio vindo da janela, que e o que separa a silhueta do fundo: sem ele, em
// cena escura, personagem e parede tem a mesma luminancia e o quadro le como desenho.
//
// As alturas de mesa e assento sao IGUAIS as do quarto (tampo 0,73 / assento 0,455),
// de proposito: assim `Estudante` encaixa aqui sem recalcular mao nenhuma.
import React from "react";
import * as THREE from "three";
import { mat, Caixa, Cil, Placa } from "./maquete";
import { QUARTO } from "./quarto";

type V3 = [number, number, number];
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { if (!G.has(k)) G.set(k, f()); return G.get(k)!; };

export const SALA = {
  larg: 5.0, fundo: -3.0, frente: 1.7, teto: 2.70,
  jan: { larg: 1.6, alt: 1.25, peitoril: 1.05, cx: 0 },
};
export const COR_D = {
  parede: "#3A3E46",      // verde-acinzentado de reparticao
  rodape: "#2B2E34",
  piso: "#4A4137",        // taco escuro
  teto: "#44474E",
  mesa: "#5A4633",      // tampo de madeira escura
  metal: "#5D636E",
  papel: "#CFC9B8",       // nunca #FFF: papel a 88% estoura sob 500 lx
  pasta: "#B08A4A",       // pasta-de-autos
  tela: "#9FC6E8",
  fria: "#BFD2F0",        // fluorescente, ~4000 K
  quente: "#FFAE59",      // luminaria, ~2700 K
  noite: "#151A26",
};

// ---------------------------------------------------------------- casca da sala
export const Casca: React.FC = () => {
  const par = mat(COR_D.parede, { rough: 0.95 });
  const piso = mat(COR_D.piso, { rough: 0.88 });
  const teto = mat(COR_D.teto, { rough: 0.96 });
  const rod = mat(COR_D.rodape, { rough: 0.8 });
  const L = SALA.larg / 2, F = SALA.fundo, Fr = SALA.frente, T = SALA.teto;
  const prof = Fr - F;
  return (
    <group>
      <mesh position={[0, 0, (F + Fr) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={piso} receiveShadow
        geometry={geo("piso", () => new THREE.PlaneGeometry(SALA.larg, prof))} />
      <mesh position={[0, T, (F + Fr) / 2]} rotation={[Math.PI / 2, 0, 0]} material={teto}
        geometry={geo("teto", () => new THREE.PlaneGeometry(SALA.larg, prof))} />
      {/* parede de tras (atras da camera na maioria dos planos) e as duas laterais */}
      <mesh position={[0, T / 2, F]} material={par} receiveShadow
        geometry={geo("pf", () => new THREE.PlaneGeometry(SALA.larg, T))} />
      <mesh position={[-L, T / 2, (F + Fr) / 2]} rotation={[0, Math.PI / 2, 0]} material={par} receiveShadow
        geometry={geo("pl", () => new THREE.PlaneGeometry(prof, T))} />
      <mesh position={[L, T / 2, (F + Fr) / 2]} rotation={[0, -Math.PI / 2, 0]} material={par} receiveShadow
        geometry={geo("pl", () => new THREE.PlaneGeometry(prof, T))} />
      {/* rodape: 12 cm. Sem ele parede e piso encostam numa linha so e a sala le como caixa */}
      {[[0, F + 0.004, 0], [-L + 0.004, (F + Fr) / 2, Math.PI / 2], [L - 0.004, (F + Fr) / 2, -Math.PI / 2]].map(
        ([a, b, r], i) => (
          <Caixa key={i} s={[i === 0 ? SALA.larg : prof, 0.12, 0.018]} canto={0.004} m={rod}
            p={i === 0 ? [0, 0.06, b as number] : [a as number, 0.06, b as number]}
            r={[0, r as number, 0]} />
        ),
      )}
      <Janela />
    </group>
  );
};

/** Janela na parede da FRENTE (z = SALA.frente), com a rua escura atras. */
export const Janela: React.FC = () => {
  const cx = mat(COR_D.metal, { rough: 0.7 });
  const par = mat(COR_D.parede, { rough: 0.95 });
  const J = SALA.jan, z = SALA.frente, L = SALA.larg / 2, T = SALA.teto;
  const y0 = J.peitoril, y1 = J.peitoril + J.alt;
  return (
    <group>
      {/* a parede da frente, furada: quatro retangulos em volta do vao */}
      <mesh position={[0, (y1 + T) / 2, z]} rotation={[0, Math.PI, 0]} material={par}
        geometry={geo(`fa${T - y1}`, () => new THREE.PlaneGeometry(SALA.larg, T - y1))} />
      <mesh position={[0, y0 / 2, z]} rotation={[0, Math.PI, 0]} material={par}
        geometry={geo(`fb${y0}`, () => new THREE.PlaneGeometry(SALA.larg, y0))} />
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * (J.larg / 2 + (L - J.larg / 2) / 2), (y0 + y1) / 2, z]}
          rotation={[0, Math.PI, 0]} material={par}
          geometry={geo(`fc${L}`, () => new THREE.PlaneGeometry(L - J.larg / 2, J.alt))} />
      ))}
      {/* caixilho: dois montantes e uma travessa */}
      <Caixa s={[J.larg + 0.09, 0.05, 0.10]} p={[0, y0 - 0.025, z]} m={cx} canto={0.008} />
      <Caixa s={[J.larg + 0.09, 0.05, 0.10]} p={[0, y1 + 0.025, z]} m={cx} canto={0.008} />
      {[-1, 1].map((l) => (
        <Caixa key={l} s={[0.05, J.alt, 0.09]} p={[l * (J.larg / 2 + 0.02), (y0 + y1) / 2, z]} m={cx} canto={0.008} />
      ))}
      <Caixa s={[0.035, J.alt, 0.06]} p={[0, (y0 + y1) / 2, z]} m={cx} canto={0.006} />
      {/* peitoril */}
      <Caixa s={[J.larg + 0.20, 0.035, 0.16]} p={[0, y0 - 0.05, z - 0.03]} m={cx} canto={0.006} />
      <NoiteLaFora z={z + 0.35} />
    </group>
  );
};

/** A rua: plano escuro com algumas janelas acesas. Estatico e barato. */
const NoiteLaFora: React.FC<{ z: number }> = ({ z }) => {
  const ceu = mat(COR_D.noite, { rough: 1, liso: true, em: "#1B2233", emi: 0.5 });
  const luz = (i: number) => {
    const h = (n: number) => { const x = Math.sin(n * 91.7 + 43.3) * 9137.77; return x - Math.floor(x); };
    return { x: (h(i) - 0.5) * 9, y: 0.6 + h(i + 31) * 3.4, on: h(i + 77) > 0.45, q: h(i + 13) > 0.5 };
  };
  return (
    <group>
      <mesh position={[0, 2.0, z]} rotation={[0, Math.PI, 0]} material={ceu}
        geometry={geo("ceu", () => new THREE.PlaneGeometry(14, 9))} />
      {Array.from({ length: 34 }, (_, i) => luz(i)).filter((v) => v.on).map((v, i) => (
        <mesh key={i} position={[v.x, v.y, z - 0.25]} rotation={[0, Math.PI, 0]}
          geometry={geo("jw", () => new THREE.PlaneGeometry(0.16, 0.22))}>
          <meshBasicMaterial color={v.q ? "#FFC98A" : "#BFD8FF"} toneMapped={false}
            transparent opacity={0.72} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- mobiliario
export const TOPO = QUARTO.mesa.tampo + 0.0175;   // superficie do tampo: 0,7475
export const MESA = { larg: 1.6, prof: 0.75, cz: 1.0 };

export const MesaDeleg: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const tam = mat(COR_D.mesa, { rough: 0.74 });
  const met = mat(COR_D.metal, { rough: 0.55, metal: 0.35 });
  const { larg, prof, cz } = MESA;
  return (
    <group>
      <Caixa s={[larg, 0.035, prof]} p={[0, QUARTO.mesa.tampo, cz]} m={tam} canto={0.006} />
      {/* gaveteiro de um lado so: mesa simetrica le como movel de catalogo */}
      <Caixa s={[0.40, 0.56, prof - 0.06]} p={[larg / 2 - 0.24, 0.30, cz]} m={tam} canto={0.008} />
      {[0, 1, 2].map((i) => (
        <Caixa key={i} s={[0.012, 0.075, 0.012]} canto={0.004} m={met}
          p={[larg / 2 - 0.24, 0.14 + i * 0.17, cz - prof / 2 + 0.02]} r={[0, 0, Math.PI / 2]} />
      ))}
      {/* pes de metal do outro lado */}
      {[-1, 1].map((l) => (
        <Caixa key={l} s={[0.05, QUARTO.mesa.tampo - 0.02, 0.05]} canto={0.008} m={met}
          p={[-larg / 2 + 0.09, (QUARTO.mesa.tampo - 0.02) / 2, cz + l * (prof / 2 - 0.09)]} />
      ))}
      <Caixa s={[0.05, 0.05, prof - 0.18]} p={[-larg / 2 + 0.09, 0.12, cz]} m={met} canto={0.008} />
      {children}
    </group>
  );
};

/** Monitor velho de reparticao: a tela e a segunda fonte de luz fria do quadro. */
export const Monitor: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0.22 }) => {
  const cor = mat("#23252B", { rough: 0.62 });
  const tela = mat(COR_D.tela, { rough: 0.25, liso: true, em: COR_D.tela, emi: 0.55 });
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Cil r1={0.095} r2={0.105} h={0.016} p={[0, 0.008, 0]} m={cor} seg={20} />
      <Caixa s={[0.045, 0.14, 0.05]} p={[0, 0.086, -0.01]} m={cor} canto={0.01} />
      <group position={[0, 0.30, 0.012]} rotation={[-0.07, 0, 0]}>
        <Caixa s={[0.52, 0.33, 0.028]} m={cor} canto={0.008} />
        <mesh position={[0, 0.006, 0.016]} material={tela}
          geometry={geo("tela", () => new THREE.PlaneGeometry(0.485, 0.285))} />
      </group>
    </group>
  );
};

export const Teclado: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0.1 }) => {
  const c = mat("#2A2C33", { rough: 0.74 });
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Caixa s={[0.42, 0.016, 0.15]} p={[0, 0.008, 0]} m={c} canto={0.004} />
      <Caixa s={[0.38, 0.004, 0.115]} p={[0, 0.018, 0.004]} m={mat("#1B1D22", { rough: 0.9 })} canto={0.002} />
    </group>
  );
};

/**
 * OS AUTOS: pasta aberta com a folha da ocorrencia. E o heroi da cena, entao leva
 * pauta impressa e um cabecalho, para ler como documento e nao como papel em branco.
 * O TEXTO do caso nao vem daqui: vem da camada 2D, que num celular e legivel.
 */
export const Autos: React.FC<{ p: V3; giro?: number }> = ({ p, giro = -0.08 }) => {
  const pasta = mat(COR_D.pasta, { rough: 0.88 });
  const papel = mat(COR_D.papel, { rough: 0.9 });
  const tinta = mat("#3B4252", { rough: 0.95, liso: true });
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Caixa s={[0.46, 0.006, 0.33]} p={[0, 0.003, 0]} m={pasta} canto={0.003} />
      <Caixa s={[0.215, 0.004, 0.303]} p={[0.115, 0.008, 0]} m={papel} canto={0.002} />
      <Caixa s={[0.215, 0.004, 0.303]} p={[-0.115, 0.008, 0]} m={papel} canto={0.002} />
      {/* cabecalho impresso, mais forte que a pauta */}
      {[-1, 1].map((l) => (
        <Caixa key={l} s={[0.13, 0.001, 0.009]} p={[l * 0.115, 0.0105, -0.125]} m={tinta} canto={0} />
      ))}
      {/* pauta: 11 linhas de cada lado */}
      {Array.from({ length: 11 }).flatMap((_, i) =>
        [-1, 1].map((l) => (
          <Caixa key={`${i}${l}`} s={[0.17 - (i % 3) * 0.018, 0.001, 0.0035]}
            p={[l * 0.115 - (i % 2) * 0.006, 0.0104, -0.095 + i * 0.022]} m={tinta} canto={0} />
        )),
      )}
    </group>
  );
};

export const Caneta: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0.6 }) => (
  <group position={p} rotation={[0, giro, 0]}>
    <Cil r1={0.0045} h={0.135} p={[0, 0.0045, 0]} r={[0, 0, Math.PI / 2]} m={mat("#1C1E24", { rough: 0.45 })} seg={10} />
    <Cil r1={0.0046} r2={0.001} h={0.018} p={[0.073, 0.0045, 0]} r={[0, 0, -Math.PI / 2]} m={mat("#2A2C33", { rough: 0.5 })} seg={10} />
  </group>
);

/** Armario de arquivo: e o que diz "reparticao" sem precisar de brasao nenhum. */
export const Arquivo: React.FC<{ p: V3; giro?: number; n?: number }> = ({ p, giro = 0, n = 4 }) => {
  const c = mat("#4E535C", { rough: 0.62, metal: 0.25 });
  const puxa = mat(COR_D.metal, { rough: 0.45, metal: 0.5 });
  const alt = 0.33 * n + 0.06;
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Caixa s={[0.47, alt, 0.62]} p={[0, alt / 2, 0]} m={c} canto={0.008} />
      {Array.from({ length: n }).map((_, i) => (
        <group key={i}>
          <Caixa s={[0.44, 0.305, 0.012]} p={[0, 0.05 + 0.33 * i + 0.1525, 0.311]} m={c} canto={0.004} />
          <Caixa s={[0.13, 0.016, 0.02]} p={[0, 0.05 + 0.33 * i + 0.16, 0.322]} m={puxa} canto={0.004} />
        </group>
      ))}
    </group>
  );
};

export const CadeiraDeleg: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => {
  const est = mat("#24262C", { rough: 0.8 });
  const met = mat(COR_D.metal, { rough: 0.5, metal: 0.4 });
  const A = QUARTO.assento;
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Caixa s={[0.45, 0.07, 0.45]} p={[0, A, 0]} m={est} canto={0.02} />
      <Caixa s={[0.43, 0.48, 0.06]} p={[0, A + 0.27, -0.20]} r={[-0.11, 0, 0]} m={est} canto={0.02} />
      <Cil r1={0.03} h={A - 0.06} p={[0, (A - 0.06) / 2 + 0.03, 0]} m={met} seg={12} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i}>
            <Caixa s={[0.022, 0.022, 0.26]} canto={0.006} m={met}
              p={[Math.sin(a) * 0.13, 0.035, Math.cos(a) * 0.13]} r={[0, a, 0]} />
            <Cil r1={0.024} h={0.016} p={[Math.sin(a) * 0.26, 0.024, Math.cos(a) * 0.26]}
              r={[Math.PI / 2, 0, 0]} m={est} seg={10} />
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- luz
/**
 * Calha fluorescente do teto: a luminaria precisa estar NO QUADRO em algum plano,
 * senao a luz fria de cima le como luz de estudio numa delegacia.
 */
export const Calha: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Caixa s={[1.25, 0.06, 0.22]} p={[0, 0, 0]} m={mat("#4A4E57", { rough: 0.6, metal: 0.3 })} canto={0.01} />
    <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}
      geometry={geo("tubo", () => new THREE.PlaneGeometry(1.16, 0.15))}>
      <meshBasicMaterial color={COR_D.fria} toneMapped={false} />
    </mesh>
  </group>
);

/**
 * Teto frio + contorno da janela. A luminaria de mesa entra separada (quarto/Luminaria)
 * e e ela quem lanca a unica sombra da cena: mais de um caster, em render por software,
 * custa uma passada inteira de cena por luz.
 */
export const LuzDelegacia: React.FC<{ forca?: number }> = ({ forca = 1 }) => (
  <>
    <hemisphereLight args={["#39445E", "#171412", 0.26 * forca]} />
    <ambientLight intensity={0.05 * forca} color="#4A5470" />
    {/* fluorescente do teto: fria, fraca, vinda de cima e um pouco atras */}
    <pointLight position={[0, SALA.teto - 0.16, 0.25]} intensity={11 * forca} decay={2} color={COR_D.fria} />
    {/* contorno: da janela para dentro, rasante. E o que separa silhueta de parede. */}
    <spotLight position={[0.55, 1.55, SALA.frente - 0.25]} angle={1.15} penumbra={0.92}
      target-position={[-0.2, 0.95, 0.2]} intensity={17 * forca} decay={2} color="#CFE0FF" />
  </>
);

// ---------------------------------------------------------------- figura de pe
/**
 * Quem esta de pe, visto SEMPRE de costas ou de lado. Sem rosto, de proposito.
 * Contraposto: o peso cai num pe so, o quadril desloca para esse lado e os ombros
 * rolam no sentido CONTRARIO ao da pelve. Par espelhado perfeito le como manequim.
 */
export const EmPe: React.FC<{ p: V3; t: number; giro?: number; semente?: number; lado?: 1 | -1 }> = ({
  p, t, giro = 0, semente = 3, lado = 1,
}) => {
  const PELE = mat("#C9A68A", { rough: 0.72 });
  const CAMISA = mat("#2D3038", { rough: 0.88 });
  const CALCA = mat("#1A1B21", { rough: 0.9 });
  const CABELO = mat("#17181C", { rough: 0.93 });
  const SAPATO = mat("#23252B", { rough: 0.5 });

  const QUADRIL = 0.95, OMBRO = 0.545, BRACO = 0.30, ANTE = 0.28;
  // oscilacao postural de quem esta de pe: 0,16 Hz no eixo da frente, 0,11 Hz no lado
  const osx = Math.sin(t * 0.691 + semente * 1.7) * 0.005;
  const osz = Math.sin(t * 1.005 + semente) * 0.009;
  const resp = Math.sin(t * 1.57 + semente) * 0.006;
  const cab = Math.sin(t * 0.43 + semente * 2.1) * 0.05 + Math.sin(t * 1.31 + semente) * 0.015;

  const ombroY = QUADRIL + OMBRO;
  return (
    <group position={[p[0] + osx, p[1], p[2] + osz]} rotation={[0, giro, 0]}>
      {/* pernas: a de apoio reta, a outra relaxada e um pouco atras */}
      <group position={[lado * 0.085, QUADRIL, 0]}>
        <Cil r1={0.098} r2={0.072} h={0.45} p={[0, -0.225, 0]} m={CALCA} seg={14} />
        <Cil r1={0.068} r2={0.052} h={0.45} p={[0, -0.675, 0.004]} m={CALCA} seg={12} />
        <Caixa s={[0.095, 0.05, 0.27]} p={[0, -0.915, 0.045]} r={[0, lado * 0.12, 0]} m={SAPATO} canto={0.018} />
      </group>
      <group position={[-lado * 0.085, QUADRIL - 0.012, -0.03]} rotation={[0.06, -lado * 0.18, 0]}>
        <Cil r1={0.096} r2={0.070} h={0.45} p={[0, -0.225, 0]} m={CALCA} seg={14} />
        <Cil r1={0.066} r2={0.050} h={0.45} p={[0, -0.672, -0.012]} m={CALCA} seg={12} />
        <Caixa s={[0.095, 0.05, 0.27]} p={[0, -0.905, 0.02]} r={[0, -lado * 0.28, 0]} m={SAPATO} canto={0.018} />
      </group>
      {/* tronco: pelve e ombros rolando em sentidos OPOSTOS */}
      <group position={[lado * 0.05, QUADRIL, 0]} rotation={[0, 0, -lado * 0.09]}>
        <Cil r1={0.168} r2={0.140} h={0.50} p={[0, 0.25 + resp, 0]} m={CAMISA} seg={16} />
        <Caixa s={[0.30, 0.035, 0.20]} p={[0, 0.02, 0]} m={mat("#1E2026", { rough: 0.5 })} canto={0.008} />
      </group>
      {/* bracos: um ao lado do corpo, o outro dobrado segurando a pasta */}
      {[1, -1].map((l) => {
        const S: V3 = [l * 0.175 + lado * 0.05, ombroY - 0.02, 0.01];
        const H: V3 = l === lado
          ? [l * 0.21 + lado * 0.05, QUADRIL + 0.10, 0.03]
          : [l * 0.10 + lado * 0.05, QUADRIL + 0.18, 0.21];
        const d: V3 = [H[0] - S[0], H[1] - S[1], H[2] - S[2]];
        const L = Math.min(Math.hypot(...d), BRACO + ANTE - 1e-4);
        const a = Math.acos(Math.min(1, (BRACO * BRACO + L * L - ANTE * ANTE) / (2 * BRACO * L)));
        const u: V3 = [d[0] / L, d[1] / L, d[2] / L];
        const nv: V3 = [-u[1] * l, u[0] * l, 0.45];
        const m = Math.hypot(...nv);
        const E: V3 = [
          S[0] + (u[0] * Math.cos(a) + (nv[0] / m) * Math.sin(a)) * BRACO,
          S[1] + (u[1] * Math.cos(a) + (nv[1] / m) * Math.sin(a)) * BRACO,
          S[2] + (u[2] * Math.cos(a) + (nv[2] / m) * Math.sin(a)) * BRACO,
        ];
        return (
          <group key={l}>
            <mesh position={S} material={CAMISA} geometry={geo("omb", () => new THREE.SphereGeometry(0.058, 12, 10))} />
            <Osso a={S} b={E} r1={0.052} r2={0.040} m={CAMISA} />
            <mesh position={E} material={CAMISA} geometry={geo("cot", () => new THREE.SphereGeometry(0.042, 12, 10))} />
            <Osso a={E} b={H} r1={0.040} r2={0.031} m={CAMISA} />
            <mesh position={H} material={PELE} scale={[0.85, 0.66, 1.15]}
              geometry={geo("mao", () => new THREE.SphereGeometry(0.047, 12, 10))} />
          </group>
        );
      })}
      {/* pescoco e cabeca: sem rosto. A guinada da cabeca e o que da vida a figura. */}
      <Cil r1={0.050} h={0.085} p={[lado * 0.05, ombroY + 0.055, 0.012]} m={PELE} seg={12} />
      <group position={[lado * 0.05, ombroY + 0.205, 0.02]} rotation={[0.05, cab, -lado * 0.03]}>
        <mesh material={PELE} scale={[1, 1.12, 1.04]}
          geometry={geo("cab", () => new THREE.SphereGeometry(0.108, 20, 16))} />
        <mesh position={[0, 0.022, -0.012]} material={CABELO} scale={[1.035, 1.045, 1.035]}
          geometry={geo("cbl", () => new THREE.SphereGeometry(0.108, 20, 16, 0, Math.PI * 2, 0, 1.28))} />
        {[-1, 1].map((l) => (
          <mesh key={l} position={[l * 0.106, -0.006, -0.004]} material={PELE} scale={[0.45, 1, 0.75]}
            geometry={geo("or", () => new THREE.SphereGeometry(0.031, 10, 8))} />
        ))}
      </group>
    </group>
  );
};

/** Capsula entre dois pontos: serve braco e perna sem precisar de matriz. */
const Osso: React.FC<{ a: V3; b: V3; r1: number; r2: number; m: THREE.Material }> = ({ a, b, r1, r2, m }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(...d) || 1e-5;
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(d[0] / L, d[1] / L, d[2] / L));
  const e = new THREE.Euler().setFromQuaternion(q);
  return <Cil r1={r1} r2={r2} h={L} p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]}
    r={[e.x, e.y, e.z]} m={m} seg={12} />;
};

// ---------------------------------------------------------------- o que diz "delegacia"
/**
 * Sem isto a sala le como escritorio de casa. O que diz reparticao publica nao e o
 * movel, e o AVISO NA PAREDE: a placa do setor e o mural de papel afixado. Os dois
 * ficam na parede da janela, que e a unica que aparece nos planos abertos.
 */
export const Mural: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => {
  const cortica = mat("#8A6B42", { rough: 0.95 });
  const moldura = mat("#3A3026", { rough: 0.8 });
  const h = (n: number) => { const x = Math.sin(n * 77.3 + 11.1) * 4371.31; return x - Math.floor(x); };
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Caixa s={[0.92, 0.66, 0.022]} m={moldura} canto={0.006} />
      <Caixa s={[0.86, 0.60, 0.012]} p={[0, 0, 0.010]} m={cortica} canto={0.002} />
      {Array.from({ length: 9 }).map((_, i) => (
        <Caixa key={i} canto={0.002} m={mat(h(i + 50) > 0.7 ? "#C9C2AE" : "#DCD6C6", { rough: 0.92 })}
          s={[0.13 + h(i) * 0.05, 0.17 + h(i + 9) * 0.05, 0.003]}
          p={[-0.33 + (i % 4) * 0.22, 0.20 - Math.floor(i / 4) * 0.21, 0.018]}
          r={[0, 0, (h(i + 20) - 0.5) * 0.14]} />
      ))}
    </group>
  );
};

/** Placa de setor, parafusada na parede. Texto generico: nenhuma unidade real. */
export const PlacaSetor: React.FC<{ p: V3; giro?: number }> = ({ p, giro = 0 }) => (
  <group position={p} rotation={[0, giro, 0]}>
    <Caixa s={[1.02, 0.25, 0.022]} m={mat("#1E2128", { rough: 0.55 })} canto={0.006} />
    <Placa texto="DELEGACIA DE POLICIA" w={0.96} h={0.20} p={[0, 0, 0.013]}
      bg="#1E2128" cor="#D8DEE9" px={112} brilho={0.12} />
    <Caixa s={[0.98, 0.028, 0.012]} p={[0, -0.145, 0.004]} m={mat("#8E949E", { rough: 0.45, metal: 0.4 })} canto={0.004} />
  </group>
);
