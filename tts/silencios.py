"""Lista los pedazos hablados de una voz: python3 tts/silencios.py voz.wav [silencio mínimo en centésimas]"""
import sys, wave, numpy as np
w = wave.open(sys.argv[1]); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; v = r // 100; mi = int(sys.argv[2]) if len(sys.argv) > 2 else 12
e = np.array([abs(x[i:i + v]).max() for i in range(0, len(x), v)]); s = e < .02; i = 0; p = None; o = []
while i < len(s):
    if s[i]:
        j = i
        while j < len(s) and s[j]: j += 1
        if p is not None and j - i >= mi: o.append(f'{p/100:.2f}-{i/100:.2f}'); p = None
        i = j
    else: p = i if p is None else p; i += 1
if p is not None: o.append(f'{p/100:.2f}-{len(s)/100:.2f}')
print(' '.join(o))
