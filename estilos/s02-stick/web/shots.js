// ---------- s02: "Claude hace en 10 minutos lo de tu semana" (agresivo, general) ----------
const VOS = { cols: PAL.navy, hat: 'none', belt: false };
const PIBE = { cols: PAL.red, hat: 'none', belt: false };
const CLI = { cols: PAL.green, hat: 'none', belt: false };
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const hit = (lt, t0, a = 18, d = 8) => lt > t0 ? shake(lt * 3, a * Math.exp(-(lt - t0) * d), 3, 5) : [0, 0];
const at = (lt, t0, d = .22) => backOut(clamp((lt - t0) / d));
// salto con aplastar/estirar: devuelve {dy (px), sq}
function hop(t, per = .55, h = 120, ph = 0) { const u = ((t + ph) % per) / per, y = Math.sin(u * Math.PI); const land = u < .12 ? 1 - u / .12 : 0; return { dy: -y * h, sq: 1 + .22 * y - .28 * land }; }
// impacto: aplasta y rebota
const squashHit = (lt, t0) => lt < t0 ? 1 : 1 - .35 * Math.exp(-(lt - t0) * 9) * Math.cos((lt - t0) * 30);
function vos(ctx, o) { drawStick(ctx, C(VOS, o)); const [hx, hy, r] = headPos(o); ctx.save(); ctx.translate(hx, hy); for (let i = -2; i <= 2; i++) line(ctx, i * r * .25, -r * .95, i * r * .35, -r * 1.3, r * .08); ctx.restore(); }
function pibe(ctx, o) { drawStick(ctx, C(PIBE, o)); drawCap(ctx, C(o, { flip: -(o.flip || 1) }), '#1f1a1e'); }
function cli(ctx, o) { drawStick(ctx, C(CLI, o)); const [hx, hy, r] = headPos(o); ctx.save(); ctx.translate(hx, hy + r * 1.6); ctx.beginPath(); ctx.moveTo(-r * .12, 0); ctx.lineTo(r * .12, 0); ctx.lineTo(0, r * .9); ctx.closePath(); fillStroke(ctx, '#d8312b', r * .05); ctx.restore(); }
function flat(ctx, top, bot) { ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function rays(ctx, x, y, a, col = 'rgba(255,255,255,.18)', t = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * .3); ctx.fillStyle = col; ctx.globalAlpha = a; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, i / 16 * TAU, (i + .5) / 16 * TAU); ctx.closePath(); ctx.fill(); } ctx.restore(); }
function flash(ctx, lt, t0, d = .12) { const a = lt > t0 && lt < t0 + d ? 1 - (lt - t0) / d : 0; if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${a * .8})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function clock(ctx, x, y, r, t, spin = 1) { circle(ctx, x, y, r); fillStroke(ctx, '#fff', r * .08); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, r * .05); } const a1 = t * 9 * spin, a2 = t * .8 * spin; line(ctx, x, y, x + Math.cos(a1) * r * .7, y + Math.sin(a1) * r * .7, r * .06); line(ctx, x, y, x + Math.cos(a2) * r * .45, y + Math.sin(a2) * r * .45, r * .09); circle(ctx, x, y, r * .08); ctx.fillStyle = INK; ctx.fill(); }
function bulb(ctx, x, y, s, on, t) { if (on) { ctx.save(); ctx.globalAlpha = .5; rays(ctx, x, y, .8, 'rgba(255,230,120,.5)', t); ctx.restore(); } circle(ctx, x, y, 55 * s); fillStroke(ctx, on ? '#ffe14d' : '#9a9aa6', 7 * s); rrect(ctx, x - 28 * s, y + 45 * s, 56 * s, 40 * s, 8 * s); fillStroke(ctx, '#7a7a86', 6 * s); }
function notif(ctx, x, y, s, txt = 'Pago recibido') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -230, -55, 460, 110, 26); fillStroke(ctx, '#fff', 6); circle(ctx, -170, 0, 34); fillStroke(ctx, '#3fa35b', 5); text(ctx, '$', -170, 3, 46, '#fff', null, 0, 'Poppins', 700); text(ctx, txt, 40, 0, 40, '#1f1a1e', null, 0, 'Poppins', 700); ctx.restore(); }
function drawer(ctx, x, y, w, h, rot, label, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -w / 2, -h / 2, w, h, 14); fillStroke(ctx, col, 7); rrect(ctx, -w * .18, -h * .32, w * .36, h * .16, 10); fillStroke(ctx, '#e8c04a', 5); text(ctx, label, 0, h * .14, Math.min(46, w / label.length * 1.7), '#fff', INK, 7, 'Poppins', 700); ctx.restore(); }
function rocket(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 4; i++) puff(ctx, -260 - i * 90, 10 * Math.sin(t * 30 + i), 50 + i * 12, t, '#ffd23a', i + 2, .9 - i * .2); ctx.beginPath(); ctx.ellipse(0, 0, 230, 80, 0, 0, TAU); fillStroke(ctx, '#f6efe2', 8); ctx.beginPath(); ctx.moveTo(150, -60); ctx.quadraticCurveTo(300, 0, 150, 60); fillStroke(ctx, '#d8312b', 8); circle(ctx, 40, -5, 34); fillStroke(ctx, '#8fd8ff', 6); ctx.beginPath(); ctx.moveTo(-200, -60); ctx.lineTo(-260, -140); ctx.lineTo(-150, -70); fillStroke(ctx, '#d8312b', 7); ctx.beginPath(); ctx.moveTo(-200, 60); ctx.lineTo(-260, 140); ctx.lineTo(-150, 70); fillStroke(ctx, '#d8312b', 7); ctx.restore(); }
function confetti(ctx, x, y, a, t, n = 60) { const R = rng(7); for (let i = 0; i < n; i++) { const ang = R() * TAU, sp = 300 + R() * 700, px = x + Math.cos(ang) * sp * a, py = y + Math.sin(ang) * sp * a + 900 * a * a; ctx.save(); ctx.translate(px, py); ctx.rotate(t * 8 + i); ctx.fillStyle = ['#e0392f', '#f2b52a', '#3fa35b', '#2f63c9', '#7a4bc4', '#d97757'][i % 6]; ctx.fillRect(-12, -6, 24, 12); ctx.restore(); } }

const SHOTS = [];
// A1 — "Claude ya hace en diez minutos lo que a vos te lleva toda la semana"
SHOTS.push({ start: 0, end: 2.95, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#d97757', '#8a3a22'); rays(ctx, 540, 820, .5, 'rgba(255,255,255,.14)', t);
  const sh = hit(lt, .81, 30, 7), sh2 = hit(lt, 2.38, 26, 7), cam = { x: 540 + sh[0] + sh2[0], y: 960 + sh[1] + sh2[1], z: kf(lt, [[0, 1.25], [.5, 1.0, easeOut], [2.9, 1.08]]) }; applyCam(ctx, cam, 1);
  // calendario de la semana: 7 hojas que salen volando cuando dice "semana"
  const days = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
  days.forEach((d, i) => { const k = clamp((lt - 2.3 - i * .04) / .5), x = 120 + i * 140 + k * (i - 3) * 260, y = 1180 - k * 700 + k * k * 900, r = k * (i - 3) * 1.2; if (lt < 1.5) return; const app = at(lt, 1.5 + i * .06, .2); ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(app, app); rrect(ctx, -60, -75, 120, 150, 12); fillStroke(ctx, '#fff', 6); ctx.fillStyle = '#d8312b'; ctx.fillRect(-60, -75, 120, 40); rrect(ctx, -60, -75, 120, 150, 12); fillStroke(ctx, null, 6); text(ctx, d, 0, -54, 30, '#fff', null, 0, 'Poppins', 700); line(ctx, -35, 20, 35, 20, 5, '#ccc'); line(ctx, -35, 45, 20, 45, 5, '#ccc'); ctx.restore(); });
  // Claude tipeando a mil, inflado
  const sq = squashHit(lt, .81), flex = .2 * Math.sin(t * 40);
  drawClaude(ctx, { x: 540, y: 1250, s: 560 * (lt < .81 ? 1 : 1.08), squash: sq, t, glow: true, face: { eyes: lt > .81 ? 'star' : 'happy', mouth: 'smile' }, arms: { L: [1.7 + flex, -1.4], R: [1.7 - flex, -1.4] } });
  // reloj que explota en "diez minutos"
  if (lt < .81) clock(ctx, 540, 380, 160, t, 4); else { burst(ctx, 540, 380, 300 * at(lt, .81, .15), 14, '#ffd23a', 3); stamp(ctx, 540, 380, at(lt, .85, .18) * .72, '10 MIN', '#1f1a1e', -.08); }
  flash(ctx, lt, .81); flash(ctx, lt, 2.38);
} });
// A2 — "...y vos lo usás para pedirle ideas."
SHOTS.push({ start: 2.95, end: 4.85, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#3a3f52', '#1a1c26'); const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [1.9, 1.18]]) }; applyCam(ctx, cam, 1);
  const o = { x: 380, y: 1900, s: 1250, face: { eyes: lt > 1.0 ? 'half' : 'normal', mouth: lt > 1.0 ? 'flat' : 'smile', look: [.7, -.3] }, arms: { L: [.3, -.1], R: [2.0, -2.2] }, headTilt: .08 };
  vos(ctx, o); bulb(ctx, 380, 300, 1.1, false, t);
  if (lt > .55) { const k = at(lt, .55); ctx.save(); ctx.translate(800, 520); ctx.scale(k, k); bubble(ctx, 0, 0, 380, 150, '#fff', -1, 7); text(ctx, '¿ideas?', 0, 4, 70, '#1f1a1e', null, 0, 'Poppins', 700); ctx.restore(); }
  const def = clamp((lt - 1.1) / .5); drawClaude(ctx, { x: 860, y: 1250, s: 420, t, squash: 1 - .35 * def, lean: -.1 * def, face: { eyes: def > .3 ? 'sad' : 'dot', mouth: def > .3 ? 'frown' : 'o' }, arms: { L: [.15, 0], R: [.15, 0] } });
} });
// B1 — "Mientras tanto, hay pibes de veinte años facturando con esto."
SHOTS.push({ start: 4.85, end: 7.82, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#7a4bc4', '#3a1f6a'); rays(ctx, 540, 900, .5, 'rgba(255,255,255,.12)', t);
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .04 }; applyCam(ctx, cam, 1);
  // sillón
  rrect(ctx, 140, 1000, 800, 260, 60); fillStroke(ctx, '#e85a9a', 9); rrect(ctx, 100, 900, 160, 380, 60); fillStroke(ctx, '#c8447e', 9); rrect(ctx, 820, 900, 160, 380, 60); fillStroke(ctx, '#c8447e', 9);
  const j = lt > 1.95 ? hop(t, .45, 90) : { dy: 0, sq: 1 };
  pibe(ctx, { x: 540, y: 1180 + j.dy, s: 560, squash: j.sq, face: { eyes: lt > 1.95 ? 'happy' : 'normal', mouth: lt > 1.95 ? 'grin' : 'smirk', look: [0, .8] }, arms: lt > 1.95 ? { L: [2.7, -.3], R: [2.7, -.3] } : { L: [1.4, -1.3], R: [1.4, -1.3] } });
  if (lt < 1.95) { rrect(ctx, 400, 880, 280, 170, 14); fillStroke(ctx, '#2a2630', 7); rrect(ctx, 418, 896, 244, 138, 8); ctx.fillStyle = '#d97757'; ctx.fill(); logo(ctx, 'claude', 540, 965, 70, '#fff'); }
  // pantuflas
  for (const sx of [470, 610]) { ellipse(ctx, sx, 1205 + j.dy * 0, 55, 26); fillStroke(ctx, '#ffd9e8', 6); }
  // notificaciones de pago que llueven
  for (let i = 0; i < 7; i++) { const t0 = .9 + i * .22; if (lt < t0) continue; const k = clamp((lt - t0) / .35), x = 540 + (i % 2 ? 1 : -1) * (120 + (i * 53) % 160), y = 440 - i * 52; notif(ctx, x, lerp(y + 200, y, easeOut(k)), .72 * at(lt, t0, .2)); }
  if (lt > 1.1) { const k = at(lt, 1.1); ctx.save(); ctx.translate(540, 1500); ctx.rotate(-.06); ctx.scale(k, k); text(ctx, '20 años', 0, 0, 90, '#ffd23a', INK, 14, 'Poppins', 700); ctx.restore(); }
} });
// B2 — "Y no saben programar."
SHOTS.push({ start: 7.82, end: 9.1, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#151a22', '#05070a'); const sh = hit(lt, .55, 24), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1.05 }; applyCam(ctx, cam, 1);
  rrect(ctx, 140, 380, 800, 560, 24); fillStroke(ctx, '#1f2633', 9); const cols = ['#ff7ab0', '#8fd8ff', '#ffd23a', '#8dff7a'];
  for (let i = 0; i < 9; i++) { line(ctx, 200 + (i % 3) * 40, 450 + i * 52, 200 + (i % 3) * 40 + 160 + (i * 97) % 380, 450 + i * 52, 18, cols[i % 4]); }
  text(ctx, '</>', 540, 230, 120, '#fff', INK, 12, 'Poppins', 700);
  if (lt > .55) { const k = at(lt, .55, .15); ctx.save(); ctx.translate(540, 660); ctx.scale(k, k); line(ctx, -330, -230, 330, 230, 60, '#e0392f'); line(ctx, 330, -230, -330, 230, 60, '#e0392f'); ctx.restore(); }
  pibe(ctx, { x: 820, y: 1500, s: 420, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [2.2, 1.2], R: [2.2, 1.2] }, headTilt: .15 * Math.sin(t * 8) });
} });
// C — "No es magia. Ellos no le preguntan: le dan órdenes."
SHOTS.push({ start: 9.1, end: 12.2, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#2f63c9', '#173a80'); const sh = hit(lt, 2.3, 22), cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1], [2.2, 1.05], [2.35, 1.18, easeOut], [3.1, 1.2]]) }; applyCam(ctx, cam, 1);
  if (lt < 1.0) { // galera de mago tachada
    const k = at(lt, .05); ctx.save(); ctx.translate(540, 650); ctx.scale(k, k); rrect(ctx, -150, -260, 300, 300, 10); fillStroke(ctx, '#1f1a1e', 9); rrect(ctx, -240, 30, 480, 50, 20); fillStroke(ctx, '#1f1a1e', 9); ctx.fillStyle = '#d8312b'; ctx.fillRect(-150, -40, 300, 45); for (let i = 0; i < 5; i++) star5(ctx, -200 + i * 100, -360 + 30 * Math.sin(t * 6 + i), 30, t, '#ffe14d'); ctx.restore();
    if (lt > .4) { const kk = at(lt, .4, .12); ctx.save(); ctx.translate(540, 600); ctx.scale(kk, kk); line(ctx, -330, -300, 330, 300, 50, '#e0392f'); line(ctx, 330, -300, -330, 300, 50, '#e0392f'); ctx.restore(); }
  } else {
    // "no le preguntan" → signo de pregunta tachado; "órdenes" → Claude se cuadra
    const sal = lt > 2.3;
    if (lt < 2.3) { qmark(ctx, 300, 420, at(lt, 1.05)); if (lt > 1.5) line(ctx, 210, 310, 390, 530, 30, '#e0392f'); }
    vos(ctx, { x: 260, y: 1500, s: 520, cols: PAL.red, face: { eyes: 'squint', mouth: 'teeth', browAng: .35 }, arms: { L: [.4, -.2], R: [1.6, -.1] }, lean: sal ? -.08 : 0 });
    const sq = squashHit(lt, 2.3); drawClaude(ctx, { x: 760, y: 1400, s: 620, squash: sq, t, face: { eyes: sal ? 'normal' : 'dot', mouth: sal ? 'flat' : 'o' }, arms: sal ? { L: [.1, 0], R: [2.6, -2.4] } : { L: [.4, -.2], R: [.4, -.2] } });
    if (sal) { const k = at(lt, 2.35); ctx.save(); ctx.translate(760, 380); ctx.scale(k, k); bubble(ctx, 0, 0, 480, 150, '#fff', -1, 7); text(ctx, '¡SÍ, JEFE!', 0, 4, 72, '#1f1a1e', null, 0, 'Poppins', 700); ctx.restore(); }
  }
  flash(ctx, lt, 2.3);
} });
// D — "Le cargan una sola vez quiénes son, qué venden y a quién le hablan."
SHOTS.push({ start: 12.2, end: 16.15, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#f6efe2', '#e2d2b8'); const hh = handheld(t, 2), sh = hit(lt, 3.55, 22), cam = { x: 540 + hh[0] + sh[0], y: 960 + hh[1] + sh[1], z: 1 + lt * .02 }; applyCam(ctx, cam, 1);
  const glow = lt > 3.55; if (glow) rays(ctx, 540, 640, .9, 'rgba(255,170,90,.35)', t);
  drawClaude(ctx, { x: 540, y: 1520, s: 880, t, glow, squash: squashHit(lt, 3.55), face: { eyes: glow ? 'star' : 'dot', mouth: glow ? 'smile' : 'o', look: [0, -1] }, arms: { L: [2.5, -.5], R: [2.5, -.5] } });
  if (lt > .3 && lt < 3.4) { const k = at(lt, .3); ctx.save(); ctx.translate(540, 300); ctx.scale(k, k); rrect(ctx, -230, -55, 460, 110, 55); fillStroke(ctx, '#1f1a1e', 6); text(ctx, '1 SOLA VEZ', 0, 4, 56, '#ffd23a', null, 0, 'Poppins', 700); ctx.restore(); }
  const D = [[1.25, 'QUIÉN SOY', '#2f63c9', -1], [1.9, 'QUÉ VENDO', '#3fa35b', 1], [2.75, 'A QUIÉN LE HABLO', '#e0392f', -1]];
  D.forEach(([t0, l, c, side], i) => { if (lt < t0 - .3) return; const k = clamp((lt - t0) / .5); if (k >= 1) return; const x = lerp(540 + side * 700, 540, easeIn(k)), y = lerp(500 - i * 40, 760, easeIn(k)) - Math.sin(k * Math.PI) * 250; drawer(ctx, x, y, 480 * (1 - k * .5), 170 * (1 - k * .5), side * (1 - k) * .6, l, c); });
  for (let i = 0; i < 3; i++) if (lt > [1.75, 2.4, 3.25][i]) burst(ctx, 540, 770, 120 * Math.exp(-(lt - [1.75, 2.4, 3.25][i]) * 6), 9, '#fff', i + 1);
  flash(ctx, lt, 3.55);
} });
// E — "Y Claude les escupe la semana de contenido, las respuestas a clientes y las propuestas para cobrar."
SHOTS.push({ start: 16.15, end: 21.0, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#1f1a1e', '#0d0a0c'); rays(ctx, 260, 1000, .6, 'rgba(217,119,87,.18)', t);
  const firing = lt > .6, sh = firing ? shake(t * 3, 9, 3, 1) : [0, 0], cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1.02 }; applyCam(ctx, cam, 1);
  // ráfaga de hojas
  if (firing) for (let i = 0; i < 18; i++) { const ph = ((lt - .6) * 2.2 + i / 18) % 1, x = 420 + ph * 900, y = 980 - ph * 260 + Math.sin(i * 3) * 120 * ph; card(ctx, x, y, 140, 90, ph * 4 + i, '', '#fffaf0', 20); }
  drawClaude(ctx, { x: 280, y: 1350, s: 560, t, glow: true, squash: 1 + .05 * Math.sin(t * 50) * (firing ? 1 : 0), face: { eyes: firing ? 'star' : 'dot', mouth: firing ? 'o' : 'smile' }, arms: { L: [1.6, -.2], R: [1.7 + .08 * Math.sin(t * 60), -.1] } });
  // resultados que se clavan
  const R = [[1.1, 'contenido'], [2.25, 'clientes'], [3.55, 'propuestas']];
  let k = at(lt, R[0][0]); if (k > 0) { ctx.save(); ctx.translate(760, 330); ctx.rotate(.05); ctx.scale(k, k); rrect(ctx, -230, -150, 460, 300, 20); fillStroke(ctx, '#fff', 8); ctx.fillStyle = '#d97757'; ctx.fillRect(-230, -150, 460, 60); rrect(ctx, -230, -150, 460, 300, 20); fillStroke(ctx, null, 8); text(ctx, 'SEMANA', 0, -118, 40, '#fff', null, 0, 'Poppins', 700); for (let i = 0; i < 7; i++) { const f = lt > R[0][0] + .1 + i * .07; rrect(ctx, -205 + i * 60, -60, 50, 180, 8); fillStroke(ctx, f ? ['#e0392f', '#2f63c9', '#3fa35b', '#f2b52a', '#7a4bc4', '#e85a9a', '#d97757'][i] : '#eee', 4); } ctx.restore(); }
  k = at(lt, R[1][0]); if (k > 0) { ctx.save(); ctx.translate(780, 720); ctx.scale(k, k); for (let i = 0; i < 3; i++) { const kk = at(lt, R[1][0] + i * .12); ctx.save(); ctx.translate(i % 2 ? 50 : -30, -100 + i * 100); ctx.scale(kk, kk); bubble(ctx, 0, 0, 380, 80, i % 2 ? '#dcf8c6' : '#fff', i % 2 ? -1 : 0, 5); line(ctx, -140, 0, 100, 0, 10, '#c8c0b0'); ctx.restore(); } ctx.restore(); }
  k = at(lt, R[2][0]); if (k > 0) { ctx.save(); ctx.translate(800, 1060); ctx.rotate(-.05); ctx.scale(k, k); rrect(ctx, -170, -120, 340, 240, 14); fillStroke(ctx, '#fff', 7); text(ctx, 'PROPUESTA', 0, -70, 40, '#1f1a1e', null, 0, 'Poppins', 700); for (let i = 0; i < 3; i++) line(ctx, -120, -10 + i * 35, 120, -10 + i * 35, 8, '#ddd'); ctx.restore(); stamp(ctx, 800, 1080, at(lt, R[2][0] + .35, .15) * .55, 'ENVIADA', '#3fa35b', -.2); }
} });
// F — "Vos seguís copiando y pegando. Ellos ya están cerrando el próximo cliente."
SHOTS.push({ start: 21.0, end: 24.5, tr: 'whip', draw(ctx, lt, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#5a5f72'; ctx.fillRect(0, 0, W, 960); ctx.fillStyle = '#f2b52a'; ctx.fillRect(0, 960, W, 960);
  const cam = { x: 540, y: 960, z: 1 }; applyCam(ctx, cam, 1);
  // arriba: vos en el loop
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 960); ctx.clip();
  const sp = 2 + lt * 3; ctx.save(); ctx.translate(540, 520); ctx.rotate(t * sp); ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 330, .2, Math.PI - .2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 330, Math.PI + .2, TAU - .2); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 2; i++) { const a = t * sp + i * Math.PI; text(ctx, i ? 'Ctrl+V' : 'Ctrl+C', 540 + Math.cos(a) * 330, 520 + Math.sin(a) * 330, 54, '#ffd23a', INK, 10, 'Poppins', 700); }
  vos(ctx, { x: 540, y: 850, s: 520, headTilt: .3 * Math.sin(t * sp * 2), face: { eyes: 'spiral', mouth: 'flat' }, arms: { L: [1.6, -1.4 + .3 * Math.sin(t * 25)], R: [1.6, -1.4 + .3 * Math.sin(t * 25 + 1)] }, t });
  text(ctx, 'VOS', 120, 90, 60, '#fff', INK, 10, 'Poppins', 700); ctx.restore();
  line(ctx, 0, 960, W, 960, 12);
  // abajo: ellos cierran el cliente
  ctx.save(); ctx.beginPath(); ctx.rect(0, 960, W, 960); ctx.clip();
  const shake2 = lt > 2.1 ? 1 : 0, meet = kf(lt, [[1.4, 0], [2.1, 1, backOut]]);
  pibe(ctx, { x: lerp(200, 380, meet), y: 1900, s: 480, face: { eyes: shake2 ? 'happy' : 'normal', mouth: 'grin' }, arms: { L: [.4, -.2], R: [lerp(.4, 1.55, meet), lerp(-.2, -.15, meet) + .2 * shake2 * Math.sin(t * 30)] } });
  cli(ctx, { x: lerp(880, 700, meet), y: 1900, s: 480, flip: -1, face: { eyes: shake2 ? 'happy' : 'normal', mouth: shake2 ? 'grin' : 'smile' }, arms: { L: [.4, -.2], R: [lerp(.4, 1.55, meet), lerp(-.2, -.15, meet) + .2 * shake2 * Math.sin(t * 30)] } });
  if (shake2) { confetti(ctx, 540, 1300, clamp((lt - 2.1) / 1.4), t); stamp(ctx, 540, 1110, at(lt, 2.15, .15) * .8, 'CLIENTE', '#3fa35b', -.1); }
  text(ctx, 'ELLOS', 960, 1050, 60, '#fff', INK, 10, 'Poppins', 700); ctx.restore();
} });
// G — "Si no aprendés esto ahora, en un año competís contra gente que lo hace en diez minutos."
SHOTS.push({ start: 24.5, end: 28.3, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#58b8f0', '#d8f0fb'); const sh = hit(lt, 2.25, 26, 6), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 }; applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c0532f'; ctx.fillRect(-200, 1050, 1500, 900); for (let i = 0; i < 4; i++) line(ctx, -200, 1150 + i * 160, 1300, 1150 + i * 160, 8, '#fff');
  for (let x = -200 + ((-t * 900) % 200); x < 1300; x += 200) line(ctx, x, 1060, x - 60, 1900, 4, 'rgba(255,255,255,.3)');
  // bandera de llegada
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#fff' : '#1f1a1e'; ctx.fillRect(880 + j * 40, 380 + i * 40, 40, 40); } line(ctx, 880, 380, 880, 1060, 10); text(ctx, '10 MIN', 940, 330, 50, '#1f1a1e', null, 0, 'Poppins', 700);
  // vos corriendo, transpirando
  const run = t * 14; vos(ctx, { x: 300 + lt * 30, y: 1500, s: 560, lean: .2, bob: Math.abs(Math.sin(run)) * -.03, face: { eyes: 'wide', mouth: 'teeth', browAng: -.3 }, legs: { L: [Math.sin(run) * .9, -Math.max(0, Math.sin(run + 1)) * 1.2], R: [-Math.sin(run) * .9, -Math.max(0, -Math.sin(run + 1)) * 1.2] }, arms: { L: [.3 + Math.sin(run) * 1.1, -1], R: [.3 - Math.sin(run) * 1.1, -1] } });
  for (let i = 0; i < 3; i++) sweat(ctx, 470 + i * 30, 780 - ((t * 400 + i * 80) % 200), 26, .9);
  // cohete que pasa volando en "gente"
  if (lt > 1.9) { const k = clamp((lt - 1.9) / .7); rocket(ctx, lerp(-500, 1600, easeIn(k)), 700, 1.1, t); }
  if (lt > 2.6) stamp(ctx, 540, 380, at(lt, 2.6, .18), 'AFUERA', '#d8312b', -.12);
} });
// H — "En la comunidad te pasamos las órdenes exactas, y el Kit Negocio en Marcha te lo deja todo armado."
SHOTS.push({ start: 28.3, end: 33.4, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#1f1a1e', '#0d0a0c'); const land = 2.6, sh = hit(lt, land, 30, 8), cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1.0], [2.4, 1.05]]) }; applyCam(ctx, cam, 1);
  // puerta que se abre con luz y gente adentro
  const op = kf(lt, [[.2, 0], [.8, 1, easeOut]]);
  ctx.save(); ctx.beginPath(); ctx.rect(240, 300, 600, 900); ctx.clip(); ctx.fillStyle = '#ffd9a0'; ctx.fillRect(240, 300, 600, 900); rays(ctx, 540, 700, .9, 'rgba(255,255,255,.4)', t);
  const cs = [PAL.red, PAL.green, PAL.yellow, PAL.purple, PAL.blue];
  for (let i = 0; i < 5; i++) { const j = hop(t, .5, 50, i * .13); drawStick(ctx, { x: 300 + i * 120, y: 1180 + j.dy, s: 300, squash: j.sq, cols: cs[i], hat: 'none', face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [2.6, -.3], R: [2.6, -.3] } }); }
  ctx.restore();
  ctx.save(); ctx.translate(240, 300); ctx.scale(1 - op * .9, 1); rrect(ctx, 0, 0, 600, 900, 6); fillStroke(ctx, '#8a5a3a', 9); circle(ctx, 520, 470, 22); fillStroke(ctx, '#e8c04a', 5); ctx.restore();
  rrect(ctx, 230, 290, 620, 920, 6); fillStroke(ctx, null, 12); rrect(ctx, 290, 180, 500, 100, 18); fillStroke(ctx, '#d97757', 8); text(ctx, 'COMUNIDAD', 540, 232, 60, '#fff', null, 0, 'Poppins', 700);
  // órdenes exactas: tarjetas doradas
  if (lt > 1.4 && lt < land) for (let i = 0; i < 3; i++) { const k = at(lt, 1.4 + i * .12); ctx.save(); ctx.translate(540 + (i - 1) * 270, 1380); ctx.rotate((i - 1) * .1); ctx.scale(k, k); rrect(ctx, -120, -70, 240, 140, 16); fillStroke(ctx, '#ffd23a', 7); text(ctx, 'ORDEN ' + (i + 1), 0, 4, 40, '#1f1a1e', null, 0, 'Poppins', 700); ctx.restore(); }
  // el Kit cae
  const by = kf(lt, [[land - .45, -500], [land, 1720, easeIn]]); if (lt > land - .45) { kitBox(ctx, 540, by, 1.1 * squashHit(lt, land), kf(lt, [[land + .6, 0], [land + 1.0, 1, backOut]]), t); if (lt > land) { puff(ctx, 260, 1720, 80, t, '#d8cfc0', 2, clamp(1 - (lt - land) * 2)); puff(ctx, 820, 1720, 90, t, '#d8cfc0', 4, clamp(1 - (lt - land) * 2)); } }
  if (lt > land + .9) { const k = at(lt, land + .9); ctx.save(); ctx.translate(540, 1150); ctx.scale(k, k); rrect(ctx, -240, -55, 480, 110, 55); fillStroke(ctx, '#3fa35b', 6); text(ctx, 'TODO ARMADO', 0, 4, 54, '#fff', null, 0, 'Poppins', 700); ctx.restore(); }
  flash(ctx, lt, land);
} });
// I — "Comentá CLAUDE, y te sumo. Gratis."
SHOTS.push({ start: 33.4, end: 36.8, tr: 'cut', draw(ctx, lt, t) {
  flat(ctx, '#d97757', '#a8492c'); rays(ctx, 540, 600, .6, 'rgba(255,255,255,.18)', t);
  const sh = hit(lt, 2.2, 20), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 + lt * .03 }; applyCam(ctx, cam, 1);
  const k = at(lt, 0); ctx.save(); ctx.translate(540, 420); ctx.scale(k, k); bubble(ctx, 0, 0, 900, 240, '#fff', -1, 9); const n = Math.floor(clamp((lt - .3) / .55) * 6); text(ctx, 'CLAUDE'.slice(0, n) + (Math.floor(t * 4) % 2 ? '|' : ''), 0, 8, 140, '#d97757', INK, 12, 'Poppins', 700); ctx.restore();
  const crew = [[180, 'vos'], [420, 'pibe'], [660, 'cli'], [900, 'claude']];
  crew.forEach(([x, w], i) => { const j = hop(t, .5, 110, i * .12), o = { x, y: 1240 + j.dy, s: 420, squash: j.sq, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [2.6, -.3], R: [2.6, -.3] } };
    if (w === 'claude') drawClaude(ctx, C(o, { t, glow: true, face: { eyes: 'happy', mouth: 'smile' } })); else if (w === 'vos') vos(ctx, o); else if (w === 'pibe') pibe(ctx, o); else cli(ctx, o); });
  stamp(ctx, 540, 690, at(lt, 2.2, .18) * .8, 'GRATIS', '#3fa35b', -.15);
  if (lt > 2.2) confetti(ctx, 540, 600, clamp((lt - 2.2) / 1.2), t, 50);
} });
