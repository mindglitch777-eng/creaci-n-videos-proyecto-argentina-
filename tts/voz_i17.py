#!/usr/bin/env python3
"""i17: intercala en el relato (Charon) las frases reales de Chimera (github.com/jamesondh/chimera-vocal-synth, MIT) y rearma los tiempos.

Las frases salen de `chimera render spanish|notes|beatbox ... male --dialect rioplatense` y van en public/voz/<id>/chimera/.
"""
import json
import subprocess
from pathlib import Path

import numpy as np

SR = 48000
DIR = Path(__file__).resolve().parent.parent / 'public/voz/i17-voz-sin-nadie'
B = 60 / 168  # pulso del canto
# después de qué tramo va cada frase: (archivo, desde, hasta, aceleración, tramo nuevo, [(palabra, segundo)])
FRASES = {
    None: ('hola_male', 0.07, 2.12, 1.0, 'hola', [('Hola.', 0.09), ('Yo', 0.885), ('no', 1.08), ('existo.', 1.27)]),
    'mueve': ('vocales_male', 0.07, 3.0, 1.25, 'vocales', [('AAA', 0.093), ('EEE', 0.715), ('III', 1.277), ('OOO', 1.841), ('UUU', 2.432)]),
    'acento': ('mate_male', 0.15, 2.15, 1.0, 'mate', [('Che,', 0.178), ('¿me', 0.7), ('cebás', 0.86), ('un', 1.27), ('mate?', 1.42)]),
    'canta': ('canto_male', 0.05, 6.4, 1.0, 'canto', [(p, 0.26 + n * B) for p, n in [('No', 0), ('tengo', 1), ('cuerpo', 3), ('ni', 5), ('garganta,', 6), ('y', 9), ('canto', 10), ('más', 12), ('que', 13.5), ('vos.', 14)]]),
}


def leer(ruta, filtro='anull'):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ruta), '-af', filtro, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.float32).copy()


def fuerza(x):
    return np.sqrt((x[np.abs(x) > 0.02] ** 2).mean())


def main():
    relato, tl = leer(DIR / 'relato.wav'), json.loads((DIR / 'relato.json').read_text())
    pedazos, palabras, tramos, t = [], [], [], 0.0

    def frase(clave):
        nonlocal t
        archivo, a, b, vel, tramo, ps = FRASES[clave]
        x = leer(DIR / 'chimera' / f'{archivo}.wav', f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={vel}')
        x *= fuerza(relato) / fuerza(x)
        if tramo == 'canto':  # el ritmo también lo hace Chimera con la boca
            r = leer(DIR / 'chimera/ritmo.wav')[: len(x)]
            x[: len(r)] += r * (0.8 * np.abs(x).max() / np.abs(r).max()) * 0.32
        n = min(480, len(x) // 4)
        x[-n:] *= np.linspace(1, 0, n)
        T = [t + (s - a) / vel for _, s in ps] + [t + len(x) / SR]
        palabras.extend({'text': p, 'startMs': round(max(0, T[i]) * 1000), 'endMs': round(T[i + 1] * 1000), 'tramo': tramo} for i, (p, _) in enumerate(ps))
        tramos.append({'id': tramo, 'inicioMs': round(t * 1000), 'finMs': round((t + len(x) / SR) * 1000)})
        pedazos.extend([x, np.zeros(int(0.1 * SR), np.float32)])
        t += len(pedazos[-2]) / SR + 0.1

    frase(None)
    T = tl['tramos']
    for i, tr in enumerate(T):
        a, b = tr['inicioMs'] / 1000, (T[i + 1]['inicioMs'] / 1000 if i + 1 < len(T) else len(relato) / SR)
        x = relato[int(a * SR) : int(b * SR)]
        for p in tl['palabras']:
            if p['tramo'] == tr['id']:
                palabras.append({**p, 'startMs': round(p['startMs'] + (t - a) * 1000), 'endMs': round(p['endMs'] + (t - a) * 1000)})
        tramos.append({'id': tr['id'], 'inicioMs': round(t * 1000), 'finMs': round((t + b - a) * 1000)})
        pedazos.append(x)
        t += len(x) / SR
        if tr['id'] in FRASES:
            frase(tr['id'])
    todo = np.concatenate(pedazos)
    todo *= 0.95 / max(0.95, np.abs(todo).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(DIR / 'voz.wav')], input=todo.astype(np.float32).tobytes(), check=True)
    (DIR / 'timeline.json').write_text(json.dumps({**tl, 'tramos': tramos, 'palabras': palabras}, ensure_ascii=False))
    print(round(t, 2), ' '.join(f"{p['text']}{p['startMs'] / 1000:.2f}" for p in palabras))


main()
