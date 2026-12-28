// Ciudad gigante (serie J): el mundo donde Claude mide como un edificio. Acá viven la ciudad, las cámaras que vuelan y las demoliciones;
// los planos de cada video van en su archivo (jNN.js). A diferencia de serie.js, la cámara la maneja entera cada plano.
import {T, at, G, cl, lp, io, ou, inn, pop, az, sac, tarj as tarj0, app, THREE} from './serie.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
// carteles del tamaño de un edificio: se dibujan chicos y se agrandan, así la letra llena el cartel
export const tarj = (x, w, h, ...r) => { const q = Math.max(1, Math.max(w, h) / 3); return at(G(tarj0(x, w / q, h / q, ...r)), 0, 0, 0, 0, 0, 0, q); };

// ---- cámara: vuelo suave por puntos [k, posición, mira, fov, giro]
export const vuelo = (k, L) => {
  if (k <= L[0][0]) return L[0].slice(1); if (k >= L.at(-1)[0]) return L.at(-1).slice(1);
  let i = 0; while (k > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], h = b[0] - a[0], u = (k - a[0]) / h, P0 = L[i - 1] || a, P3 = L[i + 2] || b;
  const her = (p0, p1, p2, p3) => { const m1 = P0 === a ? (p2 - p1) / h : (p2 - p0) / (b[0] - P0[0]), m2 = P3 === b ? (p2 - p1) / h : (p3 - p1) / (P3[0] - a[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * h * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * h * m2; };
  const v = (j) => a[j].map((_, q) => her(P0[j][q], a[j][q], b[j][q], P3[j][q])), n = (j, d) => her(P0[j] ?? d, a[j] ?? d, b[j] ?? d, P3[j] ?? d); return [v(1), v(2), n(3, 60), n(4, 0)];
};
export const orbita = (cx, cy, cz, r, a, y, f = 55, roll = 0) => [[cx + S(a) * r, y, cz + C(a) * r], [cx, cy, cz], f, roll];

// ---- armado: cada plano devuelve {o, cam: [pos, mira, fov, giro], cielo, colores…}; el temblor va en ángulo, así pega igual de cerca o de lejos
export const armarJ = (E, fin, clave) => {
  const ini = E.map((x) => x[0]); ini.forEach((x, i) => { if (i && x <= ini[i - 1]) throw new Error('plano fuera de orden ' + i); });
  const META = {cortes: ini, fin, clave, limpio: true, latigos: ini.filter((_, i) => E[i][1].lat), titulos: E.map(([t0, m], i) => m.a && {t0: m.t0 ?? t0, t1: m.t1 ?? ini[i + 1] ?? 99, a: m.a, b: m.b, b0: m.tb, sa: m.sa, sb: m.sb, color: m.c, y: m.y, giro: m.g, f: m.f}).filter(Boolean),
    golpes: E.flatMap((x) => x[1].h || []), onos: E.flatMap((x) => (x[1].o || []).map(([t, txt, x, y, size, color, giro]) => ({t, txt, x, y, size, color, giro}))), sfx: E.flatMap((x) => (x[1].s || []).map(([t, s, v]) => ({t, s, v})))};
  const escena = (t) => {
    let i = 0; while (i < E.length - 1 && t >= ini[i + 1]) i++; const t0 = ini[i], d = (ini[i + 1] ?? fin) - t0, u = t - t0, m = E[i][1], {o, cam: [p, q, f = 60, roll = 0], ...r} = E[i][2](t, u, cl(u / d), d);
    const D = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), [sx, sy] = sac(t, m.h || [], (m.fuerza ?? 0.05)), mano = 0.0025 * D, x = sx * D + S(t * 2.3) * mano, y = sy * D + S(t * 3.1 + 1) * mano;
    return {s: G(o.flat(4).filter(Boolean)), lejos: 700, cerca: 0.3, giro: t * 0.12, tm: t, cielo: [0.25, 0.32, -1], foco: [0.5, 0.45], ...r, cam: {p, t: [q[0] + x, q[1] + y, q[2]], f, roll: roll + sx * 0.6}};
  };
  return {CORTES: ini, META, escena};
};

// ---- edificios
const FACH = [['#F4D9B0', '#5b3d6b', '#FFE27A'], ['#E88A5A', '#4a2440', '#FFE9A8'], ['#7FC6C9', '#214a63', '#FFF3C4'], ['#B79AE8', '#35246b', '#FFD86B'], ['#F0B7A4', '#6b2f3e', '#FFF0B8'], ['#D8D2C4', '#3d4560', '#FFE27A']];
const fachada = (v, w, h) => T.cartel(`fach${v}|${w.toFixed(1)}|${h.toFixed(1)}`, 256, Math.round(256 * Math.min(4, h / w)), (c, W, H) => { const [m, os, luz] = FACH[v % 6], nx = 4, ny = Math.max(3, Math.round(h / w * 4)); c.fillStyle = m; c.fillRect(0, 0, W, H); const dx = W / nx, dy = H / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { c.fillStyle = az(i * 7 + j * 13 + v * 31) > 0.45 ? os : luz; if (v % 3 === 1) c.fillRect(i * dx + dx * 0.08, j * dy + dy * 0.24, dx * 0.84, dy * 0.5); else c.fillRect(i * dx + dx * 0.22, j * dy + dy * 0.2, dx * 0.56, dy * 0.6); } });
const caja = (geo, tx, k = 'card') => { const m = T.mesh(geo, k, null, {}), f = T.mat(k, tx), l = T.mat(k); m.material = [f, f, l, l, f, f]; return m; };
const geoCaja = (w, h, d, corte) => T.g(`caja${w}|${h}|${d}|${corte}`, () => { const g = new THREE.BoxGeometry(w, h, d); if (corte) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.sign(p.getY(i)) === corte) p.setY(i, p.getY(i) + p.getX(i) * 0.45); g.computeVertexNormals(); } return g; });
export const edif = (w, h, d, v, techo = true) => { const g = G(at(caja(geoCaja(w, h, d), fachada(v, w, h)), 0, h / 2, 0)); if (techo) { g.add(at(T.rbox(w + 0.6, 0.6, d + 0.6, 0.12, 'cemento'), 0, h + 0.2, 0)); if (v % 2) g.add(at(T.cyl(1.1, 1.1, 1.8, 'wood'), w * 0.2, h + 1.7, 0), at(T.cyl(0.05, 1.3, 0.8, 'red'), w * 0.2, h + 3, 0)); else g.add(at(T.rbox(2.2, 1.4, 2, 0.1, 'off'), -w * 0.2, h + 1.1, 0)); } return g; };
// cubo con el logo en las cuatro caras
export const cubo = (k, s) => G(at(app(k, s, 0.4), 0, 0, s / 2), at(app(k, s, 0.4), 0, 0, -s / 2, 0, PI), at(app(k, s, 0.4), s / 2, 0, 0, 0, PI / 2), at(app(k, s, 0.4), -s / 2, 0, 0, 0, -PI / 2), at(T.rbox(s, s, s, 0.2, 'dark'), 0, 0, 0));
const COL = {powerpoint: 'red', duolingo: 'lima', traductor: 'azul', dieta: 'gold', google: 'white'};
export const cuboDieta = (s) => { const f = () => tarj('DIETA', s, s, '#FFC83D', '#17141c'); return G(at(f(), 0, 0, s / 2), at(f(), 0, 0, -s / 2, 0, PI), at(f(), s / 2, 0, 0, 0, PI / 2), at(f(), -s / 2, 0, 0, 0, -PI / 2), at(T.rbox(s, s, s, 0.2, 'dark'), 0, 0, 0)); };
const logo = (k, s) => (k === 'dieta' ? cuboDieta(s) : cubo(k, s));
const VAR = {powerpoint: 1, duolingo: 2, traductor: 3, dieta: 0, google: 5};
export const torre = (k, h = 20, w = 10) => G(edif(w, h, w, VAR[k], false), at(T.rbox(w + 0.9, 0.8, w + 0.9, 0.15, COL[k]), 0, h, 0), at(logo(k, w * 0.86), 0, h + 0.4 + w * 0.43, 0));
// torre partida en diagonal: k = cuánto se deslizó la mitad de arriba
export const torreCortada = (k, h, w, s) => { const c = h * 0.42, tx = fachada(VAR[k], w, h); return G(at(caja(geoCaja(w, c, w, 1), tx), 0, c / 2, 0), at(G(at(caja(geoCaja(w, h - c, w, -1), tx), 0, (h - c) / 2, 0), at(T.rbox(w + 0.9, 0.8, w + 0.9, 0.15, COL[k]), 0, h - c, 0), at(logo(k, w * 0.86), 0, h - c + 0.4 + w * 0.43, 0)), -s * 9, c - s * 4.2 - s * s * 3, 0, 0, 0, s * s * 0.5)); };
// la torre vuela en pedazos; dir = hacia dónde salen
export const derrumbe = (t, a, k, h = 20, w = 10, dir = [0, 0, 1], f = 1) => {
  if (t < a) return torre(k, h, w); const u = t - a, o = [], ny = Math.max(4, Math.round(h / 3.2)), b = w / 3, hy = h / ny;
  for (let i = 0; i < 3; i++) for (let j = 0; j < ny; j++) for (let q = 0; q < 3; q++) { if (i === 1 && q === 1 && j < ny - 1) continue; const n = i * 31 + j * 7 + q * 3, r = az(n), v = f * (5 + r * 16) * (0.35 + 0.65 * (j / ny)), x0 = (i - 1) * b, z0 = (q - 1) * b, y0 = (j + 0.5) * hy, vx = dir[0] * v + (az(n + 5) - 0.5) * 16 * f, vz = dir[2] * v + (az(n + 9) - 0.5) * 16 * f, vy = (az(n + 2) * 14 + 2) * f; const y = Math.max(hy * 0.35, y0 + vy * u - 17 * u * u), q2 = y > hy * 0.36 ? u : Math.min(u, 1.2);
    o.push(at(T.rbox(b * 0.96, hy * 0.96, b * 0.96, 0.1, k === 'google' ? ['azul', 'white', 'red', 'lima', 'gold', 'white'][n % 6] : n % 3 ? COL[k] : n % 2 ? 'cemento' : 'dark'), x0 + vx * q2, y, z0 + vz * q2, q2 * (r - 0.5) * 9, q2 * (az(n + 1) - 0.5) * 9, q2 * (az(n + 4) - 0.5) * 9)); }
  o.push(at(logo(k, w * 0.86), dir[0] * 15 * u * f, h + 5 + 9 * u * f - 15 * u * u, dir[2] * 15 * u * f, u * 2.4, u * 3, u * 1.5)); return G(o);
};
export const humo = (t, a, x, y, z, n = 12, r = 5, k = 'humo', d = 1.1) => (t < a || t > a + d ? [] : Array.from({length: n}, (_, i) => { const u = (t - a) / d, q = az(i + 3) * 6.28, e = ou(u, 0, 1), s = r * (0.14 + az(i + 8) * 0.17) * (0.35 + e) * (1 - u ** 3); return s < 0.05 ? null : at(T.ell(1, 1, 1, i % 5 ? k : 'cemento'), x + C(q) * e * r, y + (0.2 + az(i + 5) * 0.9) * e * r * 0.7, z + S(q) * e * r, 0, i, 0, s); }));
export const cascotes = (t, a, x, y, z, ks, n = 24, f = 10, s = 0.6) => (t < a || t > a + 2 ? [] : Array.from({length: n}, (_, i) => { const u = t - a, q = az(i + a * 7) * 6.28, v = f * (0.4 + az(i + 30)), Y = y + f * (0.5 + az(i + 40)) * u - 16 * u * u; return Y < 0 ? null : at(T.esquirla(i, s * (0.5 + az(i + 60)), ks[i % ks.length]), x + C(q) * v * u, Y, z + S(q) * v * u, u * 9 + i, u * 7, i); }));
// onda de choque a ras del piso
export const onda = (t, a, x, z, r = 22, d = 0.6, k = 'white') => { if (t < a || t > a + d) return []; const u = ou(t, a, d), R = r * u, o = []; for (let i = 0; i < 28; i++) { const p = i / 28 * 2 * PI, q = (i + 1) / 28 * 2 * PI; o.push(T.limb([x + C(p) * R, 0.3, z + S(p) * R], [x + C(q) * R, 0.3, z + S(q) * R], 0.02 + 0.5 * (1 - (t - a) / d), k)); } return o; };
export const aro = (R, g, k) => { const o = G(); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, b = (i + 1) / 20 * 2 * PI; o.add(T.limb([C(a) * R, S(a) * R, 0], [C(b) * R, S(b) * R, 0], g, k)); } return o; };
export const auto = (k = 'red') => G(at(T.rbox(1.7, 0.75, 3.6, 0.25, k), 0, 0.75, 0), at(T.rbox(1.45, 0.65, 1.9, 0.25, 'visor'), 0, 1.35, -0.1), ...[-1, 1].flatMap((s) => [-1.1, 1.1].map((z) => at(T.cyl(0.4, 0.4, 0.3, 'dark'), s * 0.8, 0.4, z, 0, 0, PI / 2))), ...[-1, 1].map((s) => at(T.ell(0.18, 0.18, 0.1, 'eye'), s * 0.5, 0.8, 1.8)));
export const vecino = (t, i, k) => { const w = S(t * 16 + i); return G(at(T.rbox(0.5, 0.8, 0.35, 0.15, k), 0, 0.95, 0), at(T.ell(0.3, 0.33, 0.3, 'skin'), 0, 1.65, 0), at(T.ell(0.31, 0.24, 0.31, 'hair'), 0, 1.8, -0.05), T.limb([-0.12, 0.6, 0], [-0.12, 0.12, w * 0.35], 0.1, 'dark'), T.limb([0.12, 0.6, 0], [0.12, 0.12, -w * 0.35], 0.1, 'dark'), T.limb([-0.25, 1.2, 0], [-0.5, 1.9 + w * 0.1, 0], 0.08, k), T.limb([0.25, 1.2, 0], [0.5, 1.9 - w * 0.1, 0], 0.08, k)); };
export const farola = () => G(at(T.cyl(0.12, 0.16, 6, 'dark'), 0, 3, 0), T.limb([0, 6, 0], [1.6, 6.3, 0], 0.1, 'dark'), at(T.ell(0.4, 0.22, 0.4, 'eye'), 1.7, 6.15, 0));
export const nube = (s = 1) => { const g = G([[0, 0, 0, 3], [2.8, -0.4, 0.3, 2.2], [-2.8, -0.3, 0, 2.3], [1.2, 1.1, -0.4, 2], [-1.2, 1.0, 0.3, 2.1]].map(([x, y, z, r]) => at(T.ell(r, r * 0.72, r, 'humo'), x, y, z))); g.scale.setScalar(s); return g; };

// ---- Claude gigante: robot de siempre, 5 veces más grande, con boca opcional
export const ESC = 5;
export const titan = (p = {}, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = ESC) => { const r = T.robot(p); if (p.boca) r.children[0].add(at(T.rbox(0.34 + p.boca * 0.22, 0.06 + p.boca * 0.18, 0.1, 0.05, 'red'), 0, -0.24, 0.62), at(T.rbox(0.28 + p.boca * 0.18, 0.05, 0.06, 0.02, 'white'), 0, -0.22 + p.boca * 0.07, 0.68)); return at(r, x, y, z, rx, ry, rz, s); };
export const camina = (t, v = 7) => { const w = S(t * v); return {ll: [-0.3, Math.max(0, w) * 0.4, w * 0.55], rl: [0.3, Math.max(0, -w) * 0.4, -w * 0.55], l: [-1.0, 0.6, 0.3 - w * 0.7], r: [1.0, 0.6, 0.3 + w * 0.7]}; };

// ---- la ciudad: una avenida (x = 0) con cinco torres, apoyada arriba de la pantalla de un celular
export const SITIO = {powerpoint: [15, -16, 20], duolingo: [-15, -30, 22], traductor: [15, -44, 22], dieta: [-15, -58, 19], google: [0, -92, 40]};
const base = {}; let CIU, PISO, LOSA;
export const piso = () => PISO || (PISO = G(at(T.rbox(900, 0.4, 900, 0.02, 'asfalto'), 0, -0.2, 0)));
export const ciudad = ({sin = [], losa = false, cerca = null, faroles = true} = {}) => {
  if (!CIU) {
    CIU = G(); for (const lado of [-1, 1]) { CIU.add(at(T.rbox(56, 0.5, 236, 0.1, 'vereda'), lado * 37, 0.05, 0)); for (let f = 0; f < 4; f++) for (let j = 0; j < 16; j++) { const x = lado * (15 + f * 13.5), z = 98 - j * 14; if (f === 0 && Object.values(SITIO).some(([a, b]) => a * lado > 0 && Math.abs(b - z) < 9)) continue; const n = j * 9 + f * 3 + (lado > 0 ? 50 : 0), h = 7 + az(n) * (f ? 17 : 9); if (Math.abs(x) > 60) continue; const e = at(edif(10.5, Math.round(h), 11, Math.floor(az(n + 1) * 6)), x, 0, z); e.userData.lugar = [x, z]; CIU.add(e); } }
    for (let z = -72; z < 112; z += 9) CIU.add(at(T.rbox(0.5, 0.06, 4, 0.02, 'white'), 0, 0.03, z)); for (const z of [-68, -40, -12, 16, 44, 72]) for (const s of [-1, 1]) { const q = at(farola(), s * 8.6, 0.2, z, 0, s > 0 ? PI : 0); q.userData.farol = 1; CIU.add(q); }
    for (const [k, [x, z, h]] of Object.entries(SITIO)) CIU.add(base[k] = at(torre(k, h, k === 'google' ? 17 : 10), x, 0.2, z));
  }
  for (const k in base) base[k].visible = !sin.includes(k); CIU.children.forEach((e) => { if (e.userData.farol) e.visible = faroles; if (e.userData.lugar) e.visible = !cerca || !cerca(...e.userData.lugar); });
  if (!losa) return [CIU, piso()];
  if (!LOSA) LOSA = G(at(T.rbox(134, 0.6, 236, 0.1, 'asfalto'), 0, -0.3, 0), at(T.rbox(146, 9, 256, 4, 'phone'), 0, -4.9, 0), at(T.rbox(34, 1, 5, 0.5, 'dark'), 0, 0, 121), at(T.rbox(3, 5, 26, 1, 'off'), 74, -5, -40)); return [CIU, LOSA];
};
export const mano = () => G(at(T.rbox(120, 26, 130, 12, 'skin'), 0, -24, 30), T.limb([-66, -18, 40], [-84, 2, 0], 13, 'skin'), T.limb([-84, 2, 0], [-62, 9, -26], 11, 'skin'), ...[0, 1, 2, 3].flatMap((i) => [T.limb([50, -24, 62 - i * 27], [84, -10, 58 - i * 27], 11.5, 'skin'), T.limb([84, -10, 58 - i * 27], [68, 7, 56 - i * 27], 10, 'skin')]), T.limb([0, -62, 60], [40, -150, 260], 40, 'skin'), T.limb([26, -120, 190], [90, -260, 480], 56, 'violet'));
