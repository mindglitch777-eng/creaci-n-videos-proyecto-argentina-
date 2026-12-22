import React from 'react';
import type {PropsTL} from '../cine/kit2';
import type {Sfx} from '../cine/base';
import {Historieta, type Ono, type Titulo} from './capa';

// "Todos hacen videos con Claude y nadie te muestra cómo". Escenas: estilos/historieta/h3.js
const CORTES = [0, 2.21, 4.02, 6.13, 8.7, 11.23, 14.95, 17.95, 21.55, 24.1, 29.3, 31.55, 33.4, 35.2];
const paso = (n: number, b: string, t0: number, t1: number, sb: number, color?: string): Titulo => ({t0, t1, a: `PASO ${n} DE 6`, b, sa: 125, sb, color});
const Tt: Titulo[] = [
  {t0: 0, t1: 2.21, a: 'TODOS HACEN', b: 'VIDEOS CON CLAUDE', sa: 160, sb: 122, color: '#FF3B1F'},
  {t0: 2.29, t1: 4.02, a: 'Y NADIE TE', b: '¡MUESTRA CÓMO!', sa: 160, sb: 145},
  {t0: 4.1, t1: 6.13, a: 'TE LO MUESTRO', b: '¡YO!', sa: 145, sb: 210, color: '#FF3B1F'},
  paso(1, 'ABRÍ "CODE"', 6.21, 8.7, 175, '#FF3B1F'), paso(2, 'PROYECTO VACÍO', 8.78, 11.23, 140), paso(3, 'UNA SOLA LÍNEA', 11.31, 14.95, 140),
  {t0: 15.03, t1: 17.95, a: '¿POR QUÉ NO', b: 'VUELAN DERECHO?', sa: 150, sb: 130},
  paso(4, 'PEDILE LOS TRES', 18.03, 21.55, 135, '#FF3B1F'),
  {t0: 21.63, t1: 24.1, a: 'LABURA LA NUBE', b: 'NO TU CELU', sa: 135, sb: 175},
  paso(5, 'CORREGILO', 24.18, 29.3, 185), paso(6, 'BAJALO Y SUBILO', 29.38, 31.55, 135, '#FF3B1F'),
  {t0: 31.63, t1: 33.4, a: '¿Y LA VOZ?', b: 'VA APARTE', sa: 165, sb: 180},
  {t0: 33.48, t1: 35.2, a: 'ASÍ HICE', b: '¡ESTE VIDEO!', sa: 165, sb: 170, color: '#FF3B1F'},
  {t0: 35.28, t1: 99, a: 'COMENTÁ', b: '¡Y TE LO PASO!', sa: 170, sb: 150, color: '#FF3B1F'},
];
const ONOS: Ono[] = [
  {t: 1.05, txt: '¡CLAC!', x: 260, y: 1480, size: 180}, {t: 3.08, txt: '¡PUM!', x: 800, y: 1450, size: 190, giro: 9}, {t: 4.39, txt: '¡CRASH!', x: 640, y: 1440, size: 230},
  {t: 7.97, txt: '¡CLIC!', x: 330, y: 1480, size: 190}, {t: 10.57, txt: '¡PLOP!', x: 760, y: 1500, size: 180, giro: 8}, {t: 16.71, txt: '¡NO!', x: 540, y: 1440, size: 220}, {t: 27.78, txt: '¡BOING!', x: 760, y: 1480, size: 170, giro: 8}, {t: 30.6, txt: '¡FIUUU!', x: 300, y: 1130, size: 180, giro: -16},
];
const r = (a: number, n: number, d: number, s: string, v: number): Sfx[] => Array.from({length: n}, (_, i) => ({f: (a + i * d) * 30, s, v}));
const p = (s: string, v: number, ...L: number[]): Sfx[] => L.map((x) => ({f: x * 30, s, v}));
const SFX: Sfx[] = [
  ...p('pop', 0.5, 2.5, 5.19, 9.41, 9.65, 9.9, 13.76, 18.91, 19.38, 20.46, 27.03, 28.07, 32.53, 36.95), ...p('ding', 0.45, 8.0, 14.2, 17.4, 21.0, 28.65, 30.2, 37.0), ...p('golpe', 0.45, 6.42, 11.65, 30.2), ...p('whoosh', 0.4, 4.45, 15.9, 21.65, 29.75, 30.6), ...p('riser', 0.3, 30.2),
  ...r(0.1, 8, 0.12, 'tic', 0.35), ...r(11.91, 16, 0.1, 'tecla', 0.35), ...r(15.95, 10, 0.15, 'tic', 0.25), ...r(21.9, 10, 0.2, 'tic', 0.22), ...r(35.72, 5, 0.08, 'tecla', 0.45), ...p('sub', 0.5, 4.39, 30.6),
];
const CLAVE = ['claude', 'nadie', 'cómo', 'celular', 'code', 'proyecto', 'vacío', 'línea', 'aviones', 'guion', 'animación', 'subtítulos', 'nube', 'editor', 'rápido', 'grande', 'final', 'subilo', 'voz', 'este', 'video'];
export const H3: React.FC<PropsTL> = ({timeline}) => timeline && <Historieta tl={timeline} video="historieta/h3.mp4" cortes={CORTES} colores={['#FFC83D', '#38B6C9', '#FF5A3C', '#7C5CE0']} titulos={Tt} onos={ONOS} sfx={SFX} clave={CLAVE} />;
