// Série "Questão de português": dados das questões e tempos das cenas (sem React, para o script de timeline).
// Questões de treino elaboradas pela Operação Aprovação.
import crase from "../data/narracao-port-crase.json";
import haver from "../data/narracao-port-haver.json";
import virgula from "../data/narracao-port-virgula.json";
import type { Narr, Scene } from "../kit";

export type Regra = [label: string, principal: string, detalhe: string, needle: string];
export type QPort = {
  id: "crase" | "haver" | "virgula";
  narr: Narr;
  tema: string;
  abre: [string, string];
  enun: [string, string, string];
  hlNeedle: string;
  alts: [string, string][];
  certa: string;
  pega: string;
  comentario: { big: [string, string, string]; needle: string; sub: string };
  regras: Regra[];
  keysQ: string[];
  keysG: string[];
};

export const QUESTOES: QPort[] = [
  {
    id: "crase",
    narr: crase as Narr,
    tema: "CRASE",
    abre: ["TEM CRASE", "OU NÃO?"],
    enun: ["Em qual frase o uso da ", "crase", " está correto?"],
    hlNeedle: "crase",
    alts: [["A", "Ficamos frente à frente."], ["B", "Ele começou à estudar."], ["C", "O policial se dirigiu à viatura."], ["D", "Entreguei o relatório à ele."]],
    certa: "C",
    pega: "A",
    comentario: { big: ["a + a viatura = ", "à viatura", ""], needle: "vira", sub: "Quem se dirige, se dirige a algum lugar: preposição a + artigo a = crase." },
    regras: [
      ["DIRIGIR-SE A + A VIATURA", "à viatura", "preposição + artigo", ""],
      ["PALAVRA REPETIDA", "frente a frente", "sem crase", "repetida"],
      ["ANTES DE VERBO", "começou a estudar", "sem crase", "verbo"],
      ["PRONOME PESSOAL", "entreguei a ele", "sem crase", "pronome"],
    ],
    keysQ: ["crase", "dez", "correto", "19", "segue", "comenta"],
    keysG: ["pegadinha", "c", "crase", "repetida", "verbo", "pessoal", "simulados"],
  },
  {
    id: "haver",
    narr: haver as Narr,
    tema: "CONCORDÂNCIA",
    abre: ["HAVIA OU", "HAVIAM?"],
    enun: ["Qual frase respeita a ", "concordância verbal", " da norma-padrão?"],
    hlNeedle: "concordancia",
    alts: [["A", "Haviam vários candidatos na sala."], ["B", "Fazem dois anos que eu estudo."], ["C", "Houveram problemas na prova."], ["D", "Havia vários candidatos na sala."]],
    certa: "D",
    pega: "A",
    comentario: { big: ["Haver (= existir) fica no ", "SINGULAR", "."], needle: "singular", sub: "Não tem sujeito: havia candidatos, houve problemas, há vagas." },
    regras: [
      ["HAVER (= EXISTIR)", "havia candidatos", "sempre no singular", ""],
      ["FAZER (TEMPO)", "faz dois anos", "sempre no singular", "fazer"],
      ["EXISTIR", "existiam candidatos", "concorda normalmente", "existir"],
      ["HAVER AUXILIAR", "eles haviam saído", "concorda normalmente", "__fim"],
    ],
    keysQ: ["concordancia", "dez", "norma-padrao", "19", "segue", "comenta"],
    keysG: ["pegadinha", "d", "singular", "faz", "existir", "simulados"],
  },
  {
    id: "virgula",
    narr: virgula as Narr,
    tema: "PONTUAÇÃO",
    abre: ["ESSA VÍRGULA", "ESTÁ CERTA?"],
    enun: ["Qual frase está ", "pontuada", " corretamente?"],
    hlNeedle: "pontuada",
    alts: [["A", "Os aprovados, serão convocados."], ["B", "O delegado, calmo, ouviu a vítima."], ["C", "Os policiais de plantão, saíram."], ["D", "A prova de português, foi difícil."]],
    certa: "B",
    pega: "C",
    comentario: { big: ["Termo intercalado vai ", "entre vírgulas", "."], needle: "entre", sub: "Tire o “calmo” e a frase continua completa: o delegado ouviu a vítima." },
    regras: [
      ["TERMO INTERCALADO", "o delegado, calmo, ouviu", "entre duas vírgulas", ""],
      ["SUJEITO + VERBO", "os aprovados serão", "nunca separe", "nunca"],
      ["SUJEITO LONGO", "os policiais de plantão saíram", "também não separa", "longo"],
      ["SÓ UMA VÍRGULA", "o delegado, calmo ouviu", "errado: são duas", "__fim"],
    ],
    keysQ: ["virgula", "dez", "corretamente", "19", "segue", "comenta"],
    keysG: ["pegadinha", "b", "intercalada", "virgulas", "sujeito", "simulados"],
  },
];

/** duração da cena a partir da fala (frames a 30 fps) */
const fr = (q: QPort, voz: string, extra: number) => Math.ceil(q.narr.cenas[voz].duracao * 30) + 3 + extra;
export const PLAT_A = 62; // 1º clipe real (gabarito), 2,07 s

export const scenesQuestao = (q: QPort): Scene[] => [
  { id: "abertura", frames: fr(q, "q1", 14), voz: "q1" },
  { id: "questao", frames: fr(q, "q2", 22), voz: "q2" },
  { id: "timer", frames: 300 },
  { id: "cta", frames: fr(q, "q3", 40), voz: "q3" },
];
export const scenesGabarito = (q: QPort): Scene[] => [
  { id: "gancho", frames: fr(q, "g1", 14), voz: "g1" },
  { id: "resposta", frames: fr(q, "g2", 16), voz: "g2" },
  { id: "comentario", frames: fr(q, "g3", 24), voz: "g3" },
  { id: "pegadinha", frames: fr(q, "g4", 40), voz: "g4" },
  { id: "plataforma", frames: Math.max(178, fr(q, "g5", 8)), voz: "g5" },
  { id: "cta", frames: fr(q, "g6", 75), voz: "g6" },
];
export const totalFrames = (s: Scene[]) => s.reduce((a, x) => a + x.frames, 0);
