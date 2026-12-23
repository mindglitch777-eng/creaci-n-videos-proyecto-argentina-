"""Música de d2 (POV: Claude te pide permiso), sintetizada con numpy: python3 tts/musica_permiso.py
Ave Maria (Schubert) y Marcha nupcial (Mendelssohn), las dos en dominio público. -> public/historieta/d2.wav"""
import os, wave
import numpy as np

SR, FIN = 48000, 12.4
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

# 1) Ave Maria: 5 tiempos + tensión
q = 0.98; T0 = 0.05
soprano([(70, 1.5 * q), (69, 0.25 * q), (70, 0.25 * q), (74, 1.5 * q), (72, 0.5 * q), (70, 1.25 * q)], T0, 0.17)
for i, ac in enumerate([(46, 58, 62, 65), (46, 58, 62, 65), (43, 58, 62, 67), (41, 57, 63, 65), (46, 58, 62, 65)]):
    for m in ac[:1]: cuerda(m, T0 + i * q, q * 1.05, 0.05)
    for j, k in enumerate((1, 2, 3, 2, 3, 2)): arpa(ac[k], T0 + i * q + j * q / 6, 0.11, -0.4 + 0.16 * j)
# 2) el dedo va al NO: trémolo que sube
for j, m in enumerate((45, 51, 57, 63)): cuerda(m, 5.3, 2.4, 0.04, -0.4 + j * 0.27, trem=13, a=1.0)
soprano([(75, 0.35), (78, 0.85)], 6.45, 0.13)
for j in range(10): timbal(33, 6.45 + j * 0.13, 0.05 + j * 0.012)
cuerda(55, 7.7, 0.6, 0.05, trem=16); cuerda(65, 7.7, 0.6, 0.05, trem=16)
# 3) clic en 8,3: tresillo y marcha nupcial desde 8,6
for j in range(3): metal(72, 8.3 + j * 0.1, 0.09, 0.07); metal(64, 8.3 + j * 0.1, 0.09, 0.05); metal(67, 8.3 + j * 0.1, 0.09, 0.05)
b = 0.3; t = 8.6
for m, d in [(84, 2), (83, 1.5), (78, 0.5), (81, 1), (79, 1), (77, 1), (74, 1), (72, 4)]:
    metal(m, t, d * b * 0.97, 0.075, 0.1); metal(m - 12, t, d * b * 0.97, 0.05, -0.2); campana(m, t, 0.03, 0.3); t += d * b
for k, d, ac in [(0, 2, (42, 57, 64, 69)), (2, 2, (47, 59, 63, 69)), (4, 1, (41, 57, 60, 65)), (5, 1, (43, 55, 64, 67)), (6, 1, (38, 57, 62, 65)), (7, 1, (43, 55, 59, 65)), (8, 4, (36, 55, 60, 64))]:
    for j, m in enumerate(ac): cuerda(m, 8.6 + k * b, d * b, 0.045, -0.5 + j * 0.3, a=0.02)
for k in (0, 2, 4, 6, 8, 9, 10): timbal(36 if k > 7 else 43, 8.6 + k * b, 0.2)
for j, m in enumerate((84, 79, 76, 72, 84)): campana(m, 11.0 + j * 0.15, 0.06, (-1) ** j * 0.5)
# reverberación de sala
n = int(2.2 * SR); L = N + n
ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2.9)[:, None]; ir[: int(0.012 * SR)] = 0
ir = np.stack([np.convolve(ir[:, c], np.ones(5) / 5, 'same') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
mus = seco + 0.55 * np.fft.irfft(np.fft.rfft(reverb, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]

def sfx(nombre, t0, v):
    w = wave.open(os.path.join(RAIZ, 'public/sfx', nombre + '.wav')); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    x = np.interp(np.arange(0, len(x), w.getframerate() / SR), np.arange(len(x)), x); i = int(t0 * SR); x = x[: N - i] * v; mus[i:i + len(x)] += x[:, None]
mus /= np.abs(mus).max() / 0.8
for a in [('pop', 0.75, 0.4), ('whoosh', 2.65, 0.3), ('pop', 3.95, 0.35), ('ding', 3.95, 0.25), ('whoosh', 5.1, 0.3), ('golpe', 6.25, 0.6), ('tic', 7.67, 0.5), ('tecla', 8.3, 0.7), ('ding', 8.3, 0.25), ('golpe', 8.6, 0.5), ('pop', 8.95, 0.4), ('pop', 9.25, 0.3)]: sfx(*a)
mus = np.tanh(mus * 1.15) / np.tanh(1.15); mus[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))[:, None]
os.makedirs(os.path.join(RAIZ, 'public/historieta'), exist_ok=True)
with wave.open(os.path.join(RAIZ, 'public/historieta/d2.wav'), 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mus, -1, 1) * 32000).astype(np.int16).tobytes())
