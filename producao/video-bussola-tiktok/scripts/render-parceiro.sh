#!/usr/bin/env bash
# Renderiza o vídeo de lançamento (60 s e 15 s) com o @ e o cupom de um parceiro.
# Uso: scripts/render-parceiro.sh "@professorfulano" "FULANO10"
set -euo pipefail
cd "$(dirname "$0")/.."
P="$1"; CUPOM="$2"; SLUG=$(echo "$P" | tr -cd 'A-Za-z0-9_' | tr 'A-Z' 'a-z')
mkdir -p out/promo/parceiros
PROPS=$(python3 -c 'import json,sys; print(json.dumps({"parceiro": sys.argv[1], "cupom": sys.argv[2]}))' "$P" "$CUPOM")
for d in 60 15; do
  npx remotion render src/index.ts "PromoLancamento$d" "out/promo/parceiros/lancamento-${d}s-$SLUG.mp4" \
    --codec=h264 --crf=18 --browser-executable="$PWD/scripts/chrome-proxy.sh" --log=error --props="$PROPS"
done
echo "Pronto: out/promo/parceiros/lancamento-{60,15}s-$SLUG.mp4"
