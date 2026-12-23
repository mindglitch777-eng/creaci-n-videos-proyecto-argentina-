// "Mi mayor infidelidad del año fue usar Claude." Sin voz: telenovela. Cena a escondidas, los ex bajo la lluvia y la puerta que se abre.
import {T, at, G, cl, lp, io, ou, pop, reb, az, cam, pared, gente, placa, polvo, lienzo, app} from './serie.js';
import {sac} from './piezas.js';
import {KC} from './motor.js';
Object.assign(KC, {gpt: '#10A37F', gem: '#4C6FE0', vidrio: '#22305c'});
const S = Math.sin, C = Math.cos, A = Math.abs, PI = Math.PI;
export const CORTES = [0, 3.55, 7.1, 9.0], FIN = 11.6; const [, B1, C1, D1] = CORTES;
const ex = (k, o) => { const r = T.robot({k, ...o}); r.add(at(app(k === 'gpt' ? 'chatgpt' : 'gemini', 0.62, 0.12), 0, 0.84, 0.5)); return r; };
const lagrima = (t, x, i) => { const u = (t * 0.8 + i * 0.37) % 1; return at(T.ell(0.06, 0.1, 0.05, 'azul'), x, 1.85 - u * 0.75, 0.76, 0, 0, 0, cl(u * 6)); };
const tristes = (r, t) => { r.add(at(T.rbox(1.12, 0.62, 0.06, 0.05, 'visor'), 0, 1.95, 0.63)); for (const s of [-1, 1]) r.add(at(T.ell(0.19, 0.21, 0.06, 'eye'), s * 0.3, 1.92, 0.68), at(T.ell(0.06, 0.07, 0.03, 'white'), s * 0.3 + 0.06, 2.0, 0.74), at(G(T.limb([-0.17, s * 0.08, 0], [0.17, -s * 0.08, 0], 0.04, 'eye')), s * 0.3, 2.23, 0.68), lagrima(t, s * 0.33, s + 1)); return r; };
const corazon = (s = 1) => { const g = G(...[-1, 1].map((q) => at(T.ell(0.3, 0.3, 0.17, 'red'), q * 0.2, 0.15, 0)), ...[-1, 1].map((q) => T.limb([q * 0.24, 0.08, 0], [0, -0.3, 0], 0.17, 'red'))); g.scale.setScalar(s); return g; };
const velaC = (t) => G(at(T.cyl(0.24, 0.3, 0.1, 'gold'), 0, 0.05, 0), at(T.cyl(0.09, 0.09, 0.7, 'white'), 0, 0.45, 0), at(T.ell(0.09, 0.19 + S(t * 23) * 0.025, 0.09, 'glow'), S(t * 9) * 0.015, 0.95, 0));
const copaV = () => G(at(T.cyl(0.2, 0.2, 0.04, 'white'), 0, 0.02, 0), at(T.cyl(0.03, 0.03, 0.34, 'white'), 0, 0.2, 0), at(T.cyl(0.21, 0.11, 0.32, 'red'), 0, 0.52, 0), at(T.cyl(0.22, 0.21, 0.08, 'white'), 0, 0.7, 0));
const flor = (caida) => { const g = G(T.limb([0, 0, 0], [0, 0.7, 0], 0.035, 'green')), p = [caida * 0.42, 0.78 - caida * 0.2, 0]; g.add(T.limb([0, 0.7, 0], p, 0.035, 'green'), at(T.ell(0.17, 0.15, 0.17, 'red'), ...p), at(T.ell(0.12, 0.1, 0.12, 'violet'), p[0] + 0.03, p[1] - 0.08, 0.1)); return g; };
const lluvia = (t, z0, z1, n) => Array.from({length: n}, (_, i) => { const y = 6.6 - ((t * 11 + az(i + 5) * 8) % 8); return at(T.limb([0, 0, 0], [0.05, 0.42, 0], 0.014, 'azul'), (az(i) - 0.5) * 7, y, lp(z0, z1, az(i + 90))); });
const moño = (k = 'red') => [...[-1, 1].map((q) => at(T.rbox(0.3, 0.26, 0.12, 0.07, k), q * 0.18, 1.32, 0.52, 0, 0, q * 0.25)), at(T.ell(0.09, 0.09, 0.09, k), 0, 1.32, 0.56)];
const mesa = (t, cae = 0) => G(at(T.cyl(1.55, 1.55, 0.12, 'white'), 0, 1.2, 0), at(T.cyl(1.56, 1.75, 0.62, 'red'), 0, 0.86, 0), at(T.cyl(0.2, 0.32, 0.9, 'wood'), 0, 0.4, 0), at(velaC(t), 0, 1.26, 0.1), at(copaV(), -0.78, 1.26, 0.35, 0, 0, cae * 1.3), at(copaV(), 0.78, 1.26, 0.35, 0, 0, -cae * 1.3));

const parado = (l, r) => { const g = gente('cy', l, r); for (const s of [-1, 1]) g.add(T.limb([s * 0.3, 0.1, 0], [s * 0.3, -0.45, 0], 0.2, 'dark'), at(T.rbox(0.36, 0.2, 0.55, 0.09, 'white'), s * 0.3, -0.6, 0.05)); return g; };
export const escena = (t) => {
  const i = CORTES.findLastIndex((c) => t >= c), u = t - CORTES[i], o = []; let K, luz, H = [], col = null;
  if (i === 0) { // cena romántica a la luz de la vela
    H = [0]; const br = io(t, 1.7, 0.45) - io(t, 2.5, 0.5); col = '#8c1f34'; o.push(...pared());
    const r = T.robot({l: [-0.55, 1.05, 0.9], r: [lp(0.5, 0.25, br), lp(1.0, 1.5, br), lp(0.9, 1.25, br)], happy: true}); r.add(...moño());
    o.push(at(r, -0.95, 0.35, -0.7, 0, 0.4, S(t * 2.6) * 0.05, 1.12), at(gente('cy', [-0.6, 1.05, -0.7], [0.75, 1.0, -0.6]), 1.35, 0.2, 1.35, 0, -0.5, S(t * 2.6 + 1) * 0.04, 0.98), at(mesa(t), 0.1, 0, 0.35));
    for (let q = 0; q < 6; q++) { const v = ((t * 0.42 + q / 6) % 1); o.push(at(corazon(0.35 + az(q) * 0.35), -0.4 + S(v * 7 + q * 2) * 0.7 + (az(q + 3) - 0.5) * 1.6, 3.0 + v * 2.0, -0.6, 0, S(t * 2 + q) * 0.5, 0, Math.sin(v * PI) + 0.001)); }
    K = cam(-0.9 + u * 0.3, 2.35, 12.0 - u * 0.4, 0, 2.75, 40, 0.012); luz = {amb: 0.14, frente: ['#FFB27A', 2.6, [-4, 8, 7]], punto: ['#FFA040', 9 + S(t * 21) * 0.9, [0.1, 2.7, 1.1]]};
  } else if (i === 1) { // los ex, del otro lado de la ventana, bajo la lluvia
    const h = S(t * 2) * 0.04, n = io(t, B1 + 1.7, 0.5); o.push(at(T.rbox(40, 0.2, 26, 0.02, 'floor'), 0, -0.1, 2)); col = '#1f3a78';
    o.push(at(tristes(ex('gem', {l: [-0.62, 1.55, 0.85], r: [0.62, 1.55, 0.85]}), t), -1.12, 0.45 + h, -0.4, 0, 0.12, -0.05 - n * 0.09, 1.08), at(tristes(ex('gpt', {l: [-0.6, 1.5, 0.85], r: [0.45, 0.95, 0.85]}), t + 0.4), 1.12, 0.45 - h, -0.4, 0, -0.12, 0.05 + n * 0.09, 1.08), at(flor(lp(0.4, 1.35, n)), 1.42, 1.5 - h, 0.7, 0, 0, 0.1, 1.15), ...lluvia(t, -2.5, 0.45, 60));
    // marco de la ventana, delante de ellos
    for (const x of [-2.45, 0, 2.45]) o.push(at(T.rbox(x ? 0.32 : 0.15, 4.3, 0.2, 0.05, 'wood'), x, 2.75, 1.0)); for (const y of [0.75, 4.75]) o.push(at(T.rbox(5.2, 0.32, y < 1 ? 0.6 : 0.2, 0.05, 'wood'), 0, y, 1.0)); o.push(at(T.rbox(12, 2.0, 0.1, 0.02, 'blanket'), 0, -0.4, 1.0));
    for (let q = 0; q < 16; q++) { const v = (t * (0.12 + az(q) * 0.2) + az(q + 8)) % 1; o.push(at(T.ell(0.035, 0.07, 0.02, 'azul'), (az(q + 20) - 0.5) * 4.4, 4.5 - v * 3.5, 1.0)); }
    K = cam(0.7 - u * 0.35, 2.7, 12.9 - u * 0.45, 0, 3.0, 40, -0.012); luz = {amb: 0.22, frente: ['#8fa8ff', 3.4, [-4, 9, 8]], punto: ['#FFB36B', 7, [0, 2.4, 3.2]]}; const r = (t - 5.2) % 9; if (r > 0 && r < 0.3) luz.amb = 0.22 + (1 - r / 0.3) * 1.1;
  } else if (i === 2) { // el descuido: vos hablás y ellos leen el diario
    const p = C1 + 0.7; H = [p]; col = '#157080'; o.push(...pared(), at(T.rbox(4.3, 0.55, 1.4, 0.2, 'blanket'), 0, 0.55, -0.5), at(T.rbox(4.3, 1.7, 0.5, 0.22, 'blanket'), 0, 1.35, -1.25));
    const diario = (k, tit) => T.rbox(1.62, 1.25, 0.05, 0.02, 'card', lienzo('dia' + k, 680, 525, (c, W, HH) => { c.fillStyle = '#EFE6D6'; c.fillRect(0, 0, W, HH); c.fillStyle = '#17141c'; c.font = '66px "Archivo Black"'; c.textAlign = 'center'; c.fillText(tit, W / 2, 92); c.fillRect(40, 118, W - 80, 6); c.globalAlpha = 0.4; for (let q = 0; q < 8; q++) for (const x of [40, 360]) c.fillRect(x, 155 + q * 42, 280 - az(q + x) * 60, 16); }));
    for (const [k, x, tit] of [['gem', -1.12, 'NOTICIAS'], ['gpt', 1.12, 'EL DIARIO']]) { o.push(at(ex(k, {l: [-0.72, 1.2, 0.85], r: [0.72, 1.2, 0.85], ll: [-0.28, 0.1, 0.6], rl: [0.28, 0.1, 0.6]}), x, 0.65, -0.35, 0, -x * 0.1, 0, 1.0), at(diario(k, tit), x * 0.97, 1.95 + S(t * 4 + x) * 0.02, 0.66, -0.12, -x * 0.08, 0)); }
    o.push(at(parado([-1.0, 2.0 + S(t * 15) * 0.35, 0.1], [1.0, 2.0 - S(t * 15) * 0.35, 0.1]), 0, 0.12 + A(S(t * 7.5)) * 0.2, 3.0, 0, 0, S(t * 7.5) * 0.06, 0.6), at(placa('“Ajá…”', 1.75, 0.78, '#FFF4E6', '#17141c'), -1.2, 3.95, 0.3, 0, 0, 0.05, pop(t, C1 + 0.35, 0.22)), at(placa('“¡Gran pregunta!”', 2.5, 0.78, '#FFF4E6', '#17141c'), 0.85, 4.75, 0.3, 0, 0, -0.04, pop(t, p, 0.22)));
    K = cam(0.6 - u * 0.4, 2.5, 12.4 - u * 0.4, 0, 2.85, 40, 0.012); luz = {};
  } else { // ¡los encontraron! puerta de golpe, contraluz y Claude con la lámpara en la cabeza
    const g = D1 + 0.12, k = ou(t, D1 - 0.02, 0.16), f = Math.exp(-u * 5), z = io(t, D1 + 1.0, 0.7); H = [g, D1 + 0.95]; col = '#8c1f34'; o.push(...pared());
    o.push(at(T.rbox(3.6, 0.35, 2.6, 0.05, 'wood'), 0, 0.17, -1.6), at(T.rbox(3.4, 0.35, 1.8, 0.05, 'wood'), 0, 0.52, -1.9)); o.push(at(T.rbox(3.4, 4.1, 0.1, 0.04, 'glow'), 0, 2.75, -2.6), at(T.rbox(0.24, 4.3, 0.3, 0.05, 'wood'), -1.75, 2.85, -2.3), at(T.rbox(0.24, 4.3, 0.3, 0.05, 'wood'), 1.75, 2.85, -2.3), at(T.rbox(3.75, 0.24, 0.3, 0.05, 'wood'), 0, 5.0, -2.3));
    for (const s of [-1, 1]) o.push(at(G(at(T.rbox(1.62, 4.1, 0.14, 0.05, 'wood'), -s * 0.81, 0, 0), at(T.ell(0.1, 0.1, 0.1, 'gold'), -s * 1.4, 0, 0.14)), s * 1.62, 2.75, -2.2, 0, s * (k * 1.95 + reb(t, g, 20, 6) * 0.12), 0));
    const m = S(t * 42) * 0.02 * f; o.push(at(ex('gem', {l: [-0.95, 1.0, 0.4], r: [0.35, 1.55, 1.05], cara: 'furia'}), -0.62, 0.7, -1.7 + ou(t, g, 0.5) * 0.5, 0, 0.1, m, 0.98), at(ex('gpt', {l: [-0.35, 1.55, 1.05], r: [0.95, 1.0, 0.4], cara: 'furia'}), 0.95, 0.7, -1.7 + ou(t, g, 0.5) * 0.5, 0, -0.1, -m, 0.98));
    // Claude se hace el velador; la persona queda con las manos arriba
    const tem = S(t * 38) * 0.018, r = T.robot({l: [-0.62, 0.55, 0.25], r: [0.62, 0.55, 0.25], ll: [-0.16, 0, 0.05], rl: [0.16, 0, 0.05], cara: 'sorpresa'}); r.add(...moño(), at(T.cyl(0.62, 1.12, 0.92, 'gold'), 0, 2.72, 0), at(T.cyl(1.13, 1.13, 0.07, 'red'), 0, 2.28, 0));
    o.push(at(r, -1.3 + tem, 0, 1.9, 0, 0.18, tem, 0.72), at(parado([-0.8, 2.3, 0.1], [0.8, 2.3, 0.1]), 1.35 - tem, 0.45, 2.2, 0, -0.15, 0, 0.66), at(placa('SOY UN VELADOR', 2.75, 0.66, '#FFF4E6', '#17141c'), -0.85, 2.95, 2.1, 0, 0, 0.05, 0.8 * pop(t, D1 + 0.95, 0.22)), ...polvo(t, g, 0, 1.2, -1.4, ['wood', 'glow'], 24, 1.5));
    K = cam(lp(0, -0.55, z), 2.35, lp(12.8, 11.0, z), lp(0, -0.3, z), lp(2.9, 2.75, z), 40, lp(0.03, -0.01, z)); luz = {amb: 0.2 + f * 0.6, frente: ['#FFC890', 2.6, [-4, 8, 8]], punto: ['#FFD9A0', 16 + f * 30, [0, 3.2, -1.2]]};
  }
  const [sx, sy] = sac(t, H, 0.16), [p, q, f, roll] = K, z = 1 - 0.07 * H.reduce((s, g) => s + (t >= g ? Math.exp(-(t - g) * 7) : 0), 0);
  o.push(at(T.rbox(34, 26, 0.05, 0.01, 'wall', T.cartel('muro' + col, 512, 512, (c) => { c.fillStyle = '#07060b'; c.fillRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 270, 10, 256, 270, 190); g.addColorStop(0, col); g.addColorStop(0.45, col + '99'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); })), 0, 3.4, -5.8));
  return {s: G(o.flat(3).filter(Boolean)), luz, cam: {p: [p[0] + sx, p[1] + sy, p[2]], t: [q[0] + sx, q[1] + sy, q[2]], f: f * z * 1.04, roll}};
};
