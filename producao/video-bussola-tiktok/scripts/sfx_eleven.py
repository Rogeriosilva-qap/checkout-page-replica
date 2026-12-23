#!/usr/bin/env python3
"""Gera efeitos sonoros ORIGINAIS (estilo meme) com a API de efeitos do ElevenLabs.
Nada de áudio de terceiros: cada som é criado a partir de uma descrição.
Uso: python3 scripts/sfx_eleven.py   -> public/sfx/memes/<nome>.mp3
"""
import json, os, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "sfx", "memes")
SONS = {
    "faaa": ("A man screaming a long dramatic comedic 'FAAAAAA' in shock, internet meme style, loud, short reverb", 2.0),
    "boom": ("Deep cinematic bass boom hit, dramatic meme impact", 1.2),
    "tictac": ("Fast suspenseful clock ticking, game show countdown, 5 seconds", 5.0),
    "ding": ("Bright game show correct answer ding chime", 1.0),
    "erro": ("Short comedic wrong answer buzzer, game show", 0.9),
    "whoosh": ("Quick swoosh transition whoosh", 0.6),
    "pop": ("Cartoon pop bubble sound, short", 0.5),
    "radio": ("Short military two-way radio push-to-talk click with a brief burst of static squelch", 0.7),
    "carimbo": ("Heavy rubber stamp slammed hard on paper on a wooden desk, single loud thud", 0.8),
    "scan": ("Short futuristic tactical HUD scanning beep sweep, digital", 0.6),
    "tiro": ("Single suppressed rifle shot, tactical video game style, punchy, short tail", 0.8),
    "impacto": ("Bullet hitting a steel shooting target, sharp metallic ping", 0.7),
    "mira": ("Electronic scope target lock-on beeps, rising, ending in a confirm tone", 1.0),
    "recarga": ("Rifle reload, magazine inserted and charging handle racked, crisp", 1.2),
    "sirene": ("Short police siren whoop, two quick wails", 1.5),
    "estatica": ("Radio static noise burst with squelch, military radio", 1.2),
    "bipe": ("Radio roger beep, short two-tone end of transmission", 0.5),
    "hohoho": ("Jolly deep-voiced Santa Claus laughing 'Ho ho ho!', warm and cheerful, no music", 2.0),
}
os.makedirs(OUT, exist_ok=True)
for nome, (txt, dur) in SONS.items():
    dest = os.path.join(OUT, nome + ".mp3")
    if os.path.exists(dest):
        continue
    body = {"text": txt, "duration_seconds": dur, "prompt_influence": 0.6}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
    try:
        data = urllib.request.urlopen(req, timeout=180).read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{nome}: ElevenLabs {e.code}: {e.read()[:300]!r}")
    open(dest, "wb").write(data)
    print(nome, len(data), "bytes")
