# Reels "A lei mudou" (Lei 9.605, art. 29) e "Compare seus concursos"

Composições Remotion: `LeiAmbiental` e `ComparaConcursos` (`src/promo/`), peças comuns em `src/promo/alerta-kit.tsx`.
Paleta e fonte do perfil (Inter 900, vermelho itálico), @ discreto no canto, legenda grande queimada sincronizada com a fala.

**Status:** pronto (narração gerada em 18/12 após regularizar o ElevenLabs). Vídeos: `video-bussola-tiktok/out/promo/lei-ambiental.mp4` (39,9 s) e `compara-concursos.mp4` (34,8 s).
Depois de regularizar a assinatura:
```
python3 scripts/elevenlabs.py --roteiro roteiros/lei-ambiental.json --pasta voz-lei-ambiental --velocidade 1.1
python3 scripts/processa_voz.py --pasta voz-lei-ambiental --saida src/data/narracao-lei-ambiental.json --pausas-naturais
(o mesmo para compara-concursos), refazer timeline e trilha, renderizar.
```

## Fatos conferidos
- Lei 9.605/1998, art. 29 (Planalto, 18/12/2026): "Pena - reclusão, de 2 (dois) a 5 (cinco) anos, e multa. (Redação dada pela Lei nº 15.587, de 2026)". A pena antiga era detenção de seis meses a um ano, e multa.
- Raio-X de Compatibilidade: grátis na plataforma, com PDF e compartilhamento (página pública /comparar).
- Cupom OPERACAOPAPAINOEL: 15%, ativo até 06/01/2027, planos pagos.
- Matriz de cobertura: números passados pelo usuário, sem alteração.

## Mudança em relação ao roteiro
- Gancho do vídeo 1: "MUITA GENTE ERRA ESSA QUESTÃO" no lugar de "90% ERRAM": não há dado que sustente os 90%.

## Legenda — vídeo 1
A lei mudou e muita gente nem ficou sabendo 👀 Comenta a sua letra ANTES de ver o gabarito!
Faça um simulado grátis do seu concurso: link na bio.
#concursopublico #concursospoliciais #pmgo #policiamilitar #policiacivil #guardamunicipal #direitoambiental #lei9605 #concurseiro

## Legenda — vídeo 2
Estudando para a PC GO você já cobre 46% da prova da PM GO 🤯 E o seu concurso, cobre quanto do outro? Comenta os 2 que eu respondo!
Compare grátis: link na bio.
#concursopublico #pcgo #pmgo #pmdf #guardamunicipal #goiania #concursospoliciais #concurseiro
