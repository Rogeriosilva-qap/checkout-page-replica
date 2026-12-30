# Reel "Alguém sabe a resposta?" (~72 s)

Ideia do Rogerio: pegar o meme do candidato revoltado com análise sintática na prova e
virar aula. Personagem 3D sentado ao computador, com cara de susto.

- Arquivos: `producao/video-bussola-tiktok/out/promo/reel-vigia.mp4` e `…-whatsapp.mp4`.
- Fonte 3D: `src/tres/concurseiro.tsx` (novo) + `src/promo/Vigia.tsx`.
- Voz: Eduardo S. (voz padrão do perfil), velocidade 1,08.

## O que a apuração encontrou

O meme **existe** e foi confirmado por fonte documental: uma coluna do **Jornal da USP**
de 13/12/2024, assinada por Henrique Braga e Marcelo Módolo, da FFLCH-USP, intitulada
"Eu vou ser vigia, vi-gi-a!". É um áudio de WhatsApp que depois circulou no TikTok.

A questão citada no áudio manda classificar a oração em **"Tenho certeza de que seremos
felizes"** — e a resposta é **completiva nominal**. Ou seja, o termo que aparece de fato é
*oração subordinada substantiva completiva nominal*.

**Correção de rota.** Eu tinha entendido que o meme era sobre adjunto adnominal contra
complemento nominal, e briefei a pesquisa assim. Estava errado: o Rogerio tinha falado
"substantivo, completivo, nominal", que é exatamente o termo certo. O roteiro foi
reescrito para o conteúdo real do meme.

## Cuidados

- **A piada é com o nível de exigência da banca, nunca com quem presta concurso para
  vigia.** Nenhuma linha trata o cargo ou o candidato como menor. O personagem não é
  retratado como incapaz: ele entende a explicação e segue estudando.
- **Autenticidade não confirmada.** A própria coluna da USP trata a questão como suposta e
  admite que o áudio "pode ser uma boa peça de ficção". Por isso o vídeo diz apenas "um
  áudio que viralizou", **sem** afirmar que existiu concurso com essa questão, sem banca,
  sem ano e sem cidade.
- **Não imita pessoa real.** Ninguém é identificável no áudio, nenhuma fala é reproduzida e
  a frase da questão no vídeo é nossa ("Tenho medo de que a prova seja difícil"), não a do
  áudio.
- Sem promessa de aprovação, sem desconto no Pix, sem número inventado.

## Conteúdo gramatical

A oração subordinada substantiva se classifica pelo que ela completa:

| completa | classificação | exemplo |
|---|---|---|
| um verbo | objetiva | Quero **que você passe** |
| um nome, com preposição | completiva nominal | Tenho medo **de que a prova seja difícil** |

Em "Tenho medo de que a prova seja difícil", a oração completa o nome **medo**, que é
abstrato e pede complemento, com a preposição *de* no meio. Logo: **oração subordinada
substantiva completiva nominal**.

## Roteiro falado

1. Cargo de vigia. Prova de português. E a banca cobra classificação de oração.
2. Teve um áudio que viralizou com exatamente essa revolta, e todo concurseiro se viu ali.
3. Mas repara numa coisa: a piada nunca foi com o cargo. A piada é com o tamanho da exigência que a banca coloca na prova.
4. E a pergunta que derruba é essa. Tenho medo de que a prova seja difícil. Que tipo de oração é esse trecho, que a prova seja difícil?
5. O truque é um só: olha o que ela está completando. Se ela completa um verbo, é objetiva. Quero que você passe: completa o verbo querer.
6. Agora, se ela completa um nome, com preposição no meio, é completiva nominal. E aqui ela completa a palavra medo, que é nome.
7. Então a resposta é: oração subordinada substantiva completiva nominal. Esse é o nome inteiro, e é esse que cai na prova.
8. Rir do absurdo é fácil. Agora, quem passa é quem treinou esse tipo de pegadinha até virar automático na hora da prova.
9. A gente monta simulado no estilo da banca, com gabarito comentado questão por questão. O link está na bio.

## Nota de produção

O repositório não tinha nenhuma figura humana em 3D: as figuras amarelas do vídeo da
Polícia Municipal são emoji Unicode em camada 2D sobre o canvas. O personagem foi montado
do zero com os mesmos primitivos das outras cenas.

Dois defeitos custaram iteração e ficam registrados:

- **Mãos abaixo do tampo.** O braço atravessava a mesa porque a mão estava em y=0,52 e o
  tampo em y=1,07.
- **Rosto fora da silhueta.** Os olhos estavam em x=±0,17 num plano a z=0,36 da esfera de
  raio 0,42, onde a seção só tem raio 0,216: as esferas do olho escapavam da cabeça e
  ficavam boiando. A regra é calcular o raio da seção naquele plano antes de posicionar.
- **Câmera do lado errado do monitor.** A tela aponta para −Z. Câmera em +Z só vê as costas
  do monitor. Para o rosto aparecer, a pessoa gira a cabeça; para o texto aparecer inteiro,
  o monitor desloca no tampo em vez de a câmera brigar com a cabeça.

## Legendas

### Instagram / TikTok

cargo de vigia e a prova de português cobrando classificação de oração 😳

"tenho medo de que a prova seja difícil" — que tipo de oração é esse trecho?

o truque é olhar o que a oração está COMPLETANDO:
▸ completa um verbo = objetiva ("quero que você passe")
▸ completa um nome, com preposição = completiva nominal

em "tenho medo de que a prova seja difícil", a oração completa o nome MEDO.
resposta: oração subordinada substantiva completiva nominal.

rir do absurdo é fácil. quem passa é quem treinou isso até virar automático.

simulado no estilo da banca, com gabarito comentado questão por questão. link na bio.

#concursopublico #concursopolicial #portuguesparaconcurso #analisesintatica
#oracaosubordinada #completivanominal #concurseiro #simulado #portugues

### Busca (o que o concurseiro digita)

- como classificar oração subordinada substantiva
- completiva nominal ou objetiva indireta como saber
- oração subordinada substantiva completiva nominal exemplo
- análise sintática para concurso policial
- português para concurso que mais cai


## Versão 2 (30/12): com o áudio original

O Rogerio mandou o vídeo do meme e pediu para usar o áudio de verdade, mudar o início e
explicar a pergunta inteira.

**O áudio.** Trecho de **9,4 s**, de 15,05 s a 24,40 s do arquivo que ele mandou. Os
pontos de corte foram escolhidos pelos **vales de silêncio** do próprio áudio, medidos com
`silencedetect` e por energia RMS a cada 0,1 s, para não cortar palavra pela metade.

**Por que esse trecho e não os 6 s que ele pediu antes da pergunta.** O áudio tem
palavrão em dois lugares: por volta de **13 a 15 s** e de **35 s em diante**. Seis segundos
antes da pergunta cairia em cima do primeiro. O trecho escolhido fica **entre os dois** e
ainda assim pega a pergunta inteira com as alternativas, que é a parte engraçada.

**Só o áudio entra.** A edição em vídeo que ele mandou tem legenda queimada e marca d'água
de outra conta (`@maguiladoportugues`). Nada disso é usado: o vídeo mostra a nossa cena 3D.

**A pergunta inteira.** A coluna do Jornal da USP **não** traz o enunciado, as alternativas
nem o gabarito — só a frase analisada e a observação dos autores de que é completiva
nominal. A pergunta completa foi reconstruída lendo as **legendas queimadas** do vídeo,
quadro a quadro:

> "Tem uma questão aqui, não sei o quê: *Tenho certeza de que seremos felizes*. Aí essa
> parte, *de que seremos felizes*, de que é uma oração subordinada substantiva objetiva
> indireta, ou ela é uma oração subordinada substantiva completiva nominal, ou é uma
> oração subordinada substantiva subjetiva…"

Agora o exemplo do vídeo é a frase real do áudio (**certeza**), e não mais a nossa
("medo"). A explicação é a mesma: a oração completa o nome *certeza*, com a preposição
*de* no meio, logo é **completiva nominal**.
