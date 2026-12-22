import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import type {PropsTL} from '../cine/kit2';
import type {Sfx} from '../cine/base';
import {Historieta, type Ono, type Titulo} from './capa';

// "Pedile esto a la IA antes de las doce" en Historieta. Las escenas salen de estilos/historieta (escenas.js + render.cjs).
const CORTES = [0, 3.78, 5.2, 9.12, 12.55, 16.3, 17.93, 22, 23.62, 27.05, 30.28, 34.62, 37.2, 39.55, 41.8, 44.62];
const Tt: Titulo[] = [
  {t0: 0, t1: 3.78, a: 'PEDILE ESTO A LA IA', b: '¡ANTES DE LAS 12!', sa: 128, sb: 158, color: '#FF3B1F'},
  {t0: 3.84, t1: 5.2, a: 'LA TERCERA', b: '¡DUELE!', sa: 170, sb: 220, b0: 4.42},
  {t0: 5.3, t1: 9.12, a: 'PEDIDO 1 DE 5', sa: 165},
  {t0: 9.2, t1: 11.3, a: '¿QUIÉN FUISTE', b: 'EN 2026?', sa: 150, sb: 190},
  {t0: 12.65, t1: 16.3, a: 'PEDIDO 2 DE 5', sa: 165},
  {t0: 16.38, t1: 17.93, a: '¡Y NO LO', b: 'FESTEJASTE!', sa: 150, sb: 180, color: '#FF3B1F'},
  {t0: 18.05, t1: 22, a: 'LA 3 ES LA QUE DUELE', sa: 122},
  {t0: 22.08, t1: 23.62, a: '¿CUÁNTAS VECES', b: 'LO DIJISTE?', sa: 140, sb: 175},
  {t0: 23.72, t1: 27.05, a: 'PEDIDO 4 DE 5', sa: 150},
  {t0: 27.13, t1: 30.28, a: 'EN 2027', b: '¡ESTO NO VA MÁS!', sa: 170, sb: 150, color: '#FF3B1F'},
  {t0: 30.38, t1: 34.62, a: 'PEDIDO 5 DE 5', sa: 165},
  {t0: 34.7, t1: 37.2, a: 'NO LA ABRAS', b: 'POR UN AÑO', sa: 165, sb: 175},
  {t0: 37.28, t1: 39.55, a: '¡OJO!', b: 'PRENDÉ LA MEMORIA', sa: 200, sb: 130, color: '#FF3B1F', b0: 38.2},
  {t0: 39.63, t1: 41.8, a: '¿NO TENÉS MEMORIA?', b: 'CONTALE VOS', sa: 122, sb: 175},
  {t0: 41.88, t1: 44.62, a: 'MANDÁSELO', b: '¡A ESE AMIGO!', sa: 170, sb: 155},
  {t0: 44.7, t1: 99, a: 'COMENTÁ', b: '¡Y TE LOS PASO!', sa: 170, sb: 150, color: '#FF3B1F'},
];
const ONOS: Ono[] = [
  {t: 2.45, txt: '¡TAC!', x: 250, y: 1330, giro: -14}, {t: 4.42, txt: '¡PAF!', x: 560, y: 1330, size: 280}, {t: 5.52, txt: '¡PUM!', x: 830, y: 1290, giro: 10, size: 170},
  {t: 18.42, txt: '¡ZAS!', x: 800, y: 1330, size: 200, giro: 8}, {t: 27.75, txt: '¡CRASH!', x: 440, y: 1430, size: 190}, {t: 28.62, txt: '¡PUM!', x: 640, y: 1450, giro: 8, size: 220}, {t: 29.35, txt: '¡CRACK!', x: 620, y: 1430, size: 210},
  {t: 35.38, txt: '¡CLANC!', x: 720, y: 1380, size: 190, giro: 7}, {t: 38.92, txt: '¡CLIC!', x: 780, y: 1440, size: 200}, {t: 43.65, txt: '¡PLOF!', x: 300, y: 1450, size: 180, giro: 8},
];
const r = (a: number, n: number, d: number, s: string, v: number): Sfx[] => Array.from({length: n}, (_, i) => ({f: (a + i * d) * 30, s, v}));
const SFX: Sfx[] = [
  ...r(0.25, 9, 0.25, 'tic', 0.5), ...r(5.6, 24, 0.115, 'tecla', 0.2), ...r(13, 20, 0.115, 'tecla', 0.2), ...r(19.4, 18, 0.115, 'tecla', 0.2), ...r(24, 21, 0.115, 'tecla', 0.2), ...r(31, 23, 0.115, 'tic', 0.35),
  ...[24.6, 24.73, 24.86].map((x) => ({f: x * 30, s: 'pop', v: 0.4})), {f: 20 * 30, s: 'whoosh', v: 0.35},
  ...[5.45, 12.85, 13.2, 18.5, 24.1, 30.7].map((x) => ({f: x * 30, s: 'ding', v: 0.4})), ...[9.8, 10.7, 11.45, 13.05, 16.55, 16.8, 17.05, 35.8, 39.95, 40.45, 40.95].map((x) => ({f: x * 30, s: 'pop', v: 0.55})),
  {f: 16.95 * 30, s: 'ding', v: 0.45}, ...r(22.1, 14, 0.09, 'tic', 0.35), {f: 38.95 * 30, s: 'ding', v: 0.5}, {f: 42 * 30, s: 'whoosh', v: 0.35}, ...r(45.1, 7, 0.08, 'tecla', 0.45), {f: 45.7 * 30, s: 'pop', v: 0.5}, ...r(46, 5, 0.09, 'pop', 0.4), {f: 46.5 * 30, s: 'ding', v: 0.45},
];
const CLAVE = ['doce', 'tercera', 'duele', 'resumen', 'manías', 'raro', 'festejé', 'sorpresa', 'filtro', 'excusa', 'dejar', 'tres', 'carta', 'guardala', 'ojo', 'memoria', 'mandáselo', 'febrero', 'cinco'];

export const H1: React.FC<PropsTL> = ({timeline}) => timeline && <Historieta tl={timeline} video="historieta/h1.mp4" cortes={CORTES} colores={['#FFC83D', '#38B6C9', '#FF5A3C', '#7C5CE0']} titulos={Tt} onos={ONOS} sfx={SFX} clave={CLAVE} />;
