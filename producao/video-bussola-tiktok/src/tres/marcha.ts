/**
 * Modelo de marcha humana: a figura anda e corre a partir da VELOCIDADE, nao de
 * um seno decorativo.
 *
 * O defeito que isto corrige se chama footskate: o pe desliza no chao porque a
 * perna balanca numa cadencia fixa que nao tem relacao com o quanto o corpo
 * anda. Era o caso aqui - 1,15 ciclos por segundo em cenas de 0,74 a 3,50 m/s,
 * quase cinco vezes de diferenca. E a razao numero um pela qual figura em 3D
 * "anda igual robo".
 *
 * A correcao e inverter a dependencia: a cadencia e o comprimento do passo saem
 * da velocidade, e durante o apoio o pe recua em relacao ao quadril exatamente a
 * velocidade do corpo - ou seja, fica PARADO no mundo. Dai o nome foot locking.
 *
 * Numeros de laboratorio de marcha, nao de olho. Estatura de referencia ~1,75,
 * e a figura tem 1,72, entao os valores entram sem reescala.
 *
 * CAMINHADA (Shemmell/Murtagh e meta-analise de marcha):
 *   cadencia  101 passos/min a 1,00 m/s | 118 a 1,32 | 141 a 1,87
 *   passo     0,59 m a 1,00 | 0,67 a 1,32 | 0,79 a 1,87
 *   apoio     62,7% do ciclo a 1,00 | 60,7% a 1,32 | 58,5% a 1,87
 *
 * CORRIDA (Fukuchi et al. 2017; Patoz et al. 2019/2020; Heiderscheit et al. 2011):
 *   passada   1,35 Hz a 2,5 m/s | 1,43 a 3,5 | 1,53 a 4,5
 *   passada   1,86 m a 2,5 | 2,46 a 3,5 | 2,96 a 4,5
 *   apoio     ~30% da passada a 3,33 m/s, caindo ~4 pontos por m/s
 *   oscilacao vertical do centro de massa 8,7 cm a 2,9 m/s
 *   tronco    7,3 +- 3,6 graus a 3,4 m/s
 *
 * O que NAO tem numero publicado, e aqui e escolha minha, nao fato: o atraso do
 * cabelo (overlapping action), a duracao da antecipacao e a da transicao entre
 * poses. A conferencia adversarial do levantamento marcou os tres como lacuna.
 */

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));

export type Marcha = {
  anda: boolean;
  /** duracao de um ciclo completo (passada, as duas pernas), em segundos */
  T: number;
  /** comprimento do passo, em unidades de cena */
  passo: number;
  /** fracao do ciclo em que UMA perna fica apoiada */
  D: number;
  /** excursao do pe em relacao ao quadril durante o apoio = v * D * T */
  E: number;
  /** quanto de E fica a frente do quadril no instante do contato */
  frente: number;
  /** oscilacao vertical do quadril, de pico a pico */
  osc: number;
  /** inclinacao do tronco para a frente, em radianos */
  inclina: number;
};

export const marcha = (v: number): Marcha => {
  const vel = Math.max(0, v);
  // A transicao entre andar e correr, em gente, fica perto de 2,0 a 2,3 m/s.
  const anda = vel < 2.2;

  if (anda) {
    // passos por minuto: 101 a 1,00 e 141 a 1,87 -> ~46 por m/s
    const passosMin = Math.max(70, 101 + 46 * (vel - 1.0));
    const fPasso = passosMin / 60;
    const T = 2 / fPasso;
    const passo = fPasso > 0 ? vel / fPasso : 0;
    // apoio por perna: 62,7% a 1,00 m/s, 58,5% a 1,87
    const D = Math.max(0.52, 0.627 - 0.048 * (vel - 1.0) / 0.87);
    const E = vel * D * T;
    return {
      anda: true,
      T,
      passo,
      D,
      E,
      frente: 0.5, // andando o pe pousa tao a frente quanto sai atras
      osc: 0.045,
      inclina: (Math.min(3, vel * 2.2) * Math.PI) / 180,
    };
  }

  // passada por segundo: 1,35 a 2,5 m/s e 1,53 a 4,5 -> ~0,09 por m/s
  const fPassada = 1.35 + 0.09 * (vel - 2.5);
  const T = 1 / fPassada;
  const passo = vel / (2 * fPassada);
  // apoio por perna cai ~4 pontos por m/s, ancorado em 30% a 3,33 m/s
  const D = Math.max(0.18, Math.min(0.34, 0.30 - 0.04 * (vel - 3.33)));
  const E = vel * D * T;
  return {
    anda: false,
    T,
    passo,
    D,
    E,
    // correndo o pe pousa quase sob o corpo e sai bem atras
    frente: 0.35,
    osc: lerp(0.07, 0.095, (vel - 2.2) / 2.3),
    inclina: (Math.min(9, vel * 2.2) * Math.PI) / 180,
  };
};

/**
 * Onde o pe de UMA perna esta, em relacao ao quadril, na fase f do ciclo.
 * Devolve z (frente positiva) e y (sempre <= 0, medido do quadril para baixo),
 * mais quanto o tornozelo esta dobrado.
 *
 * No apoio o z cai LINEARMENTE, na velocidade do corpo: e isso que prende o pe
 * no chao. No balanco ele volta a frente, subindo e descendo.
 */
export const pePorFase = (m: Marcha, f: number, alturaChao: number) => {
  const fase = ((f % 1) + 1) % 1;
  const zIni = +m.E * m.frente;
  const zFim = -m.E * (1 - m.frente);

  if (fase < m.D) {
    const t = fase / m.D;
    // tornozelo: pousa com a ponta levantada, fica plano, sai empurrando
    const grau =
      t < 0.12 ? lerp(8, 0, t / 0.12) : t < 0.72 ? 0 : lerp(0, -24, (t - 0.72) / 0.28);
    return { z: zIni + (zFim - zIni) * t, y: alturaChao, tornozelo: (grau * Math.PI) / 180, apoio: 1 };
  }

  const t = (fase - m.D) / (1 - m.D);
  // uma curva suave em S leva o pe de tras para a frente sem solavanco
  const s = t * t * (3 - 2 * t);
  const alturaMax = m.anda ? 0.1 : 0.2;
  const sobe = Math.sin(Math.PI * t) ** 0.8;
  // o pe recolhe (ponta para baixo) logo que sai e levanta a ponta para pousar
  const grau = t < 0.5 ? lerp(-24, 2, t / 0.5) : lerp(2, 8, (t - 0.5) / 0.5);
  return {
    z: zFim + (zIni - zFim) * s,
    y: alturaChao + alturaMax * sobe,
    tornozelo: (grau * Math.PI) / 180,
    apoio: 0,
  };
};

/**
 * IK de duas juntas pela lei dos cossenos.
 *
 * Quadril na origem. O alvo vem em (z para a frente, y para baixo, negativo).
 * Devolve o giro da coxa e o do joelho, no eixo X, para um grafo em que cada
 * osso e um group aninhado - que e como a figura ja esta montada.
 *
 * Os dois clamps nao sao detalhe: sem o de acos, uma distancia fora de alcance
 * devolve NaN e a perna some do quadro; sem o de distancia, a perna estica alem
 * do osso e o joelho inverte.
 */
export const ik2 = (L1: number, L2: number, z: number, y: number) => {
  const eps = 1e-3 * (L1 + L2);
  const bruto = Math.hypot(z, y);
  const d = Math.min(Math.max(bruto, Math.abs(L1 - L2) + eps), L1 + L2 - eps);
  const phi = Math.atan2(z, -y); // 0 = reto para baixo, positivo = para a frente
  const cl = (x: number) => Math.min(1, Math.max(-1, x));
  const alfa = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
  const gama = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)));
  return { coxa: -(phi + alfa), joelho: Math.PI - gama, esticou: bruto > L1 + L2 - eps };
};

/** Altura do quadril que o passo permite, sem a perna ter de esticar alem do osso. */
export const alturaQuadril = (m: Marcha, L: number, alturaChao: number) => {
  const maxZ = Math.max(m.E * m.frente, m.E * (1 - m.frente));
  const vertical = Math.sqrt(Math.max(0.04, (L * 0.985) ** 2 - maxZ * maxZ));
  return alturaChao + vertical;
};
