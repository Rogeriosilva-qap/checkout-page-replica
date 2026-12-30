# Como fazer o post sair no horário — o que a pesquisa achou

Pesquisa feita em 30/12/2026, com conferência adversarial de tudo que foi afirmado.

---

## A descoberta que muda a conversa

**A API oficial do Instagram não agenda publicação. Ponto.**

Não existe `scheduled_publish_time`, não existe `published=false`. Esses campos são da
API de Páginas do **Facebook** e nunca foram estendidos ao Instagram. A verificação
baixou o changelog inteiro da plataforma e procurou "schedul": **zero ocorrências em
todo o histórico.**

Ou seja: o `media_publish` publica **sempre na hora da chamada**. Enquanto a gente usar
a API, **alguém precisa chamar no minuto certo** — e esse "alguém" é justamente a peça
que está falhando.

---

## O que já está consertado (feito hoje, de graça, sem você fazer nada)

**1. O cron saiu dos minutos de pico.**
A documentação do GitHub diz, com todas as letras: o evento `schedule` pode atrasar sob
carga, *"os horários de carga alta incluem o início de cada hora"*, e se a carga for alta
o bastante *"algumas tarefas na fila podem ser descartadas"* — sem erro, sem aviso. E
recomenda explicitamente agendar **em outro minuto da hora**.

O nosso cron estava em **0 e 30** — exatamente os dois piores minutos possíveis.
Passou para **7, 22, 37 e 52**: fora do pico, e 4 tentativas por hora em vez de 2.

Como o publicador trabalha por "publica o que venceu", qualquer rodada que escape
recupera sozinha o que ficou para trás.

**2. O download de cada rodada ficou 600× menor.**
O repositório tem 3,1 GB de vídeo, e cada rodada baixava tudo só para ler um arquivo
JSON. Agora baixa só a pasta `producao/instagram`. A rodada de teste levou **5 segundos**.

> Isso reduz a falha. **Não elimina.** O GitHub não promete pontualidade de cron em
> plano nenhum — nem no pago.

---

## As três saídas reais, comparadas

### Opção A — Ficar como está agora (cron consertado)
- **Custo:** zero. **Seu trabalho:** zero. **Já está no ar.**
- **Pontualidade:** melhora bastante, sem garantia. Pode sair alguns minutos depois.
- **Risco:** se o GitHub descartar várias rodadas seguidas, o post atrasa horas de novo.
- **Para quem:** se "8h" for um alvo e não uma exigência de minuto.

### Opção B — Um relógio de fora chamando o GitHub ⭐ recomendada
Um serviço externo bate na API do GitHub no minuto exato e manda rodar. O código, os
vídeos e o token do Instagram **continuam onde estão**.

- **Candidato melhor avaliado:** `cron-job.org` — gratuito, dispara de minuto em minuto.
  Alternativa: Cloudflare Workers (5 agendamentos grátis, 100 mil chamadas/dia).
- **Custo:** zero.
- **Seu trabalho:** uma configuração de ~15 minutos, uma vez só. São passos técnicos
  (criar conta, gerar uma chave do GitHub só para este repositório, colar num campo).
  **Melhor a gente fazer isso junto** — eu te guio passo a passo.
- **Onde fica o segredo:** uma chave nova do GitHub fica guardada no cron-job.org. O
  token do Instagram **não sai** do GitHub.
- **Honestidade:** o próprio cron-job.org escreve que *"não podemos prometer nem
  garantir pontualidade"*. E não existe promessa escrita do GitHub de que o disparo por
  API seja imune à fila que atrasa o cron — **a evidência é a nossa**: no nosso
  histórico, todos os disparos por API e por commit saíram; só os agendados falharam.

### Opção C — Agendar na mão pelo Meta Business Suite (sem código)
O app **Meta Business Suite** agenda Reel **e** Story do Instagram, pelo celular.
Confirmado em material oficial da Meta.

- **Custo:** zero. Sem token nenhum, sem conta nova, infraestrutura da própria Meta.
- **A pegadinha que elimina isso como solução principal:** **nenhuma ferramenta sem
  código aceita apontar para um link.** Você teria que **baixar cada vídeo e subir à
  mão**. O robô deixa de ser ponta a ponta.
- **Para quem:** serve bem como plano B, ou para quando você quiser caprichar num post
  específico.

### Descartados na pesquisa (e por quê)
| Serviço | Motivo |
|---|---|
| **Val Town** | Fecha em 10/01/2027 — daqui a 11 dias |
| **Pipedream** | Já foi descontinuado em 17/12/2026 |
| **Later** | Não tem mais plano gratuito (US$ 18,75/mês) |
| **Buffer grátis** | Story com figurinha/link/texto vira só "lembrete", não publica sozinho |
| **Metricool grátis** | 20 publicações **por mês** — pouquíssimo |
| Cloudflare / Supabase / Val Town **rodando o script** | Limite de CPU curto demais (10 ms a 150 s). Nosso script espera até 10 min a Meta processar o vídeo. Servem **só** como gatilho, nunca para rodar o robô |

---

## Minha recomendação

**A + B.** O conserto do cron já está no ar e é a rede de segurança. Em cima dele, o
relógio externo garante o minuto. Se o serviço externo cair, o cron consertado ainda
publica — só um pouco depois.

A Opção C fica guardada para quando você quiser postar algo à mão com capricho.

---

## O que ninguém pode prometer

Nem o GitHub, nem o cron-job.org, nem a própria Meta publicam garantia de pontualidade.
Qualquer um que disser "sai às 8h em ponto, garantido" está vendendo. O que dá para
fazer é **empilhar caminhos** para que a chance de os dois falharem juntos fique muito
pequena — que é o que A + B faz.

---

## Pontos que ficaram sem confirmar (para você não ser pego de surpresa)

- O limite do agendamento nativo do app do Instagram (dizem 25/dia e 30 dias de
  antecedência, conta pública) **não pôde ser lido em fonte oficial** — as páginas de
  ajuda da Meta não abrem para leitura automática. Trate como provável, não como certo.
- Quanto tempo à frente o Business Suite deixa agendar: a Meta não publica o número.
- O campo `timezone:` no cron do GitHub existe segundo o anúncio oficial de março/2026,
  mas **ainda não está na documentação de referência**. Não usei por isso.
