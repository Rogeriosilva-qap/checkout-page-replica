// Kit 3D "concurseiro": pessoa low-poly sentada ao computador, mesa, monitor e cadeira.
//
// Nasceu para o Reel do meme do vigia. O repositorio nao tinha nenhuma figura humana: as
// figuras amarelas que aparecem no video da Policia Municipal sao emoji Unicode em camada
// 2D sobre o canvas, nao 3D. Entao aqui o corpo e montado com os mesmos primitivos das
// outras cenas (Caixa, Cil, esfera) e com o material procedural `mat()`, para o grao e a
// luz baterem igual ao resto.
//
// Orientacao: a pessoa olha para +Z. O monitor fica em z=+1,05 com a tela virada para ela,
// ou seja, a tela aponta para -Z. Logo:
//   - camera em +Z ve o ROSTO (e as costas do monitor embaixo);
//   - camera em -Z ve a NUCA e a TELA, que e o plano sobre o ombro.
// Errar isso foi o defeito que mais voltou nas cenas 3D anteriores, entao fica escrito.
import React from "react";
import * as THREE from "three";
import { Caixa, Cil, mat } from "./maquete";

type V3 = [number, number, number];

export const COR_MESA = {
  tampo: "#2A2C35",
  pe: "#1A1B21",
  pele: "#C98B63",
  camisa: "#2E3550",
  cabelo: "#17181D",
  olho: "#F6F6F8",
  pupila: "#15161B",
  monitor: "#15161B",
  teclado: "#1E1F26",
};

/** Rosto. `susto` vai de 0 (neutro) a 1 (olho arregalado, sobrancelha alta, boca aberta). */
const R_CABECA = 0.42;
const Rosto: React.FC<{ susto: number }> = ({ susto }) => {
  const zf = 0.305;                                     // plano do rosto
  const raioAli = Math.sqrt(R_CABECA * R_CABECA - zf * zf); // ~0,289: limite lateral
  const dx = raioAli * 0.46;                            // olhos bem dentro do limite
  // O olho neutro precisa ser grande o bastante para LER a 1080 de largura num plano
  // medio; pequeno demais, o rosto sai sem olho nenhum. A pupila encolhe pouco: se
  // encolher muito, o olho vira uma bola branca sem direcao.
  const olho = 0.082 + 0.028 * susto;
  const pupila = 0.040 - 0.009 * susto;
  const cSobr = 0.235 + 0.055 * susto;
  const boca = 0.040 + 0.055 * susto;
  return (
    <group position={[0, 0.02, 0]}>
      {[-dx, dx].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.05, zf]}>
            <sphereGeometry args={[olho, 18, 14]} />
            <meshStandardMaterial color={COR_MESA.olho} roughness={0.28} />
          </mesh>
          <mesh position={[x, 0.05, zf + olho * 0.6]}>
            <sphereGeometry args={[pupila, 14, 12]} />
            <meshStandardMaterial color={COR_MESA.pupila} roughness={0.2} />
          </mesh>
          <Caixa s={[0.125, 0.028, 0.03]} p={[x, cSobr, zf - 0.01]}
            r={[0, 0, (x < 0 ? 1 : -1) * 0.2 * susto]} m={mat(COR_MESA.cabelo, { rough: 0.9 })} canto={0.011} />
        </group>
      ))}
      <mesh position={[0, -0.155, zf - 0.02]} scale={[0.92, 0.45 + 1.7 * susto, 0.6]}>
        <sphereGeometry args={[boca, 16, 12]} />
        <meshStandardMaterial color="#2B1013" roughness={0.9} />
      </mesh>
    </group>
  );
};

/** Pessoa sentada, de frente para +Z. `digita` anima as maos no teclado. */
export const Pessoa: React.FC<{ p?: V3; susto?: number; digita?: number; incl?: number; giroCabeca?: number }> = ({
  p = [0, 0, 0], susto = 0, digita = 0, incl = 0, giroCabeca = 0,
}) => {
  const pele = mat(COR_MESA.pele, { rough: 0.86 });
  const camisa = mat(COR_MESA.camisa, { rough: 0.95 });
  const cabelo = mat(COR_MESA.cabelo, { rough: 0.95 });
  // a cabeca recua um pouco quando a pessoa se assusta: o corpo foge do monitor
  const recuo = -0.16 * susto;
  return (
    <group position={p} rotation={[0, 0, 0]}>
      {/* tronco */}
      <Caixa s={[0.95, 1.02, 0.58]} p={[0, 0.78, recuo * 0.5]} r={[incl, 0, 0]} m={camisa} canto={0.17} />
      {/* ombros */}
      <Cil r1={0.17} h={0.95} p={[0, 1.22, recuo * 0.5]} r={[0, 0, Math.PI / 2]} m={camisa} seg={14} />
      {/* pescoco */}
      <Cil r1={0.13} h={0.22} p={[0, 1.42, recuo * 0.6]} m={pele} seg={12} />
      {/* cabeca */}
      <group position={[0, 1.72, recuo]} rotation={[incl * 0.6, giroCabeca, 0]}>
        <mesh>
          <sphereGeometry args={[0.42, 24, 18]} />
          <meshStandardMaterial color={COR_MESA.pele} roughness={0.86} />
        </mesh>
        {/* cabelo: calota por cima, ligeiramente maior que o craneo */}
        <mesh position={[0, 0.06, -0.03]}>
          <sphereGeometry args={[0.435, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color={COR_MESA.cabelo} roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
        {/* orelhas */}
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, -0.02, 0]} scale={[0.5, 1, 0.7]}>
            <sphereGeometry args={[0.1, 12, 10]} />
            <meshStandardMaterial color={COR_MESA.pele} roughness={0.86} />
          </mesh>
        ))}
        <Rosto susto={susto} />
      </group>
      {/* Bracos: um unico segmento do ombro ate a mao, inclinado para a frente e para
          baixo. Em dois segmentos com angulos diferentes o braco lia como quebrado. */}
      {[-1, 1].map((lado, i) => {
        const ombro: V3 = [lado * 0.5, 1.2, recuo * 0.5];
        const sobe = Math.abs(Math.sin(digita + i * 1.7)) * 0.045;
        const mao: V3 = [lado * 0.34, 1.16 + sobe, 0.52];   // em cima do teclado
        const d: V3 = [mao[0] - ombro[0], mao[1] - ombro[1], mao[2] - ombro[2]];
        const comp = Math.hypot(d[0], d[1], d[2]);
        const meio: V3 = [(ombro[0] + mao[0]) / 2, (ombro[1] + mao[1]) / 2, (ombro[2] + mao[2]) / 2];
        // o cilindro nasce no eixo Y; giramos para ele apontar do ombro para a mao
        const rx = Math.atan2(Math.hypot(d[0], d[2]), d[1]);
        const ry = Math.atan2(d[0], d[2]);
        return (
          <group key={lado}>
            <group position={meio} rotation={[0, ry, 0]}>
              <group rotation={[rx, 0, 0]}>
                <Cil r1={0.125} r2={0.105} h={comp} m={camisa} seg={12} />
              </group>
            </group>
            <mesh position={mao}>
              <sphereGeometry args={[0.115, 14, 12]} />
              <meshStandardMaterial color={COR_MESA.pele} roughness={0.86} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Cadeira de escritorio, vista por tras da pessoa. */
export const Cadeira: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => {
  const m = mat("#1C1D23", { rough: 0.85 });
  return (
    <group position={p}>
      <Caixa s={[1.1, 0.14, 1.0]} p={[0, 0.5, -0.1]} m={m} canto={0.07} />
      <Caixa s={[1.08, 1.25, 0.16]} p={[0, 1.12, -0.58]} r={[-0.1, 0, 0]} m={m} canto={0.09} />
      <Cil r1={0.09} h={0.5} p={[0, 0.22, -0.1]} m={mat("#2A2C35", { metal: 0.5, rough: 0.4 })} seg={10} />
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2;
        return <Caixa key={k} s={[0.5, 0.07, 0.11]} p={[Math.sin(a) * 0.3, 0.05, -0.1 + Math.cos(a) * 0.3]}
          r={[0, -a, 0]} m={m} canto={0.03} />;
      })}
    </group>
  );
};

/**
 * Mesa com monitor e teclado. A TELA aponta para -Z (de frente para quem senta).
 * `tela` recebe o conteudo ja desenhado: passe um <Placa/> ou uma malha propria.
 */
export const Mesa: React.FC<{ p?: V3; tela?: React.ReactNode; brilhoTela?: string; xMonitor?: number }> = ({
  p = [0, 0, 0], tela, brilhoTela = "#1C2740", xMonitor = 0,
}) => {
  const tampo = mat(COR_MESA.tampo, { rough: 0.7 });
  const pe = mat(COR_MESA.pe, { rough: 0.8 });
  return (
    <group position={p}>
      <Caixa s={[3.4, 0.1, 1.45]} p={[0, 1.02, 0.85]} m={tampo} canto={0.035} />
      {[-1.5, 1.5].map((x) => (
        <Caixa key={x} s={[0.1, 1.0, 0.1]} p={[x, 0.5, 0.85]} m={pe} canto={0.03} />
      ))}
      {/* monitor: base, haste e caixa; a tela e filha e ja nasce virada para -Z */}
      {/* xMonitor desloca o monitor no tampo. Serve para tirar a cabeca de quem senta de
          cima do texto da tela: nas cenas de leitura o monitor vai para o lado, e a
          pessoa fica na beirada do quadro em vez de no meio da frase. */}
      <Cil r1={0.3} r2={0.34} h={0.05} p={[xMonitor, 1.09, 1.18]} m={mat("#23242C", { metal: 0.45, rough: 0.45 })} seg={20} />
      <Caixa s={[0.12, 0.5, 0.1]} p={[xMonitor, 1.33, 1.18]} m={mat("#23242C", { metal: 0.45, rough: 0.45 })} canto={0.03} />
      <group position={[xMonitor, 1.95, 1.14]}>
        <Caixa s={[2.3, 1.36, 0.1]} m={mat(COR_MESA.monitor, { rough: 0.6 })} canto={0.04} />
        {/* luz da tela batendo no rosto: so um ganho fraco, senao estoura */}
        <pointLight position={[0, 0, -0.9]} intensity={5.5} distance={4.6} color={brilhoTela} />
        {tela}
      </group>
      <Caixa s={[1.5, 0.06, 0.42]} p={[0, 1.1, 0.46]} r={[-0.04, 0, 0]} m={mat(COR_MESA.teclado, { rough: 0.8 })} canto={0.02} />
    </group>
  );
};
