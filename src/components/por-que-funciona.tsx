/**
 * "Por que estudar aqui funciona": método da Operação Aprovação (ciência da aprendizagem) + como a plataforma foi construída.
 * Espelha src/components/vendas/PorQueFunciona.tsx da plataforma (mesmos textos e referências, visual desta página).
 * Regra jurídica: só "baseado em princípios da ciência da aprendizagem". Nunca "cientificamente comprovado",
 * "aprovado pela psicologia", "garantia de aprovação" nem números inventados. Referências conferidas pelo DOI (dez/2026).
 */

export const REFERENCIAS = [
  { id: "cepeda", curta: "Cepeda et al., 2006", completa: "Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. Psychological Bulletin, 132(3), 354–380.", url: "https://doi.org/10.1037/0033-2909.132.3.354" },
  { id: "ebbinghaus", curta: "Ebbinghaus, 1885", completa: "Ebbinghaus, H. (1885). Über das Gedächtnis (a curva do esquecimento). Replicação moderna: Murre, J. M. J., & Dros, J. (2015). Replication and analysis of Ebbinghaus’ forgetting curve. PLOS ONE, 10(7), e0120644.", url: "https://doi.org/10.1371/journal.pone.0120644" },
  { id: "roediger", curta: "Roediger e Karpicke, 2006", completa: "Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. Psychological Science, 17(3), 249–255.", url: "https://doi.org/10.1111/j.1467-9280.2006.01693.x" },
  { id: "butler", curta: "Butler e Roediger, 2008", completa: "Butler, A. C., & Roediger, H. L. (2008). Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing. Memory & Cognition, 36(3), 604–616.", url: "https://doi.org/10.3758/MC.36.3.604" },
  { id: "hattie", curta: "Hattie e Timperley, 2007", completa: "Hattie, J., & Timperley, H. (2007). The power of feedback. Review of Educational Research, 77(1), 81–112.", url: "https://doi.org/10.3102/003465430298487" },
  { id: "butler-karpicke", curta: "Butler, Karpicke e Roediger, 2008", completa: "Butler, A. C., Karpicke, J. D., & Roediger, H. L. (2008). Correcting a metacognitive error: Feedback increases retention of low-confidence correct responses. Journal of Experimental Psychology: Learning, Memory, and Cognition, 34(4), 918–928.", url: "https://doi.org/10.1037/0278-7393.34.4.918" },
  { id: "rohrer", curta: "Rohrer e Taylor, 2007", completa: "Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. Instructional Science, 35(6), 481–498.", url: "https://doi.org/10.1007/s11251-007-9015-8" },
  { id: "sweller", curta: "Sweller e Cooper, 1985", completa: "Sweller, J., & Cooper, G. A. (1985). The use of worked examples as a substitute for problem solving in learning algebra. Cognition and Instruction, 2(1), 59–89.", url: "https://doi.org/10.1207/s1532690xci0201_3" },
  { id: "kalyuga", curta: "Kalyuga et al., 2003", completa: "Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. Educational Psychologist, 38(1), 23–31.", url: "https://doi.org/10.1207/S15326985EP3801_4" },
  { id: "dunlosky", curta: "Dunlosky et al., 2013", completa: "Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students’ learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58.", url: "https://doi.org/10.1177/1529100612453266" },
];

export const CARTOES = [
  { t: "Revisão na hora certa", d: "A Revisão do dia traz de volta o assunto que você estudou em 7, 15 e 30 dias, e os erros do Caderno em 1, 7 e 30 dias. Os flashcards usam repetição espaçada.", principio: "Prática espaçada", refs: ["cepeda", "ebbinghaus"] },
  { t: "Lembrar, não só reler", d: "Simulados, questões e flashcards fazem você puxar a resposta da memória. É esse esforço que fixa o conteúdo.", principio: "Prática de recordação (efeito de teste)", refs: ["roediger"] },
  { t: "O erro vira aula", d: "Gabarito comentado explicando a resposta: nas Questões, logo depois de responder; no simulado, assim que você entrega.", principio: "Feedback com correção", refs: ["butler", "hattie"] },
  { t: "“Tinha certeza?”", d: "Acertou no chute? Toque em “Fiquei em dúvida” e a questão volta para revisão em 3 dias. Acerto de sorte não conta como aprendido.", principio: "Metacognição (confiança na resposta)", refs: ["butler-karpicke"] },
  { t: "Treino misto semanal", d: "Uma vez por semana, as matérias vêm misturadas, como na prova. Você treina reconhecer o tipo de questão, não a ordem do capítulo.", principio: "Prática intercalada", refs: ["rohrer"] },
  { t: "Teoria antes, para quem começa", d: "Na Trilha Recruta, quase todo dia começa por uma ficha curta do assunto e só depois vêm questões fáceis. Quem já tem base pode ir direto às questões.", principio: "Exemplos resolvidos e reversão pela expertise", refs: ["sweller", "kalyuga"] },
];

export const COMO_CONSTRUIMOS = [
  "Lemos o edital oficial de cada concurso, matéria por matéria. É daí que sai o edital verticalizado.",
  "Estudamos o estilo de cada banca. Questão de prova real só entra com gabarito definitivo.",
  "Conferimos a lei no texto oficial (Planalto e assembleias legislativas) e acompanhamos as mudanças da lei.",
  "Pesquisamos os concursos policiais mais procurados do Brasil e o que as outras plataformas de questões deixam de fora para quem é da área policial.",
  "Lemos estudos científicos sobre memória, revisão e lembretes de estudo para desenhar as revisões e os avisos.",
  "Acompanhamos o uso da plataforma de forma anônima e agregada para melhorar o que o aluno mais usa.",
];

const curta = (id: string) => REFERENCIAS.find((r) => r.id === id)?.curta ?? "";

export function PorQueFunciona() {
  return (
    <section className="ciencia" aria-labelledby="t-ciencia">
      <div className="wrap">
        <h2 id="t-ciencia">Por que estudar na plataforma funciona</h2>
        <p className="narrow">
          O e-book é entregue pela plataforma da Operação Aprovação, e a plataforma é baseada em princípios da ciência
          da aprendizagem (psicologia cognitiva e educacional): técnicas pesquisadas há décadas sobre como a gente lembra
          mais e esquece menos.
        </p>
        <p className="narrow note">
          Os recursos abaixo são da plataforma e não fazem parte da compra do e-book: alguns estão no plano Gratuito e
          outros dependem de plano pago.
        </p>
        <ul className="ciencia-grid">
          {CARTOES.map((c) => (
            <li key={c.t}>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
              <small>
                {c.principio} · {c.refs.map(curta).join("; ")}
              </small>
            </li>
          ))}
        </ul>
        <p className="narrow note">
          Uma grande revisão de estudos ({curta("dunlosky")}) classificou a prática de testes e a prática distribuída
          como as técnicas de estudo de maior utilidade. São as duas que mais aparecem na plataforma.
        </p>
        <div className="also ciencia-como">
          <h3>Como construímos a plataforma</h3>
          <ul>
            {COMO_CONSTRUIMOS.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <details className="ciencia-refs">
          <summary>Ver as referências</summary>
          <ol>
            {REFERENCIAS.map((r) => (
              <li key={r.id}>
                {r.completa}{" "}
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.url.replace("https://", "")}
                </a>
              </li>
            ))}
          </ol>
        </details>
        <p className="note">
          O método ajuda, mas não é promessa de aprovação: o resultado
          depende do seu estudo.
        </p>
      </div>
    </section>
  );
}
