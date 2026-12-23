"""Música de d3 (infidelidad), sintetizada con numpy: python3 tts/musica_infiel.py
Inspirada en la habanera de Carmen (Bizet, 1875, dominio público). -> public/historieta/d3.wav"""
import os, wave
import numpy as np

SR, FIN = 48000, 11.6
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
rng = np.random.default_rng(3)
N = int(SR * FIN)
seco, reverb = np.zeros((N, 2)), np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def pone(x, t0, vol, pan=0.0, rev=0.4):
    i = int(t0 * SR); x = x[: max(0, N - i)] * vol
    lr = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1)
    seco[i:i + len(x)] += lr; reverb[i:i + len(x)] += lr * rev

def env(n, a, r):
    e = np.ones(n); a, r = int(a * SR), int(r * SR)
    e[:a] = np.linspace(0, 1, a) ** 0.7; e[-r:] *= np.linspace(1, 0, r) ** 1.4
    return e

def soprano(notas, t0, vol):  # notas: (midi, segundos); una sola línea ligada
    m = np.concatenate([np.full(int(d * SR), k, float) for k, d in notas]); k = int(0.07 * SR)
    c = np.cumsum(np.pad(m, (k, 0), mode='edge')); m = (c[k:] - c[:-k]) / k
    t = np.arange(len(m)) / SR
    m = m + 0.42 * np.sin(2 * np.pi * 5.7 * t + 0.6 * np.sin(2 * np.pi * 0.7 * t)) * np.minimum(1, t / 0.5)
    f = hz(m); fase = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(len(m))
    for h in range(1, 13):  # vocal "a": resonancias de la voz
        fh = f * h; g = sum(a * np.exp(-((fh - c0) / b) ** 2) for c0, b, a in [(820, 260, 1), (1250, 260, 0.6), (2950, 480, 0.4), (3800, 500, 0.18)]) + 0.2 / h
        x += g * np.sin(h * fase)
    pone(x * env(len(x), 0.12, 0.35) * (0.8 + 0.2 * np.sin(np.pi * t / t[-1])), t0, vol, 0, 0.75)

def cuerda(m, t0, d, vol, pan=0, trem=0.0, a=0.08):
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for det in (-0.07, 0.0, 0.08):
        f = hz(m + det); ph = rng.random() * 6.28
        for h in range(1, 14):
            if f * h < 9000: x += np.sin(2 * np.pi * f * h * t + ph * h) / h ** 1.35
    if trem: x *= 0.6 + 0.4 * np.sin(2 * np.pi * trem * t)
    pone(x * env(n, min(a, d / 3), min(0.15, d / 3)), t0, vol, pan, 0.5)

def arpa(m, t0, vol, pan=0):
    t = np.arange(int(1.3 * SR)) / SR; f = hz(m)
    pone(sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2.6 + h * 1.4)) / h ** 1.2 for h in range(1, 7)), t0, vol, pan, 0.4)

def metal(m, t0, d, vol, pan=0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m); br = 0.35 + 0.65 * np.exp(-t * 5)
    x = sum(np.sin(2 * np.pi * f * h * t + 0.02 * h * np.sin(34 * t)) * (br ** (h * 0.35)) / h ** 0.85 for h in range(1, 15) if f * h < 10000)
    pone(x * env(n, 0.018, min(0.09, d / 3)), t0, vol, pan, 0.35)

def campana(m, t0, vol, pan=0):
    t = np.arange(int(2.2 * SR)) / SR; f = hz(m)
    pone(sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 1.6), (2.0, 0.6, 2.2), (2.76, 0.45, 3), (5.4, 0.2, 5)]), t0, vol, pan, 0.5)

def timbal(m, t0, vol):
    t = np.arange(int(0.9 * SR)) / SR
    pone(np.sin(2 * np.pi * hz(m) * t + 3 * np.exp(-t * 40)) * np.exp(-t * 5), t0, vol, 0, 0.3)

# habanera: bajo re-la-fa-la, melodía cromática; compás = 1,2 s
b = 0.6
for k in range(7):
    t0 = 0.05 + k * 2 * b
    if t0 > 8.4: break
    for m, x in [(38, 0), (45, 0.75), (53, 1), (45, 1.5)]:
        arpa(m, t0 + x * b, 0.3, -0.2); cuerda(m, t0 + x * b, 0.24, 0.05, -0.3, a=0.01)
frase = [(74, .5), (73, .5), (72, .5), (72, 1 / 6), (72, 1 / 6), (72, 1 / 6), (71, .5), (70, .5), (69, 1.0)]
def melodia(t0, tr, inst):
    t = t0
    for m, x in frase:
        d = x * b
        if inst == 'voz': pass
        elif inst == 'cuerda': cuerda(m + tr, t, d * 1.02, 0.07, 0.15, a=0.02); cuerda(m + tr - 12, t, d, 0.04, 0.3, a=0.02)
        else: arpa(m + tr, t, 0.28, 0.2); arpa(m + tr + 12, t, 0.12, 0.35)
        t += d
    if inst == 'voz': soprano([(m + tr, x * b) for m, x in frase], t0, 0.17)
melodia(0.05, 0, 'voz')
melodia(2.45, 0, 'arpa')
melodia(3.65, -5, 'cuerda'); melodia(3.65, 0, 'voz')
melodia(6.05, 0, 'arpa')
for m in (62, 65, 69): cuerda(m, 7.2, 1.5, 0.025, trem=11, a=0.8)
# la puerta: tan tan TAAAN
for t0, d, ac in [(9.0, 0.22, (38, 50, 53, 57)), (9.3, 0.22, (37, 49, 52, 58)), (9.6, 1.9, (36, 48, 51, 54, 57, 63))]:
    for j, m in enumerate(ac): metal(m, t0, d, 0.06, -0.5 + j * 0.2); cuerda(m + 12, t0, d, 0.04, 0.5 - j * 0.2, trem=14 if d > 1 else 0, a=0.01)
    timbal(38, t0, 0.35)
# reverberación de sala
n = int(2.2 * SR); L = N + n
ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2.9)[:, None]; ir[: int(0.012 * SR)] = 0
ir = np.stack([np.convolve(ir[:, c], np.ones(5) / 5, 'same') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
mus = seco + 0.55 * np.fft.irfft(np.fft.rfft(reverb, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]

def sfx(nombre, t0, v):
    w = wave.open(os.path.join(RAIZ, 'public/sfx', nombre + '.wav')); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    x = np.interp(np.arange(0, len(x), w.getframerate() / SR), np.arange(len(x)), x); i = int(t0 * SR); x = x[: N - i] * v; mus[i:i + len(x)] += x[:, None]
mus /= np.abs(mus).max() / 0.8
n0, n1 = int(3.55 * SR), int(7.1 * SR); llu = np.convolve(rng.standard_normal(n1 - n0), [1, -0.6], 'same') * 0.018; mus[n0:n1] += llu[:, None]
for a in [('golpe', 0.0, 0.35), ('whoosh', 3.42, 0.35), ('golpe', 5.2, 0.5), ('whoosh', 6.97, 0.35), ('pop', 7.45, 0.4), ('pop', 7.8, 0.4), ('golpe', 9.1, 0.8), ('pop', 9.95, 0.5)]: sfx(*a)
mus = np.tanh(mus * 1.15) / np.tanh(1.15); mus[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))[:, None]
os.makedirs(os.path.join(RAIZ, 'public/historieta'), exist_ok=True)
with wave.open(os.path.join(RAIZ, 'public/historieta/d3.wav'), 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mus, -1, 1) * 32000).astype(np.int16).tobytes())
