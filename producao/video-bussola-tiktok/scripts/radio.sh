#!/usr/bin/env bash
# Aplica o "filtro de rádio" nas falas da Central (rode DEPOIS do processa_voz.py, que regrava os .wav).
# Uso: scripts/radio.sh public/voz-operacao-natal/final/o1.wav [...]
set -e
for src in "$@"; do
  tmp="$(mktemp --suffix=.wav)"
  ffmpeg -v error -y -i "$src" -af "highpass=f=320,lowpass=f=3400,acompressor=threshold=-18dB:ratio=6:makeup=4,volume=1.1,asoftclip=type=tanh:threshold=0.6" "$tmp"
  mv "$tmp" "$src"
done
