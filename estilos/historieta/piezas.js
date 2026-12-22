// Piezas comunes de Historieta: tiempos, cámara, carteles y objetos. Las escenas de cada video van en su propio archivo.
import {Pieza} from './motor.js';
const T = new Pieza(), at = (...a) => T.at(...a), G = (...a) => T.G(...a);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lp = (a, b, k) => a + (b - a) * k;
const io = (t, a, d) => { const k = cl((t - a) / d); return k * k * (3 - 2 * k); }, ou = (t, a, d) => 1 - (1 - cl((t - a) / d)) ** 3, inn = (t, a, d) => cl((t - a) / d) ** 3;
const pop = (t, a, d = 0.28) => { const k = cl((t - a) / d); return k <= 0 ? 0.001 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
const reb = (t, a, f = 16, d = 6) => (t < a ? 0 : Math.sin((t - a) * f) * Math.exp(-(t - a) * d));
const cae = (t, a, d = 0.28) => 1 - inn(t, a, d); // 1 arriba → 0 apoyado
const sac = (t, L, A = 0.22) => { let x = 0, y = 0; for (const g of L) if (t >= g && t < g + 0.5) { const k = A * Math.exp(-(t - g) * 9); x += Math.sin((t - g) * 71 + g) * k; y += Math.cos((t - g) * 83 + g) * k; } return [x, y]; };
const cam = (p, tg, f, roll = 0, s = [0, 0]) => ({p: [p[0] + s[0], p[1] + s[1], p[2]], t: [tg[0] + s[0], tg[1] + s[1], tg[2]], f: f * 1.1, roll});
const golpe = ['#FFC83D', '#F2672A'], noche = ['#7C5CE0', '#5F42C6'], res = ['#38B6C9', '#1f8ea6'], rojo = ['#FF5A3C', '#C9261B'];
const cuarto = (z = -5) => [at(T.rbox(40, 0.2, 24, 0.02, 'floor'), 0, -0.1, 2), at(T.rbox(40, 24, 0.2, 0.02, 'wall'), 0, 11.9, z)];
const az = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

// ---- carteles
const lineas = (c, txt, max) => { const L = []; let q = ''; for (const p of txt.split(' ')) { const n = q ? q + ' ' + p : p; if (c.measureText(n).width > max && q) { L.push(q); q = p; } else q = n; } L.push(q); return L; };
// cartel de texto libre: líneas centradas, letra lo más grande posible
const cart = (txt, {bg = '#FFF7EC', ink = '#17141c', w = 900, h = 560, fam = 'Inter', max = 400, sub} = {}) => T.cartel([txt, bg, ink, w, h, fam, max, sub].join('|'), w, h, (c) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = txt.split('\n'); const lh = fam === 'Bangers' ? 1.0 : 1.08, H2 = h * (sub ? 0.72 : 0.88);
  let s = max; for (; s > 20; s -= 4) { c.font = `800 ${s}px ${fam}`; if (L.length * s * lh < H2 && Math.max(...L.map((l) => c.measureText(l).width)) < w * 0.88) break; }
  L.forEach((l, i) => c.fillText(l, w / 2, (sub ? h * 0.42 : h * 0.52) + (i - (L.length - 1) / 2) * s * lh)); if (sub) { for (let z = h * 0.135; z > 20; z -= 3) { c.font = `600 ${z}px Inter`; if (c.measureText(sub).width < w * 0.84) break; } c.globalAlpha = 0.8; c.fillText(sub, w / 2, h * 0.87); } });
// cartel negro con el pedido que se tipea
const pedido = (txt, n) => T.cartel(`P${txt}|${n}`, 1380, 784, (c, w) => {
  c.fillStyle = '#15121A'; c.fillRect(0, 0, w, 784); c.fillStyle = '#9d93b0'; c.font = '600 70px Inter'; c.fillText('Escribile esto', 84, 118);
  c.font = '800 124px Inter'; const L = lineas(c, txt, w - 168); let q = n; c.fillStyle = '#FFF4E6'; const y0 = 262; let fin = [84, 0];
  L.forEach((l, i) => { const v = l.slice(0, Math.max(0, q)); if (q > 0) { c.fillText(v, 84, y0 + i * 138); fin = [84 + c.measureText(v).width, i]; } q -= l.length + 1; });
  if (n < txt.length) { c.fillStyle = '#FF7A3D'; c.fillRect(fin[0] + 12, y0 + fin[1] * 138 - 104, 22, 124); } });
// la carta: hoja con renglones; punta() dice dónde va el lápiz
const carta = (txt, n) => { let q = n, p = [0, 0]; const t = T.cartel(`C${txt}|${n}`, 1200, 1200, (c, w, h) => {
  c.fillStyle = '#FFF7EC'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9d3e6'; for (let y = 330; y < h - 60; y += 160) c.fillRect(70, y, w - 140, 6); c.fillStyle = '#E2342A'; c.fillRect(0, 0, w, 40); c.fillStyle = '#8b7f74'; c.font = '600 70px Inter'; c.fillText('Escribile esto', 84, 140);
  c.fillStyle = '#17141c'; c.font = '800 122px Inter'; lineas(c, txt, w - 168).forEach((l, i) => { if (q > 0) c.fillText(l.slice(0, q), 84, 318 + i * 160); q -= l.length + 1; }); }); return t; };
const vela = (on, t) => G(T.cyl(0.1, 0.1, 0.6, 'white'), ...(on ? [at(T.ell(0.13, 0.24 + 0.04 * Math.sin(t * 30), 0.13, 'gold'), 0, 0.52, 0), at(T.ell(0.07, 0.13, 0.07, 'red'), 0, 0.47, 0.1)] : []));
const panel = (w, h, t, k = 'scr') => T.rbox(w, h, 0.2, 0.09, k, t);
const cartelPedido = (t, a, b, txt) => panel(4.5, 2.56, pedido(txt, Math.floor(cl((t - a) / (b - a)) * txt.length)));
const cubos = (n, t, a, y = 0.36, z = 1.95) => G([0, 1, 2, 3, 4].map((i) => { const nuevo = i === n - 1; return at(T.rbox(0.62, 0.62, 0.3, 0.12, i < n && (!nuevo || t > a + 0.25) ? 'org' : 'pc'), -1.6 + i * 0.8, y + (nuevo ? Math.max(0, reb(t, a + 0.25, 11, 5)) * 0.8 : 0), z, -0.12, nuevo ? io(t, a + 0.1, 0.35) * Math.PI * 2 : 0, (i % 2 ? -1 : 1) * 0.06); }));
const papelitos = (t, a, n = 40, zz = 3.4) => (t < a ? [] : Array.from({length: n}, (_, i) => { const u = t - a, x = (az(i) - 0.5) * 6, v = 3 + az(i + 50) * 4; const y = 5.5 + v * u * 0.6 - 4.2 * u * u + az(i + 9); return y < -1 ? null : at(T.rbox(0.3, 0.4, 0.04, 0.01, ['org', 'gold', 'cy', 'red', 'violet', 'white'][i % 6]), x + Math.sin(u * 4 + i) * 0.2, y, -1 + az(i + 20) * zz, u * 5 + i, u * 4, i); }));
const restos = (t, a, x, y, z, ks, n = 12, f = 1) => (t < a || t > a + 1.6 ? [] : Array.from({length: n}, (_, i) => { const u = t - a, q = az(i + a * 7) * 6.28, v = (2 + az(i + 30) * 3.4) * f; const Y = Math.max(0.08, y + (2.6 + az(i + 40) * 3) * u - 9 * u * u); return at(T.esquirla(i, 0.13 + az(i + 60) * 0.17, ks[i % ks.length]), x + Math.cos(q) * v * u, Y, z + Math.sin(q) * v * u * 0.6 + u, u * 9 + i, u * 7, i); }));

// ---- cosas
const guante = (t = null) => G(T.rbox(1.5, 1.35, 1.3, 0.55, 'red', null), at(T.rbox(0.62, 0.9, 0.7, 0.3, 'red'), -0.35, 0.55, 0.35, 0.3, 0, 0.5), at(T.cyl(0.52, 0.52, 0.42, 'white'), 0.95, 0, 0, 0, 0, Math.PI / 2));
const reloj = (min, seg, sx = 0) => { const g = G(at(T.cyl(2.3, 2.3, 0.5, 'red'), 0, 0, -0.1, Math.PI / 2), at(T.cyl(2.0, 2.0, 0.1, 'white'), 0, 0, 0.18, Math.PI / 2));
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.add(at(T.rbox(i % 3 ? 0.1 : 0.17, i % 3 ? 0.26 : 0.42, 0.06, 0.03, i ? 'visor' : 'red'), Math.sin(a) * 1.68, Math.cos(a) * 1.68, 0.25, 0, 0, -a)); }
  const ag = (a, L, w, k, z) => { const q = G(at(T.rbox(w, L, 0.08, 0.04, k), 0, L / 2 - 0.2, 0)); q.rotation.z = -a; q.position.z = z; return q; };
  g.add(ag(-0.02, 1.15, 0.2, 'visor', 0.3), ag(min, 1.75, 0.15, 'visor', 0.38), ag(seg, 1.8, 0.06, 'red', 0.46), at(T.cyl(0.16, 0.16, 0.12, 'gold'), 0, 0, 0.5, Math.PI / 2));
  for (const s of [-1, 1]) g.add(at(T.ell(0.72, 0.56, 0.6, 'gold'), s * 1.35 + sx, 2.15, -0.1, 0, 0, -s * 0.55), at(T.limb([0, 0, 0], [s * 0.5, -0.9, 0], 0.14, 'gold'), s * 1.3, -1.95, -0.1));
  g.add(at(T.limb([-0.3, 0, 0], [0.3, 0, 0], 0.1, 'dark'), sx, 2.75, -0.1)); return g; };
const copa = (k = 'gold') => G(at(T.rbox(0.9, 0.36, 0.7, 0.08, 'wood'), 0, 0.18, 0), at(T.cyl(0.1, 0.22, 0.45, k), 0, 0.55, 0), at(T.cyl(0.58, 0.26, 0.85, k), 0, 1.15, 0), at(T.cyl(0.64, 0.64, 0.1, k), 0, 1.58, 0), at(T.limb([0.5, 1.4, 0], [0.82, 1.2, 0], 0.07, k), 0, 0, 0), at(T.limb([0.82, 1.2, 0], [0.42, 0.9, 0], 0.07, k), 0, 0, 0), at(T.limb([-0.5, 1.4, 0], [-0.82, 1.2, 0], 0.07, k), 0, 0, 0), at(T.limb([-0.82, 1.2, 0], [-0.42, 0.9, 0], 0.07, k), 0, 0, 0));
const mate = () => G(T.rbox(0.8, 0.85, 0.8, 0.36, 'wood'), at(T.cyl(0.34, 0.34, 0.12, 'gold'), 0, 0.4, 0), at(T.ell(0.28, 0.1, 0.28, 'green'), 0, 0.46, 0), at(T.limb([0.05, 0.4, 0], [0.4, 1.05, 0], 0.05, 'off'), 0, 0, 0));
const martillo = () => G(T.limb([0, 0, 0], [0, 1.7, 0], 0.1, 'wood'), at(T.rbox(1.35, 0.75, 0.75, 0.14, 'dark'), 0, 1.95, 0), at(T.rbox(0.16, 0.85, 0.85, 0.05, 'red'), 0.5, 1.95, 0), at(T.rbox(0.16, 0.85, 0.85, 0.05, 'red'), -0.5, 1.95, 0));
const lapiz = () => G(at(T.cyl(0.17, 0.17, 1.9, 'gold'), 0, 1.25, 0), at(T.cyl(0.17, 0.02, 0.4, 'skin'), 0, 0.12, 0), at(T.cyl(0.18, 0.18, 0.16, 'off'), 0, 2.25, 0), at(T.cyl(0.17, 0.17, 0.24, 'red'), 0, 2.45, 0));
const hojaCal = (mes, col, sub) => G(T.rbox(1.9, 2.1, 0.12, 0.05, 'card', cart(mes, {bg: '#FFF7EC', ink: col, w: 760, h: 840, fam: 'Bangers', sub})), at(T.rbox(1.96, 0.36, 0.2, 0.05, 'red'), 0, 0.95, 0.02), at(T.cyl(0.07, 0.07, 0.36, 'dark'), -0.5, 1.12, 0.08), at(T.cyl(0.07, 0.07, 0.36, 'dark'), 0.5, 1.12, 0.08));
// cartel con letra Bangers del tamaño que se pida
const tarj = (txt, w, h, bg = '#FFF7EC', ink = '#17141c', o = {}) => T.rbox(w, h, 0.12, 0.05, 'card', cart(txt, {bg, ink, w: Math.round(w * 420), h: Math.round(h * 420), fam: 'Bangers', max: 420, ...o}));
// globo de diálogo; lado = hacia dónde sale el piquito
const globo = (txt, w, h, bg, lado = 1, ink) => G(tarj(txt, w, h, bg, ink), at(T.rbox(0.34, 0.34, 0.08, 0.03, 'card'), lado * w * 0.3, -h / 2, -0.06, 0, 0, 0.78));
const lupa = (r = 0.8) => { const g = G(T.limb([0, -r, 0], [0, -r - 1.2, 0], 0.13, 'wood')); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, b = (i + 1) * Math.PI / 10; g.add(T.limb([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(b) * r, Math.sin(b) * r, 0], 0.11, 'gold')); } return g; };
// ---- piezas compartidas por los videos nuevos
const persona = (ropa = 'cy') => G(at(T.rbox(1.25, 1.3, 0.8, 0.36, ropa), 0, 0.65, 0), at(T.cyl(0.2, 0.2, 0.3, 'skin'), 0, 1.4, 0), at(T.ell(0.5, 0.55, 0.5, 'hair'), 0, 1.95, 0), at(T.ell(0.12, 0.17, 0.12, 'skin'), -0.5, 1.88, 0), at(T.ell(0.12, 0.17, 0.12, 'skin'), 0.5, 1.88, 0)); // siempre de espaldas
const mega = () => G(at(T.cyl(0.62, 0.16, 1.0, 'red'), 0.5, 0, 0, 0, 0, -Math.PI / 2), at(T.cyl(0.66, 0.62, 0.12, 'white'), 1.03, 0, 0, 0, 0, -Math.PI / 2), at(T.rbox(0.4, 0.34, 0.34, 0.08, 'dark'), -0.12, 0, 0));
const camara = () => G(T.rbox(1.5, 1.1, 0.8, 0.14, 'dark'), at(T.cyl(0.34, 0.42, 0.6, 'off'), 0.95, 0, 0, 0, 0, -Math.PI / 2), at(T.cyl(0.5, 0.5, 0.2, 'gold'), -0.4, 0.95, 0, Math.PI / 2), at(T.cyl(0.42, 0.42, 0.2, 'gold'), 0.5, 0.9, 0, Math.PI / 2));
// comentario con la palabra que se tipea
const comenta = (pal, t, a, d = 0.5) => { const n = Math.floor(cl((t - a) / d) * pal.length); return G(T.rbox(4.5, 2.05, 0.2, 0.09, 'scr', T.cartel(`com${pal}${n}`, 1320, 600, (c, w, h) => { c.fillStyle = '#FFF7EC'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2672A'; c.beginPath(); c.arc(150, 155, 70, 0, 7); c.fill(); c.fillStyle = '#8b7f74'; c.font = '600 72px Inter'; c.fillText('vos', 250, 180); c.fillStyle = '#17141c'; let z = 230; do { c.font = `800 ${z}px Inter`; z -= 6; } while (c.measureText(pal).width > w - 190); const v = pal.slice(0, n); c.fillText(v, 80, 465); if (n < pal.length) { c.fillStyle = '#F2672A'; c.fillRect(96 + c.measureText(v).width, 285, 22, 200); } })), at(T.rbox(0.65, 0.65, 0.1, 0.05, 'scr'), 0.75, -0.97, -0.12, 0, 0, Math.PI / 4)); };
// arma escena(t) y CORTES a partir de la lista [inicio, función]
const armar = (E) => ({CORTES: E.map((e) => e[0]), escena: (t) => { let i = 0; while (i < E.length - 1 && t >= E[i + 1][0]) i++; const {o, ...r} = E[i][1](t); return {s: T.G(o.filter(Boolean)), ...r}; }});
export {T, at, G, cl, lp, io, ou, inn, pop, reb, cae, sac, cam, golpe, noche, res, rojo, cuarto, az, lineas, cart, pedido, carta, vela, panel, cartelPedido, cubos, papelitos, restos, guante, reloj, copa, mate, martillo, lapiz, hojaCal, tarj, globo, lupa, persona, mega, camara, comenta, armar};
