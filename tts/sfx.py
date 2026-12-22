"""Cama musical + efectos sintetizados debajo de la voz, para cualquier video.
Uso: python tts/sfx.py <id> [tramo:fraccion:efecto ...]
efectos: golpe, sello, bonk, ding, fanfarria, pop, alarma, caja (registradora), notis
Siempre agrega: cama de ritmo suave y un whoosh en cada corte. Escribe public/voz/<id>/mezcla.wav"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf

vid = sys.argv[1]
base = Path(__file__).resolve().parent.parent / "public" / "voz" / vid
tl = json.loads((base / "timeline.json").read_text())
voz, sr = sf.read(base / "voz.wav")
if voz.ndim > 1: voz = voz.mean(1)
n = len(voz) + int(0.6 * sr)
fx = np.zeros(n); cama = np.zeros(n)
rng = np.random.default_rng(3)
def add(buf, sig, t, g=1.0):
    i = int(t * sr); L = min(len(sig), n - i)
    if L > 0 and i >= 0: buf[i:i + L] += sig[:L] * g
def x(d): return np.arange(int(d * sr)) / sr
def beep(f, d=0.12): t = x(d); return np.sin(2*np.pi*f*t) * np.exp(-t*12)
def whoosh(d=0.35):
    t = x(d); env = np.sin(np.pi * t / d) ** 2
    return np.convolve(rng.standard_normal(len(t)), np.ones(25)/25, 'same') * env * 1.6
EF = {
    "golpe": lambda: (lambda t: (np.sin(2*np.pi*(55+130*np.exp(-t*20))*t) + rng.standard_normal(len(t))*0.3*np.exp(-t*20)) * np.exp(-t*6))(x(0.5)),
    "sello": lambda: (lambda t: (rng.standard_normal(len(t))*0.6*np.exp(-t*30) + np.sin(2*np.pi*90*t)*np.exp(-t*12)))(x(0.35)),
    "bonk": lambda: (lambda t: np.sin(2*np.pi*(320*np.exp(-t*6)+80)*t) * np.exp(-t*8))(x(0.4)),
    "ding": lambda: (lambda t: (np.sin(2*np.pi*1318*t) + 0.5*np.sin(2*np.pi*1975*t)) * np.exp(-t*5))(x(0.8)),
    "pop": lambda: (lambda t: np.sin(2*np.pi*(900*np.exp(-t*30)+200)*t) * np.exp(-t*25))(x(0.15)),
    "caja": lambda: np.concatenate([beep(2000, 0.08), np.zeros(int(0.05*sr)), beep(2600, 0.35)]),
    "alarma": lambda: (lambda t: np.sin(2*np.pi*np.cumsum(np.where((t*2.5) % 1 < .5, 880, 660))/sr) * 0.5)(x(2.0)),
    "notis": lambda: np.concatenate([np.concatenate([beep(1400, 0.06), np.zeros(int(0.06*sr))]) for _ in range(14)]),
}
def fanfarria():
    out = np.zeros(int(1.6*sr))
    for i, (f0, st) in enumerate([(523, 0), (659, .15), (784, .3), (1046, .5)]):
        t = x(1.0 if i == 3 else 0.25); s = (np.sign(np.sin(2*np.pi*f0*t))*0.3 + np.sin(2*np.pi*f0*t)) * np.exp(-t*(2 if i == 3 else 8))
        j = int(st*sr); out[j:j+len(s)] += s[:len(out)-j]
    return out
EF["fanfarria"] = fanfarria
tr = {t["id"]: (t["inicioMs"]/1000, t["finMs"]/1000) for t in tl["tramos"]}
b = 60/124
for k in range(int(n/sr/b)):
    t0 = k*b; tt = x(0.2); add(cama, np.sin(2*np.pi*(50+80*np.exp(-tt*30))*tt)*np.exp(-tt*10), t0)
    add(cama, rng.standard_normal(int(0.04*sr))*np.exp(-x(0.04)*90)*0.3, t0 + b/2)
    if k % 2: add(cama, rng.standard_normal(int(0.12*sr))*np.exp(-x(0.12)*25)*0.25, t0)
for i, (id_, (a, z)) in enumerate(tr.items()):
    if i: add(fx, whoosh(), a - 0.15, 0.45)
for ev in sys.argv[2:]:
    id_, frac, ef = ev.split(":")
    a, z = tr[id_]; add(fx, EF[ef](), a + float(frac) * (z - a), 0.8)
mez = np.zeros(n); mez[:len(voz)] += voz
mez += fx * 0.35 + cama * 0.11
mez = mez / np.max(np.abs(mez)) * 0.89
sf.write(base / "mezcla.wav", mez.astype(np.float32), sr)
tl["audio"] = f"voz/{vid}/mezcla.wav"
(base / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1))
print("ok mezcla", round(n/sr, 1), "s")
