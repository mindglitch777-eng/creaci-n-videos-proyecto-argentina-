#!/usr/bin/env python3
"""Mezcla final de la serie Instagram: voz al frente y efectos por debajo.

uso: mezcla_serie.py <id> <video de entrada> <video de salida>
Arma la pista desde public/voz/<id>/voz.wav y los golpes de public/historieta/<v>.json
(la misma lista que src/historieta/serie.tsx), agacha los efectos mientras hay voz y limita picos.
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
RAIZ = Path(__file__).resolve().parent.parent


def leer(ruta):
    crudo = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ruta), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(crudo, np.int16).astype(np.float32) / 32768


def suave(x, ms):
    n = max(1, int(SR * ms / 1000))
    c = np.cumsum(np.concatenate([[0], x, np.zeros(n)]))
    return ((c[n:] - c[:-n]) / n)[: len(x)]


def main():
    ident, entrada, salida = sys.argv[1:4]
    meta = json.loads((RAIZ / 'public/historieta' / f'{ident.split("-")[0]}.json').read_text())
    largo = int(SR * meta['fin'])
    voz = np.zeros(largo, np.float32)
    v = leer(RAIZ / 'public/voz' / ident / 'voz.wav')[:largo]
    voz[: len(v)] = v
    activa = np.sqrt(suave(voz**2, 50))
    voz *= 0.17 / np.sqrt((voz[activa > 0.02] ** 2).mean())
    lista = [(0, 'flash', 0.6), (0, 'sub', 0.9)] + [(c - 0.13, 'whoosh', 0.25 if meta.get('limpio') else 0.45) for c in meta['cortes'][1:]] + [(g, 'sub', 0.45) for g in meta['golpes']] + [(x['t'], x['s'], x.get('v') or 0.5) for x in meta['sfx']]
    fx, banco = np.zeros(largo, np.float32), {}
    for t, s, vol in lista:
        if s not in banco:
            banco[s] = leer(RAIZ / 'public/sfx' / f'{s}.wav')
        i = max(0, int(t * SR))
        q = banco[s][: largo - i]
        fx[i : i + len(q)] += q * vol
    # con voz los efectos bajan a la mitad; en los silencios respiran
    agacha = 1 - 0.5 * np.clip(suave((activa > 0.02).astype(np.float32), 120), 0, 1)
    mezcla = voz + fx * agacha * 0.52
    pista = RAIZ / 'public/historieta' / f'{ident.split("-")[0]}-musica.wav'
    if pista.exists():  # música de fondo, por debajo de la voz
        m = leer(pista)[:largo]
        mezcla[: len(m)] += m * (0.35 + 0.65 * agacha[: len(m)] ** 2)
    mezcla = np.tanh(mezcla * 1.65) * 0.89
    tmp = Path(salida).with_suffix('.wav')
    with wave.open(str(tmp), 'wb') as f:
        f.setparams((1, 2, SR, largo, 'NONE', ''))
        f.writeframes((mezcla * 32767).astype(np.int16).tobytes())
    r = np.sqrt((voz[activa > 0.02] ** 2).mean()) / np.sqrt(((fx * agacha * 0.52)[activa > 0.02] ** 2).mean())
    print(f'{ident}: voz {20 * np.log10(r):.1f} dB arriba de los efectos')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', entrada, '-i', str(tmp), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', salida], check=True)
    tmp.unlink()


main()
