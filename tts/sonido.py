"""Instrumentos y efectos sintetizados para la serie "formatos" (todo propio, sin muestras). Uso: from sonido import *"""
import wave, sys
import numpy as np
SR = 48000; rng = np.random.default_rng(8)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
class Pista:
    def __init__(s, dur, lazo=False): s.n = int(dur * SR); s.m = np.zeros((s.n, 2)); s.r = np.zeros((s.n, 2)); s.lazo = lazo
    def pon(s, x, t, g=1., pan=0., rev=0.):
        i = int(t * SR); e = np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, x * np.sqrt((1 + pan) / 2) * 1.414], 1) * g
        if s.lazo: k = (i + np.arange(len(e))) % s.n; np.add.at(s.m, k, e); np.add.at(s.r, k, e * rev)
        elif i < s.n: e = e[:s.n - i]; s.m[i:i + len(e)] += e; s.r[i:i + len(e)] += e * rev
    def fin(s, ruta, sala=1.6, vol=.9):
        k = T(sala * 1.6); ir = np.stack([rng.standard_normal(len(k)), rng.standard_normal(len(k))], 1) * np.exp(-k * 4.6 / sala)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); N = s.n if s.lazo else s.n + len(k)
        out = s.m.copy()
        for c in (0, 1):
            h = np.zeros(N); L = min(N, len(k)); h[:L] = ir[:L, c]; y = np.fft.irfft(np.fft.rfft(s.r[:, c], N) * np.fft.rfft(h), N); out[:, c] += filt(y[:s.n], 180, 6500)
        out = np.tanh(out * 1.1 / max(.25, np.percentile(np.abs(out), 99.7)) * vol); out /= max(1, np.abs(out).max() / .95); graba(ruta, out)
def graba(p, x):
    w = wave.open(p, 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def lee(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).mean(1) / 32768; r = w.getframerate(); n = int(len(x) * SR / r); return np.interp(np.arange(n) * r / SR, np.arange(len(x)), x)
def filt(x, lo=0, hi=2e4):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (f / hi) ** 4) * (1 if lo <= 0 else 1 / (1 + (lo / np.maximum(f, 1)) ** 4)), len(x))
ruido = lambda d: rng.standard_normal(int(d * SR))
def env(x, a, r): n = len(x); e = np.ones(n); A = max(1, min(int(a * SR), n // 2)); Q = max(1, min(int(r * SR), n // 2)); e[:A] = np.linspace(0, 1, A); e[-Q:] *= np.linspace(1, 0, Q); return x * e
def cuerda_p(m, d, br=.5):
    n = int(SR / hz(m)); b = filt(rng.standard_normal(n), 0, 3500 * br + 400); o = np.zeros(int(d * SR)); o[:n] = b / (np.abs(b).max() + 1e-9); k = n; L = len(o)
    while k < L: s = o[k - n:k]; y = .996 * .5 * (s + np.roll(s, 1)); e = min(n, L - k); o[k:k + e] = y[:e]; k += n
    return env(o, .001, .03)
def piano(m, d): t = T(d); f = hz(m); return env(sum(np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * t) / h ** 1.4 * np.exp(-t * (1.6 + .8 * h)) for h in range(1, 9)), .003, .04)
def pizz(m, d=.35): t = T(d); f = hz(m); return env(sum(np.sin(2 * np.pi * f * h * t) / h ** 1.2 * np.exp(-t * (9 + 4 * h)) for h in range(1, 8)), .002, .05)
def cuerdas(m, d, a=.35): t = T(d); return env(sum(np.sin(2 * np.pi * hz(m) * h * (1 + q) * t + q * 4500 + .15 * np.sin(2 * np.pi * 5.2 * t + h)) / h ** 1.25 for h in range(1, 10) for q in (-.0022, .0004, .0027)) / 3, a, min(.4, d / 3))
def bando(m, d): t = T(d); f = hz(m); v = 1 + .1 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .4); return env(np.tanh(sum(np.sin(2 * np.pi * f * h * k * t) / h ** .85 * (.55 if h % 2 == 0 else 1) for h in range(1, 15) for k in (1, 1.0035)) / 2 * v * .8), .03, .08)
def bajo(m, d): t = T(d); return env(np.tanh((np.sin(2 * np.pi * hz(m) * t) + .4 * np.sin(4 * np.pi * hz(m) * t)) * 1.4) * np.exp(-t * 2.2), .004, .04)
def bronce(m, d): t = T(d); f = hz(m); b = np.minimum(1, t / .08); return env(sum(np.sin(2 * np.pi * f * h * t) / h * b ** (h * .5) for h in range(1, 12)), .03, .12)
def campana(m, d=1.2): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * h * t) * a * np.exp(-t * r) for h, a, r in ((1, 1, 3), (2.76, .5, 5), (5.4, .25, 9), (8.9, .12, 14)))
def bombo(d=.5, a=120, b=45): t = T(d); return np.sin(2 * np.pi * (b * t + (a - b) / 18 * (1 - np.exp(-18 * t)))) * np.exp(-t * 6)
def caja(d=.18): t = T(d); return filt(ruido(d), 1200, 9000) * np.exp(-t * 26) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def plat(d=.06): return filt(ruido(d), 7000, 16000) * np.exp(-T(d) * 70)
def golpe(d=1.6, f=34): x = bombo(d, 150, f) * 1.3; return x + filt(ruido(d), 0, 900) * np.exp(-T(d) * 6) * .6
def zum(d=.4, a=600, b=5000): t = T(d); return filt(ruido(d), a, b) * np.sin(np.pi * t / d) ** 2
def sube(d): t = T(d); return filt(ruido(d), 900, 7000) * (t / d) ** 3
def pop(f=500): t = T(.09); return np.sin(2 * np.pi * (f * t + f * 6 * t * t)) * np.exp(-t * 45)
def chispa(d=.2): t = T(d); return filt(ruido(d) * (rng.random(int(d * SR)) > .9), 2500, 15000) * np.exp(-t * 14) * 2 + np.sign(np.sin(2 * np.pi * 100 * t)) * np.exp(-t * 18) * .2
def gente(d=.9, f=1.):  # muchedumbre: voces en "eee"
    t = T(d); o = np.zeros(len(t))
    for _ in range(14): p = rng.uniform(170, 420) * f; v = p * (1 + .08 * np.sin(2 * np.pi * rng.uniform(1, 3) * t + rng.uniform(0, 6)) + .1 * np.minimum(1, t / .25)); ph = 2 * np.pi * np.cumsum(v) / SR; s = sum(np.sin(ph * h) * (np.exp(-((h * p - 500) / 250) ** 2) + .8 * np.exp(-((h * p - 1900) / 500) ** 2) + .05) for h in range(1, 14)); o += s
    return env(o / 14 + filt(ruido(d), 1500, 5000) * .05, .05, d * .5)
