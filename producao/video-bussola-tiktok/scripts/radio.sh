#!/usr/bin/env bash
# "Voz de rádio" nas falas da Central: banda estreita (≈450–2800 Hz), leve distorção e chiado de fundo.
# Rode DEPOIS do processa_voz.py (ele regrava os .wav limpos). Uso: scripts/radio.sh arquivo.wav [...]
set -e
for src in "$@"; do
  tmp="$(mktemp --suffix=.wav)"
  ffmpeg -v error -y -i "$src" -filter_complex "\
[0:a]aformat=channel_layouts=mono,highpass=f=450,highpass=f=450,lowpass=f=2800,lowpass=f=2800,acompressor=threshold=-20dB:ratio=8:makeup=6,asoftclip=type=atan:threshold=0.5,volume=1.15[v];\
anoisesrc=color=white:amplitude=0.035:sample_rate=44100,highpass=f=1200,lowpass=f=4000,aformat=channel_layouts=mono[n];\
[v][n]amix=inputs=2:duration=first:weights=1 0.6:normalize=0[o]" -map "[o]" -ar 44100 "$tmp"
  mv "$tmp" "$src"
done
