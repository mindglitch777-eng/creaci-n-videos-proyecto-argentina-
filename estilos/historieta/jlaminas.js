// Láminas del mural de estilos (j02): 24 acabados por 4 situaciones. node render.cjs jlaminas <carpeta> t=0,1,…,95
import {ESTILOS} from './estilos.js';
import {T, at, G, app} from './serie.js';
import {auto, vecino, edif, nube} from './ciudad.js';
const L = ['historieta', ...ESTILOS], piso = (k) => at(T.rbox(400, 0.4, 400, 0.02, k), 0, -0.2, 0);
const P = [
  () => ({o: [piso('asfalto'), T.robot({l: [-1.1, 2.3, 0.2], r: [1.2, 2.3, 0.5], happy: true}), at(auto('red'), 2.4, 0, -2, 0, 0.6), at(T.rbox(3, 9, 3, 0.2, 'violet'), -4, 4.5, -7), at(T.rbox(3, 6, 3, 0.2, 'cy'), 4, 3, -8)], p: [1.2, 0.9, 7.4], q: [0, 1.9, 0], r: 0.06, bg: ['#FF6A4A', '#FFE08A']}),
  () => ({o: [piso('lima'), at(T.robot({l: [-1.3, 1.2, 0.9], r: [0.9, 2.5, 0.6], cara: 'furia', ll: [-0.5, 0.5, 0.8], rl: [0.4, 0, -0.6]}), 0, 0.6, 0, 0.1, -0.5), [-3, 3].map((x) => at(T.cyl(0.02, 1.2, 4, 'green'), x, 2, -4)), at(nube(0.7), 3, 6, -9)], p: [-2.6, 1.6, 6.2], q: [0, 2, 0], r: -0.1, bg: ['#2F9FC4', '#BFEBDD']}),
  () => ({o: [piso('violet'), T.robot({cara: 'sorpresa', l: [-0.8, 1.7, 0.9], r: [0.8, 1.7, 0.9]}), at(T.ell(1.3, 1.3, 1.3, 'gold'), -2.4, 1.3, -2.5), at(T.cyl(1, 1, 0.3, 'red'), 2.3, 1, -1, 1.4)], p: [0.3, 5.2, 5.4], q: [0, 1.5, 0], r: 0.15, bg: ['#3A2A86', '#C77BD6']}),
  () => ({o: [piso('tierra'), at(T.robot({happy: true, r: [1.2, 1.6, 0.9]}), 0.3, 0, 0, 0, 0.5), at(vecino(0.2, 1, 'cy'), -1.7, 0, 0.8, 0, 0.4), at(edif(4, 9, 4, 0), -4, 0, -7), at(edif(4, 12, 4, 3), 3, 0, -10)], p: [-0.6, 1.4, 6.6], q: [0, 1.7, 0], r: 0, bg: ['#C9261B', '#FFB35A']})];
export const META = {};
export const escena = (t) => { const {o, p, q, r, bg} = P[Math.floor(t / 24)](); return {s: G(o.flat(3)), cam: {p, t: q, f: 52, roll: r}, bg, cielo: [0.3, 0.35, -1], niebla: [20, 120], sombra: [0, 2, 0, 9], lejos: 700, cerca: 0.3, est: L[t % 24], tm: 1.3 + t, giro: 0}; };
