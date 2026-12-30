# Proposta — Vídeo para Guarda / Polícia Municipal

Levantamento feito em 30/12/2026, em três frentes, com um conferidor adversarial
em cima dos números.

---

## 1. Antes de tudo: um erro no seu site

A home diz, na seção da ferramenta gratuita:

> "Cole a questão na nossa ferramenta e receba a explicação do raciocínio da
> resposta, com os pontos para conferir no seu material. **Grátis, sem cadastro.**"
> — `src/routes/index.tsx:323`

Mas a ferramenta **exige e-mail antes de liberar** (`src/routes/explicar-questao.tsx:92`)
e dá **uma explicação por e-mail, para sempre** (`src/lib/question-quota.ts:1`).

O visitante clica esperando "sem cadastro", bate num formulário de e-mail, e
descobre depois que era uma só. Isso é uma promessa que o próprio site não cumpre.
Conserto de uma linha. **Não mexi — é a sua página de vendas, você decide.**

Sugestão de texto: *"Grátis — uma explicação por e-mail."*

---

## 2. As suas duas premissas não passaram na conferência

Você disse: *"esse concurso é praticamente o que mais tem no país, sai mais de
um por mês"*.

- **Não existe levantamento** — nem oficial, nem do PCI, Folha Dirigida, Gran
  Cursos, Estratégia ou Direção — com o total de editais de guarda municipal em
  2026. Sem o total, qualquer média mensal seria chute. Não chutei.
- **Não existe ranking** que coloque guarda municipal entre os cargos com mais
  editais do país.

Então essas duas frases **não entram no vídeo**. Não porque sejam mentira — podem
muito bem ser verdade — mas porque se alguém pedir a fonte, não tem.

**O que dá para provar é melhor, e é concreto:**

| Fonte | Número |
|---|---|
| concursogcm.com.br (03/12/2026) | 16 concursos com edital publicado ou inscrições abertas |
| acheconcursos.com.br | 16 com inscrições abertas (bate com o anterior) |
| Gran Cursos | 1.460 vagas no ciclo 2026/2027 |

E dá para **citar edital com nome, vaga e banca** — isso vale muito mais que
"sai todo mês":

- **Campinas (SP)** — Vunesp — 100 vagas imediatas — inscrições até 08/01/2027
- **Balneário Camboriú (SC)** — FURB — 90 vagas — R$ 3.768,23 — a partir de 05/01
- **Parnaíba (PI)** — IGEDUC — 25 + 75 CR — até 01/03/2027
- **Imperatriz (MA)** — FSADU — 30 + 50 CR — R$ 2.833,21
- **Campina Grande (PB)** — IDECAN — 30 vagas — até 20/01/2027
- **Tanquinho (BA)** — IPGE — 15 + 12 CR

Previstos para 2027, sem edital ainda: Goiânia, Recife, Belém, Teresina, BH,
Fortaleza, Natal, Rio de Janeiro.

---

## 3. A notícia que vale o vídeo inteiro

**Emenda Constitucional nº 142, de 3 de dezembro de 2026.** Vinte e sete dias
atrás. Veio da PEC 18/2025, a PEC da Segurança Pública.

Ela **colocou "polícias municipais" no art. 144 da Constituição** e criou o
§ 8º-A. Ou seja: polícia municipal agora tem base constitucional.

**E aqui está a parte que quase todo mundo vai errar na internet:**

| O que dizem por aí | O que a emenda diz de verdade |
|---|---|
| "Guarda virou polícia municipal" | O Município **pode** criar. É faculdade, não obrigação. |
| "Já vale, é automático" | Depende de **lei federal de padronização que ainda não existe** e de lei da própria cidade. |
| "O guarda vira policial sem concurso" | **Art. 2º da EC 142: exclusivamente por concurso público** e transformação de cargos das guardas. |
| "Foi a PEC 14/2021" | Errado. A PEC 14/2021 virou a EC 140 e trata de agente de saúde. |

**E é daí que sai a tese do vídeo**, que é forte e é verdadeira:

> Se o quadro da polícia municipal só se preenche por concurso público e por
> transformação dos cargos das guardas, então **quem quiser ser policial
> municipal amanhã entra hoje pela porta do concurso de guarda municipal.**

Quem está estudando para GCM agora não está estudando para um cargo menor.
Está na fila de entrada de uma carreira que acabou de virar polícia na
Constituição. Isso muda o tamanho do concurso na cabeça do aluno — e é o tipo
de coisa que faz ele salvar e compartilhar o vídeo.

---

## 4. O roteiro (≈ 55 s)

| Tempo | Fala | Tela |
|---|---|---|
| 0–4 s | "Mudou a Constituição. Agora existe polícia municipal." | Cartão: **POLÍCIA MUNICIPAL / AGORA ESTÁ NA CONSTITUIÇÃO** |
| 4–12 s | "Emenda 142, de três de dezembro. Entrou no artigo cento e quarenta e quatro." | Cartão com a norma e a data |
| 12–24 s | "Mas cuidado com o que tá rodando por aí. Não é automático. O município pode criar, não é obrigado. Depende de lei federal que ainda não saiu, e de lei da sua cidade." | 3D: cidade em miniatura, prédios acendendo um a um |
| 24–34 s | "E guarda nenhum vira policial municipal sem concurso. Tá escrito no artigo segundo da emenda: exclusivamente por concurso público." | Cartão com o texto do art. 2º |
| 34–46 s | "Então presta atenção no tamanho disso. Quem quer ser policial municipal amanhã entra hoje pela porta do concurso de guarda municipal. E tem dezesseis com inscrição aberta agora." | Lista rolando: Campinas, Balneário Camboriú, Parnaíba, Imperatriz, Campina Grande, Tanquinho |
| 46–55 s | Fecho + chamada | **depende da sua resposta abaixo** |

Visual: reaproveito a maquete 3D de cidade que eu já construí no vídeo da GCM
(`src/tres/maquete.tsx`), na paleta do perfil. Já está pronta, não custa tempo.

---

## 5. O que me falta para fechar

Você pediu para posicionar como **"plataforma completa, com cursos focados em
áreas policiais e PDF"**. Aqui eu travei, e preciso de você.

**O que eu consigo provar neste repositório:**

- ✅ Dois e-books em PDF, reais: *IA para Concursos Policiais* (70 páginas) e
  *Guia do Concurseiro Policial Cibernético* (38 páginas). Kit por **R$ 47,00**.
- ✅ A ferramenta grátis de explicar questão (com a ressalva do item 1).
- ✅ O grupo de WhatsApp **"Missão Polícias Municipais GO"** — que, por sorte, é
  exatamente o público deste vídeo.
- ⚠️ A plataforma de simulados existe, mas **só como link externo**. Não há
  neste projeto nada que descreva o que tem dentro dela.

**O que eu NÃO posso afirmar sem você confirmar:** quantidade de simulados,
nome e preço de planos, "178 fichas", Caderno de Erros, Raio-X, Bússola Tática,
Trilha Recruta — e, principalmente, **se existem cursos/aulas hoje**.

Se eu disser "plataforma completa com cursos" e o aluno entrar e não achar
curso, o estrago cai em cima do seu nome, não do meu.
