#!/usr/bin/env python3
"""Tiempos por palabra sin API: corta la voz en sus pausas y reparte el guion entre los trozos por programación dinámica
(cada trozo tiene que durar lo que pesan sus palabras y conviene que empiece después de un signo de puntuación).

uso: python3 tts/alinear_ritmo.py <id>   (reemplaza a alinear_trozos.py cuando Gemini está sin cupo)
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def limpia(s):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())


def peso(p):  # sílabas aproximadas
    return max(1, len(re.findall('[aeiou]+', limpia(p)))) + 0.12 * len(limpia(p)) + (0.6 if re.search('[.:?!,]$', p) else 0)


def main():
    ident = sys.argv[1]
    carpeta = RAIZ / 'public/voz' / ident
    guion = json.loads((RAIZ / 'content/videos' / f'{ident}.json').read_text())
    s = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(carpeta / 'voz.wav'), '-af', 'silencedetect=n=-36dB:d=0.085', '-f', 'null', '-'], capture_output=True, text=True).stderr
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(carpeta / 'voz.wav')], capture_output=True, text=True).stdout)
    ini = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', s)]
    fin = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', s)]
    if not fin or fin[0] > 0.02:
        ini = [0.0] + ini
    else:
        fin = fin[1:]
    fin.append(dur)
    trozos = [(a, b) for a, b in zip(ini, fin) if b - a > 0.155]
    pal = [(p, t['id']) for t in guion['tramos'] for p in t['vo'].split()]
    ac = [0]
    for p, _ in pal:
        ac.append(ac[-1] + peso(p))
    r = sum(b - a for a, b in trozos) / ac[-1]
    fuerte = [0] + [2 if re.search('[.?!:]$', p) else 1 if p.endswith(',') else 0 for p, _ in pal]
    N, M, INF = len(pal), len(trozos), 1e9
    D = [[INF] * (N + 1) for _ in range(M + 1)]
    V = [[0] * (N + 1) for _ in range(M + 1)]
    D[0][0] = 0
    for m in range(1, M + 1):
        a, b = trozos[m - 1]
        hueco = trozos[m][0] - b if m < M else 9
        for n in range(1, N + 1):
            borde = 0 if fuerte[n] == 2 or n == N else (0.05 if hueco < 0.2 else 0.12) if fuerte[n] == 1 else 0.28 + max(0, hueco - 0.12) * 2
            for k in range(max(0, n - 22), n + 1):  # k == n: respiración o ruido suelto, sin palabras
                if D[m - 1][k] >= INF:
                    continue
                e = (ac[n] - ac[k]) * r
                c = D[m - 1][k] + ((b - a - e) ** 2 / (0.10 + 0.25 * e) if n > k else 0.5 + (b - a) * 3) + borde + 0.16 * sum(f == 2 for f in fuerte[k + 1:n])
                if c < D[m][n]:
                    D[m][n], V[m][n] = c, k
    n, lista = N, []
    for m in range(M, 0, -1):
        k, (a, b) = V[m][n], trozos[m - 1]
        tot, out = ac[n] - ac[k], []
        for i in range(k, n):
            l = (b - a) * peso(pal[i][0]) / tot
            out.append({'text': pal[i][0], 'startMs': int(a * 1000), 'endMs': int((a + l) * 1000), 'tramo': pal[i][1]})
            a += l
        lista, n = out + lista, k
        print(f'{trozos[m-1][0]:6.2f} {trozos[m-1][1]-trozos[m-1][0]:5.2f}', ' '.join(p for p, _ in pal[k:k + len(out)]))
    print('costo', round(D[M][N], 2))
    linea = json.loads((carpeta / 'timeline.json').read_text())
    linea['palabras'] = lista
    for t in linea['tramos']:
        q = [p for p in lista if p['tramo'] == t['id']]
        t['inicioMs'], t['finMs'] = q[0]['startMs'], q[-1]['endMs']
    (carpeta / 'timeline.json').write_text(json.dumps(linea, ensure_ascii=False, indent=1))


main()
