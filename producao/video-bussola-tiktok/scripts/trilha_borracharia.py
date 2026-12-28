#!/usr/bin/env python3
"""Trilha do Reel da borracharia Pai e Filhos. Sintetizada aqui, sem amostras de terceiros.

Oficina, nao suspense: pulso firme de trabalho, baixo quente e uma batida metalica leve,
como ferramenta em bancada. Sobe um pouco no trecho da prensa e abre no fecho.
Saida: public/trilha-borracharia.wav
"""
import os, wave
import numpy as np

SR = 48000
DUR = 102.9  # casado com a narracao; refazer sempre que uma fala mudar
BPM = 92
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

t = np.arange(int(SR * DUR)) / SR
bat = 60.0 / BPM
n = len(t)

def env(ataque, queda, posicoes, dur_nota):
    """Envelope somado em cada posicao (segundos)."""
    e = np.zeros(n)
    for p in posicoes:
        i0 = int(p * SR)
        L = int(dur_nota * SR)
        if i0 >= n: break
        L = min(L, n - i0)
        x = np.arange(L) / SR
        a = np.clip(x / ataque, 0, 1)
        d = np.exp(-x / queda)
        e[i0:i0 + L] += a * d
    return np.clip(e, 0, 1.6)

# --- baixo: La menor andando, uma nota por tempo
notas = [55.00, 55.00, 65.41, 61.74]        # A1 A1 C2 B1
batidas = np.arange(0, DUR, bat)
baixo = np.zeros(n)
for k, p in enumerate(batidas):
    fr = notas[k % len(notas)]
    e = env(0.004, 0.28, [p], bat * 0.95)
    baixo += np.sin(2 * np.pi * fr * t) * e * 0.5 + np.sin(2 * np.pi * fr * 2 * t) * e * 0.12

# --- pad quente: acorde sustentado, entra devagar
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([220.0, 261.63, 329.63]))
pad *= 0.055 * np.clip(t / 6.0, 0, 1)

# --- tique metalico de bancada, na contratempo
tique = np.zeros(n)
rng = np.random.default_rng(7)
ruido = rng.standard_normal(n)
for p in np.arange(bat / 2, DUR, bat):
    i0 = int(p * SR); L = int(0.05 * SR)
    if i0 + L > n: break
    x = np.arange(L) / SR
    tique[i0:i0 + L] += ruido[i0:i0 + L] * np.exp(-x / 0.008) * 0.30

# --- trecho da prensa (cena 6, 42,4s a 62,6s): adensa um pouco
pren = np.clip((t - 42.4) / 2, 0, 1) * np.clip((62.6 - t) / 2, 0, 1)
baixo *= 1 + 0.35 * pren

mix = baixo + pad + tique
# fecho: abre o acorde e resolve
mix *= np.clip((DUR - t) / 3.0, 0, 1) ** 0.6
mix *= np.clip(t / 1.5, 0, 1)
mix = np.tanh(mix * 0.9)
mix *= 0.55 / max(1e-6, np.abs(mix).max())

saida = os.path.join(ROOT, "public", "trilha-borracharia.wav")
with wave.open(saida, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print(f"trilha gerada: {saida} ({DUR:.1f}s, {BPM} BPM)")
