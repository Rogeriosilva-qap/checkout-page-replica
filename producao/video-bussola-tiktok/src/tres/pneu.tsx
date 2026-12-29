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
// Medidas do pneu real do video, um 255/55 R20 (medida informada pela oficina),
// escala 1 unidade = 200 mm:
//   aro 20" -> raio 1.270 | flanco 140 mm -> raio externo 1.971 | largura 255 mm -> meia 0.637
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
  [1.270, -0.411], [1.337, -0.575], [1.491, -0.637], [1.683, -0.616], [1.837, -0.575],
  [1.933, -0.534], [1.971, -0.452], [1.971, 0.452], [1.933, 0.534], [1.837, 0.575],
  [1.683, 0.616], [1.491, 0.637], [1.337, 0.575], [1.270, 0.411],
  // --- interno: volta por dentro, dando espessura (banda grossa, flanco fino)
  [1.308, 0.370], [1.366, 0.514], [1.500, 0.575], [1.683, 0.555], [1.827, 0.514],
  [1.894, 0.473], [1.885, 0.411], [1.885, -0.411], [1.894, -0.473], [1.827, -0.514],
  [1.683, -0.555], [1.500, -0.575], [1.366, -0.514], [1.308, -0.370],
];

/** Caminho da lona da carcaca: passa no MEIO da espessura e vai de talao a talao,
 *  inclusive pelo flanco. E esse trajeto que o video precisa mostrar. */
export const CARCACA: [number, number][] = [
  [1.289, -0.390], [1.352, -0.545], [1.496, -0.606], [1.683, -0.586], [1.832, -0.545],
  [1.913, -0.503], [1.928, -0.432], [1.928, 0.432], [1.913, 0.503], [1.832, 0.545],
  [1.683, 0.586], [1.496, 0.606], [1.352, 0.545], [1.289, 0.390],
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
    {[-0.247, 0, 0.247].map((y, i) => (
      <Camada key={i} pontos={anel(1.918, y, 0.018)} cor={COR_OFICINA.aco} corte={corte}
        metal={0.92} rugosidade={0.22} emissiva={COR_OFICINA.aco} intensidade={intensidade} />
    ))}
  </>
);

/** Talao: o anel de aco que prende o pneu no aro. */
export const Taloes: React.FC<{ corte?: number }> = ({ corte = Math.PI * 2 }) => (
  <>
    {[-0.411, 0.411].map((y, i) => (
      <Camada key={i} pontos={anel(1.304, y, 0.046)} cor={COR_OFICINA.aco} corte={corte}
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
      {[-0.247, 0, 0.247].map((y, i) => (
        <mesh key={i}><shapeGeometry args={[ret(1.918, y, 0.030, 0.019)]} />
          {mat(COR_OFICINA.aco, 0.5)}</mesh>
      ))}
      {[-0.411, 0.411].map((y, i) => (
        <mesh key={i}><shapeGeometry args={[ret(1.304, y, 0.049, 0.049)]} />
          {mat(COR_OFICINA.aco, 0.25)}</mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- pneu rodando
// LatheGeometry revolve um perfil FIXO, entao nao serve para mostrar o pneu deformando:
// a lateral so achata onde o pneu toca o chao. Aqui a malha e construida a mao, anel por
// anel, para que a deformacao possa depender do angulo.
//
// Convencao: o perfil em phi=0 fica em +Z (igual ao lathe). Girando o grupo PI/2 em X,
// o +Z local vira "para baixo" no mundo -- ou seja, phi=0 e exatamente o ponto de contato.
import { BufferGeometry, Float32BufferAttribute } from "three";
import { mapaNormal, mapaRugosidade } from "./texturas";

/** Quanto um ponto do perfil pertence ao flanco (1) ou a banda (0). */
const flanco = (r: number, y: number) => {
  const naBanda = Math.max(0, Math.min(1, (r - 1.779) / 0.134));
  return (1 - naBanda) * Math.min(1, Math.abs(y) / 0.431);
};

/**
 * Malha do pneu com achatamento no contato.
 * @param carga 0 = sem peso; 1 = peso cheio (achata ~9% do raio no contato)
 * @param arco  meia-largura angular da area de contato, em radianos
 */
export const malhaPneuRodando = (carga: number, arco = 0.44, nTheta = 150): BufferGeometry => {
  const P = SECAO;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const R_ARO = 1.270, R_EXT = 1.971;

  for (let i = 0; i <= nTheta; i++) {
    const th = (i / nTheta) * Math.PI * 2;
    // distancia angular ate o contato (phi = 0), no intervalo -PI..PI
    const d = Math.abs(((th + Math.PI) % (Math.PI * 2)) - Math.PI);
    const p = Math.max(0, 1 - d / arco);
    const sq = p * p * (3 - 2 * p) * carga;          // suaviza a entrada e a saida do contato

    for (let j = 0; j < P.length; j++) {
      const [r0, y0] = P[j];
      // a banda afunda; o talao, preso no aro, nao sai do lugar
      const quanto = (r0 - R_ARO) / (R_EXT - R_ARO);
      const r = r0 - sq * 0.175 * Math.max(0, quanto);
      // o volume tem de ir para algum lugar: o flanco estufa para fora
      const y = y0 * (1 + sq * 0.30 * flanco(r0, y0));
      pos.push(r * Math.sin(th), y, r * Math.cos(th));
      // UV: u da a volta na circunferencia, v percorre o perfil. Sem isso o normal map e o
      // mapa de rugosidade nao tem onde ser amostrados e a textura simplesmente nao aparece.
      uv.push(i / nTheta, j / (P.length - 1));
    }
  }
  const n = P.length;
  for (let i = 0; i < nTheta; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n);
      const c = (i + 1) * n + j, d2 = (i + 1) * n + ((j + 1) % n);
      idx.push(a, c, b, b, c, d2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** Onde um ponto do flanco vai parar depois da deformacao: serve para grudar marcas e o
 *  manchao na superficie, de modo que eles dobrem junto com o pneu. */
export const pontoNoFlanco = (th: number, carga: number, arco = 0.44, r0 = 1.491, y0 = 0.637) => {
  const d = Math.abs(((th + Math.PI) % (Math.PI * 2)) - Math.PI);
  const p = Math.max(0, 1 - d / arco);
  const sq = p * p * (3 - 2 * p) * carga;
  const r = r0 - sq * 0.175 * ((r0 - 1.270) / 0.701);
  const y = y0 * (1 + sq * 0.30 * flanco(r0, y0));
  return [r * Math.sin(th), y, r * Math.cos(th)] as [number, number, number];
};

/** Roda de liga leve. Sem ela o pneu le como anel de borracha, nao como roda.
 *  O eixo do pneu ja e o Y, entao o cilindro do aro e o cubo NAO levam rotacao: girados,
 *  eles apontam para a camera e viram uma chapa clara atravessando a roda. Os raios ficam
 *  no plano XZ, com o comprimento em X e giro em torno de Y. */
/** Mapas do metal: a liga nao e espelho, e uma peca usada. Sem variacao de rugosidade o
 *  reflexo fica igual em toda a superficie, e e isso que faz metal parecer plastico. */
const MET = {
  normal: mapaNormal(256, 40, 0.9, 3, 53, 4, 4),
  rugo: mapaRugosidade(256, 9, 0.22, 0.52, 3, 71, 3, 3),
  escala: new Vector2(0.3, 0.3),
};

export const Roda: React.FC<{ raios?: number }> = ({ raios = 5 }) => (
  <group>
    {/* aro: eixo Y, igual ao do pneu */}
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[1.270, 1.270, 1.06, 48, 1, true]} />
      <meshStandardMaterial color="#70757E" metalness={0.85} roughness={0.34}
        normalMap={MET.normal} normalScale={MET.escala} roughnessMap={MET.rugo} />
    </mesh>
    {/* bordas do aro */}
    {[-0.50, 0.50].map((y) => (
      <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.14, 1.285, 48]} />
        <meshStandardMaterial color="#8C929C" metalness={0.88} roughness={0.28}
        normalMap={MET.normal} normalScale={MET.escala} roughnessMap={MET.rugo} side={2} />
      </mesh>
    ))}
    {/* raios no plano da roda */}
    {Array.from({ length: raios }, (_, k) => (
      <mesh key={k} position={[0, 0.30, 0]} rotation={[0, (k / raios) * Math.PI, 0]}>
        <boxGeometry args={[2.30, 0.07, 0.22]} />
        <meshStandardMaterial color="#848A95" metalness={0.86} roughness={0.3}
        normalMap={MET.normal} normalScale={MET.escala} roughnessMap={MET.rugo} />
      </mesh>
    ))}
    {/* cubo */}
    <mesh position={[0, 0.33, 0]}>
      <cylinderGeometry args={[0.30, 0.30, 0.12, 24]} />
      <meshStandardMaterial color="#5B606A" metalness={0.85} roughness={0.3}
        normalMap={MET.normal} normalScale={MET.escala} roughnessMap={MET.rugo} />
    </mesh>
  </group>
);
