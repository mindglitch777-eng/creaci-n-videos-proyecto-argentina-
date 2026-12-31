#!/usr/bin/env python3
"""Música y efectos de cada video de la serie "formatos". uso: python3 tts/musica_formatos.py p01 salida.wav"""
from sonido import *
def pausa(ruta):
    P = Pista(8, True); b = .5; ENTRA = [1.62, 3.42, 5.5, 7.2]  # 120 bpm, 16 pulsos justos
    MEL = [64, 67, 71, 67, 63, 66, 71, 66, 62, 65, 69, 65, 59, 63, 66, 71]
    for i in range(16):
        r = [40, 39, 38, 35][i // 4]; P.pon(bajo(r + (12 if i % 2 else 0), .35), i * b, .5)
        P.pon(pizz(MEL[i] + 12), i * b, .5, .25, .3); P.pon(pizz(MEL[(i + 2) % 16]), i * b + .25, .32, -.3, .3)
        P.pon(filt(ruido(.02), 2500, 9000) * np.exp(-T(.02) * 200), i * b, .5, .4); P.pon(filt(ruido(.02), 1800, 6000) * np.exp(-T(.02) * 200), i * b + .25, .3, -.4)
        if i % 2: P.pon(caja(.1), i * b, .16)
    for a in ENTRA:
        P.pon(zum(.3, 400, 3000), a - .3, .35); P.pon(chispa(.25), a, .8); P.pon(golpe(.5, 50), a, .55)
        for m in (64, 68, 71, 76): P.pon(bronce(m, .3), a, .16, rng.uniform(-.4, .4), .25)
        P.pon(gente(.5), a, .8, 0, .3); P.pon(campana(88, .5), a, .2, .3, .3)
        P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(500, 90, int(.35 * SR))) / SR) * np.linspace(1, 0, int(.35 * SR)), a + .16, .22)
    P.fin(ruta, .9)
def compas(P, t0, t1, b, ac, vol=1., per=1, mel=None):  # acompañamiento: bajo, pizzicato y percusión sobre una lista de acordes (bajo, notas)
    i = 0; t = t0
    while t < t1 - .05:
        r, n = ac[(i // 8) % len(ac)]
        if i % 2 == 0: P.pon(bajo(r + (12 if i % 8 == 6 else 0), b * .9), t, .5 * vol)
        P.pon(pizz(n[i % len(n)] + 12, .4), t, .34 * vol, .3 * (-1) ** i, .3)
        if per: P.pon(plat(), t, .1 * vol, .3); i % 4 == 0 and P.pon(bombo(.3), t, .55 * vol); i % 4 == 2 and P.pon(caja(), t, .3 * vol)
        if mel and mel[i % len(mel)]: P.pon(piano(mel[i % len(mel)], .8), t, .22 * vol, -.2, .4)
        i += 1; t += b / 2
def acorde(P, t, n, f=cuerdas, d=1.5, g=.1, **k):
    for m in n: P.pon(f(m, d, **k), t, g, rng.uniform(-.5, .5), .5)
def p01(ruta):
    P = Pista(28.5); b = .5; A = [(33, [57, 60, 64, 60]), (33, [57, 60, 64, 67]), (29, [57, 60, 65, 60]), (28, [56, 59, 64, 62])]; ME = [76, 0, 0, 75, 76, 0, 72, 0, 71, 0, 69, 0, 0, 0, 68, 0]
    P.pon(golpe(), 0, 1, 0, .4); acorde(P, 0, [57, 60, 64, 69], d=2, g=.14, a=.02); compas(P, .25, 3, b, A, .8); P.pon(sube(.5), 2.65, .3); P.pon(golpe(2), 3.15, 1, 0, .6); acorde(P, 3.15, [45, 51, 57, 63], bronce, 1.4, .16)
    compas(P, 4.8, 9.05, b, A, .9, 1, ME); compas(P, 9.05, 11.05, b, A[2:], .9, 1, ME); compas(P, 12.9, 14.6, b, A, .7, 0)
    for t in (4.8, 9.05, 12.9, 22.05, 24.85): P.pon(zum(.35), t - .2, .5); P.pon(bombo(.5), t, .7); P.pon(campana(81), t, .14, .2, .4)
    for i in range(12): P.pon(plat(.05), 6.9 + i / 8, .35, .4); P.pon(pop(700 + i * 40), 6.9 + i / 8, .12)
    for i in range(3): P.pon(pop(420 + i * 90), 9.78 + i * .4, .5, [-.5, 0, .5][i])
    P.pon(zum(.3, 400, 3000), 11.0, .7); P.pon(golpe(1.2, 45), 11.2, .8, 0, .4); acorde(P, 11.2, [52, 56, 59, 65], cuerda_p, 1.4, .3)
    P.pon(sube(.6), 14.3, .4); P.pon(golpe(2.5, 30), 14.9, 1.1, 0, .8); acorde(P, 14.95, [45, 52, 60, 64], cuerdas, 3.4, .13, a=.5)
    for i in range(6): P.pon(piano([69, 72, 76, 75, 72, 68][i], 1.4), 15.2 + i * .5, .3, 0, .7)
    for i in range(7): P.pon(filt(ruido(.02), 2500, 8000) * np.exp(-T(.02) * 200), 15 + i * .5, .5, .4 * (-1) ** i, .5)
    for i in range(16): P.pon(campana([69, 70, 73, 76, 77, 76, 73, 70][i % 8] + 12, .8), 18.3 + i * .235, .1, .5 * (-1) ** i, .7)
    acorde(P, 18.3, [45, 57, 61, 64], cuerdas, 3.7, .1); P.pon(zum(1.2, 1500, 9000), 18.3, .25, 0, .5); P.pon(pop(300), 20.45, .5)
    B = [(29, [57, 60, 65, 69]), (31, [59, 62, 67, 71]), (36, [60, 64, 67, 72])]; compas(P, 22.05, 24.8, b, B, .75, 0, [72, 0, 76, 0, 79, 0, 76, 0]); compas(P, 24.85, 27.6, b, [B[2], B[2]], 1, 1, [84, 0, 79, 84, 0, 88, 0, 0]); P.pon(golpe(1), 24.9, .6); P.pon(golpe(1.2), 25.3, .8, 0, .4); acorde(P, 25.3, [60, 64, 67, 72], bronce, .5, .12); acorde(P, 27.6, [48, 60, 64, 67, 72], piano, .9, .3); P.fin(ruta, 1.2)
def p02(ruta):  # drama de película cuando grita el nene, milonga tranquila cuando habla el viejo
    P = Pista(25); b = .46; AM = [(33, [57, 60, 64, 60]), (28, [56, 59, 62, 64])]; T1 = [69, 0, 72, 0, 71, 69, 68, 0, 64, 0, 68, 0, 71, 0, 0, 0]
    def drama(t0, t1, r):
        P.pon(golpe(1.4, 36), t0, .9, 0, .4); acorde(P, t0, [r, r + 7, r + 12, r + 15], bronce, t1 - t0, .1); acorde(P, t0, [r + 24, r + 25], cuerdas, t1 - t0, .05, a=.05); t = t0; i = 0
        while t < t1 - .05: P.pon(pizz(r + 12 + [0, 0, 3, 0, 1, 0][i % 6], .2), t, .4); P.pon(bombo(.25), t, .4 if i % 3 == 0 else .15); t += .16; i += 1
        t = t0
        while t < t1: P.pon(golpe(.9, 30), t, .5, -.3, .4); t += .92
    def milonga(t0, t1):
        i = 0; t = t0
        while t < t1 - .1:
            r, n = AM[(i // 8) % 2]
            if i % 8 in (0, 3, 4, 6): P.pon(bajo(r + (7 if i % 8 == 6 else 0), .35), t, .5)
            P.pon(pizz(n[i % 4] + 12, .3), t, .3, .3 * (-1) ** i, .3)
            if T1[i % 16]: P.pon(bando(T1[i % 16], .4), t, .1, -.2, .35)
            t += b / 2; i += 1
    drama(0, 3.05, 33); milonga(3.12, 4.62); drama(4.62, 6.2, 34); milonga(6.25, 7.65); drama(7.7, 10.1, 35); milonga(10.15, 12.3); drama(12.35, 14.4, 36); milonga(14.45, 16.8)
    for t in (3.12, 6.25, 10.15, 14.45): P.pon(filt(ruido(.12), 300, 4000) * np.linspace(1, 0, int(.12 * SR)), t - .05, .4); P.pon(zum(.3), t - .15, .4)
    x = filt(ruido(25), 1500, 9000) * (rng.random(int(25 * SR)) > .9985); P.pon(filt(np.convolve(x, np.exp(-T(.004) * 900), 'same'), 900, 9000), 0, 1.1)
    for t in (3.2, 6.45, 6.62, 6.78, 6.95): P.pon(filt(ruido(.5), 3500, 11000) * np.exp(-T(.5) * 7), t, .3); P.pon(pop(900), t, .12)
    P.pon(zum(2, 200, 1600), 8.2, .8, -.4, .3); P.pon(zum(2.2, 300, 2400), 9.9, .6)
    P.pon(golpe(1.4, 40), 16.95, 1.1, 0, .4); P.pon(chispa(.5), 16.95, .9); P.pon(filt(ruido(1.2), 2000, 9000) * np.exp(-T(1.2) * 3), 17, .4); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(700, 90, int(1. * SR))) / SR) * np.linspace(1, 0, int(1. * SR)), 17.2, .16)
    P.pon(campana(88), 18.45, .25, 0, .4); acorde(P, 18.45, [57, 61, 64, 69], cuerdas, 1.9, .09)
    B = [(33, [57, 61, 64, 69]), (38, [62, 66, 69, 74]), (28, [56, 59, 64, 68]), (33, [57, 61, 64, 69])]; compas(P, 20.15, 24.3, b, B, .9, 1, [81, 0, 85, 0, 88, 0, 85, 0])
    for i in range(260): t = 20.3 + rng.random() * 4.5; P.pon(filt(ruido(.03), 700, 5000) * np.exp(-T(.03) * 130), t, .16 * min(1, (25 - t) / 1.5), rng.uniform(-.8, .8), .25)
    P.pon(gente(1.1), 20.35, .7, 0, .4); P.pon(gente(1.1, 1.2), 21.9, .5, .3, .4); P.pon(campana(93), 22.5, .2, 0, .4); acorde(P, 24.3, [45, 57, 61, 64, 69], piano, .7, .3); P.fin(ruta, 1.1)
def p03(ruta):  # chat en silencio, piano tierno, cuenta regresiva y fuegos
    P = Pista(28); o = 1.7
    def tecla(t, g=.35): P.pon(filt(ruido(.03), 1500, 7000) * np.exp(-T(.03) * 160), t, g, rng.uniform(-.2, .2), .1); P.pon(pop(180), t, g * .25)
    def fuego(t, g=.6, p=0): n = int(.45 * SR); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(700, 2100, n)) / SR) * np.linspace(0, 1, n) ** 2 * .3, t - .45, g * .3, p, .3); P.pon(golpe(1.2, 42), t, g * .7, p, .5); P.pon(filt(ruido(1.4), 2500, 12000) * (rng.random(int(1.4 * SR)) > .93) * np.exp(-T(1.4) * 2.6) * 1.6, t + .06, g * .5, -p, .5)
    P.pon(golpe(1.5), 0, .9, 0, .4); acorde(P, 0, [60, 64, 67, 72, 76], bronce, 1.5, .1); acorde(P, 0, [48, 60, 64, 67], cuerdas, 1.7, .1, a=.03); fuego(.45, .5, -.4); fuego(1.0, .5, .4)
    P.pon(zum(.35, 3000, 200), o - .2, .7)
    for i in range(18): tecla(o + .05 + i * .066, .3 + .15 * rng.random())
    P.pon(pop(620), o + 1.5, .6, .3); P.pon(zum(.2, 500, 3000), o + 1.45, .3)
    for t in (2.7, 4.3): P.pon(pop(430), o + t, .5, -.3); [tecla(o + t + i * .06, .12) for i in range(10 if t < 3 else 6)]
    ME = [(0, 72), (.5, 76), (1, 79), (1.75, 76), (2.25, 77), (2.75, 74), (3.5, 72), (4, 71), (4.6, 72)]
    for a, m in ME: P.pon(piano(m, 1.6), o + 2.8 + a * 1.35, .3, .1, .6)
    for a, n in ((0, [48, 55, 64]), (2.4, [53, 57, 60]), (4.7, [43, 50, 59]), (6.5, [48, 55, 64])): [P.pon(piano(m, 2.4), o + 2.8 + a + i * .16, .24, -.2, .6) for i, m in enumerate(n)]
    for i in range(70): t = o + 5.3 + rng.random() ** .7 * 1.2; P.pon(filt(ruido(.015), 2500, 10000) * np.exp(-T(.015) * 260), t, .3, rng.uniform(-.6, .6), .3); i % 3 or P.pon(campana(84 + [0, 3, 5, 7, 10][i % 5], .4), t, .035, rng.uniform(-.6, .6), .5)
    for i in range(3): P.pon(pop(520 + 120 * i), o + 7.05 + i * .28, .35)
    P.pon(campana(93), o + 8.35, .16, -.3, .5); P.pon(campana(96), o + 8.42, .14, .3, .5)
    for i in range(5):
        t = o + 9.6 + i * .92; P.pon(golpe(.8, 50), t, .55 + i * .08, 0, .3); P.pon(campana(76, .7), t, .22, 0, .4); acorde(P, t, [[55, 62, 67], [55, 62, 67], [57, 64, 69], [57, 64, 69], [59, 65, 67, 74]][i], cuerdas, .92, .07 + i * .02, a=.05)
        for k in range(4): P.pon(plat(.05), t + k * .23, .2 + i * .04, .3)
        for k in range(2 + i): P.pon(caja(.12), t + k * .92 / (2 + i), .08 + i * .035)
    P.pon(sube(1.8), o + 12.4, .5); z = o + 14.2; P.pon(golpe(2.4, 30), z, 1.1, 0, .7); P.pon(gente(1.6), z, .6, -.3, .5); P.pon(gente(1.6, 1.2), z + .5, .45, .3, .5)
    for i, t in enumerate([z + .16, z + .32] + [z + .4 + j * .52 for j in range(19)]): fuego(t, .5 if t < z + 3.6 else .24, rng.uniform(-.7, .7))
    A = [(36, [60, 64, 67, 72]), (43, [59, 62, 67, 71]), (33, [57, 60, 64, 69]), (41, [57, 60, 65, 69])]; compas(P, z, z + 3.6, .45, A, 1, 1, [84, 0, 88, 86, 84, 0, 79, 0, 83, 0, 86, 84, 83, 0, 79, 0]); [acorde(P, z + i * 1.8, A[i][1], bronce, 1.7, .08) for i in range(2)]
    q = z + 3.6
    for i, (r, n) in enumerate(((33, [57, 60, 64]), (41, [57, 60, 65]), (36, [55, 60, 64]), (43, [55, 59, 62]), (36, [55, 60, 64, 72]))): d = 1.75; acorde(P, q + i * d, [r + 12] + n, cuerdas, d + .2, .085, a=.25); [P.pon(piano([n[0] + 12, n[1] + 12, n[2] + 12, n[1] + 24][k], 1.5), q + i * d + k * d / 4, .24, .2, .6) for k in range(4)]
    P.pon(campana(98, 2), o + 19.3, .5, .3, .7); P.pon(campana(101, 2), o + 19.33, .4, -.2, .7); P.pon(golpe(.8, 60), o + 19.3, .5)
    for i in range(14): tecla(o + 20.6 + i * .1, .1)
    P.pon(pop(500), o + 23.7, .5); P.pon(golpe(1, 48), o + 24.05, .6, 0, .3); P.fin(ruta, 1.6)
if __name__ == '__main__': globals()[sys.argv[1]](sys.argv[2])
