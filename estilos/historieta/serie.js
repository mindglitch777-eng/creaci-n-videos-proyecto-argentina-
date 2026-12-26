// Serie Instagram (i01–i10): cada video es UN archivo con escenas, títulos, golpes y sonidos, sincronizados por palabra.
// escena = [inicio, {a, b, tb, h: golpes, o: onomatopeyas, s: sonidos}, (t, u, k) => ({o: objetos, cam: [pos, mira, fov, giro], ...luz o fondo})]
import * as P from './piezas.js';
import {THREE, tex, KC} from './motor.js';
import {LOGOS} from './logos.js';
export * from './piezas.js';
export {THREE};
const {T, at, G, cl, io, ou, az, tarj, sac} = P;
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
export const voz = async (id) => {
  const tl = await (await fetch(`/public/voz/${id}/timeline.json`)).json();
  const w = (pal, tramo, n = 0) => { const m = tl.palabras.filter((p) => norm(p.text) === norm(pal) && p.tramo === tramo); if (!m[n]) throw new Error(`falta "${pal}" en ${tramo}`); return m[n].startMs / 1000; };
  const ini = (tr) => { const x = tl.tramos.find((q) => q.id === tr); if (!x) throw new Error('falta tramo ' + tr); return Math.max(0, x.inicioMs / 1000 - 0.07); };
  return {w, ini, fin: tl.palabras.at(-1).startMs / 1000 + 1.2};
};
const e = (x) => Math.exp(-x);
// Cine 3D: cada escena tiene su propio color de luz sobre la pared del fondo
const FONDOS = ['#a8431c', '#2c4bb0', '#157080', '#5a36b4', '#9c2a1a'];
const muro = (k, z) => at(T.rbox(34, 26, 0.05, 0.01, 'wall', T.cartel('muro' + k, 512, 512, (c) => { c.fillStyle = '#07060b'; c.fillRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 270, 10, 256, 270, 190); g.addColorStop(0, k); g.addColorStop(0.45, k + '99'); g.addColorStop(1, k + '00'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); })), 0, 3.4, z);
export const armar = (E, fin, clave) => {
  const ini = E.map((x) => x[0]); ini.forEach((x, i) => { if (i && x <= ini[i - 1]) throw new Error('escena fuera de orden ' + i); });
  const META = {cortes: ini, fin, clave, titulos: E.map(([t0, m], i) => m.a && {t0, t1: ini[i + 1] ?? 99, a: m.a, b: m.b, b0: m.tb, sa: m.sa, sb: m.sb, color: m.c}).filter(Boolean),
    golpes: E.flatMap((x) => x[1].h || []), onos: E.flatMap((x) => (x[1].o || []).map(([t, txt, x, y, size, color, giro]) => ({t, txt, x, y, size, color, giro}))), sfx: E.flatMap((x) => (x[1].s || []).map(([t, s, v]) => ({t, s, v})))};
  const escena = (t) => {
    let i = 0; while (i < E.length - 1 && t >= ini[i + 1]) i++; const t0 = ini[i], t1 = ini[i + 1] ?? fin, u = t - t0, m = E[i][1], r = E[i][2](t, u, cl(u / (t1 - t0)));
    // cámara con nervio: entra pasada de zoom, clava en cada golpe y nunca se queda quieta
    const [p, tg, f = 39, roll = 0] = r.cam, H = m.h || [], z = H.reduce((s, g) => s + (t >= g ? e((t - g) * 7) : 0), 0), [sx, sy] = sac(t, H, m.fuerza ?? 0.26), ent = i ? e(u * 8) : 0, lado = i % 2 ? 1 : -1;
    const fz = f * 1.06 * (1 + 0.32 * ent) * (1 - 0.11 * Math.min(1.4, z));
    const cam = {p: [p[0] + sx + lado * ent * 1.5, p[1] + sy, p[2]], t: [tg[0] + sx, tg[1] + sy, tg[2]], f: fz, roll: roll + lado * ent * 0.16 + sx * 0.12};
    const {o, cam: _, fondo, zf = -5.8, ...resto} = r; if (KC.glow) o.push(muro(fondo ?? FONDOS[i % 5], zf)); return {s: G(o.flat(3).filter(Boolean)), ...resto, cam};
  };
  return {CORTES: ini, META, escena};
};
// títulos de Historieta (Bangers) con el tamaño justo para que entren en pantalla
export const tit = (a, b, tb) => ({a, b, tb, sa: Math.min(225, 2350 / a.length), sb: b && Math.min(215, 2350 / b.length)});
export const cam = (x, y, z, tx = 0, ty = 2.6, f = 40, roll = 0) => [[x, y, z], [tx, ty, 0], f, roll];

// ---- logos
const IMG = {}; await Promise.all(Object.entries(LOGOS).map(async ([k, [, d]]) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 24 24"><path fill="#fff" d="${d}"/></svg>`); await i.decode(); IMG[k] = i; }));
const PROPIAS = {gamma: ['#6B3DF5', 'Gamma'], composio: ['#17141c', 'Composio'], vidiq: ['#1F6BFF', 'vidIQ']};
const LT = {};
const logoTex = (k) => LT[k] || (LT[k] = tex(512, 512, (c) => { const [bg, txt] = PROPIAS[k] || [LOGOS[k][0]]; if (k === 'instagram') { const g = c.createLinearGradient(60, 512, 450, 0); g.addColorStop(0, '#FDBB2D'); g.addColorStop(0.45, '#E8306A'); g.addColorStop(1, '#7A3BD0'); c.fillStyle = g; } else c.fillStyle = bg; c.fillRect(0, 0, 512, 512); if (IMG[k]) c.drawImage(IMG[k], 96, 96, 320, 320); else { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 190; do { s -= 4; c.font = `800 ${s}px Inter`; } while (c.measureText(txt).width > 440); c.fillText(txt, 256, 262); } }));
export const app = (k, s = 1.2, d = 0.28) => T.rbox(s, s, d, 0.16 * s, 'card', logoTex(k));

// ---- piezas nuevas
export const lienzo = (k, w, h, f) => T.cartel(k, w, h, f);
export const pared = (z = -6) => [at(T.rbox(40, 0.2, 26, 0.02, 'floor'), 0, -0.1, 2), at(T.rbox(40, 24, 0.2, 0.02, 'wall'), 0, 11.9, z)];
export const cae = (t, a, d = 0.2) => 1 - P.inn(t, a - d, d); // cae y se clava JUSTO en el momento a
export const pasos = (t, v = 10) => { const w = Math.sin(t * v); return {ll: [-0.28, Math.max(0, w) * 0.22, w * 0.34], rl: [0.28, Math.max(0, -w) * 0.22, -w * 0.34]}; };
export const chispas = (t, a, x, y, z, ks, n = 16, f = 1) => (t < a || t > a + 1.5 ? [] : Array.from({length: n}, (_, i) => { const u = t - a, q = az(i + a * 5) * 6.28, v = (1.5 + az(i + 30) * 4) * f, Y = y + (2 + az(i + 40) * 4) * f * u - 8 * u * u; return Y < -0.2 ? null : at(T.esquirla(i, (0.07 + az(i + 60) * 0.17) * (1 - u * 0.4), ks[i % ks.length]), x + Math.cos(q) * v * u, Y, z + Math.sin(q) * v * u * 0.7 + u, u * 9 + i, u * 7, i); }));
// persona de espaldas con brazos que se pueden animar
export const gente = (ropa, l, r, y = 0) => { const g = P.persona(ropa); for (const [s, m] of [[-1, l], [1, r]]) if (m) g.add(T.limb([s * 0.55, 1.05, 0], m, 0.15, ropa), at(T.ell(0.19, 0.19, 0.19, 'skin'), ...m)); return g; };
export const celu = (w, k, f, d = 0.24) => T.phone(w, w * 1.9, lienzo(k, 760, 1440, f), d);
// texto que se tipea adentro del celular, en un globo naranja
export const chatCelu = (w, txt, n) => celu(w, `cc${txt}${n}`, (c, W, H) => { c.fillStyle = '#FBF6EE'; c.fillRect(0, 0, W, H); c.drawImage(LT.claude ? LT.claude.image : logoTex('claude').image, 50, 60, 110, 110); c.fillStyle = '#17141c'; c.font = '800 68px Inter'; c.fillText('Claude', 190, 138); c.fillStyle = '#e4d9c8'; c.fillRect(0, 210, W, 5);
  c.font = '800 82px Inter'; const L = P.lineas(c, txt, W - 220), alto = L.length * 98 + 90; c.fillStyle = '#F2672A'; c.beginPath(); c.roundRect(50, 280, W - 100, alto, 56); c.fill(); c.fillStyle = '#FFF7EC'; let q = n; L.forEach((l, i) => { if (q > 0) c.fillText(l.slice(0, q), 105, 388 + i * 98); q -= l.length + 1; }); });
export const letras = (t, a, b, txt) => Math.floor(cl((t - a) / (b - a)) * txt.length);
// hoja con renglones de texto
export const hoja = (w, h, k, titulo, n = 7, tinta = '#17141c', bg = '#FFF7EC') => T.rbox(w, h, 0.08, 0.03, 'card', lienzo(`hj${k}${titulo}${n}`, Math.round(w * 300), Math.round(h * 300), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = tinta; if (titulo) { let s = 90; do { s -= 3; c.font = `800 ${s}px Inter`; } while (c.measureText(titulo).width > W * 0.84); c.fillText(titulo, W * 0.08, H * 0.13); } c.globalAlpha = 0.35; for (let i = 0; i < n; i++) c.fillRect(W * 0.08, H * (0.2 + i * 0.75 / n), W * (0.6 + az(i + 3) * 0.24), H * 0.028); }));
export const cama = () => T.bed();
export const zzz = (t, x, y, z) => [0, 1, 2].map((i) => { const u = (t * 0.7 + i / 3) % 1; return at(tarj('Z', 0.4, 0.46, '#5F42C6', '#FFF7EC'), x + u * 0.9 + Math.sin(u * 6) * 0.15, y + u * 1.6, z, 0, 0, 0.2, 0.4 + u); });
export const cierre = (pal, t, a) => at(P.comenta(pal, t, a), 0, 4.15 + Math.sin(t * 3) * 0.05, -0.2, 0, -0.06, 0.03, P.pop(t, a - 0.25, 0.28));

// ---- piezas de Cine 3D (i02, i06–i09): letra Archivo Black, polvo con peso, luz propia
export const placa = (x, w, h, bg = '#F4E9DA', ink = '#17141c') => tarj(x, w, h, bg, ink, {fam: 'Archivo Black', max: 300});
export const polvo = (t, a, x, y, z, ks, n = 16, f = 1) => (t < a || t > a + 2 ? [] : Array.from({length: n}, (_, i) => { const u = t - a, q = az(i + a * 5) * 6.28, v = (1 + az(i + 30) * 2.8) * f, Y = y + (1.4 + az(i + 40) * 3) * f * u - 6 * u * u; return at(T.esquirla(i, 0.05 + az(i + 60) * 0.14, ks[i % ks.length]), x + Math.cos(q) * v * Math.min(u, 1), Math.max(0.05, Y), z + Math.sin(q) * v * Math.min(u, 1) * 0.7, Y > 0.05 ? u * 6 + i : i, Y > 0.05 ? u * 4 : i, i); }));
export const farol = () => G(T.rbox(0.42, 0.55, 0.42, 0.1, 'glow'), at(T.rbox(0.5, 0.1, 0.5, 0.04, 'dark'), 0, 0.32, 0), at(T.rbox(0.5, 0.1, 0.5, 0.04, 'dark'), 0, -0.32, 0), T.limb([-0.16, 0.36, 0], [0, 0.62, 0], 0.03, 'dark'), T.limb([0.16, 0.36, 0], [0, 0.62, 0], 0.03, 'dark'));
export const NOCHE = {amb: 0.2, frente: ['#7f95d8', 1.5, [4, 9, 7]]};
export const PELIGRO = {atras: ['#FF3A1F', 5.5, [6, 5, -4.2], [0, 2.6, 0], 0.7], lado: ['#FF3A1F', 3, [-7, 5, -3], [0, 2.6, 0], 0.7]};
// arcos de wifi que laten
export const ondas = (t, r = 0.5, k = 'glow', v = 3) => { const g = G(at(T.ell(r * 0.28, r * 0.28, r * 0.28, k), 0, 0, 0)); [1, 2, 3].forEach((j) => { if ((t * v) % 4 < j - 0.5) return; const R = r * j * 0.8; for (let i = 0; i < 7; i++) { const a = Math.PI * (0.25 + i / 14), b = Math.PI * (0.25 + (i + 1) / 14); g.add(T.limb([Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(b) * R, Math.sin(b) * R, 0], r * 0.13, k)); } }); return g; };
// flash de foto: placa de luz que tapa todo un instante
export const flash = (t, a, z = 4) => (t >= a && t < a + 0.07 ? at(T.ell(9, 9, 0.1, 'glow'), 0, 2.5, z) : null);
