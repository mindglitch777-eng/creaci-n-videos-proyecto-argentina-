import React from 'react';
import type {PropsTL} from '../cine/kit2';
import type {Sfx} from '../cine/base';
import type {Titulo} from './capa';
import {Cine3D} from './cine';

// "Le pedí a Claude que me haga viral" (Cine 3D). Escenas: estilos/historieta/d1.js
const CORTES = [0, 2.13, 5.2, 8.43, 11.15, 15.55, 20.34, 22.68, 24.85, 27.5, 29.72];
const Tt: Titulo[] = [
  {t0: 0, t1: 2.13, a: 'LE PEDÍ A CLAUDE', b: 'QUE ME HAGA VIRAL', sa: 92, sb: 84},
  {t0: 2.25, t1: 5.2, a: 'CASI 3 MILLONES', b: 'DE VISTAS', sa: 102, sb: 150, b0: 4.17},
  {t0: 5.4, t1: 8.43, a: '1. BUSCÁ', b: 'LO QUE EXPLOTÓ', sa: 130, sb: 104, b0: 7.5},
  {t0: 8.5, t1: 11.15, a: 'Y DESARMALO', sa: 124},
  {t0: 11.28, t1: 14.62, a: '2. ESCRIBIME', b: '30 IDEAS', sa: 116, sb: 176, b0: 13.55},
  {t0: 14.68, t1: 15.55, a: 'CON MI FORMA', b: 'DE HABLAR', sa: 112, sb: 138},
  {t0: 15.7, t1: 16.84, a: 'Y ACÁ ESTÁ', sa: 140},
  {t0: 16.9, t1: 18.96, a: '3. PASALE', b: 'TUS NÚMEROS', sa: 130, sb: 122, b0: 17.8},
  {t0: 19.04, t1: 20.34, a: '¿QUÉ REPETIMOS?', b: '¿QUÉ MATAMOS?', sa: 98, sb: 108, b0: 19.51},
  {t0: 20.44, t1: 21.08, a: 'NO ADIVINA', sa: 144},
  {t0: 21.13, t1: 22.68, a: 'APRENDE', b: 'DE LO QUE FUNCIONÓ', sa: 160, sb: 84},
  {t0: 22.79, t1: 24.85, a: 'UN SOLO PEDIDO', b: 'NO ALCANZA', sa: 104, sb: 132, b0: 23.7},
  {t0: 24.96, t1: 27.5, a: 'ESTE CÍRCULO', b: 'SÍ TE AYUDA', sa: 118, sb: 126, b0: 25.87},
  {t0: 27.75, t1: 29.72, a: 'MANDÁSELO A QUIEN', b: 'NO LO VE NADIE', sa: 82, sb: 104, b0: 28.9},
  {t0: 29.83, t1: 99, a: 'COMENTÁ VIRAL', b: 'Y TE LOS PASO', sa: 102, sb: 102, b0: 30.53},
];
const p = (s: string, v: number, ...L: number[]): Sfx[] => L.map((x) => ({f: x * 30, s, v}));
const r = (a: number, n: number, d: number, s: string, v: number): Sfx[] => p(s, v, ...Array.from({length: n}, (_, i) => a + i * d));
const SFX: Sfx[] = [
  ...p('flash', 0.3, 1.76, 7.81), ...r(3.45, 7, 0.12, 'golpe', 0.45), ...p('ding', 0.4, 4.35, 14.72, 19.07, 22.07, 31.1), ...p('sub', 0.6, 4.2, 7.81, 19.79, 20.95, 23.85),
  ...p('pop', 0.4, 9.09, 9.47, 10.09, 16.05, 21.13, 21.45, 21.75, 22.05, 25.44, 25.56, 25.68, 31.1, 31.23, 31.36), ...r(12.4, 30, 0.062, 'tecla', 0.25), ...r(17, 5, 0.16, 'tic', 0.35), ...p('golpe', 0.65, 19.79, 19.91, 20.03, 20.95, 23.85), ...p('riser', 0.3, 25.6), ...r(30.1, 5, 0.08, 'tecla', 0.45),
];
const CLAVE = ['claude', 'viral', 'millones', 'explotaron', 'gancho', 'estructura', 'final', 'treinta', 'ideas', 'truco', 'números', 'repetimos', 'matamos', 'aprende', 'círculo', 'nadie'];
export const D1: React.FC<PropsTL> = ({timeline}) => timeline && <Cine3D tl={timeline} video="historieta/d1.mp4" cortes={CORTES} titulos={Tt} sfx={SFX} clave={CLAVE} />;
