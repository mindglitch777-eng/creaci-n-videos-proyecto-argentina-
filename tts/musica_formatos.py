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
def p04(ruta):  # noche de box: metales, bombo y tribuna; se corta con "algo copado"
    P = Pista(25.4); b = .46
    def camp(t, n=3): [P.pon(campana(83, 1.1), t + i * .17, .5, .1, .4) for i in range(n)]
    def pina(t, g=1.): P.pon(golpe(.7, 55), t, g, 0, .2); P.pon(filt(ruido(.14), 700, 6000) * np.exp(-T(.14) * 34), t, .9 * g, 0, .3); P.pon(zum(.18, 500, 4000), t - .16, .5 * g); P.pon(gente(.7), t + .08, .4 * g, rng.uniform(-.5, .5), .5)
    def pelea(t0, t1, g=1.):
        i = 0; t = t0
        while t < t1 - .05:
            r = [40, 40, 43, 38][(i // 8) % 4]; P.pon(bajo(r, .24), t, .5 * g); P.pon(plat(), t, .16 * g, .3)
            if i % 4 in (0, 3): P.pon(bombo(.3), t, .7 * g)
            if i % 4 == 2: P.pon(caja(), t, .45 * g)
            if i % 8 in (0, 3, 6): acorde(P, t, [r + 24, r + 28, r + 31, r + 36], bronce, .2, .075 * g)
            t += b / 2; i += 1
    def tribuna(t0, t1, g):
        t = t0
        while t < t1: P.pon(gente(1.3, rng.uniform(.8, 1.25)), t, g, rng.uniform(-.8, .8), .5); t += .45
    tribuna(0, 6, .16); pelea(0, 6.3); pina(.32, .8); camp(1.5); pina(2.98); pina(3.8, 1.1)
    for i in range(7): pina(4.8 + i * .2, .45)
    P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(900, 60, int(.5 * SR))) / SR) * np.linspace(1, 0, int(.5 * SR)), 6.25, .3); P.pon(zum(1, 300, 2500), 6.3, .5)
    for i in range(6): P.pon(pizz([52, 55, 57, 58, 57, 55][i], .4), 6.9 + i * .32, .5, 0, .3)
    for i in range(5): P.pon(pizz([64, 67, 71, 67, 64][i], .4), 9.1 + i * .36, .45, 0, .3)
    for t, m in ((11.15, 70), (12.1, 66)): P.pon(pop(330), t, .6); P.pon(cuerda_p(m, .9), t, .4, 0, .4); P.pon(cuerda_p(m + 6, .9), t + .12, .3, 0, .4)
    for i in range(7): P.pon(filt(ruido(.03), 200, 3000) * np.exp(-T(.03) * 160), 11.3 + i * .32, .3, 0, .6)
    P.pon(sube(1.6), 13.5, .5); acorde(P, 13.35, [40, 41, 52, 53], cuerdas, 1.7, .11, a=1.2)
    for i in range(12): P.pon(caja(.1), 13.6 + 1.45 * (i / 12) ** .7, .1 + i * .03)
    pina(15.12, 1.5); P.pon(golpe(2.6, 28), 15.12, 1.2, 0, .7); acorde(P, 15.12, [40, 52, 56, 59, 64, 68], bronce, 1.5, .12); tribuna(15.2, 18.4, .3); n = int(1.6 * SR); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(300, 1100, n) + 30 * np.sin(np.arange(n) / SR * 40)) / SR) * np.sin(np.pi * np.arange(n) / n), 15.2, .13)
    P.pon(golpe(1.2, 40), 16.9, 1, 0, .4); camp(17.1); [P.pon(campana(88 + [0, 4, 7][i % 3], .5), 17.3 + i * .16, .07, rng.uniform(-.6, .6), .5) for i in range(9)]
    B = [(40, [59, 64, 68, 71]), (45, [57, 61, 64, 69])]; compas(P, 18.8, 21.8, b, B, .7, 0, [76, 0, 80, 0, 83, 0, 80, 0]); P.pon(golpe(1, 45), 20.6, .5); pelea(21.8, 24.6, .85); P.pon(golpe(1, 45), 21.85, .8, 0, .3)
    for i in range(5): pina(22.85 + i * .3, .4)
    acorde(P, 24.6, [40, 52, 59, 64, 68], bronce, .7, .13); camp(24.6, 1); P.fin(ruta, 1.3)
def p05(ruta):  # carrera de obra: pizzicato travieso, martillazos y un camión
    P = Pista(28.4); b = .44; A = [(36, [60, 64, 67, 64]), (41, [60, 65, 69, 65]), (43, [59, 62, 67, 62]), (36, [60, 64, 67, 72])]; ME = [72, 0, 74, 76, 0, 79, 76, 0, 74, 0, 76, 74, 72, 0, 67, 0]
    def marti(t, g=.5): P.pon(campana(98, .2), t, g * .3, rng.uniform(-.4, .4), .2); P.pon(filt(ruido(.05), 900, 5000) * np.exp(-T(.05) * 90), t, g)
    def risa(t, n): [P.pon(cuerda_p(m, .35), t + i * .24, .5, 0, .3) for i, m in enumerate(n)]
    P.pon(golpe(1.2), 0, .9, 0, .3); acorde(P, 0, [48, 60, 64, 67, 72], bronce, .5, .13); compas(P, 0, 4.3, b, A, 1, 1, ME); P.pon(campana(84), 2.3, .2, 0, .4)
    P.pon(zum(.5, 400, 4000), 4.35, .6); [marti(4.55 + i * .06, .6) for i in range(16)]; compas(P, 4.4, 6.1, b / 2, A, .7, 0); P.pon(campana(91, 1.2), 5.4, .5, 0, .4); risa(6.4, [58, 57, 56, 55])
    compas(P, 7.5, 9.1, b, [(41, [65, 69, 72, 77])], .6, 0); [P.pon(campana([77, 81, 84, 89, 93][i % 5], .6), 7.65 + i * .07, .1, .6 * (-1) ** i, .6) for i in range(22)]; acorde(P, 7.55, [53, 60, 65, 69], cuerdas, 1.7, .1)
    n = int(1. * SR); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(420, 1700, n)) / SR) * np.sin(np.pi * np.arange(n) / n), 9.25, .15, 0, .4); P.pon(pop(300), 10.3, .5)
    acorde(P, 10.95, [48, 55, 60, 64], cuerdas, 2.7, .1, a=.3); P.pon(zum(.3), 10.8, .4); [P.pon(piano(m, 1.2), 11.0 + i * .22, .28, 0, .5) for i, m in enumerate([72, 76, 79, 84])]; P.pon(golpe(1, 45), 12.05, .6, 0, .3)
    compas(P, 13.75, 15.6, b, A[:1], .5, 0); [marti(13.9 + i * .17, .45) for i in range(10)]; P.pon(filt(ruido(.8), 400, 2200) * np.sin(np.pi * T(.8) / .8) * (1 + .5 * np.sin(2 * np.pi * 22 * T(.8))), 14.2, .5, .3)
    def motor(t, d, f0, f1, g=.3): x = np.linspace(f0, f1, int(d * SR)); y = np.tanh(np.sin(2 * np.pi * np.cumsum(x) / SR) * 2 + np.sin(4 * np.pi * np.cumsum(x) / SR)) + filt(ruido(d), 60, 700) * .7; P.pon(env(y, .15, .15), t, g)
    motor(15.6, 2.45, 45, 70, .32); [P.pon(sum(np.sign(np.sin(2 * np.pi * f * T(.42))) for f in (311, 370, 415)) * .3 * np.minimum(1, (.42 - T(.42)) * 12), t, .22, 0, .3) for t in (16.0, 16.5)]; [P.pon(bombo(.4), 15.7 + i * b, .6) for i in range(5)]; P.pon(sube(1.2), 16.8, .35)
    motor(18.05, .75, 70, 85, .3); risa(18.7, [60, 56, 51]); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(1000, 160, int(.75 * SR))) / SR), 18.85, .13, 0, .3); P.pon(golpe(1, 40), 19.62, 1.2, 0, .5)
    motor(19.7, 1.0, 70, 150, .28); n = int(1.2 * SR); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(300, 2600, n)) / SR) * np.linspace(1, 0, n), 20.3, .13, .3, .5); P.pon(campana(108, 1.4), 21.05, .35, .4, .7)
    motor(21.3, 1.3, 70, 62, .28); acorde(P, 21.45, [48, 55, 60, 64, 67, 72], bronce, 1.1, .13); P.pon(gente(1), 21.5, .5, 0, .4); P.pon(bombo(.5), 21.45, .8)
    for i, m in enumerate([60, 59, 58]): P.pon(pizz(m, .4), 22.75 + i * .24, .5)
    marti(23.62, 1.4); P.pon(golpe(.9, 60), 23.62, .9, 0, .3); risa(23.95, [55, 54]); compas(P, 24.8, 27.7, b, A, 1, 1, [84, 0, 79, 84, 0, 88, 86, 0]); P.pon(golpe(1), 25.2, .6); acorde(P, 27.7, [48, 60, 64, 67, 72], piano, .7, .3); P.fin(ruta, 1.1)
def p06(ruta):  # laboratorio: pulso electrónico, zumbidos y un frenazo cuando el pie se da vuelta
    P = Pista(31.2); b = .5
    def pad(t, n, d, g=.075): acorde(P, t, n, cuerdas, d, g, a=.4)
    def pulso(t0, t1, r, arp, g=1., bo=1):
        t = t0; i = 0
        while t < t1 - .05:
            P.pon(bajo(r + (12 if i % 4 == 3 else 0), .22), t, .4 * g); P.pon(campana(arp[i % len(arp)] + 12, .25), t, .05 * g, .5 * (-1) ** i, .5); P.pon(plat(.04), t, .1 * g, .3)
            if bo and i % 2 == 0: P.pon(bombo(.3), t, .55 * g)
            t += b / 2; i += 1
    def giro(t0, t1, up=1, g=.11):
        t = t0
        while t < t1: P.pon(zum(.5, 500 if up else 300, 2600 if up else 1200), t, g * 2, -.4, .3); P.pon(pizz(72 if up else 65, .2), t, g * 1.6); t += .6
    def vuelta(t): n = int(.5 * SR); P.pon(golpe(1.4, 38), t, 1, 0, .4); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(1200, 110, n)) / SR) * np.linspace(1, 0, n), t - .05, .3, 0, .3); P.pon(chispa(.35), t, .7, 0, .3)
    P.pon(golpe(1.4), 0, .9, 0, .4); pad(0, [45, 52, 60, 64], 2.9, .09); giro(0, 1.4, 1, .16); vuelta(1.55)
    P.pon(zum(.4), 2.75, .5); P.pon(campana(84), 2.95, .25, 0, .4); pulso(2.95, 7, 33, [57, 60, 64, 67, 64, 60]); giro(4.1, 7, 1); P.pon(campana(86), 7.05, .25, 0, .4); pulso(7.05, 10.6, 29, [57, 60, 65, 69, 65, 60], 1.1); giro(7.1, 10.6, 1)
    for t in (8.3, 9.9): n = int(1.0 * SR); P.pon(np.sin(2 * np.pi * np.cumsum(330 + 220 * np.sin(np.linspace(0, 5, n))) / SR) * np.sin(np.pi * np.arange(n) / n), t, .11, .3, .5)
    P.pon(sube(1.2), 9.5, .35); vuelta(10.75); giro(11.1, 14, 0, .14); pad(11, [45, 51, 57, 63], 3.1, .09); P.pon(golpe(1, 45), 12.0, .6, 0, .3); P.pon(golpe(1, 45), 12.8, .5, 0, .3)
    pad(14.2, [41, 53, 60, 64, 69], 4.6); [P.pon(piano([69, 72, 76, 81, 76, 72][i % 6], 1), 14.4 + i * .5, .18, .2 * (-1) ** i, .6) for i in range(9)]; [P.pon(chispa(.12), 15.3 + i * .22, .2, .5 * (-1) ** i, .4) for i in range(8)]; P.pon(sube(1), 14.4, .25); P.pon(golpe(1, 50), 17.7, .6, 0, .3)
    pad(18.75, [44, 50, 56, 62], 3.2, .1); [(P.pon(chispa(.25), 20.45 + i * .5, .7, 0, .3), P.pon(golpe(.6, 55), 20.45 + i * .5, .5)) for i in range(3)]; [P.pon(cuerda_p(m, .2), 19 + i * .125, .18, .4 * (-1) ** i) for i, m in enumerate([56, 57] * 12)]
    P.pon(zum(.4), 21.85, .5); pulso(22, 26, 36, [60, 64, 67, 72, 67, 64], 1); pad(22, [48, 55, 60, 64, 67], 4.1); giro(22, 26, 1, .08)
    pulso(26.1, 30.4, 33, [57, 64, 69, 72, 69, 64], 1.05); pad(26.1, [45, 52, 57, 64, 69], 4.6)
    for i in range(26): P.pon(filt(ruido(.02), 2500, 8000) * np.exp(-T(.02) * 200), 26.3 + i * .055, .3, rng.uniform(-.5, .5), .2)
    P.pon(golpe(1), 28.85, .7, 0, .3); acorde(P, 28.85, [57, 64, 69, 73], bronce, .5, .1); acorde(P, 30.4, [45, 57, 64, 69, 73], piano, .8, .3); P.fin(ruta, 1.8)
def p07(ruta):  # el feo con flautita; cada palabra suma una capa; tormenta, pasos y rugido
    P = Pista(30.4); A0, B = 6.8, 2.5
    def rugido(t, d=2., g=1.):
        n = int(d * SR); q = np.arange(n) / SR; f = 95 + 70 * np.sin(np.pi * np.minimum(1, q / d) ** .6) - 45 * q / d; f = f * (1 + .06 * np.sin(2 * np.pi * 27 * q) + .05 * filt(ruido(d), 0, 40) * 3); F = 2 * np.pi * np.cumsum(f) / SR; x = np.tanh(3 * (np.sin(F) + .7 * np.sin(2.02 * F) + .5 * np.sin(3.1 * F) + .4 * np.sin(.5 * F))) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 31 * q)) * np.abs(np.sin(2 * np.pi * 31 * q)) ** .5)
        x = filt(x, 40, 2600) + filt(ruido(d), 250, 3800) * (.5 + .3 * np.sin(2 * np.pi * 38 * q)); P.pon(env(x, .12, .7), t, .62 * g, 0, .45); P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(62, 34, n)) / SR) * np.sin(np.pi * np.minimum(1, q / d)), t, .6 * g)
    def trueno(t, g=1.): P.pon(filt(ruido(.25), 900, 9000) * np.exp(-T(.25) * 18), t, .8 * g, .3, .3); P.pon(filt(ruido(2.6), 25, 320) * np.exp(-T(2.6) * 1.5) * (1 + .6 * np.sin(2 * np.pi * 5 * T(2.6))), t + .05, 1.5 * g, -.2, .5)
    def paso(t, g=1.): P.pon(golpe(1.1, 30), t, 1.1 * g, 0, .3); P.pon(filt(ruido(.5), 60, 500) * np.exp(-T(.5) * 9), t, .9 * g)
    def lluv(t0, t1, g): d = t1 - t0; P.pon(env(filt(ruido(d), 1200, 9000), .4, .5), t0, g, -.4); P.pon(env(filt(ruido(d), 900, 7000), .4, .5), t0, g, .4)
    P.pon(golpe(1.6, 32), 0, 1); rugido(0, 1.6, .9); trueno(.35, .6); lluv(0, 1.7, .07); P.pon(zum(.5, 3000, 300), 1.45, .8)
    fl = lambda m, d: env(np.sin(2 * np.pi * hz(m) * T(d) + .2 * np.sin(2 * np.pi * 5 * T(d))) + .12 * filt(ruido(d), 1500, 6000), .03, .08)
    for i, (m, d) in enumerate([(79, .22), (76, .22), (79, .22), (76, .22), (74, .22), (72, .42), (0, .2), (72, .2), (73, .2), (71, .5)]):
        if m: P.pon(fl(m, d), 2.05 + sum([.22, .22, .22, .22, .22, .42, .2, .2, .2, .5][:i]), .16, 0, .2)
    for i in range(3): P.pon(pop(260 + i * 30), 2.2 + i * .44, .35)
    P.pon(golpe(1), 3.75, .7, 0, .3); acorde(P, 3.75, [40, 47, 52], cuerdas, 3.1, .1, a=.3); P.pon(golpe(1), 5.15, .8, 0, .3); P.pon(sube(1.2), 5.7, .35)
    for w in range(6):  # una palabra, una capa
        t = A0 + w * B; [P.pon(filt(ruido(.02), 2500, 8000) * np.exp(-T(.02) * 200), t + i * .06, .35) for i in range(7)]; c = t + .5; P.pon(zum(.45, 400, 5000), t + .38, .7, .4 * (-1) ** w); P.pon(golpe(1.5, 36), c + .05, .75 + .05 * w, 0, .4); acorde(P, c + .05, [40 + [0, 3, 5, 0, 1, 0][w] + k for k in (0, 7, 12, 15)], bronce, 1.0, .05 + .015 * w)
        r = [40, 43, 45, 40, 41, 40][w]; e = 2.5 if w < 5 else 1.
        for i in range(int(e / .3125)):
            q = c + i * .3125
            if q > 20.6: break
            P.pon(bajo(r, .28), q, .28 + .04 * w); P.pon(cuerda_p(r + [24, 24, 27, 24, 31, 24, 27, 26][i % 8], .2), q, .1 + .035 * w, .4 * (-1) ** i, .2)
            if w > 0 and i % 2 == 0: P.pon(bombo(.35), q, .3 + .06 * w)
            if w > 3 and i % 4 == 2: P.pon(caja(.2), q, .35, 0, .3)
        if w > 1: acorde(P, c, [r + 12, r + 19, r + 24, r + 27], cuerdas, 2.4 if w < 5 else 1.4, .04 + .012 * w, a=.4)
    for i in range(10): P.pon(filt(ruido(.05), 1500, 6000) * np.exp(-T(.05) * 80), 9.9 + i * .12, .16, rng.uniform(-.5, .5), .2)
    for t in [12.95, 13.72, 14.49, 15.26, 16.03, 16.8, 17.57, 18.34, 19.11, 19.88]: paso(t, .75)
    P.pon(env(filt(ruido(9), 2500, 7000) * (1 + .8 * np.sin(2 * np.pi * 13 * T(9))), .6, 1), 14.8, .035, .5); [P.pon(np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, int(.18 * SR))) / SR) * np.sin(np.pi * T(.18) / .18), t, .1, p, .7) for t, a, b, p in ((15.0, 2100, 2900, -.6), (15.25, 2900, 2200, -.6), (15.9, 1700, 2500, .6), (16.5, 2600, 1900, .4))]
    lluv(17.2, 30.4, .075); [trueno(t, g) for t, g in ((17.35, .9), (18.6, .6), (20.75, .7), (22.9, .7), (24.05, .5), (27.05, .7), (29.2, .5))]
    P.pon(sube(.9), 20.1, .5); rugido(20.95, 2.3, 1.15); P.pon(golpe(2, 28), 20.95, 1, 0, .5)
    P.pon(zum(.9, 300, 4000), 24.1, .6); acorde(P, 24.3, [40, 47, 52, 55], cuerdas, 2.4, .1); P.pon(golpe(1), 24.35, .7, 0, .3); P.pon(golpe(1.2), 25.5, .9, 0, .3); P.pon(pop(400), 24.12, .4)
    acorde(P, 26.75, [40, 52, 55, 59, 64], cuerdas, 3.5, .1); P.pon(golpe(1.6), 27.2, 1, 0, .4); acorde(P, 27.2, [40, 47, 52, 56, 59, 64], bronce, 1.6, .11)
    for i in range(9): P.pon(bajo(40, .28), 27.2 + i * .3125, .4); P.pon(bombo(.3), 27.2 + i * .3125, .5 if i % 2 == 0 else .15); P.pon(cuerda_p([64, 68, 71, 68][i % 4], .25), 27.2 + i * .3125, .2, .3)
    P.fin(ruta, 1.6)
if __name__ == '__main__': globals()[sys.argv[1]](sys.argv[2])
