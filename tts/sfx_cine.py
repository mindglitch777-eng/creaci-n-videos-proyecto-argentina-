"""Efectos de sonido sintetizados (sin bancos externos ni licencias): python3 tts/sfx_cine.py -> public/sfx/*.wav
whoosh, golpe, pop, tic, riser, flash, ding, tecla, latido."""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sfx')
rng = np.random.default_rng(7)

def guardar(nombre, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, nombre + '.wav'), 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(SR * d)) / SR
def env(d, a, r): x = t(d); return np.minimum(1, x / a) * np.exp(-np.maximum(0, x - a) / r)

def filtro_bp(x, f0, f1, q=6):
    # pasa-banda que barre de f0 a f1 (resonador de 2 polos, muestra a muestra)
    n = len(x); y = np.zeros(n); y1 = y2 = 0.0
    fs = np.geomspace(f0, f1, n)
    for i in range(n):
        w0 = 2 * np.pi * fs[i] / SR; r = 1 - w0 / (2 * q)
        v = (1 - r) * x[i] + 2 * r * np.cos(w0) * y1 - r * r * y2
        y2, y1 = y1, v; y[i] = v
    return y

d = 0.45; n = rng.standard_normal(int(SR * d))
guardar('whoosh', filtro_bp(n, 300, 3500, 3) * np.sin(np.pi * t(d) / d) ** 2)
d = 0.7; x = t(d)
guardar('golpe', np.sin(2 * np.pi * (48 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 7) + 0.35 * rng.standard_normal(len(x)) * np.exp(-x * 60))
d = 0.12; x = t(d)
guardar('pop', np.sin(2 * np.pi * (900 - 2500 * x) * x) * np.exp(-x * 40))
d = 0.05; x = t(d)
guardar('tic', np.sin(2 * np.pi * 2200 * x) * np.exp(-x * 120) + 0.2 * rng.standard_normal(len(x)) * np.exp(-x * 300))
d = 1.4; x = t(d); n = rng.standard_normal(len(x))
guardar('riser', filtro_bp(n, 200, 6000, 4) * (x / d) ** 2 + 0.3 * np.sin(2 * np.pi * (110 + 300 * (x / d) ** 2) * x) * (x / d))
d = 0.25; x = t(d)
guardar('flash', rng.standard_normal(len(x)) * np.exp(-x * 25) * (1 + np.sin(2 * np.pi * 60 * x)) + 0.5 * np.sin(2 * np.pi * 3000 * x) * np.exp(-x * 50))
d = 1.2; x = t(d)
guardar('ding', sum(np.sin(2 * np.pi * f * x) * np.exp(-x * k) for f, k in [(1318, 3), (1976, 4), (2637, 6)]))
d = 0.04; x = t(d)
guardar('tecla', rng.standard_normal(len(x)) * np.exp(-x * 200) + 0.4 * np.sin(2 * np.pi * 1500 * x) * np.exp(-x * 150))
d = 2.0; x = t(d)
guardar('sub', np.sin(2 * np.pi * (40 + 20 * np.exp(-x * 3)) * x) * np.exp(-x * 1.6))
print('ok', os.listdir(OUT))
