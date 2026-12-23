// "POV: Claude te pide permiso para hacer algo." Sin voz: el pedido de permiso filmado como una propuesta de casamiento.
import {T, at, G, cl, lp, io, ou, pop, reb, az, cam, pared, gente, placa, polvo, lienzo} from './serie.js';
import {papelitos, sac} from './piezas.js';
const S = Math.sin, C = Math.cos, A = Math.abs, PI = Math.PI;
export const CORTES = [0, 2.75, 5.2, 8.6], FIN = 12.4, CLIC = 8.3;
const NO = 6.45, SI = 7.75, CAJA = 3.95;
const corazon = (k = 'red', s = 1) => { const g = G(at(T.ell(0.3, 0.3, 0.17, k), -0.2, 0.15, 0), at(T.ell(0.3, 0.3, 0.17, k), 0.2, 0.15, 0), ...[-1, 1].map((q) => T.limb([q * 0.24, 0.08, 0], [0, -0.3, 0], 0.17, k))); g.scale.setScalar(s); return g; };
// ojos de perrito: grandes, redondos y con brillo
const ojitos = (r, t, triste = 0) => { r.add(at(T.rbox(1.12, 0.62, 0.06, 0.05, 'visor'), 0, 1.95, 0.63)); const p = t % 2.6 > 2.48 ? 0.12 : 1; for (const s of [-1, 1]) r.add(at(T.ell(0.2, 0.24 * p, 0.06, 'eye'), s * 0.3, 1.95, 0.68), at(T.ell(0.065, 0.075 * p, 0.03, 'white'), s * 0.3 + 0.07, 2.05, 0.74), at(T.ell(0.035, 0.04 * p, 0.03, 'white'), s * 0.3 - 0.07, 1.87, 0.74), at(T.limb([-0.14, -s * triste * 0.07, 0], [0.14, s * triste * 0.07, 0], 0.035, 'eye'), s * 0.3, 2.25, 0.62)); return r; };
const globo = (txt, w, h, lado = -1) => G(placa(txt, w, h, '#FFF4E6', '#17141c'), at(T.rbox(0.36, 0.36, 0.08, 0.03, 'white'), lado * w * 0.28, -h / 2, -0.06, 0, 0, PI / 4));
const anillo = () => { const g = G(); for (let i = 0; i < 20; i++) { const a = i * PI / 10, b = (i + 1) * PI / 10; g.add(T.limb([C(a) * 0.24, S(a) * 0.24, 0], [C(b) * 0.24, S(b) * 0.24, 0], 0.045, 'gold')); } g.add(at(T.esquirla(1, 0.17, 'azul'), 0, 0.4, 0, 0.6, 0.4, 0)); return g; };
const estuche = (k) => G(T.rbox(0.95, 0.42, 0.8, 0.12, 'blanket'), at(T.rbox(0.8, 0.06, 0.66, 0.03, 'white'), 0, 0.2, 0), at(G(at(T.rbox(0.95, 0.36, 0.8, 0.12, 'blanket'), 0, 0.12, 0.4)), 0, 0.24, -0.4, -k * 1.9, 0, 0), k > 0.25 ? at(anillo(), 0, 0.46, 0, 0, 0, 0, cl(k)) : null);
const petalos = (t, n = 26) => Array.from({length: n}, (_, i) => { const v = 0.7 + az(i) * 0.7, y = 6.4 - ((t * v + az(i + 9) * 7) % 7); return at(T.ell(0.11, 0.03, 0.08, i % 3 ? 'red' : 'white'), (az(i + 40) - 0.5) * 5.6 + S(t * 1.6 + i) * 0.3, y, -1.6 + az(i + 70) * 3.6, t * 2 + i, i, t + i); });
// la ventana de permiso; sel = botón bajo el dedo, ap = apretado
const ventana = (sel, ap) => T.rbox(4.05, 3.5, 0.2, 0.14, 'scr', lienzo(`permi${sel}${ap}`, 1160, 1002, (c, W, H) => { c.fillStyle = '#FBF6EE'; c.fillRect(0, 0, W, H); c.fillStyle = '#F2672A'; c.fillRect(0, 0, W, 26); c.fillStyle = '#7d7468'; c.font = '600 54px Inter'; c.fillText('Claude quiere editar', 70, 130); c.fillStyle = '#17141c'; c.font = '800 82px Inter'; c.fillText('presupuesto.xlsx', 70, 232);
  ['Sí, por esta vez', 'Sí, para siempre', 'No'].forEach((x, i) => { const y = 300 + i * 222, on = sel === i, col = i === 2 ? '#E2492F' : '#F2672A'; c.fillStyle = on ? (ap ? '#3DD68C' : col) : '#EADFCF'; c.beginPath(); c.roundRect(60, y, W - 120, 190, 44); c.fill(); c.fillStyle = on ? '#fff' : '#17141c'; if (on && ap) c.fillStyle = '#0d2a1c'; c.font = '800 88px Inter'; c.textAlign = 'center'; c.fillText(x, W / 2, y + 126); c.textAlign = 'left'; }); }));
const mano = () => G(at(T.rbox(0.62, 0.66, 0.34, 0.16, 'skin'), 0, -0.62, 0), T.limb([-0.12, -0.4, 0.02], [-0.12, 0.16, 0], 0.13, 'skin'), ...[0.08, 0.26].map((x) => at(T.ell(0.12, 0.17, 0.16, 'skin'), x, -0.3, 0.12)), T.limb([-0.3, -0.6, 0.05], [-0.44, -0.32, 0.1], 0.11, 'skin'), at(T.rbox(0.72, 0.5, 0.44, 0.12, 'cy'), 0, -1.12, 0));
const haz = ['#FFE3B8', 13, [0, 9.5, 3.2], [0, 1.2, 0.4], 0.3];

export const escena = (t) => {
  const i = CORTES.findLastIndex((c) => t >= c), u = t - CORTES[i], o = [...pared()]; let K, luz = {}, H = [];
  if (i === 0) { // te mira con cara de perrito y las manos juntas
    H = [0]; const b = S(t * 5) * 0.05, j = 0.5 + A(S(t * 7)) * 0.05;
    o.push(at(ojitos(T.robot({l: [-0.13, j + 0.75, 0.82], r: [0.13, j + 0.75, 0.82], ll: [-0.2, 0, 0.12], rl: [0.2, 0, 0.12]}), t, 1), 0, 0, 0.2, 0.02, S(t * 2.2) * 0.12, b, 1.22), at(globo('¿Puedo tocar\nun archivito?', 3.3, 1.35), 0.35, 4.32 + S(t * 3) * 0.04, 0.5, 0, 0, -0.03, pop(t, 0.75, 0.26)));
    // la compu del que mira, abajo y de espaldas
    o.push(at(T.rbox(3.3, 1.5, 0.14, 0.1, 'phone'), 0, 0.1, 3.0, -0.25), at(T.ell(0.17, 0.17, 0.03, 'off'), 0, 0.3, 3.1, -0.25));
    K = cam(0.35 - u * 0.12, 2.1, 12.2 - ou(t, 0, 0.35) * 0.9 - u * 0.35, 0, 2.85, 40, 0.015);
  } else if (i === 1) { // se arrodilla: luz de teatro, estuche y anillo
    H = [CAJA]; const k = io(t, 2.8, 0.45), c = ou(t, CAJA - 0.12, 0.35), p = [0.12, 1.25 + k * 0.1, 1.05];
    o.push(at(ojitos(T.robot({l: [-0.3, p[1] - 0.12, p[2] - 0.1], r: [0.42, p[1] - 0.12, p[2] - 0.1], ll: [-0.34, k * 0.3, -0.1 - k * 0.5], rl: [0.36, k * 0.3, 0.1 + k * 0.5]}), t, 0.6), -0.5, -k * 0.3, 0, -0.05 * k, 0.42, 0, 1.22), at(estuche(c), 0.35, 1.25, 1.3, 0.18, 0.35, 0, 1.15));
    if (t > CAJA) o.push(...polvo(t, CAJA, 0.35, 1.8, 1.4, ['gold', 'glow'], 26, 0.9)); o.push(...petalos(t), at(globo('Prometo no\nborrar nada', 3.1, 1.3), 0.5, 4.22, 0.3, 0, 0, 0.03, pop(t, CAJA + 0.25, 0.26)));
    K = cam(-1.1 + u * 0.55, 1.75, 11.6 - u * 0.75, 0.05, 2.75, 40, -0.015); luz = {amb: 0.12, frente: haz, punto: ['#FFD27A', c * 9, [0.4, 2.3, 2.4]]};
  } else if (i === 2) { // el dedo va al NO… y el robot se muere; después, "para siempre"
    const ap = t >= CLIC, a = io(t, 5.75, 0.6), b = io(t, SI - 0.35, 0.4), nx = lp(lp(2.6, 0.95, a), 1.35, b), ny = lp(lp(0.4, 1.72, a), 2.5, b), sel = t > SI - 0.08 ? 1 : t > NO - 0.2 ? 2 : -1, mal = sel === 2 ? 1 : 0, tem = mal * S(t * 48) * 0.035, clic = Math.exp(-Math.max(0, t - CLIC) * 12) * (ap ? 1 : 0); H = [NO, CLIC];
    o.push(at(ventana(sel, ap ? 1 : 0), 0, 3.05 + (1 - pop(t, 5.12, 0.3)) * 0.8, -0.2, 0, S(t) * 0.03, 0, pop(t, 5.06, 0.28)));
    const r = mal ? T.robot({l: [-0.72, 1.95, 0.75], r: [0.72, 1.95, 0.75], cara: 'sorpresa'}) : ap ? T.robot({l: [-0.95, 2.1, 0.3], r: [0.95, 2.1, 0.3], happy: true}) : ojitos(T.robot({l: [-0.13, 1.25, 0.82], r: [0.13, 1.25, 0.82]}), t, 1);
    o.push(at(r, -1.2 + tem, -0.95 + (ap ? A(S((t - CLIC) * 14)) * 0.4 : 0), 1.7, 0, 0.22, tem, 0.95)); o.push(at(mano(), nx + (mal ? S(t * 5) * 0.05 : 0), ny - 0.1, 1.0 - clic * 0.55 + (mal ? S(t * 9) * 0.06 : 0), -0.15, -0.1, 0.12, 1.05)); // el dedo duda sobre el NO
    if (ap) o.push(...polvo(t, CLIC, 0.6, 2.7, 0.9, ['green', 'gold'], 30, 1.5));
    K = cam(0.8 - u * 0.25, 2.3, 12.0 - mal * io(t, NO, 1.2) * 1.3, mal * -0.15, 2.85 - mal * 0.12, 40, mal * 0.03); luz = mal ? {amb: 0.16, frente: ['#ff8a6a', 2.6, [-5, 9, 7]], punto: ['#FF3A1F', 7, [0, 1.6, 4.4]]} : {};
  } else { // casamiento
    H = [8.6, 11.0]; const s = A(S((t - 8.6) * 6.5)) * 0.32, r = T.robot({l: [-1.0, 2.1 + S(t * 13) * 0.12, 0.3], r: [0.95, 1.15, 0.3], happy: true});
    r.add(...[-1, 1].map((q) => at(T.rbox(0.3, 0.26, 0.12, 0.07, 'dark'), q * 0.18, 1.32, 0.52, 0, 0, q * 0.25)), at(T.ell(0.09, 0.09, 0.09, 'dark'), 0, 1.32, 0.56), at(T.cyl(0.4, 0.44, 0.5, 'dark'), -0.42, 2.78, 0, 0, 0, 0.22), at(T.cyl(0.66, 0.66, 0.07, 'dark'), -0.36, 2.56, 0, 0, 0, 0.22), at(T.cyl(0.445, 0.455, 0.12, 'red'), -0.375, 2.64, 0, 0, 0, 0.22));
    o.push(at(r, -0.85, s, 0.5, 0, 0.2, S((t - 8.6) * 6.5) * 0.06, 0.98), at(G(gente('cy', [-0.85, 1.15, 0.1], [0.8, 2.4 + S(t * 13 + 1) * 0.1, 0.1]), T.limb([-0.3, 0.05, 0], [-0.3, -0.3, 0], 0.2, 'dark'), T.limb([0.3, 0.05, 0], [0.3, -0.3, 0], 0.2, 'dark'), ...Array.from({length: 9}, (_, q) => at(T.ell(0.13, 0.13, 0.13, ['white', 'red', 'gold'][q % 3]), C(q * 0.7) * 0.48, 2.22, S(q * 0.7) * 0.48)), T.limb([0.8, 2.3 + S(t * 13 + 1) * 0.1, 0.1], [0.84, 2.7 + S(t * 13 + 1) * 0.1, 0.1], 0.07, 'green'), ...[0, 1, 2, 3, 4, 5].map((q) => at(T.ell(0.16, 0.16, 0.16, q % 2 ? 'white' : 'red'), 0.84 + C(q * 1.05) * 0.19, 2.86 + S(q * 1.05) * 0.17 + S(t * 13 + 1) * 0.1, 0.15))), 0.95, 0.42 + A(S((t - 8.6) * 6.5 + 1)) * 0.2, 0.6, 0, -0.15, S((t - 8.6) * 6.5 + 1) * 0.05, 0.95));
    for (let q = 0; q < 23; q++) { const a = PI * q / 22; o.push(at(T.ell(0.3, 0.3, 0.26, ['red', 'white', 'green', 'gold'][q % 4]), C(a) * 2.05, 1.9 + S(a) * 2.35, -0.9)); if (q % 5 === 0) o.push(at(T.ell(0.17, 0.17, 0.17, 'white'), C(a) * 1.75, 1.9 + S(a) * 2.05, -0.6)); } for (const q of [-1, 1]) for (let y = 0; y < 5; y++) o.push(at(T.ell(0.28, 0.28, 0.25, ['green', 'white', 'red'][y % 3]), q * 2.05, 0.2 + y * 0.42, -0.9));
    o.push(at(placa('PERMITIR SIEMPRE', 3.5, 0.72, '#3DD68C', '#0d2a1c'), 0, 3.62, 1.0, 0, 0, -0.03 + reb(t, 9.0, 18, 5) * 0.08, pop(t, 8.95, 0.26)), at(corazon('red', 1.15 + S(t * 9) * 0.09), 0.05, 2.95 + S(t * 3) * 0.05, 0.9, 0, S(t * 2) * 0.4, 0, pop(t, 9.25, 0.25)), ...papelitos(t, 8.62, 44, 4.5), ...papelitos(t, 11.0, 44, 4.5), ...petalos(t, 20));
    K = cam(1.2 - u * 0.6, 2.2, 13.2 - u * 0.3, 0, 2.95, 40, 0.01 * S(t * 2)); luz = {amb: 0.5, frente: ['#FFD9A8', 5, [-4, 9, 8]], punto: ['#FFB36B', 12, [0, 4, 3.5]]};
  }
  const [sx, sy] = sac(t, H, 0.14), [p, q, f, roll] = K, z = 1 - 0.07 * H.reduce((s, g) => s + (t >= g ? Math.exp(-(t - g) * 7) : 0), 0);
  // pared con color propio por escena
  const col = ['#a8431c', '#5a2ab4', i === 2 && t > NO - 0.2 && t < SI - 0.08 ? '#b01c14' : '#157080', '#c0567a'][i];
  o.push(at(T.rbox(34, 26, 0.05, 0.01, 'wall', T.cartel('muro' + col, 512, 512, (c) => { c.fillStyle = '#07060b'; c.fillRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 270, 10, 256, 270, 190); g.addColorStop(0, col); g.addColorStop(0.45, col + '99'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); })), 0, 3.4, -5.8));
  return {s: G(o.flat(3).filter(Boolean)), luz, cam: {p: [p[0] + sx, p[1] + sy, p[2]], t: [q[0] + sx, q[1] + sy, q[2]], f: f * z * 1.04, roll}};
};
