# Stories automáticos pela API oficial do Instagram

Receita **confirmada na prática** em 27/12/2026, publicando um story real na conta
`operacaoaprovacaoconcursos`. O que está aqui foi medido, não lido na documentação.

## Credenciais

| O quê | Onde fica |
|---|---|
| Token de publicação | Network secret do ambiente, host `graph.facebook.com`, header `Authorization: Bearer`. Nunca no repositório. |
| ID da conta Instagram | `17841449808465699` — não é segredo |
| Configuration ID | `2256173891949821` — **não** é o ID da conta; serve só ao painel da Meta |
| App ID / App Secret | Só com o dono. O secret **não** é necessário para publicar (ver abaixo). |

Tipo do token: **System-user access token (SUAT)**, `Expiration: Never`.
Como não expira, **não existe job de refresh** — todo o problema dos 60 dias do caminho
com Instagram Login simplesmente não se aplica aqui.

Escopos efetivamente concedidos (conferidos em `GET /me/permissions`):
`instagram_basic`, `instagram_content_publish`, `instagram_manage_comments`,
`instagram_manage_messages`, `public_profile`.

`pages_show_list` e `pages_read_engagement` **não são necessárias**: a configuração é do tipo
"Instagram Login Compatible", cujo ativo é a conta do Instagram e não uma Página, então
`GET /me/accounts` responde vazio e isso é normal, não é defeito.
`ads_management` aparece na configuração mas não foi concedida (conta de anúncios é opcional
e não foi ligada), portanto `GET /me/adaccounts` falha com `(#200) Missing Permissions`.

## As três chamadas

```bash
IG=17841449808465699
URL="https://.../StoryOrdem1.jpg"   # JPEG público, ver hospedagem

# 1. container
CID=$(curl -s -X POST "https://graph.facebook.com/v23.0/$IG/media" \
  --form-string "media_type=STORIES" --form-string "image_url=$URL" | jq -r .id)

# 2. conferir (imagem volta FINISHED quase na hora; vídeo exige polling de até 5 min)
curl -s "https://graph.facebook.com/v23.0/$CID?fields=status_code"

# 3. publicar
curl -s -X POST "https://graph.facebook.com/v23.0/$IG/media_publish" \
  --form-string "creation_id=$CID"
```

O token vai no header, injetado pelo proxy — **nunca** como parâmetro `access_token` na URL,
que vazaria em log de servidor.

## O que o teste resolveu

Três incertezas que a documentação da Meta deixava em aberto, agora medidas:

- **Cota é 100, não 50.** `config.quota_total = 100`, janela de 86400 s.
- **Story consome a cota, mas o contador atrasa.** Lido logo depois de publicar,
  `quota_usage` ainda marcava `0`; minutos depois, `1`. Não confie na leitura imediata
  para decidir se publicou. Com 100 por dia e nosso volume, a folga é enorme de qualquer
  forma — mas o robô confere a cota antes de cada publicação.
- **A conta como está (profissional) publica story sem problema.** Não foi preciso
  verificar se era Business ou Creator, nem mudar nada no tipo de conta.
- Imagem 9:16 de 1080x1920 foi aceita sem corte.

## Hospedagem da imagem

A Meta busca o arquivo sozinha, então a URL precisa ser pública, sem login, devolvendo
o arquivo direto. No teste foi usado `raw.githubusercontent.com` deste repositório, que
responde `200` com `content-type: image/jpeg`.

Requisitos do arquivo: **JPEG apenas** (PNG e WebP são recusados), até 8 MB, sRGB.
Os stories de `src/stories/StoriesAuto.tsx` já saem nesse formato, em torno de 190 KB.

## O que a API não faz

Nenhuma figurinha: link, enquete, quiz, caixa de perguntas, contagem regressiva, música,
hashtag, GIF. Texto literal da referência: *"Publishing stickers (i.e., link, poll,
location) is not supported"*.

Por isso os stories automáticos têm arte fechada e CTA "link na bio", e por isso os de
conversão (link clicável) e os de interação (enquete) continuam sendo postados à mão.
