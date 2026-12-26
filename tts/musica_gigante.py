#!/usr/bin/env python3
"""Tambores y bajos de monstruo gigante para la serie J, sintetizados con numpy (música propia).

uso: python3 tts/musica_gigante.py j01  -> public/historieta/j01-musica.wav (lee cortes y golpes de j01.json)
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
RAIZ = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)


def tambor(f0, d, ruido=0.25):
    t = np.arange(int(d * SR)) / SR
    fase = 2 * np.pi * np.cumsum(f0 * (1 + 1.6 * np.exp(-t * 38))) / SR
    golpe = rng.standard_normal(len(t)) * np.exp(-t * 90) * ruido
    return np.sin(fase) * np.exp(-t * 4.2 / d) + golpe


def metal(notas, d):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * h * t * (1 + det)) / h ** (1.1 + 1.2 * np.exp(-1)) for f in notas for h in range(1, 12) for det in (-0.004, 0.003))
    return np.tanh(x * 0.25) * np.minimum(1, t / 0.03) * np.exp(-t * 2.6 / d)


def main():
    v = sys.argv[1]
    meta = json.loads((RAIZ / 'public/historieta' / f'{v}.json').read_text())
    fin = meta['fin']
    y = np.zeros(int(fin * SR) + SR * 3, np.float64)

    def pone(x, t, vol):
        i = int(max(0, t) * SR)
        y[i : i + len(x)] += x[: len(y) - i] * vol

    paso = 60 / 144 / 2  # corcheas a 144
    grave, medio, seco = tambor(52, 0.7), tambor(88, 0.35), tambor(190, 0.12, 0.6)
    patron = 'G.mG.mGm'
    for n in range(int(fin / paso)):
        t = n * paso
        fuerza = 0.75 + 0.25 * min(1, t / 20)  # crece hasta la pelea final
        c = patron[n % 8]
        if c != '.':
            pone(grave if c == 'G' else medio, t, fuerza * (1 if n % 8 == 0 else 0.62))
        if t > 5 and n % 2:
            pone(seco, t, 0.22 * fuerza)
        if t > 21 and n % 8 in (6, 7):
            pone(medio, t + paso / 2, 0.4)
    raices = [36.7, 36.7, 43.65, 32.7]  # re, re, fa, do
    for n in range(int(fin / (paso * 16)) + 1):
        r = raices[n % 4]
        pone(metal([r * 2, r * 3, r * 4], paso * 15), n * paso * 16, 0.30)
    for g in meta['golpes']:
        pone(tambor(41, 1.0, 0.4), g, 0.7)
    y = y[: int(fin * SR)]
    y[-int(0.5 * SR) :] *= np.linspace(1, 0, int(0.5 * SR))
    y = np.tanh(y * 0.8)
    y *= 0.055 / np.sqrt((y**2).mean())
    with wave.open(str(RAIZ / 'public/historieta' / f'{v}-musica.wav'), 'wb') as f:
        f.setparams((1, 2, SR, len(y), 'NONE', ''))
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{v}: {fin:.1f} s de música')


if __name__ == '__main__':
    main()
