#!/usr/bin/env python3
"""Mezcla voz y música de la serie "formatos". Los cortes están en estilos/formatos/<v>.json.
uso: python3 tts/voz_formatos.py p01 voz.wav musica.wav salida.wav"""
import json, pathlib
from sonido import *
v, voz, mus, sal = sys.argv[1:5]; J = json.load(open(pathlib.Path(__file__).parent.parent / f'estilos/formatos/{v}.json'))
x = lee(voz); w = wave.open(mus); m = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768; V = np.zeros(len(m)); D = np.zeros(len(m))
for a, b, t, *_ in J['voz']:
    s = x[max(0, int((a - .03) * SR)):int((b + .1) * SR)].copy(); s = filt(s, 85); f = int(.01 * SR); s[:f] *= np.linspace(0, 1, f); s[-f * 4:] *= np.linspace(1, 0, f * 4)
    s *= .12 / np.sqrt((s[np.abs(s) > .02] ** 2).mean()); i = max(0, int((t - .03) * SR)); s = s[:len(m) - i]; V[i:i + len(s)] += s; D[max(0, i - int(.06 * SR)):i + len(s)] = 1
V = np.tanh(V * 2.6) / 1.5; k = int(.16 * SR); D = np.convolve(D, np.ones(k) / k, 'same'); o = m * (1 - J.get('baja', .68) * D)[:, None] * J.get('musica', 1) + V[:, None]; graba(sal, o / max(1, np.abs(o).max() / .95))
