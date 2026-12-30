#!/usr/bin/env python3
"""Trilha calma para video pessoal (nao e a trilha de marketing do scripts/trilha.py).

A trilha do perfil tem drop e glitch: serve para Reel de concurso e atropela um video
de familia. Esta aqui e um pad lento de quatro acordes, que sobe de volume devagar e
abre no fim, junto com o nascer do sol da cena.
"""
import math, struct, sys, wave
import numpy as np

SR = 44100

def nota(freq, dur, t0, total, ganho):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # tres parciais: fundamental forte, oitava fraca, quinta mais fraca ainda.
    v = (np.sin(2*np.pi*freq*t) * 1.0
         + np.sin(2*np.pi*freq*2*t) * 0.22
         + np.sin(2*np.pi*freq*3*t) * 0.08)
    # ataque e queda longos: nada de nota percussiva
    sobe = np.clip(t / 1.4, 0, 1)
    cai = np.clip((dur - t) / 1.8, 0, 1)
    return v * sobe * cai * ganho

def main():
    total = float(sys.argv[sys.argv.index("--total")+1])
    saida = sys.argv[sys.argv.index("--out")+1]
    # Lá menor, Fá, Dó, Sol: progressao que soa nostalgica sem ficar triste.
    ACORDES = [[220.00, 261.63, 329.63], [174.61, 220.00, 261.63],
               [261.63, 329.63, 392.00], [196.00, 246.94, 293.66]]
    passo = 5.2
    buf = np.zeros(int(total * SR) + 4 * SR)   # folga para a ultima nota decair inteira
    i = 0; t0 = 0.0
    while t0 < total:
        ac = ACORDES[i % len(ACORDES)]
        # o volume sobe de 0,45 a 1,0 ao longo do video: a emocao cresce com a luz
        g = 0.45 + 0.55 * min(1.0, t0 / max(1e-9, total * 0.82))
        for f in ac:
            n = nota(f, passo + 1.6, t0, total, g / len(ac))
            a = int(t0 * SR)
            cabe = min(len(n), len(buf) - a)
            buf[a:a+cabe] += n[:cabe]
        t0 += passo; i += 1
    buf = buf[:int(total * SR)]
    # saida bem discreta: a trilha e cama, nao protagonista
    buf = buf / max(1e-9, np.abs(buf).max()) * 0.5
    # Fim. Por padrao some em 2,5 s. Com --levanta T a trilha NAO morre: de T ate o
    # fim ela ganha corpo e so corta num fade curto. E o que um final de piada pede —
    # a musica sumindo junto com a brincadeira entrega a piada no vazio.
    if "--levanta" in sys.argv:
        T = float(sys.argv[sys.argv.index("--levanta")+1])
        a = int(T * SR)
        buf[a:] *= np.linspace(1.0, 1.3, len(buf) - a)
        buf = buf / max(1e-9, np.abs(buf).max()) * 0.5
        fim = int(0.45 * SR)
    else:
        fim = int(2.5 * SR)
    buf[-fim:] *= np.linspace(1, 0, fim)
    pcm = (buf * 32767).astype(np.int16)
    w = wave.open(saida, "w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes()); w.close()
    print(f"trilha suave: {total:.2f}s -> {saida}")

main()
