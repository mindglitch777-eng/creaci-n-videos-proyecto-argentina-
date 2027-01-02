#!/usr/bin/env python3
"""Música que empeora con el guion (j03 en adelante): sube medio tono y suma capas en cada tramo, corta en seco antes de la
respuesta y resuelve en mayor. Cada video con su propio timbre y compás. Todo sintetizado con numpy (música propia).

uso: python3 tts/musica_escalada.py <id>  (ej. j03-tu-pin-no-sirve) -> public/historieta/j03-musica.wav
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
RAIZ = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(11)
# bpm, nota base, timbre del motivo, motivo (semitonos por semicorchea, None = silencio), agudo
MODOS = {
    'j03': (140, 40, 'pizz', [0, None, 0, 3, None, 0, 5, None, 6, None, 5, 3, None, 0, -2, None]),
    'j04': (124, 38, 'sierra', [0, 0, None, 0, 7, None, 6, None, 0, 0, None, 0, 3, None, 1, None]),
    'j05': (132, 43, 'marimba', [0, None, 4, 7, None, 4, 9, None, 7, None, 4, 0, None, 2, 4, None]),
    'j06': (112, 45, 'cajita', [0, None, 7, None, 3, None, 8, 7, None, 0, None, 3, 2, None, -1, None]),
    'i40': (126, 41, 'marimba', [0, None, 4, 7, None, 12, None, 7, 9, None, 7, 4, None, 7, 2, None]),
    'j07': (146, 41, 'tuba', [0, None, 7, None, 0, None, 7, None, 5, None, 0, None, 7, 6, 5, 4]),
}


def nota(f, d, timbre):
    t = np.arange(int(d * SR)) / SR
    s = lambda h, a=1.0, c=0.0: a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * c)
    if timbre == 'pizz':
        x, c = sum(s(h, 1 / h, 4 * h) for h in range(1, 8)), 6
    elif timbre == 'sierra':
        x, c = np.tanh(sum(s(h, 1 / h) for h in range(1, 10)) * 1.2) * 0.6, 7
    elif timbre == 'marimba':
        x, c = s(1) + s(4, 0.45, 14) + s(9.2, 0.15, 30), 7
    elif timbre == 'cajita':
        x, c = s(4) * 0.7 + s(8.03, 0.3, 5) + s(21.6, 0.12, 14), 3.5
    else:
        x, c = np.tanh(sum(s(h, 0.8 / h ** 0.8) for h in range(1, 7))) * 0.8, 6
    return x * np.minimum(1, t / 0.005) * np.exp(-t * c)


def bombo():
    t = np.arange(int(0.28 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(46 + 130 * np.exp(-t * 38)) / SR) * np.exp(-t * 11)


def ruido(d, caida):
    t = np.arange(int(d * SR)) / SR
    return np.diff(rng.standard_normal(len(t)), prepend=0) * np.exp(-t * caida) * 0.5


def main():
    ident = sys.argv[1]
    v = ident.split('-')[0]
    bpm, base, timbre, motivo = MODOS[v]
    meta = json.loads((RAIZ / 'public/historieta' / f'{v}.json').read_text())
    tramos = json.loads((RAIZ / 'public/voz' / ident / 'timeline.json').read_text())['tramos']
    ini = {t['id']: t['inicioMs'] / 1000 for t in tramos}
    fin, resp = meta['fin'], ini.get('respuesta', ini.get('cta'))
    sube = [ini[t['id']] for t in tramos if ini[t['id']] < resp][2:]  # cada "peor" es un escalón
    y = np.zeros(int(fin * SR) + SR * 2)

    def pone(x, t, vol):
        i = int(max(0, t) * SR)
        if i < len(y):
            y[i : i + len(x)] += x[: len(y) - i] * vol

    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    paso, k, caja, plato, reloj = 60 / bpm / 4, bombo(), ruido(0.16, 24), ruido(0.04, 90), nota(2100, 0.03, 'marimba')
    for n in range(int(fin / paso)):
        t = n * paso
        nivel = sum(s <= t for s in sube)
        if resp - 0.45 < t < resp:  # silencio justo antes de la respuesta
            continue
        final = t >= resp
        tono = base + (nivel if not final else 0)
        m = motivo[n % 16]
        if final and m is not None:  # misma melodía, pero en mayor
            m = {3: 4, 6: 7, 1: 2, 8: 9, -1: 0, -2: 0}.get(m, m)
        if n % 4 == 0:
            pone(k, t, 0.85)
        if (nivel >= 2 or final) and n % 8 == 4:
            pone(caja, t, 0.45)
        if (nivel >= 1 or final) and n % 2:
            pone(plato, t, 0.3)
        if not final and n % 4 == 2:
            pone(reloj, t, 0.16 + 0.05 * nivel)
        if m is not None:
            pone(nota(hz(tono + m), paso * 2, 'sierra' if timbre == 'cajita' else timbre), t, 0.42)
            if nivel >= 1 or final or timbre == 'cajita':
                pone(nota(hz(tono + m + 24), paso * 3, timbre), t, 0.2)
        if (nivel >= 3 or final) and n % 16 in (0, 6, 12):  # acorde encima
            for q in ((0, 4, 7) if final else (0, 3, 6)):
                pone(nota(hz(tono + 24 + q), paso * 5, 'sierra'), t, 0.12)
    d = 1.4  # subida hasta el corte
    t = np.arange(int(d * SR)) / SR
    pone(np.sin(2 * np.pi * np.cumsum(180 * 2 ** (t / d * 2.2)) / SR) * (t / d) ** 2 * 0.5 + rng.standard_normal(len(t)) * (t / d) ** 3 * 0.12, resp - 0.45 - d, 0.6)
    for g in meta['golpes']:
        pone(k, g, 0.6)
    y = y[: int(fin * SR)]
    y[-int(0.5 * SR) :] *= np.linspace(1, 0, int(0.5 * SR))
    y = np.tanh(y * 0.8)
    y *= 0.05 / np.sqrt((y**2).mean())
    with wave.open(str(RAIZ / 'public/historieta' / f'{v}-musica.wav'), 'wb') as f:
        f.setparams((1, 2, SR, len(y), 'NONE', ''))
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{v}: {fin:.1f} s, {len(sube)} escalones')


main()
