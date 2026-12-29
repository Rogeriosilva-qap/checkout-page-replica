// Texturas procedurais para as cenas 3D: ruido, normal map e mapa de rugosidade.
//
// Por que proceduralmente e nao com arquivo de imagem: o bundle do Remotion roda no
// browser, sem acesso a disco, e carregar imagem exige ida a rede por frame. Gerar o
// pixel em codigo resolve os dois.
//
// REGRA QUE NAO PODE SER QUEBRADA: o ruido tem de ser DETERMINISTICO. O Remotion renderiza
// os frames em processos paralelos; se cada processo sortear um ruido diferente com
// Math.random, cada frame recebe uma textura diferente e o video PISCA. Por isso aqui o
// "aleatorio" vem de um hash inteiro da coordenada, que da sempre o mesmo valor.
import { DataTexture, RepeatWrapping, RGBAFormat, UnsignedByteType, LinearFilter,
  LinearMipmapLinearFilter } from "three";

/** Hash inteiro deterministico: mesma coordenada, mesmo valor, em qualquer processo. */
const hash = (x: number, y: number, semente: number) => {
  let h = (x * 374761393 + y * 668265263 + semente * 2246822519) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const suave = (t: number) => t * t * (3 - 2 * t);   // curva de Hermite

/** Ruido de valor numa grade, interpolado — a base de tudo que vem depois. */
const valor = (x: number, y: number, semente: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = suave(x - xi), yf = suave(y - yi);
  const a = hash(xi, yi, semente), b = hash(xi + 1, yi, semente);
  const c = hash(xi, yi + 1, semente), d = hash(xi + 1, yi + 1, semente);
  return (a * (1 - xf) + b * xf) * (1 - yf) + (c * (1 - xf) + d * xf) * yf;
};

/** Campo de altura: varias oitavas de ruido somadas, cada uma com o dobro da frequencia
 *  e metade da amplitude. E o que da a uma superficie grao grosso E grao fino ao mesmo
 *  tempo, que e como materiais reais se comportam. */
export const campoDeAltura = (lado: number, escala: number, oitavas = 4, semente = 1) => {
  const alt = new Float32Array(lado * lado);
  let min = Infinity, max = -Infinity;
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      let v = 0, amp = 1, freq = escala, soma = 0;
      for (let o = 0; o < oitavas; o++) {
        v += amp * valor((x / lado) * freq, (y / lado) * freq, semente + o * 97);
        soma += amp; amp *= 0.5; freq *= 2;
      }
      v /= soma;
      alt[y * lado + x] = v;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  const faixa = max - min || 1;
  for (let i = 0; i < alt.length; i++) alt[i] = (alt[i] - min) / faixa;  // normaliza 0..1
  return alt;
};

const pronta = (t: DataTexture, ru: number, rv: number) => {
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(ru, rv);
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
};

/** Normal map a partir do campo de altura. O three le a normal em espaco tangente com
 *  X em R, Y em G e Z em B, cada canal de -1..1 mapeado para 0..255. O vetor sai do
 *  gradiente da altura: quanto mais ingreme o degrau, mais a normal se inclina, e e essa
 *  inclinacao que faz a luz bater torto e a superficie parecer ter relevo sem ter
 *  geometria nenhuma a mais. */
export const mapaNormal = (lado: number, escala: number, forca = 2.5, oitavas = 4, semente = 1,
  ru = 1, rv = 1) => {
  const alt = campoDeAltura(lado, escala, oitavas, semente);
  const d = new Uint8Array(lado * lado * 4);
  const em = (x: number, y: number) => alt[((y + lado) % lado) * lado + ((x + lado) % lado)];
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const dx = (em(x + 1, y) - em(x - 1, y)) * forca;
      const dy = (em(x, y + 1) - em(x, y - 1)) * forca;
      const n = Math.hypot(-dx, -dy, 1);
      const i = (y * lado + x) * 4;
      d[i]     = Math.round(((-dx / n) * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round(((-dy / n) * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round(((1 / n) * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  return pronta(new DataTexture(d, lado, lado, RGBAFormat, UnsignedByteType), ru, rv);
};

/** Mapa de rugosidade. Num material de cor chapada o brilho e igual em toda a superficie,
 *  e e exatamente isso que faz a peca parecer plastico de brinquedo. Variar a rugosidade
 *  quebra o reflexo em manchas, que e o que o olho le como "usado", "sujo", "real". */
export const mapaRugosidade = (lado: number, escala: number, min = 0.55, max = 0.98,
  oitavas = 3, semente = 7, ru = 1, rv = 1) => {
  const alt = campoDeAltura(lado, escala, oitavas, semente);
  const d = new Uint8Array(lado * lado * 4);
  for (let i = 0; i < alt.length; i++) {
    const v = Math.round((min + alt[i] * (max - min)) * 255);
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
    d[i * 4 + 3] = 255;
  }
  return pronta(new DataTexture(d, lado, lado, RGBAFormat, UnsignedByteType), ru, rv);
};

/** Mancha radial com alfa, para sombra de contato.
 *
 *  Por que ela existe: oclusao de ambiente de verdade exige passo de pos-processamento, que
 *  nao temos. Mas o que o olho cobra nao e a conta certa: e o escurecimento onde a peca
 *  encosta. Sem isso o objeto parece flutuar mesmo tendo sombra projetada — ainda mais numa
 *  camera quase horizontal, em que o chao aparece de perfil e a sombra vira um fio. */
export const manchaDeContato = (lado = 256, dureza = 2.2) => {
  const d = new Uint8Array(lado * lado * 4);
  const c = (lado - 1) / 2;
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const r = Math.hypot((x - c) / c, (y - c) / c);
      const a = Math.max(0, 1 - r) ** dureza;
      const i = (y * lado + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = 0;
      d[i + 3] = Math.round(a * 255);
    }
  }
  const tex = new DataTexture(d, lado, lado, RGBAFormat, UnsignedByteType);
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
};
