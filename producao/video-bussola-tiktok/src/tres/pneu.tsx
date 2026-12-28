// Kit 3D do pneu, para o Reel da borracharia Pai e Filhos (Crixas-GO).
//
// O ponto do video: a LATERAL do pneu nao tem cinta de aco, por isso ela flexiona a cada
// volta da roda -- e e por isso que o conserto dela precisa de um manchao com lona, nao de
// um remendo colado. Logo a geometria tem de deixar ver POR DENTRO.
//
// Como e feito: o corte transversal e um contorno FECHADO (pele externa + pele interna) no
// plano (raio, altura). LatheGeometry revolve isso em torno do eixo Y, dando um pneu solido
// de verdade. Com phiLength < 2*PI ele abre uma fatia, e TampaCorte fecha as duas pontas com
// a propria secao, que e onde o espectador ve as camadas.
//
// Medidas de um 265/55 R20 (Ford Ranger), escala 1 unidade = 200 mm:
//   aro 20"  -> raio 1.27   |  flanco 146 mm -> raio externo 2.00  |  largura 265 mm -> meia 0.62
//
// Paleta: verde e vermelho da logo Pai e Filhos. Nao e a paleta do perfil de concursos.
import React from "react";
import { Shape, Vector2 } from "three";

export const COR_OFICINA = {
  verde: "#12A04A", verdeEsc: "#0A6B31",
  vermelho: "#D32027", vermelhoEsc: "#8E1016",
  borracha: "#24242B", borrachaClara: "#34343E",
  aco: "#C2C7D0", lona: "#D8A93F", liner: "#45454F",
  fundo: "#0B0B0D", branco: "#F2F2F4",
};

/** Contorno FECHADO da secao: pele externa do talao esquerdo, por cima da banda,
 *  ate o talao direito; depois a pele interna de volta. */
export const SECAO: [number, number][] = [
  // --- externo: talao esq -> flanco -> ombro -> banda -> ombro -> flanco -> talao dir
  [1.27, -0.40], [1.34, -0.56], [1.50, -0.62], [1.70, -0.60], [1.86, -0.56],
  [1.96, -0.52], [2.00, -0.44], [2.00, 0.44], [1.96, 0.52], [1.86, 0.56],
  [1.70, 0.60], [1.50, 0.62], [1.34, 0.56], [1.27, 0.40],
  // --- interno: volta por dentro, dando espessura (banda grossa, flanco fino)
  [1.31, 0.36], [1.37, 0.50], [1.51, 0.56], [1.70, 0.54], [1.85, 0.50],
  [1.92, 0.46], [1.91, 0.40], [1.91, -0.40], [1.92, -0.46], [1.85, -0.50],
  [1.70, -0.54], [1.51, -0.56], [1.37, -0.50], [1.31, -0.36],
];

/** Caminho da lona da carcaca: passa no MEIO da espessura e vai de talao a talao,
 *  inclusive pelo flanco. E esse trajeto que o video precisa mostrar. */
export const CARCACA: [number, number][] = [
  [1.29, -0.38], [1.355, -0.53], [1.505, -0.59], [1.70, -0.57], [1.855, -0.53],
  [1.94, -0.49], [1.955, -0.42], [1.955, 0.42], [1.94, 0.49], [1.855, 0.53],
  [1.70, 0.57], [1.505, 0.59], [1.355, 0.53], [1.29, 0.38],
];

const v2 = (p: [number, number][]) => p.map(([x, y]) => new Vector2(x, y));

type LatheProps = {
  pontos: [number, number][]; cor: string; corte?: number; giro?: number;
  emissiva?: string; intensidade?: number; rugosidade?: number; metal?: number;
};

/** Camada revolvida. `corte` em radianos: 2*PI = pneu inteiro; menor = fatia aberta. */
export const Camada: React.FC<LatheProps> = ({
  pontos, cor, corte = Math.PI * 2, giro = 0, emissiva, intensidade = 0,
  rugosidade = 0.82, metal = 0.05,
}) => (
  <mesh rotation={[0, giro, 0]} castShadow receiveShadow>
    <latheGeometry args={[v2(pontos), 180, 0, corte]} />
    <meshStandardMaterial color={cor} roughness={rugosidade} metalness={metal}
      emissive={emissiva ?? "#000000"} emissiveIntensity={intensidade} side={2} />
  </mesh>
);

/** Fecha a ponta da fatia com a propria secao: e aqui que as camadas aparecem. */
export const TampaCorte: React.FC<{ angulo: number; cor?: string }> = ({
  angulo, cor = COR_OFICINA.borrachaClara,
}) => {
  const forma = React.useMemo(() => {
    const s = new Shape();
    SECAO.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  }, []);
  // No LatheGeometry do three.js o perfil em phi=0 fica no plano YZ (x = p.x*sin, z = p.x*cos),
  // e nao no XY. A tampa, que nasce no XY, precisa entao girar -PI/2 alem do angulo da fatia.
  return (
    <mesh rotation={[0, angulo - Math.PI / 2, 0]}>
      <shapeGeometry args={[forma]} />
      <meshStandardMaterial color={cor} roughness={0.75} side={2} />
    </mesh>
  );
};

/** Cintas de aco: SO sob a banda de rodagem. A ausencia delas no flanco e o assunto do video.
 *  Feitas com o MESMO revolve do pneu: o torusGeometry comeca o arco em +X e o lathe em +Z,
 *  entao um torus com o mesmo angulo furaria a borracha em vez de acompanhar o corte. */
const anel = (r: number, y: number, esp: number): [number, number][] => [
  [r - esp, y - esp], [r + esp, y - esp], [r + esp, y + esp], [r - esp, y + esp],
];

export const CintasAco: React.FC<{ corte?: number; intensidade?: number }> = ({
  corte = Math.PI * 2, intensidade = 0.3,
}) => (
  <>
    {[-0.24, 0, 0.24].map((y, i) => (
      <Camada key={i} pontos={anel(1.945, y, 0.018)} cor={COR_OFICINA.aco} corte={corte}
        metal={0.92} rugosidade={0.22} emissiva={COR_OFICINA.aco} intensidade={intensidade} />
    ))}
  </>
);

/** Talao: o anel de aco que prende o pneu no aro. */
export const Taloes: React.FC<{ corte?: number }> = ({ corte = Math.PI * 2 }) => (
  <>
    {[-0.40, 0.40].map((y, i) => (
      <Camada key={i} pontos={anel(1.305, y, 0.045)} cor={COR_OFICINA.aco} corte={corte}
        metal={0.9} rugosidade={0.3} />
    ))}
  </>
);

/** Camadas desenhadas SOBRE a face do corte. Sem isto a secao e um bloco liso:
 *  e aqui que o espectador ve que a cinta de aco existe na banda e NAO existe no flanco. */
export const SecaoDidatica: React.FC<{ angulo?: number; recuo?: number }> = ({
  angulo = 0, recuo = 0.012,
}) => {
  // Fita do cordonel: o deslocamento tem de ser PERPENDICULAR ao caminho em cada ponto.
  // Deslocar so em y faria a fita virar um bloco no trecho da banda, onde o caminho corre em y.
  const faixaCarcaca = React.useMemo(() => {
    const e = 0.015;
    const normais = CARCACA.map(([x, y], i) => {
      const [ax, ay] = CARCACA[Math.max(0, i - 1)];
      const [bx, by] = CARCACA[Math.min(CARCACA.length - 1, i + 1)];
      const tx = bx - ax, ty = by - ay;
      const n = Math.hypot(tx, ty) || 1;
      return [-ty / n, tx / n] as [number, number];   // perpendicular ao tangente
    });
    const s = new Shape();
    CARCACA.forEach(([x, y], i) => {
      const [nx, ny] = normais[i];
      const px = x + nx * e, py = y + ny * e;
      i ? s.lineTo(px, py) : s.moveTo(px, py);
    });
    for (let i = CARCACA.length - 1; i >= 0; i--) {
      const [x, y] = CARCACA[i]; const [nx, ny] = normais[i];
      s.lineTo(x - nx * e, y - ny * e);
    }
    s.closePath(); return s;
  }, []);
  const ret = (cx: number, cy: number, w: number, h: number) => {
    const s = new Shape();
    s.moveTo(cx - w, cy - h); s.lineTo(cx + w, cy - h);
    s.lineTo(cx + w, cy + h); s.lineTo(cx - w, cy + h); s.closePath(); return s;
  };
  const mat = (cor: string, int = 0) => (
    <meshStandardMaterial color={cor} roughness={0.4} metalness={int ? 0.85 : 0.1}
      emissive={int ? cor : "#000000"} emissiveIntensity={int} side={2} />
  );
  return (
    <group rotation={[0, angulo - Math.PI / 2, 0]} position={[0, 0, recuo]}>
      <mesh><shapeGeometry args={[faixaCarcaca]} />{mat(COR_OFICINA.lona)}</mesh>
      {[-0.24, 0, 0.24].map((y, i) => (
        <mesh key={i}><shapeGeometry args={[ret(1.945, y, 0.030, 0.019)]} />
          {mat(COR_OFICINA.aco, 0.5)}</mesh>
      ))}
      {[-0.40, 0.40].map((y, i) => (
        <mesh key={i}><shapeGeometry args={[ret(1.305, y, 0.048, 0.048)]} />
          {mat(COR_OFICINA.aco, 0.25)}</mesh>
      ))}
    </group>
  );
};
