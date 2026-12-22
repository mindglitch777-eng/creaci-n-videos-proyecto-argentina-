"""Efectos y cama musical sintetizados para el video novato vs pro. Mezcla debajo de la voz.
Uso: python tts/sfx_carrera.py m4-novato-vs-pro  -> public/voz/<id>/mezcla.wav y actualiza timeline.json"""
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
rng = np.random.default_rng(7)
def add(buf, sig, t, g=1.0):
    i = int(t * sr); L = min(len(sig), n - i)
    if L > 0 and i >= 0: buf[i:i + L] += sig[:L] * g
def x(d): return np.arange(int(d * sr)) / sr
def beep(f, d=0.12): t = x(d); return np.sin(2*np.pi*f*t) * np.exp(-t*12)
def paso(): t = x(0.07); return rng.standard_normal(len(t)) * np.exp(-t*60) * 0.5 + np.sin(2*np.pi*90*t)*np.exp(-t*40)
def whoosh(d=0.35):
    t = x(d); ruido = rng.standard_normal(len(t)); env = np.sin(np.pi * t / d) ** 2
    return np.convolve(ruido, np.ones(25)/25, 'same') * env * 1.6
def bonk(): t = x(0.4); return np.sin(2*np.pi*(320*np.exp(-t*6)+80)*t) * np.exp(-t*8)
def golpe(): t = x(0.5); return (np.sin(2*np.pi*(60+120*np.exp(-t*20))*t) + rng.standard_normal(len(t))*0.3*np.exp(-t*20)) * np.exp(-t*6)
def fanfarria():
    out = np.zeros(int(1.6*sr))
    for i, (f0, st) in enumerate([(523, 0), (659, .15), (784, .3), (1046, .5)]):
        t = x(1.0 if i == 3 else 0.25); s = (np.sign(np.sin(2*np.pi*f0*t))*0.3 + np.sin(2*np.pi*f0*t)) * np.exp(-t*(2 if i == 3 else 8))
        j = int(st*sr); out[j:j+len(s)] += s[:len(out)-j]
    return out
tr = {t["id"]: (t["inicioMs"]/1000, t["finMs"]/1000) for t in tl["tramos"]}
# cama: beat a 128 bpm todo el video
b = 60/128
for k in range(int(n/sr/b)):
    t0 = k*b; tt = x(0.2); add(cama, np.sin(2*np.pi*(50+80*np.exp(-tt*30))*tt)*np.exp(-tt*10), t0)
    add(cama, rng.standard_normal(int(0.04*sr))*np.exp(-x(0.04)*90)*0.3, t0 + b/2)
# cuenta regresiva + VS
g0 = tr["golpe"][0]
for i, t in enumerate([0, 7/30, 14/30]): add(fx, beep(660 if i < 2 else 990), g0 + t, 0.6)
add(fx, golpe(), g0 + 14/30, 0.9)
# whoosh en cada corte y pasos en cada par
for id_, (a, z) in tr.items():
    if id_ != "golpe": add(fx, whoosh(), a - 0.15, 0.5)
    if id_.startswith("par") or id_ == "golpe":
        t = a + 0.7
        while t < z:
            add(fx, paso(), t, 0.25); t += 0.18
a, z = tr["par1"]; [add(fx, beep(300 + k*40, 0.1), a + 0.4 + k*0.5, 0.25) for k in range(4)]
a, z = tr["par2"]; add(fx, bonk(), a + 0.35*(z-a), 0.8)
a, z = tr["par4"]; [add(fx, beep(1400, 0.06), a + 0.2 + k*0.12, 0.2) for k in range(30)]
a, z = tr["loco"]; add(fx, fanfarria(), a + 0.4*(z-a), 0.5)
a, z = tr["cta"]; add(fx, beep(1300, 0.3), a + 0.9, 0.4)
mez = np.zeros(n); mez[:len(voz)] += voz
mez += fx * 0.35 + cama * 0.12
mez = mez / np.max(np.abs(mez)) * 0.89
sf.write(base / "mezcla.wav", mez.astype(np.float32), sr)
tl["audio"] = f"voz/{vid}/mezcla.wav"
(base / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1))
print("ok", round(n/sr, 1), "s")
