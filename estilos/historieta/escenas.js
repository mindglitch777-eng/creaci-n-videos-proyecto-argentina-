// "Pedile esto a la IA antes de las doce": una situación propia por frase, todo en función del tiempo t (segundos de la voz).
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

// ---- escenas [inicio, función]
const E = [
[0, (t) => { // el robot cuelga de la aguja para que no den las doce
  const tic = Math.floor(t * 4), q = reb(t, tic / 4, 40, 14), jal = io(t, 0.2, 2.2) * 0.05, bal = Math.sin(t * 5.2) * 0.2, d12 = 2.45, k = reb(t, d12, 26, 5);
  const a = -0.34 + jal + k * 0.06, X = Math.sin(a) * 1.5, Y = Math.cos(a) * 1.5;
  const o = [...cuarto(-4), at(reloj(a, 5.2 + tic * 0.105 + q * 0.03, k * 0.06), 0, 2.95 + 0, -0.6, -0.06, 0.1, k * 0.03, 1.05)];
  const em = Math.sin(t * 31) * 0.03, hh = 2.4 - k * 0.12; // empuja la aguja con los pies trabados en el borde
  const b = T.robot({l: [-0.42, hh + em, 0.35], r: [0.42, hh - em, 0.35], cara: t > d12 - 0.1 && t < 3.1 ? 'sorpresa' : 'furia', ll: [-0.42, 0.05 + em, 0.1], rl: [0.42, 0.05 - em, 0.1]});
  o.push(at(b, 1.72 + X * 0.12, 2.3 + em, 0.45, 0, 0.05, 1.08 + bal * 0.12 - k * 0.05, 0.86));
  return {o, cam: cam([1.6 - t * 0.35, 1.4, 11.6 - 1.1 * io(t, 0, 3.8)], [0, 2.75, 0], 40, 0.08 - t * 0.012, sac(t, [0, d12])), bg: golpe, giro: t * 0.09, foco: [0.5, 0.52]}; }],
[3.78, (t) => { // la tercera duele: un guante con el 3 sale de la nada
  const h = 4.42, p = t < h ? inn(t, 4.05, 0.37) : 1 - 0.12 * ou(t, h, 0.3), v = Math.max(0, t - h);
  const o = [...cuarto()];
  const gx = lp(6.2, 0.35, p); o.push(at(guante(), gx, 2.5, 1.2, 0, -0.1, 0.05, 1.25)); o.push(at(T.rbox(0.85, 0.85, 0.06, 0.03, 'card', cart('3', {bg: '#FFC83D', ink: '#17141c', w: 400, h: 400, fam: 'Bangers', max: 380})), gx + 0.05, 2.45, 2.2, 0, -0.1, 0.05));
  for (let i = 0; i < 9; i++) { const x = gx + 1.75 + i * 0.42; o.push(at(T.cyl(0.42, 0.42, 0.13, i % 2 ? 'off' : 'dark'), x, 2.5 + (i % 2 ? 0.1 : -0.1), 1.2, 0, 0, Math.PI / 2 + (i % 2 ? 0.25 : -0.25))); }
  const b = T.robot(t < h ? {l: [-0.95, 0.7, 0.4], r: [0.95 + 0.1, 1.9, 0.5], look: 1, cara: t > 4.12 ? 'sorpresa' : ''} : {l: [-1.0, 2.2, 0.3], r: [0.2, 2.6, 0.4], cara: 'sorpresa', tilt: 0.35, ll: [-0.6, 0.3, 0.5], rl: [0.5, 0.45, 0.5]});
  o.push(at(b, -0.95 - 0.45 * ou(t, h, 0.5), 0.9 * Math.sin(cl(v / 0.55) * 3.14) + (v ? 0.1 : 0), 1.1, 0, 0.35, 0.75 * ou(t, h, 0.35), 1.05)); o.push(...restos(t, h, -0.4, 2.6, 1.6, ['gold', 'red', 'white'], 14, 1.1));
  return {o, cam: cam([-1.2, 1.6, 12.6 - 1.4 * ou(t, h, 0.25)], [0, 2.55, 0], 38, -0.08 - 0.05 * ou(t, h, 0.2), sac(t, [h], 0.4)), bg: rojo, giro: t * 0.12, foco: [0.42, 0.55]}; }],
[5.2, (t) => { // 1: el cartel cae del cielo y el robot lo ataja
  const y = cae(t, 5.2, 0.32), g = 5.52, q = reb(t, g, 18, 7);
  const b = T.robot({l: [-1.05, 2.55 - y * 0.5, 0.25], r: [1.05, 2.55 - y * 0.5, 0.25], cara: t < 5.75 ? 'sorpresa' : '', happy: t > 7.6, look: Math.sin(t * 2) * 0.4});
  const o = [...cuarto(), at(b, 0, 0.55 - Math.abs(q) * 0.12, 0.7, 0, 0.04, q * 0.06, 0.92), at(cartelPedido(t, 5.55, 8.4, 'Haceme el resumen de mi 2026 con todo lo que sabés de mí.'), 0, 4.3 + y * 6 + q * 0.12 - 0.05, 0.6, -0.03, -0.06, 0.025 + q * 0.03), cubos(1, t, 5.3), ...restos(t, g, 0, 0.3, 1.2, ['pc', 'white'], 8)];
  return {o, cam: cam([1.0 - (t - 5.2) * 0.3, 1.9, 14.3 - (t - 5.2) * 0.22], [0, 2.75, 0], 34, 0.05, sac(t, [g])), bg: noche, giro: t * 0.05}; }],
[9.12, (t) => { // resultado 1: saca del baúl tus temas, tus manías y agosto
  const a = 9.8, b2 = 10.7, c = 11.45, fz = t > c + 0.2;
  const tapa = -1.9 * pop(t, 9.2, 0.35), man = t < b2 - 0.1 ? 0 : t < c - 0.1 ? 1 : 2;
  const o = [...cuarto(), at(T.rbox(3.4, 1.35, 1.7, 0.12, 'wood'), 0, 0.68, 0.9), at(T.rbox(1.7, 0.7, 0.08, 0.03, 'card', cart('MI 2026', {bg: '#FFC83D', w: 850, h: 350, fam: 'Bangers', max: 300})), 0, 0.72, 1.78)];
  for (const s of [-1, 1]) o.push(at(T.rbox(0.22, 1.4, 1.78, 0.05, 'gold'), s * 1.4, 0.68, 0.9));
  const tp = G(at(T.rbox(3.4, 0.4, 1.7, 0.14, 'wood'), 0, 0.2, 0.85)); o.push(at(tp, 0, 1.36, 0.05, tapa));
  o.push(at(T.robot({l: [-1.15, 1.7 + 0.5 * Math.abs(reb(t, a, 10, 4)), 0.55], r: [1.15, 1.8 + 0.6 * Math.abs(reb(t, b2, 10, 4)), 0.55], cara: fz ? 'sorpresa' : '', happy: !fz, tilt: Math.sin(t * 7) * 0.05}), 0, 0.62 + 0.12 * Math.abs(Math.sin(t * 7)), 0.65, 0, Math.sin(t * 3) * 0.15, 0, 0.92));
  ['LABURO', 'FÚTBOL', 'PLATA'].forEach((x, i) => { const k = pop(t, a - 0.1 + i * 0.12, 0.35), s = 1 - io(t, b2 - 0.15, 0.2); if (t > a - 0.1 && s > 0.02) o.push(at(T.rbox(1.5, 0.75, 0.12, 0.06, 'card', cart(x, {bg: ['#FFF7EC', '#FFC83D', '#FF5A3C'][i], w: 800, h: 400, fam: 'Bangers', max: 300})), lp(0, [-1.45, 0, 1.45][i], k), lp(1.4, [3.4, 4.15, 3.5][i], k), 1.5, 0, 0, [0.16, -0.05, -0.14][i], s)); });
  if (t > b2 - 0.1) for (let i = 0; i < 7; i++) { const k = pop(t, b2 - 0.1 + i * 0.05, 0.35), s = 1 - io(t, c - 0.15, 0.2), an = -1.25 + i * 0.42; if (s > 0.02) o.push(at(mate(), Math.sin(an) * 2.15 * k, 1.4 + (1.2 + Math.cos(an) * 2.05) * k, 1.7, 0.2, t * 2 + i, Math.sin(t * 9 + i) * 0.2, 0.95 * s)); }
  if (t > c - 0.1) { const k = pop(t, c - 0.1, 0.35); o.push(at(hojaCal('AGOSTO', '#E2342A', '¿qué fue eso?'), 0, lp(1.4, 4.45, k), 1.8, 0, Math.sin(t * 5) * 0.12, Math.sin(t * 24) * 0.05, 1.1 * k)); }
  return {o, cam: cam([-1.6 + (t - 9.1) * 0.7, 2.2, 13.4 - 0.7 * ou(t, c, 0.3)], [0, 2.6, 0], 36, -0.07 + (man === 2 ? 0.12 * ou(t, c, 0.2) : 0), sac(t, [a, b2, c], 0.16)), bg: res, giro: -t * 0.08, foco: [0.5, 0.5]}; }],
[12.55, (t) => { // 2: la fiesta que nadie hizo: los globos suben el pedido y la torta tiene 2 de 5 velas prendidas
  const s = ou(t, 12.55, 0.6), y = lp(-3.5, 0, s) + Math.sin(t * 2.2) * 0.07, g = 13.05, vuelo = Math.sin(t * 2.6) * 0.16, pr = (i) => i < 2 && t > 12.85 + i * 0.35;
  const o = [...cuarto(), at(T.cyl(1.75, 1.85, 0.8, 'org'), 0, 0.4, 0.2), at(T.cyl(1.8, 1.8, 0.2, 'white'), 0, 0.85, 0.2)];
  for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; o.push(at(T.ell(0.2, 0.3, 0.12, 'white'), Math.sin(a) * 1.78, 0.68 - (i % 2) * 0.1, 0.2 + Math.cos(a) * 1.78)); }
  for (let i = 0; i < 5; i++) o.push(at(vela(pr(i), t), -1.3 + i * 0.65, 1.2, 1.0 + Math.abs(i - 2) * -0.15));
  o.push(at(cartelPedido(t, 13.0, 15.35, 'Decime 3 cosas que logré este año y no festejé.'), 0, 4.15 + y, -0.2, -0.02, 0.06, 0.02 + vuelo * 0.12));
  [['red', -2.0, 5.95], ['gold', -1.35, 6.25], ['cy', 1.35, 6.25], ['org', 2.0, 5.95]].forEach(([k, x, Y], i) => { const w = Math.sin(t * 2.4 + i) * 0.08; o.push(at(T.ell(0.46, 0.56, 0.46, k), x + w, Y + y - 0.05, -0.5), T.limb([x + w, Y + y - 0.6, -0.5], [x * 0.95, 5.35 + y, -0.35], 0.025, 'off')); });
  o.push(at(T.robot({l: [-0.5, 2.55, 0.3], r: [0.5, 2.55, 0.3], look: Math.sin(t * 3) * 0.6, happy: t > 14.6, cara: t < 13.3 ? 'sorpresa' : '', ll: [-0.3 - vuelo, 0.05, 0.35], rl: [0.3 - vuelo, 0.05, -0.1]}), vuelo * 1.4, 1.42 + y * 0.8, 0.45, 0, vuelo, vuelo * 0.7, 0.66));
  return {o, cam: cam([-1.6 + (t - 12.5) * 0.7, 2.3, 14.4 - (t - 12.5) * 0.25], [0, 2.85, 0], 35, -0.05, sac(t, [g], 0.12)), bg: res, giro: -t * 0.05, foco: [0.5, 0.45]}; }],
[16.3, (t) => { // resultado 2: tres copas que nadie festejó
  const L = [16.55, 16.8, 17.05], o = [...cuarto(), ...papelitos(t, 17.1, 30)];
  ['DIJISTE\nQUE NO', 'LO\nTERMINASTE', 'PEDISTE\nAYUDA'].forEach((x, i) => { const y = cae(t, L[i] - 0.25, 0.25), q = reb(t, L[i], 20, 8); o.push(at(copa(), -1.62 + i * 1.62, (i === 1 ? 3.75 + Math.abs(Math.sin((t - 16.3) * 9)) * 0.22 : 1.75) + y * 6, 0.4, 0, q * 0.3, q * 0.07, 0.95)); o.push(at(T.rbox(1.5, i === 1 ? 2.1 : 1.75, 1.3, 0.08, 'cy'), -1.62 + i * 1.62, (i === 1 ? 2.1 : 1.75) / 2, 0.4), at(T.rbox(1.42, 0.85, 0.06, 0.02, 'card', cart(x, {bg: '#FFF7EC', w: 640, h: 380, fam: 'Bangers', max: 200})), -1.62 + i * 1.62, 1.12, 1.1)); });
  const s = Math.abs(Math.sin((t - 16.3) * 9)) * 0.22; o.push(at(T.robot({l: [-0.62, 2.45, 0.2], r: [0.62, 2.45, 0.2], happy: true, tilt: Math.sin(t * 9) * 0.1}), 0, 2.1 + s, 0.3, 0, Math.sin(t * 5) * 0.2, 0, 0.72));
  return {o, cam: cam([1.4 - (t - 16.3) * 0.5, 1.5, 13.6], [0, 2.95, 0], 37, 0.07, sac(t, L, 0.2)), bg: golpe, giro: t * 0.14, foco: [0.5, 0.5]}; }],
[17.93, (t) => { // 3: arriba del ring, el pedido cae como cartel de la pelea
  const g = 18.42, p = inn(t, 18.05, 0.37), q = reb(t, g, 20, 6), jab = Math.max(0, Math.sin(t * 7)) ** 3, bote = Math.abs(Math.sin(t * 7)) * 0.12;
  const o = [...cuarto(), at(T.rbox(6.4, 0.5, 4.4, 0.08, 'off'), 0, 0.1, 0.4)];
  for (const s of [-1, 1]) o.push(at(T.rbox(0.34, 2.5, 0.34, 0.08, 'gold'), s * 2.35, 1.5, -1.0));
  [0.95, 1.6, 2.25].forEach((y, i) => o.push(T.limb([-2.35, y, -0.9], [2.35, y + q * 0.1, -0.9], 0.07, i === 1 ? 'white' : 'cy')));
  for (const s of [-1, 1]) o.push(T.limb([s * 1.7, 9 + (1 - p) * 6, -0.3], [s * 1.7, 5.0 + (1 - p) * 6 + q * 0.1, -0.3], 0.05, 'off'));
  o.push(at(cartelPedido(t, 19.4, 21.5, 'Decime sin filtro qué excusa repetí más este año.'), 0, 4.3 + (1 - p) * 6 + q * 0.12, -0.3, -0.03 + q * 0.06, 0.05, -0.02 + q * 0.06));
  const L = [-0.55, 1.3 + bote, 0.95 + jab * 0.7], R = [0.6, 1.45 - bote, 0.9 + Math.max(0, -Math.sin(t * 7)) ** 3 * 0.7];
  const b = T.robot({l: L, r: R, cara: t < 18.75 ? 'sorpresa' : 'furia', tilt: Math.sin(t * 7) * 0.07}); for (const h of [L, R]) b.add(at(T.rbox(0.62, 0.62, 0.6, 0.28, 'red'), h[0], h[1], h[2] + 0.05), at(T.cyl(0.2, 0.2, 0.16, 'white'), h[0], h[1] - 0.32, h[2] - 0.05));
  o.push(at(b, Math.sin(t * 3.5) * 0.4, 0.38 + bote, 0.9, 0, 0.12 + Math.sin(t * 3.5) * 0.15, 0, 0.88));
  o.push(at(guante(), lp(4.6, 2.15, ou(t, 20.0, 0.25)) + Math.sin(t * 9) * 0.08, 1.6, 1.3, 0, -0.35, 0.1, 0.62), ...restos(t, g, 0, 3, 0.6, ['gold', 'red'], 12));
  return {o, cam: cam([2.2 - (t - 18) * 0.7, 1.3, 13.8 - (t - 18) * 0.25], [0, 2.75, 0], 35, 0.07 - (t - 18) * 0.02, sac(t, [g], 0.4)), bg: rojo, giro: t * 0.06}; }],
[22.0, (t) => { // resultado 3: lo entierran sus propios "el lunes arranco"
  const o = [...cuarto()], tx = cart('EL LUNES\nARRANCO', {bg: '#FFF7EC', ink: '#C9261B', w: 760, h: 500, fam: 'Bangers', max: 230}), n = 30;
  for (let i = 0; i < n; i++) { const a = 21.85 + i * 0.045, f = Math.floor(i / 5), c = i % 5, y = 0.28 + f * 0.42, z = 1.7 - f * 0.22 + az(i) * 0.4; if (t < a) continue; const k = 1 - inn(t, a, 0.3); o.push(at(T.rbox(1.55, 1.02, 0.09, 0.03, 'card', tx), (c - 2) * 1.0 + (f % 2 ? 0.4 : -0.1) + (az(i + 7) - 0.5) * 0.3, y + 0.35 + k * 7, z, -0.55, (az(i + 3) - 0.5) * 0.4, (az(i + 5) - 0.5) * 0.9 + k * 3)); }
  const h = io(t, 22.1, 1.1); o.push(at(T.robot({l: [-1.15, 2.2 + 0.12 * Math.sin(t * 26), 0.3], r: [1.15, 2.2 + 0.12 * Math.cos(t * 26), 0.3], cara: 'sorpresa', tilt: Math.sin(t * 13) * 0.07}), 0, 1.05 + 0.15 * h, 0.2, 0, 0, 0, 1.12));
  return {o, cam: cam([-1.4, 2.6, 13.2 - (t - 22) * 0.5], [0, 2.6, 0], 36, -0.08, sac(t, [22.15, 22.4, 22.65, 22.9, 23.15], 0.12)), bg: rojo, giro: t * 0.16, foco: [0.5, 0.52]}; }],
[23.62, (t) => { // 4: sentado arriba del cartel, tanteando el martillo contra lo que va a romper
  const b = 24.1, y = 1 - ou(t, 23.62, 0.45), q = reb(t, b, 16, 6), toc = Math.max(0, Math.sin(t * 5.2)) ** 2;
  const o = [...cuarto(), at(cartelPedido(t, 24.0, 26.45, '¿Qué 3 cosas tengo que dejar de hacer en 2027?'), 0, 1.7 - y * 5 + q * 0.1, 0.3, -0.04, -0.07, 0.03 + q * 0.03)];
  const h = [0.95, 1.75 + toc * 0.35, 0.5], r = T.robot({l: [-0.95, 0.75, 0.4], r: h, look: 0.4, cara: t > 26.1 ? 'furia' : '', ll: [-0.32, 0.12, 0.75], rl: [0.32, 0.12 + 0.08 * Math.sin(t * 8), 0.75], tilt: -toc * 0.08});
  r.add(at(martillo(), h[0], h[1] - 0.45, h[2], 0, 0, -0.75 + toc * 0.5, 0.92)); o.push(at(r, -0.55, 2.93 - y * 5 + (1 - ou(t, 23.75, 0.4)) * 5 + q * 0.1, 0.25, 0, 0.12, 0, 0.74));
  ['CELU', 'SÍ A\nTODO', 'CURSOS'].forEach((x, i) => { const a = 24.6 + i * 0.13, k = pop(t, a, 0.3); if (t > a) o.push(at(T.rbox(0.95, 0.75, 0.6, 0.08, 'card', cart(x, {bg: ['#FFF7EC', '#FFC83D', '#FF5A3C'][i], w: 520, h: 410, fam: 'Bangers', max: 200})), -1.3 + i * 1.3, 0.42 + (toc * 0.06), 2.1, 0, 0, Math.sin(t * 28 + i) * 0.05, k)); });
  return {o, cam: cam([-1.7 + (t - 23.6) * 0.5, 0.9, 14.4 - (t - 23.6) * 0.2], [0, 2.75, 0], 35, -0.06, sac(t, [b], 0.16)), bg: noche, giro: t * 0.05}; }],
[27.05, (t) => { // resultado 4: a martillazos
  const L = [27.75, 28.62, 29.35], X = [-1.65, 0, 1.65], o = [...cuarto()];
  const N = ['CELU EN\nLA CAMA', 'DECIR\nQUE SÍ', 'CURSOS\nSIN ABRIR'], cs = ['#FFF7EC', '#FFC83D', '#38B6C9'];
  let hx = X[0]; L.forEach((g, i) => { hx = lp(hx, X[i], io(t, g - 0.55, 0.3)); const roto = t >= g; o.push(at(T.rbox(1.45, roto ? 0.3 : 0.9, 1.2, 0.08, 'wood'), X[i], roto ? 0.15 : 0.45, 1.0));
    if (!roto) o.push(at(T.rbox(1.5, 1.35, 0.35, 0.08, 'card', cart(N[i], {bg: cs[i], w: 700, h: 630, fam: 'Bangers', max: 230})), X[i], 1.6, 1.05, 0, 0, Math.sin(t * 22 + i) * 0.03 * io(t, g - 0.6, 0.4))); else { o.push(at(T.rbox(1.5, 0.2, 1.1, 0.06, 'card'), X[i], 0.4, 1.1, 0, 0.1, 0.05)); o.push(...restos(t, g, X[i], 1.3, 1.4, ['card', 'wood', 'gold'], 16, 1.2)); } });
  let g = L.find((q) => t < q + 0.22) ?? 99, ang; const u = t - g; ang = g === 99 ? 0.4 : u < -0.12 ? lp(0.3, 0.75, io(t, g - 0.5, 0.35)) : u < 0 ? lp(0.75, -1.5, (u + 0.12) / 0.12) : -1.5;
  const fin = t > 29.75, gy = lp(2.1, 1.25, cl((0.75 - ang) / 2.25)); const r = T.robot({l: fin ? [-1.1, 2.1, 0.2] : [0.35, gy - 0.15, 0.95], r: fin ? [1.1, 1.6, 0.4] : [0.6, gy, 0.95], cara: fin ? '' : 'furia', happy: fin, tilt: -0.05});
  const mk = G(martillo()); r.add(at(mk, fin ? 1.1 : 0.5, fin ? 1.3 : gy, fin ? 0.4 : 1.0, fin ? 0 : (0.75 - ang) * 0.78 - 0.35, 0, fin ? -0.3 : 0, 0.85));
  o.push(at(r, hx - 0.42, 0.75 + (u > -0.5 && u < 0 ? Math.sin((u + 0.5) / 0.5 * 3.14) * 0.7 : 0), -0.75, 0, 0.05, 0, 1.0));
  return {o, cam: cam([1.5 - (t - 27) * 0.7, 2.4, 13.2], [0, 2.4, 0], 36, 0.06 - (t - 27) * 0.03, sac(t, L, 0.42)), bg: golpe, giro: t * 0.12, foco: [0.5, 0.55]}; }],
[30.28, (t) => { // 5: colgado de un lápiz gigante, escribe la carta renglón por renglón
  const k = pop(t, 30.3, 0.4), TX = 'Escribime una carta de mi yo de diciembre de 2027.', u = cl((t - 31.0) / 2.7), n = Math.floor(u * TX.length), es = u > 0 && u < 1;
  const L = ['Escribime una', 'carta de mi yo de', 'diciembre de', '2027.']; let q = n, li = 0; while (li < 3 && q > L[li].length) { q -= L[li].length + 1; li++; }
  const px = -1.75 + Math.max(0, q) * 0.22, py = 4.75 - li * 0.56 + (es ? Math.sin(t * 40) * 0.05 : 0), fx = u >= 1 ? 1.75 : px, fy = u >= 1 ? 2.75 : py;
  const o = [...cuarto(), at(T.rbox(4.6, 2.9, 0.2, 0.08, 'org'), 0, 1.75, -0.75, 0, 0, 0.02), at(T.rbox(4.2, 4.2, 0.1, 0.03, 'card', carta(TX, n)), 0, 3.5, -0.3, -0.02, 0, 0, k), at(T.rbox(4.6, 1.0, 0.16, 0.06, 'org'), 0, 0.75, 0.15, 0, 0, 0.02), at(T.ell(0.34, 0.34, 0.12, 'red'), 0, 1.2, 0.3)];
  const lp1 = G(at(lapiz(), 0, 0, 0, 0, 0, 0, 1.25)); o.push(at(lp1, fx + 0.1, fy, 0.05, 0.75, 0, -0.55));
  const bal = Math.sin(t * 5) * 0.2; o.push(at(T.robot({l: [-0.35, 2.5, 0.2], r: [0.4, 2.55, 0.2], look: -0.8, happy: !es, ll: [-0.3 + bal, 0.05, 0.3], rl: [0.3 + bal, 0.1, 0]}), cl(fx + 0.75, -1.2, 1.5), fy - 1.05, 1.3, 0, -0.15, bal * 0.6, 0.62));
  return {o, cam: cam([1.4 - (t - 30.3) * 0.55, 2.5, 14.0 - (t - 30.3) * 0.15], [0, 2.95, 0], 35, 0.05, sac(t, [30.35], 0.12)), bg: noche, giro: -t * 0.05}; }],
[34.62, (t) => { // resultado 5: la carta va a la caja fuerte
  const e = io(t, 34.85, 0.4), z = 35.38, pu = t < z ? 1 - inn(t, 35.12, 0.26) : 0, q = reb(t, z, 24, 8), s = pop(t, 35.75, 0.22);
  const o = [...cuarto(), at(T.rbox(3.5, 3.5, 1.8, 0.2, 'off'), 0.35, 1.85, -0.4), at(T.rbox(2.8, 2.8, 0.1, 0.05, 'visor'), 0.35, 1.85, 0.5)];
  if (t < z + 0.02) o.push(at(G(T.rbox(2.1, 1.35, 0.12, 0.05, 'card', cart('YO DE 2027', {bg: '#FFF7EC', w: 900, h: 580, fam: 'Bangers', sub: 'para mí'})), at(T.ell(0.18, 0.18, 0.08, 'red'), 0.75, 0.42, 0.1)), lp(-1.5, 0.35, e), lp(3.6, 1.8, e), lp(2.4, 0.75, e), 0, 0, lp(0.3, 0, e), lp(1.15, 0.95, e)));
  const pt = G(at(T.rbox(2.95, 2.95, 0.35, 0.12, 'dark'), -1.48, 0, 0.1), at(T.cyl(0.55, 0.55, 0.22, 'gold'), -1.48, 0, 0.38, Math.PI / 2)); for (let i = 0; i < 3; i++) { const a = i * 2.09 + (t > z ? ou(t, z, 0.5) * 5 : 0); pt.add(T.limb([-1.48, 0, 0.52], [-1.48 + Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.52], 0.08, 'gold')); }
  o.push(at(pt, 1.83, 1.85, 0.55, 0, pu * 1.9 + Math.abs(q) * 0.05, 0));
  if (t > 35.75) o.push(at(T.rbox(3.3, 1.2, 0.14, 0.06, 'card', cart('ABRIR EL\n31/12/2027', {bg: '#E2342A', ink: '#FFF7EC', w: 1100, h: 400, fam: 'Bangers', max: 200})), 0.5, 3.05, 1.55, 0, 0, -0.1, lp(1.9, 1, cl((t - 35.75) / 0.12)) * Math.min(1, s)));
  o.push(at(T.robot(t < z ? {l: [-0.7, 1.9, 0.9], r: [1.0, 1.7, 0.9], look: 0.8} : {l: [-1.1, 1.3, 0.4], r: [1.1, 2.15, 0.3], happy: true}), -1.55, 0.05 + Math.abs(reb(t, z, 12, 4)) * 0.3, 1.9, 0, 0.45, 0, 0.85));
  return {o, cam: cam([-1.5 + (t - 34.6) * 0.5, 2.0, 13.0 - 0.7 * ou(t, 35.75, 0.2)], [0, 2.4, 0], 36, -0.06, sac(t, [z, 35.8], 0.28)), bg: res, giro: t * 0.08}; }],
[37.2, (t) => { // ojo: la palanca de la memoria
  const g = 38.92, k = inn(t, 38.55, 0.37), on = t >= g, sal = io(t, 38.0, 0.35), r = 0.95 - k * 1.9, hy = 2.35 + Math.sin(r) * 1.35;
  const X = 0.95, o = [...cuarto(), at(T.rbox(2.6, 4.7, 0.6, 0.15, 'dark'), X, 2.4, -0.6), at(T.rbox(2.3, 0.95, 0.08, 0.03, 'card', cart('MEMORIA', {bg: on ? '#3DD68C' : '#FFF7EC', w: 880, h: 364, fam: 'Bangers', max: 300})), X, 4.05, -0.25), at(T.rbox(0.4, 2.3, 0.12, 0.05, 'visor'), X + 0.3, 2.1, -0.28), at(T.ell(0.24, 0.24, 0.16, on ? 'green' : 'red'), X - 0.75, 3.15, -0.25)];
  const py = 2.1 + r * 0.95; o.push(T.limb([X + 0.3, 2.1, -0.25], [X + 0.3, py, 0.75], 0.11, 'off'), at(T.ell(0.32, 0.32, 0.32, 'red'), X + 0.3, py, 0.8));
  const col = t > 38.3, rx = lp(-1.5, -0.1, sal); o.push(at(T.robot({l: on ? [-1.1, 2.1, 0.3] : col ? [0.95, 1.75, 0.5] : [-1.0, 1.0, 0.5], r: col ? [1.4, 1.75, 0.2] : [1.05, 1.9, 0.6], cara: !on && col ? 'furia' : t < 38 ? 'sorpresa' : '', happy: on, ll: [-0.3, col && !on ? 0.25 : 0, 0.2], rl: [0.3, 0, 0.3]}), rx, col ? Math.max(0.05, py - 1.72) : 0.05 + Math.sin(sal * 3.14) * 0.6, 1.0, 0, col ? 0.05 : 0.35, col && !on ? 0.12 : 0, 0.98));
  if (on) o.push(...restos(t, g, 1.25, 1.4, 0.2, ['green', 'gold'], 14));
  return {o, cam: cam([1.4, 1.8, 13.0 - (t - 37.2) * 0.35], [0, 2.45, 0], 36, 0.07, sac(t, [37.25, g], 0.28)), bg: on ? res : golpe, giro: t * 0.1}; }],
[39.55, (t) => { // si no, contale cómo fue tu año: le habla un celular y el robot escucha
  const o = [...cuarto()]; const M = [['EN MARZO\nME MUDÉ', 39.95, -1.05, 4.45, 0.08], ['CAMBIÉ\nDE LABURO', 40.45, 1.1, 3.7, -0.07], ['AGOSTO,\nMEJOR NI HABLAR', 40.95, -0.75, 2.85, 0.05]];
  M.forEach(([x, a, X, Y, r], i) => { if (t < a) return; const k = pop(t, a, 0.3); o.push(at(G(T.rbox(2.75, 1.05, 0.16, 0.12, 'card', cart(x, {bg: ['#FFF7EC', '#FFC83D', '#FFF7EC'][i], w: 1000, h: 382, fam: 'Bangers', max: 190})), at(T.rbox(0.36, 0.36, 0.1, 0.03, 'card'), X < 0 ? -0.8 : 0.8, -0.5, -0.05, 0, 0, 0.78)), X, Y, 0.3 + i * 0.35, 0, 0, r, k)); });
  o.push(at(T.robot({l: [-1.0, 0.8, 0.5], r: [0.98, 1.95 + 0.04 * Math.sin(t * 12), 0.15], happy: t > 40.9, look: -0.7, tilt: 0.16 + 0.05 * Math.sin(t * 6)}), 0.75, 0.05, 1.5, 0, -0.25, 0, 0.98));
  return {o, cam: cam([-1.1, 1.9, 13.6 - (t - 39.5) * 0.3], [0, 2.6, 0], 36, -0.06, sac(t, M.map((m) => m[1]), 0.1)), bg: res, giro: -t * 0.08, foco: [0.6, 0.65]}; }],
[41.8, (t) => { // mandáselo: avioncito a quien está en el sillón, con el gimnasio lleno de telarañas
  const v = io(t, 42.0, 0.75), f = 43.65, k = ou(t, f, 0.25);
  const o = [...cuarto(), at(T.rbox(3.0, 1.35, 0.9, 0.3, 'violet'), 0.95, 0.95, 1.2), at(T.rbox(0.6, 1.3, 1.1, 0.26, 'violet'), -0.6, 0.65, 1.25), at(T.rbox(0.6, 1.3, 1.1, 0.26, 'violet'), 2.5, 0.65, 1.25), at(T.ell(0.44, 0.48, 0.44, 'hair'), 0.95, 1.95 - 0.1 * k, 0.9), at(T.rbox(0.9, 0.5, 0.6, 0.2, 'cy'), 0.95, 1.45, 0.9)];
  o.push(at(hojaCal(t < f ? 'ENERO' : 'FEBRERO', t < f ? '#1f8ea6' : '#E2342A', t < f ? 'gimnasio ✓' : 'gimnasio ✗'), 1.0, 4.0, -1.0, 0, -0.1, t < f ? 0.03 : 0.03 + reb(t, f, 18, 5) * 0.2, 1.05));
  const m = G(T.limb([-0.6, 0, 0], [0.6, 0, 0], 0.09, 'off')); for (const s of [-1, 1]) m.add(at(T.cyl(0.42, 0.42, 0.24, 'dark'), s * 0.6, 0, 0, 0, 0, Math.PI / 2), at(T.cyl(0.3, 0.3, 0.2, 'red'), s * 0.84, 0, 0, 0, 0, Math.PI / 2)); o.push(at(m, -1.5, t < f ? 1.1 + Math.abs(Math.sin(t * 7)) * 0.5 : lp(1.3, 0.42, inn(t, f, 0.18)), 2.3, 0, 0.35, t < f ? 0 : 0.12, 0.95));
  const av = G(at(T.rbox(0.95, 0.05, 0.55, 0.02, 'white'), 0, 0, 0, 0.3), at(T.rbox(0.95, 0.05, 0.55, 0.02, 'white'), 0, 0, 0, -0.5), at(T.rbox(0.3, 0.09, 0.12, 0.03, 'org'), 0.5, 0, 0)); if (v < 1) o.push(at(av, lp(-1.5, 0.75, v), 3.0 + Math.sin(v * 3.14) * 0.9 - v * 0.7, 1.7, 0, 0.2, 0.5 - v * 1.3, 1.15));
  o.push(at(T.robot({l: [-1.0, 0.9, 0.4], r: t < 42.15 ? [0.7, 2.3, 0.2] : [1.15, 1.5 + (t > f ? 0.1 : 0), 0.6], look: 0.8, cara: t > f ? 'furia' : '', happy: t < 42.9}), -1.35, 1.35, -0.7, 0, 0.45, 0, 0.88), at(T.rbox(1.7, 1.35, 1.4, 0.12, 'wood'), -1.35, 0.67, -0.7));
  return {o, cam: cam([1.2 - (t - 41.8) * 0.4, 2.3, 13.4], [0, 2.5, 0], 36, 0.05, sac(t, [f, f + 0.18], 0.22)), bg: t < f ? golpe : noche, giro: t * 0.08}; }],
[44.62, (t) => { // cierre: comentá RESUMEN
  const n = Math.floor(cl((t - 45.1) / 0.55) * 7), k = pop(t, 44.62, 0.3), c5 = 46.0, s = Math.abs(Math.sin((t - 44.6) * 6)) * 0.28;
  const tx = T.cartel(`R${n}`, 1320, 660, (c, w, h) => { c.fillStyle = '#FFF7EC'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2672A'; c.beginPath(); c.arc(150, 185, 76, 0, 7); c.fill(); c.fillStyle = '#8b7f74'; c.font = '600 74px Inter'; c.fillText('vos', 260, 208); c.fillStyle = '#17141c'; c.font = '800 212px Inter'; c.fillText('RESUMEN'.slice(0, n), 84, 465); if (n < 7) { c.fillStyle = '#F2672A'; c.fillRect(96 + c.measureText('RESUMEN'.slice(0, n)).width, 300, 22, 190); } });
  const o = [...cuarto(), at(G(panel(4.5, 2.25, tx), at(T.rbox(0.7, 0.7, 0.1, 0.05, 'scr'), 0.75, -1.05, -0.12, 0, 0, Math.PI / 4)), 0, 4.22 + Math.sin(t * 3) * 0.05, -0.4, -0.02, 0.08, -0.03, k)];
  o.push(at(T.robot({l: [-1.15, 2.15 + 0.15 * Math.sin(t * 14), 0.3], r: [1.15, 2.15 + 0.15 * Math.cos(t * 14), 0.3], happy: true, tilt: Math.sin(t * 6) * 0.08}), 0, 0.35 + s, 0.4, 0, Math.sin(t * 3) * 0.2, 0, 0.9));
  for (let i = 0; i < 5; i++) { const a = c5 + i * 0.09; if (t < a) continue; const q = pop(t, a, 0.35); o.push(at(T.rbox(0.78, 1.0, 0.08, 0.04, 'card', cart(String(i + 1), {bg: ['#FF7A3D', '#3DD68C', '#FF5A3C', '#FFC83D', '#38B6C9'][i], w: 400, h: 512, fam: 'Bangers', max: 360})), lp(0, -1.7 + i * 0.85, q), lp(3.2, 0.6 + (i % 2) * 0.1, q), 1.9, -0.1, (1 - q) * 5, (i % 2 ? -1 : 1) * 0.08)); }
  o.push(...papelitos(t, 45.75, 30, 0.3)); if (t > 47.6) o.push(...papelitos(t, 47.6, 28, 0.3));
  return {o, cam: cam([-0.8 + (t - 44.6) * 0.25, 2.1, 14.0 - (t - 44.6) * 0.18], [0, 2.75, 0], 34, -0.045, sac(t, [44.66, 45.7], 0.14)), bg: golpe, giro: t * 0.09}; }],
];
export const CORTES = E.map((e) => e[0]);
export function escena(t) { let i = 0; while (i < E.length - 1 && t >= E[i + 1][0]) i++; const {o, ...r} = E[i][1](t); return {s: T.G(o.filter(Boolean)), ...r}; }
