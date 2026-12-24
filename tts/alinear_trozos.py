#!/usr/bin/env python3
"""Tiempos por palabra exactos: corta la voz en sus pausas y Gemini solo dice qué parte del guion va en cada trozo.

uso: GEMINI_API_KEY=... python3 tts/alinear_trozos.py <id>
Pedirle a Gemini los segundos directamente falla por hasta medio segundo: acá los tiempos salen del audio.
"""
import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import unicodedata
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MODELOS = ['gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest']


def ffmpeg(*a):
    return subprocess.run(['ffmpeg', '-hide_banner', *a], capture_output=True, text=True, check=True).stderr


def limpia(s):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())


def main():
    ident = sys.argv[1]
    carpeta = RAIZ / 'public/voz' / ident
    voz = str(carpeta / 'voz.wav')
    guion = json.loads((RAIZ / 'content/videos' / f'{ident}.json').read_text())
    s = ffmpeg('-i', voz, '-af', 'silencedetect=n=-38dB:d=0.09', '-f', 'null', '-')
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voz], capture_output=True, text=True).stdout)
    ini = [0.0] + [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', s)]
    fin = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', s)] + [dur]
    trozos = [(a, b) for a, b in zip(ini, fin) if b - a > 0.15]

    partes = []
    with tempfile.TemporaryDirectory() as tmp:
        for n, (a, b) in enumerate(trozos):
            ffmpeg('-y', '-ss', str(max(0, a - 0.05)), '-to', str(b + 0.05), '-i', voz, f'{tmp}/c.mp3')
            partes += [{'text': f'TROZO {n}:'}, {'inline_data': {'mime_type': 'audio/mp3', 'data': base64.b64encode(Path(f'{tmp}/c.mp3').read_bytes()).decode()}}]
    texto = ' '.join(t['vo'] for t in guion['tramos'])
    partes.append({'text': f'Estos trozos de audio, en orden, juntos dicen este guion: «{texto}». Decime qué parte exacta del guion dice cada trozo. Entre todos cubren el guion completo, sin repetir ni saltear. SOLO JSON: [[n, texto], ...]'})
    cuerpo = json.dumps({'contents': [{'parts': partes}], 'generationConfig': {'responseMimeType': 'application/json', 'temperature': 0}}).encode()
    peso = lambda p: len(limpia(p)) + 1.2 + (3 if p.strip('.,:?!¿¡').isupper() and len(p) < 6 else 0)
    palabras = [(p, t['id']) for t in guion['tramos'] for p in t['vo'].split()]
    for modelo in MODELOS * 3:
        try:
            req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent', data=cuerpo, headers={'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
            r = json.loads(json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['text'])
        except Exception as e:  # cupo agotado o respuesta rota: probar con el siguiente
            print('  …', modelo, str(e)[:70], file=sys.stderr)
            time.sleep(4)
            continue
        if [limpia(p) for _, x in r for p in x.split()] == [limpia(p) for p, _ in palabras]:
            # si corrió los trozos un lugar, alguno queda con un ritmo imposible (muchas letras en nada de tiempo)
            ritmos = [sum(peso(p) for p in x.split()) / (trozos[int(n)][1] - trozos[int(n)][0]) for n, x in r]
            medio = sum(peso(p) for p, _ in palabras) / sum(b - a for a, b in trozos)
            if len({int(n) for n, _ in r}) == len(trozos) and max(ritmos) < medio * 1.75:
                break
        print('  …', modelo, 'no cubre el guion o corrió los trozos', file=sys.stderr)
    else:
        raise SystemExit('No se pudo alinear: ningún modelo devolvió el guion completo.')

    lista, k = [], 0
    for n, x in r:
        a, b = trozos[int(n)]
        habla = b - a
        suyas = palabras[k : k + len(x.split())]
        k += len(suyas)
        total = sum(peso(p) for p, _ in suyas)
        for p, tramo in suyas:
            largo = habla * peso(p) / total
            lista.append({'text': p, 'startMs': int(a * 1000), 'endMs': int((a + largo) * 1000), 'tramo': tramo})
            a += largo
    linea = json.loads((carpeta / 'timeline.json').read_text())
    linea['palabras'] = lista
    for t in linea['tramos']:
        suyas = [p for p in lista if p['tramo'] == t['id']]
        t['inicioMs'], t['finMs'] = suyas[0]['startMs'], suyas[-1]['endMs']
        print(t['id'], ' '.join(f"{p['text']}@{p['startMs'] / 1000:.2f}" for p in suyas))
    (carpeta / 'timeline.json').write_text(json.dumps(linea, ensure_ascii=False, indent=1))


main()
