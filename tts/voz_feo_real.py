#!/usr/bin/env python3
"""Mezcla la voz sobre la música en la serie "Feo contra real": cada frase va clavada a su momento y la música baja debajo.
uso: python3 tts/voz_feo_real.py voz.wav musica.wav salida.wav [f01|b01]"""
import sys, wave
import numpy as np
SR = 48000
# f01: (desde, hasta) dentro de voz.wav y momento del video
F01 = [(0, .93, .03), (1.28, 2.46, 1.3), (3.16, 4.73, 3.02), (5.03, 6.68, 4.84), (7.0, 9.18, 7.22), (9.47, 11.38, 9.62), (11.69, 13.87, 12.02), (14.18, 16.2, 14.42), (16.49, 17.92, 16.82), (18.77, 20.39, 19.22), (20.69, 21.31, 21.15), (21.86, 22.19, 22.1), (23.21, 24.16, 28.1), (24.63, 25.34, 29.42), (25.89, 27.49, 30.35), (27.8, 30.43, 32.15)]
# b01: el guion salió en una sola llamada, palabra y remate separados por silencios
B01 = [(0, 1.34, .04), (1.98, 3.46, 1.4), (3.76, 4.84, 3.05), (5.46, 6.06, 4.14)] + [(a, b, 4.8 + 2.4 * i + d) for i, d, a, b in [(0, .06, 6.44, 6.76), (0, .78, 7.42, 8.26), (1, .06, 8.6, 8.92), (1, .78, 9.78, 10.44), (2, .04, 10.82, 11.3), (2, .78, 12.3, 13.24), (3, .06, 13.54, 13.86), (3, 1.28, 14.84, 15.9), (4, .06, 16.3, 16.66), (4, .7, 17.56, 18.06), (4, 1.5, 18.4, 18.84), (5, .06, 19.82, 20.26), (5, .78, 20.58, 21.38), (6, .06, 22.24, 22.66), (6, .78, 23.0, 23.74), (7, .06, 24.74, 25.08), (7, .9, 25.38, 26.32)]] + [(26.64, 27.22, 24.78), (27.54, 27.8, 26.68)]
if len(sys.argv) > 4: F01 = {'f01': F01, 'b01': B01}[sys.argv[4]]
def lee(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()) / 32768; r = w.getframerate()
    n = int(len(x) * SR / r); return x if r == SR else np.stack([np.interp(np.arange(n) * r / SR, np.arange(len(x)), c) for c in x.T], 1)
v = lee(sys.argv[1])[:, 0]; m = lee(sys.argv[2]); m = np.repeat(m, 2, 1) if m.shape[1] == 1 else m
V = np.zeros(len(m)); D = np.zeros(len(m))
for a, b, t in F01:
    x = v[max(0, int((a - .03) * SR)):int((b + .12) * SR)].copy(); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 4:] *= np.linspace(1, 0, f * 4)
    x *= .11 / np.sqrt((x[np.abs(x) > .02] ** 2).mean()); x *= 1.35 if b - a < .4 else 1; i = max(0, int((t - .03) * SR)); V[i:i + len(x)] += x; D[max(0, i - int(.06 * SR)):i + len(x)] = 1.18 if b - a < .4 else 1  # palabra suelta sobre un golpe: más voz y menos música
V = np.tanh(V * 2.6) / 1.5
k = int(.16 * SR); D = np.convolve(D, np.ones(k) / k, 'same')
o = m * (1 - .70 * D)[:, None] + V[:, None]
o /= max(1, np.abs(o).max() / .95)
w = wave.open(sys.argv[3], 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype('<i2').tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for a, b, t in F01: s = slice(int(t * SR), int((t + b - a) * SR)); print(f'{t:.2f}-{t+b-a:.2f} voz {db(V[s]):.1f} dB, música {db((m * (1 - .70 * D)[:, None])[s]):.1f} dB')
