#!/usr/bin/env python3
"""Base electrónica a 150 que cambia de timbre en cada corte, para videos que cambian de estilo (j02). Música propia, con numpy.

uso: python3 tts/musica_estilos.py j02  -> public/historieta/j02-musica.wav (lee cortes y golpes de j02.json)
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
RAIZ = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(5)


def nota(f, d, timbre):
    t = np.arange(int(d * SR)) / SR
    fase = (f * t) % 1
    if timbre == 0:  # cuadrada de consola
        x = np.where(fase < 0.5, 1.0, -1.0) * 0.5
    elif timbre == 1:  # cuerda pulsada
        x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * 5 * h) / h for h in range(1, 7))
    elif timbre == 2:  # campanita
        x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)
    else:  # sierra suave
        x = sum(np.sin(2 * np.pi * f * h * t) / h for h in range(1, 7)) * 0.6
    return x * np.minimum(1, t / 0.004) * np.exp(-t * 7)


def bombo():
    t = np.arange(int(0.28 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(48 + 130 * np.exp(-t * 38)) / SR) * np.exp(-t * 11)


def ruido(d, caida):
    t = np.arange(int(d * SR)) / SR
    x = rng.standard_normal(len(t))
    return np.diff(x, prepend=0) * np.exp(-t * caida) * 0.5


def main():
    v = sys.argv[1]
    meta = json.loads((RAIZ / 'public/historieta' / f'{v}.json').read_text())
    fin, cortes = meta['fin'], meta['cortes']
    y = np.zeros(int(fin * SR) + SR * 2)

    def pone(x, t, vol):
        i = int(max(0, t) * SR)
        y[i : i + len(x)] += x[: len(y) - i] * vol

    paso = 60 / 150 / 4  # semicorcheas
    acordes = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]]  # lam fa do sol
    orden = [0, 2, 1, 3, 2, 1, 3, 2]
    k, caja, plato = bombo(), ruido(0.16, 24), ruido(0.04, 90)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    for n in range(int(fin / paso)):
        t = n * paso
        plano = sum(c <= t for c in cortes) - 1
        a = acordes[(n // 16) % 4]
        if n % 4 == 0:
            pone(k, t, 0.9)
        if n % 8 == 4:
            pone(caja, t, 0.5)
        if n % 2:
            pone(plato, t, 0.35)
        if n % 4 != 0:
            pone(nota(hz(a[0] - 24), paso * 1.6, 3), t, 0.42)
        pone(nota(hz(a[orden[n % 8]] + (12 if plano % 2 else 0)), paso * 2.4, plano % 4), t, 0.2)
    for g in meta['golpes']:
        pone(k, g, 0.6)
    y = y[: int(fin * SR)]
    y[-int(0.6 * SR) :] *= np.linspace(1, 0, int(0.6 * SR))
    y = np.tanh(y * 0.8)
    y *= 0.05 / np.sqrt((y**2).mean())
    with wave.open(str(RAIZ / 'public/historieta' / f'{v}-musica.wav'), 'wb') as f:
        f.setparams((1, 2, SR, len(y), 'NONE', ''))
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{v}: {fin:.1f} s de música')


if __name__ == '__main__':
    main()
