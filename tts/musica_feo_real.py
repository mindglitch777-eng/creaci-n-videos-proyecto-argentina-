#!/usr/bin/env python3
"""Música y sonido de la serie "Feo contra real": arranca como juguete de 8 bits y suma un instrumento con cada palabra. Todo sintetizado.
uso: python3 tts/musica_feo_real.py salida.wav"""
import sys, wave
import numpy as np
SR = 48000; FIN = 36.0; N = int(FIN * SR); rng = np.random.default_rng(5)
M = np.zeros((N, 2)); RV = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pon(x, t, g=1.0, pan=0.0, rev=0.0):
    i = int(t * SR); 
    if i >= N: return
    x = x[:N - i] * g; e = np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, x * np.sqrt((1 + pan) / 2) * 1.414], 1); M[i:i + len(x)] += e; RV[i:i + len(x)] += e * rev
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, lo=0, hi=2e4):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (f / hi) ** 4) * (1 if lo <= 0 else 1 / (1 + (lo / np.maximum(f, 1)) ** 4)), len(x))
ruido = lambda d: rng.standard_normal(int(d * SR))
def env(x, a, r): n = len(x); e = np.ones(n); A = max(1, int(a * SR)); A = min(A, n // 2); Q = min(n // 2, max(1, int(r * SR))); e[:A] = np.linspace(0, 1, A); e[-Q:] *= np.linspace(1, 0, Q); return x * e
def chip(m, d): t = T(d); return np.sign(np.sin(2 * np.pi * hz(m) * t)) * np.exp(-t * 5) * .5
def ks(m, d, br=.5):
    n = int(SR / hz(m)); b = filt(ruido(n / SR + .001)[:n], 0, 3500 * br + 400); o = np.zeros(int(d * SR)); L = len(o); o[:n] = b / (np.abs(b).max() + 1e-9); k = n
    while k < L: s = o[k - n:k]; y = .996 * .5 * (s + np.roll(s, 1)); e = min(n, L - k); o[k:k + e] = y[:e]; k += n
    return o
def piano(m, d): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * t) / h ** 1.4 * np.exp(-t * (1.6 + .8 * h)) for h in range(1, 9)) * np.minimum(1, t / .003)
def cuerda(m, d, a=.35): t = T(d); return env(sum(np.sin(2 * np.pi * hz(m) * h * (1 + dt) * t + 5 * dt * 900 + .15 * np.sin(2 * np.pi * 5.2 * t + h)) / h ** 1.25 for h in range(1, 10) for dt in (-.0022, .0004, .0027)) / 3, a, .35)
def band(m, d): t = T(d); f = hz(m); v = 1 + .10 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .4); x = sum(np.sin(2 * np.pi * f * h * k * t) * (1 / h ** .85) * (.55 if h % 2 == 0 else 1) for h in range(1, 15) for k in (1, 1.0035)) / 2; return env(np.tanh(x * v * .8), .035, .09)
def bombo(d=.7, f0=120, f1=42): t = T(d); return np.sin(2 * np.pi * (f1 * t + (f0 - f1) / 18 * (1 - np.exp(-18 * t)))) * np.exp(-t * 5.5)
def golpe(): x = bombo(1.4, 150, 34) * 1.3; r = filt(ruido(1.4), 0, 900) * np.exp(-T(1.4) * 7) * .5; return x + r
def sube(d): t = T(d); return filt(ruido(d), 900, 7000) * (t / d) ** 3
# juguete
MEL = [76, 72, 69, 72, 74, 72, 71, 67]
def juguete(t0, t1, g=.16):
    t = t0; i = 0
    while t < t1 - .02:
        d = .15; pon(chip(MEL[i % 8], .2), t, g, .15); 
        if i % 2 == 0: pon(chip([45, 52][i // 2 % 2], .14), t, g * .9, -.15)
        t += d; i += 1
juguete(0, .72); juguete(1.2, 5.3)
pon(golpe(), 0, .7, 0, .15); pon(golpe(), .72, .9, 0, .5); pon(cuerda(45, .5, .02) + cuerda(57, .5, .02) + cuerda(64, .5, .02), .72, .13, 0, .6)
for a in (1.2, 1.75, 3.0, 3.6): pon(bombo(.25, 300, 120), a, .5)
pon(env(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(420, 140, int(.45 * SR))) / SR)), .01, .1), 1.75, .10)
# capas: el compás cae justo en cada cambio
C0 = 5.3; B = 2.4; b = .6; PAL = [7, 6, 6, 5, 8, 6, 5, 4]
AC = [(45, [57, 60, 64]), (45, [57, 60, 64]), (41, [57, 60, 65]), (38, [57, 62, 65]), (40, [56, 59, 64]), (45, [57, 60, 64]), (38, [57, 62, 65]), (40, [56, 59, 62]), (45, [57, 60, 64]), (41, [57, 60, 65]), (40, [56, 59, 64, 62])]
for i in range(8):
    tw = 4.8 + i * B; n = PAL[i]
    for k in range(n): x = filt(ruido(.03), 1800, 9000) * np.exp(-T(.03) * 160); pon(x, tw + k * .42 / n, .55, rng.uniform(-.2, .2)); 
    pon(sube(.5), tw, .22 + .02 * i, 0, .2); c = tw + .5; pon(golpe(), c, .5 + .055 * i, 0, .1 + .05 * i); pon(filt(ruido(.5), 2500, 14000) * np.exp(-T(.5) * 9), c, .13 + .012 * i, 0, .3)
juguete(5.3, 7.7, .07)
for s, (bajo, ac) in enumerate(AC):
    t0 = C0 + s * B; n = s + 1
    if t0 > 29.0: break
    dur = min(B, 29.4 - t0); full = n >= 8
    for k in range(4):
        t = t0 + k * b
        if t > 29.35: break
        if n >= 1: pon(ks(bajo - (0 if k % 2 == 0 else 5) + (12 if n < 2 else 0), .62, .5 if n < 4 else .8), t, .42 if n < 8 else .5, -.05, .05)
        if n >= 4:
            for q in range(4): pon(piano(ac[(q + k) % len(ac)] + (12 if q % 2 else 0), .9), t + q * b / 4, .085, .25 * (-1) ** q, .3)
        if n >= 5: pon(piano(ac[k % len(ac)] + 24, 1.6), t + b / 2, .06, .5 * (-1) ** k, .9)
        if n >= 6: pon(bombo(.45, 110, 46), t, .5 if k % 2 == 0 else .3)
        if n >= 7:
            pon(filt(ruido(.16), 900, 6000) * np.exp(-T(.16) * 26), t + b / 2, .14, .2, .25)
            for q in (0, .25, .75): pon(filt(ruido(.05), 6000) * np.exp(-T(.05) * 70), t + q * b, .07, -.3)
        if full: pon(bombo(.6, 95, 38), t, .55); pon(filt(ruido(.12), 180, 1400) * np.exp(-T(.12) * 25), t + b * .75, .22)
    if n >= 3:
        for m in ac: pon(cuerda(m, dur + .1), t0, .028 if n < 6 else .04, (m % 3 - 1) * .4, .5)
    if full:
        for m in ac: pon(cuerda(m + 12, dur + .1, .15), t0, .032, (m % 3 - 1) * -.5, .6)
        pon(cuerda(bajo - 12, dur, .05), t0, .07)
for t, m, d in [(22.1, 76, .85), (23.0, 77, .28), (23.3, 76, .28), (23.6, 74, .28), (23.9, 72, .55), (24.5, 69, 1.1), (25.7, 72, .28), (26.0, 74, .28), (26.3, 76, .55), (26.9, 81, 1.15), (28.1, 80, .28), (28.4, 81, .28), (28.7, 83, .65)]:
    pon(band(m, d), t, .13, .1, .55); pon(band(m - 12, d), t, .06, -.2, .4)
# comparación y cierre
juguete(29.4, 31.0, .10); pon(golpe(), 29.4, .7, 0, .5)
for m in (45, 57, 64, 69): pon(cuerda(m, 2.8, .4), 29.4, .035, 0, .5)
pon(sube(.6), 31.5, .4, 0, .3); pon(golpe(), 32.1, 1.0, 0, .6); pon(golpe(), 32.4, .5, 0, .3)
for s, (bajo, ac) in enumerate([(45, [57, 60, 64]), (41, [57, 60, 65])]):
    t0 = 32.1 + s * 1.8
    for k in range(3): pon(ks(bajo, .62, .8), t0 + k * b, .4); pon(bombo(.45, 110, 46), t0 + k * b, .35)
    for m in ac: pon(cuerda(m, 1.9), t0, .035, 0, .6)
    for q in range(12): pon(piano(ac[q % 3] + 12, .9), t0 + q * .15, .07, .3 * (-1) ** q, .4)
for t, m, d in [(32.4, 76, .55), (33.0, 74, .25), (33.3, 72, .5), (33.9, 69, 1.1), (35.1, 71, .25), (35.4, 72, .5)]: pon(band(m, d), t, .10, .1, .5)
# ambiente: ciudad desde la noche, lluvia desde "lluvia", truenos
def tramo(x, a, b_, f=.15):
    e = np.zeros(N); i, j = int(a * SR), min(N, int(b_ * SR)); e[i:j] = 1; k = int(f * SR); e[i:i + k] = np.linspace(0, 1, min(k, N - i)); e[max(i, j - k):j] *= np.linspace(1, 0, j - max(i, j - k)); return x * e
for ch in (0, 1):
    ll = filt(ruido(FIN), 700, 7500) * .028 + filt(ruido(FIN), 200, 900) * .012; ci = filt(ruido(FIN), 40, 260) * .05
    for a, z in ((.72, 1.2), (17.3, 36)): M[:, ch] += tramo(ll, a, z)
    M[:, ch] += tramo(ci, 12.5, 36)
for t, g in ((17.35, .5), (28.0, .32)): x = filt(ruido(3.2), 25, 170); e = np.exp(-T(3.2) * 1.1) * (1 + .6 * np.sin(T(3.2) * 11)); pon(x * e / 3 * 2.5, t, g, 0, .5)
for t, m in ((13.4, 66), (15.9, 62), (20.3, 64)): pon(env(chip(m, .22) * 0 + np.sin(2 * np.pi * hz(m) * T(.22)) + np.sin(2 * np.pi * hz(m + 4) * T(.22)) * .8, .01, .05), t, .025, .6, .8)
n = int(2.2 * SR)
for ch in (0, 1):
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2); ir = filt(ir, 150, 6000); ir /= np.sqrt((ir ** 2).sum()); L = N + n; M[:, ch] += np.fft.irfft(np.fft.rfft(RV[:, ch], L) * np.fft.rfft(ir, L), L)[:N] * .5
k = int(.5 * SR); M[-k:] *= np.linspace(1, 0, k)[:, None] ** .7
M = np.tanh(M / np.percentile(np.abs(M), 99.7) * .85); M *= .93 / np.abs(M).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M * 32767).astype('<i2').tobytes())
for a in np.arange(0, 36, 2.4): x = M[int(a * SR):int((a + 2.4) * SR)]; print(round(float(a), 1), round(20 * np.log10(np.sqrt((x ** 2).mean())), 1))
