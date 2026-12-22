import React from 'react';
import type {PropsTL} from '../cine/kit2';
import type {Sfx} from '../cine/base';
import {Historieta, type Ono, type Titulo} from './capa';

// "Soy Claude y me estás usando mal". Escenas: estilos/historieta/h2.js
const CORTES = [0, 2.14, 3.98, 6.2, 8.94, 11.7, 15.12, 18.05, 21.75, 24.62];
const Tt: Titulo[] = [
  {t0: 0, t1: 2.14, a: 'SOY CLAUDE Y ME', b: '¡ESTÁS USANDO MAL!', sa: 140, sb: 132, color: '#FF3B1F'},
  {t0: 2.22, t1: 3.98, a: 'ME ESCRIBÍS', b: 'ESTO', sa: 165, sb: 165, color: '#FF3B1F'},
  {t0: 4.06, t1: 6.2, a: 'Y DESPUÉS', b: '¡TE QUEJÁS!', sa: 160, sb: 180},
  {t0: 6.28, t1: 7.97, a: '¿CÓMO QUERÉS', b: 'QUE ADIVINE?', sa: 145, sb: 155},
  {t0: 8.02, t1: 8.94, a: 'NO ME CONTÁS', b: '¡NADA!', sa: 145, sb: 210, color: '#FF3B1F'},
  {t0: 9.02, t1: 10.68, a: 'PASAME 3', b: 'MENSAJES TUYOS', sa: 180, sb: 135, color: '#FF3B1F'},
  {t0: 10.74, t1: 11.7, a: 'Y ESCRIBO', b: '¡COMO VOS!', sa: 160, sb: 185},
  {t0: 11.78, t1: 14.3, a: '¿TEMA NUEVO?', b: 'OTRO CHAT', sa: 150, sb: 185},
  {t0: 14.36, t1: 15.12, a: '¡QUE ME MAREO!', sa: 150},
  {t0: 15.2, t1: 18.05, a: '¿NO SABÉS', b: 'QUÉ PEDIRME?', sa: 160, sb: 150},
  {t0: 18.13, t1: 20.21, a: '¿TU SEMANA', b: 'ES UN LÍO?', sa: 160, sb: 180, color: '#FF3B1F'},
  {t0: 20.26, t1: 21.75, a: '¡ORDENADA!', sa: 210},
  {t0: 21.83, t1: 24.62, a: 'COMENTÁ', b: '¡Y TE PASO CÓMO!', sa: 170, sb: 135, color: '#FF3B1F'},
  {t0: 24.7, t1: 27.34, a: 'Y SEGUIME', b: 'QUE DESPUÉS...', sa: 170, sb: 145},
  {t0: 27.36, t1: 99, a: '¡ES MI CULPA!', sa: 170},
];
const ONOS: Ono[] = [
  {t: 0.04, txt: '¡TOC!', x: 830, y: 1330, size: 170, giro: 10}, {t: 0.46, txt: '¡TOC!', x: 240, y: 1420, size: 190}, {t: 2.92, txt: '¡PLAF!', x: 540, y: 1500, size: 210},
  {t: 8.46, txt: '¿...?', x: 800, y: 1300, size: 170, giro: 8}, {t: 13.62, txt: '¡BRRRR!', x: 540, y: 1480, size: 190}, {t: 25.05, txt: '¡CLIC!', x: 840, y: 1050, size: 160, giro: 9}, {t: 27.34, txt: '¡CRASH!', x: 560, y: 1520, size: 210},
];
const r = (a: number, n: number, d: number, s: string, v: number): Sfx[] => Array.from({length: n}, (_, i) => ({f: (a + i * d) * 30, s, v}));
const p = (s: string, v: number, ...L: number[]): Sfx[] => L.map((x) => ({f: x * 30, s, v}));
const SFX: Sfx[] = [
  ...p('golpe', 0.5, 0.24, 1.5), ...p('pop', 0.5, 4.5, 5.5, 6.42, 7.02, 9.05, 9.17, 9.29, 9.6, 9.9, 10.25, 10.8, 12.73, 15.28, 15.4, 15.52, 23.05, 23.25, 23.45), ...p('whoosh', 0.35, 7.72, 18.2, 18.8, 19.4, 25.7),
  ...p('ding', 0.45, 10.68, 12.75, 17.4, 20.25, 23.46), ...p('flash', 0.3, 20.21), ...r(16.6, 12, 0.06, 'tecla', 0.35), ...r(22.1, 6, 0.08, 'tecla', 0.45), ...r(12.2, 14, 0.18, 'tic', 0.25), ...p('sub', 0.5, 27.34),
];
const CLAVE = ['claude', 'texto', 'robot', 'quejás', 'nada', 'tres', 'vos', 'otro', 'chat', 'mareo', 'preguntas', 'semana', 'seguime', 'culpa'];
export const H2: React.FC<PropsTL> = ({timeline}) => timeline && <Historieta tl={timeline} video="historieta/h2.mp4" cortes={CORTES} colores={['#FFC83D', '#38B6C9', '#FF5A3C', '#7C5CE0']} titulos={Tt} onos={ONOS} sfx={SFX} clave={CLAVE} />;
