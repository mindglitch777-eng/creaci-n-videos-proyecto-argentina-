// ---------- s01: "Claude no es Google" (Tito vs Rosa, dos kioscos) ----------
const TITO = { cols: PAL.blue, hat: 'none', belt: false };
const ROSA = { cols: PAL.purple, hat: 'none', belt: false, blush: true };
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const hit = (lt, t0, a = 18, d = 8) => lt > t0 ? shake(lt * 3, a * Math.exp(-(lt - t0) * d), 3, 5) : [0, 0];
function tito(ctx, o) { drawStick(ctx, C(TITO, o)); drawCap(ctx, o); }
function rosa(ctx, o) { drawStick(ctx, C(ROSA, o)); drawBun(ctx, o); drawGlasses(ctx, o); }
function flat(ctx, top, bot) { ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function rays(ctx, x, y, a, col = 'rgba(255,255,255,.18)', t = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * .15); ctx.fillStyle = col; ctx.globalAlpha = a; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, i / 16 * TAU, (i + .5) / 16 * TAU); ctx.closePath(); ctx.fill(); } ctx.restore(); }

const SHOTS = [];
// A — "Casi todos usan Claude como si fuera Google": Claude apretado en una barra de búsqueda
SHOTS.push({ start: 0, end: 1.95, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#2a63c8', '#173a80'); rays(ctx, 540, 640, .5, 'rgba(255,255,255,.08)', t);
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 + lt * .05 }; applyCam(ctx, cam, 1);
  const cs = [PAL.red, PAL.green, PAL.yellow, PAL.navy, PAL.purple];
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120, y = 1250 + (i % 2) * 70, s = 260 + (i % 3) * 30, tap = Math.sin(t * 14 + i) > .3;
    drawStick(ctx, { x, y, s, cols: cs[i % 5], hat: 'none', flip: x < 540 ? 1 : -1, face: { eyes: 'normal', look: [.5, -.8], mouth: 'flat' }, arms: { L: [1.9, -1.3 + (tap ? .2 : 0)], R: [1.9, -1.3] }, prop: (c, k, p) => { if (k === 'R') phone(c, p[0], p[1] - .04, .12, .2, 0); } }); }
  const sq = kf(lt, [[.9, 0], [1.25, 1, backOut]]), bw = 900, bh = lerp(300, 190, sq);
  rrect(ctx, 540 - bw / 2, 560 - bh / 2, bw, bh, bh / 2); fillStroke(ctx, '#fff', 9);
  circle(ctx, 540 - bw / 2 + 95, 560, 34); fillStroke(ctx, null, 10); line(ctx, 540 - bw / 2 + 120, 585, 540 - bw / 2 + 150, 615, 12);
  ctx.save(); rrect(ctx, 540 - bw / 2, 560 - bh / 2, bw, bh, bh / 2); ctx.clip();
  drawClaude(ctx, { x: 600, y: 560 + bh * .62, s: lerp(330, 250, sq), t, squash: lerp(1, .7, sq), shadow: false, face: { eyes: sq > .5 ? 'sad' : 'dot', mouth: sq > .5 ? 'frown' : 'o' }, arms: { L: [2.6, -.4], R: [2.6, -.4] } });
  ctx.restore(); rrect(ctx, 540 - bw / 2, 560 - bh / 2, bw, bh, bh / 2); fillStroke(ctx, null, 9);
  const n = Math.floor(clamp(lt / .9) * 14); text(ctx, 'clima mañana'.slice(0, n) + (Math.floor(t * 4) % 2 ? '|' : ''), 560, 560 - bh / 2 - 70, 54, '#fff', INK, 9, 'Poppins', 700);
} });
// B — "Y después dicen que no sirve"
SHOTS.push({ start: 1.95, end: 3.6, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#f2b52a', '#e07a1f'); rays(ctx, 540, 900, .6, 'rgba(255,255,255,.15)', t);
  const sh = hit(lt, .62, 22), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 + lt * .04 }; applyCam(ctx, cam, 1);
  const thr = kf(lt, [[.1, 0], [.45, 1, easeIn]]);
  const o = { x: 330, y: 1700, s: 1000, face: { eyes: 'squint', mouth: 'teeth', browAng: .35 }, arms: { L: [.5, -.3], R: [lerp(.6, 2.9, thr), lerp(-1.6, -.2, thr)] }, lean: -.05 * thr, headTilt: .05 };
  tito(ctx, o);
  if (lt > .45) { const k = clamp((lt - .45) / .3); phone(ctx, lerp(560, 820, k), lerp(380, 820, k), 160, 280, k * 5, (c, w, h) => { text(c, 'Claude', 0, -h * .3, 30, '#d97757', null, 0, 'Poppins', 700); }); }
  if (lt > .62) { burst(ctx, 820, 840, 170 * backOut(clamp((lt - .62) / .15)), 12, '#fff', 4); drawClaude(ctx, { x: 820, y: 1060, s: 300, t, shadow: false, lean: .2, face: { eyes: 'sad', mouth: 'frown' } }); }
  stamp(ctx, 540, 330, backOut(clamp((lt - .78) / .2)), 'NO SIRVE', '#d8312b', -.12);
} });
// C — "Mirá a Tito. Tiene un kiosco, y le escribe: dame ideas para vender más."
SHOTS.push({ start: 3.6, end: 7.45, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1] - lt * 6, z: kf(lt, [[0, 1.0], [1.2, 1.05], [2.0, 1.25], [3.8, 1.3]]) };
  kioskBack(ctx, cam, { sign: 'KIOSCO TITO', signCol: '#2f8f5b' }); applyCam(ctx, cam, 1);
  const type = lt > 1.9; const o = { x: 540, y: 1560, s: 700, headTilt: type ? .12 : 0, face: { eyes: 'normal', look: type ? [.6, .9] : [0, 0], mouth: type ? 'flat' : 'smile' }, arms: type ? { L: [1.7, -1.6 + .15 * Math.sin(t * 20)], R: [1.5, -1.6] } : { L: [.5, -.2], R: [2.5, .5 + .2 * Math.sin(t * 9)] }, prop: (c, k, p) => { if (type && k === 'R') phone(c, p[0] - .02, p[1] - .06, .13, .22, .1); } };
  tito(ctx, o); counter(ctx, 1420, '#2f8f5b');
  if (lt < 1.4) { const a = kf(lt, [[.2, 0], [.4, 1], [1.2, 1], [1.4, 0]]); ctx.globalAlpha = a; text(ctx, 'TITO', 860, 560, 90, '#fff', INK, 12, 'Poppins', 700); line(ctx, 800, 620, 720, 700, 10); ctx.globalAlpha = 1; }
  if (lt > 2.1) { const msg = 'dame ideas para vender más', n = Math.floor(clamp((lt - 2.1) / 1.0) * msg.length); ctx.setTransform(1, 0, 0, 1, 0, 0); bubble(ctx, 540, 330, 880, 150, '#dcf8c6', -1); text(ctx, msg.slice(0, n), 540, 330, 50, '#1f1a1e', null, 0, 'Poppins', 700); }
} });
// D — "Claude le tira diez ideas de manual. Ninguna sirve para su kiosco."
SHOTS.push({ start: 7.45, end: 10.75, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#3a2f4a', '#1c1622');
  const sh = hit(lt, 1.75, 16), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 + lt * .02 }; applyCam(ctx, cam, 1);
  const thr = Math.sin(t * 16);
  drawClaude(ctx, { x: 270, y: 1180, s: 520, t, face: { eyes: 'happy', mouth: 'smile' }, arms: { L: [.6, -.3], R: [2.3 + .5 * thr, -.6] } });
  const L = ['Usá redes', 'Hacé promos', 'Mejorá la atención', 'Publicá seguido', 'Poné un cartel', 'Fidelizá', 'Vendé online', 'Hacé combos', 'Sé constante', 'Innová'];
  const R = rng(9); let shown = 0;
  for (let i = 0; i < 10; i++) { const t0 = .35 + i * .14, ex = 660 + R() * 320, ey = 330 + i * 85 + R() * 30, rr = (R() - .5) * .5; if (lt < t0) continue; shown++; const k = clamp((lt - t0) / .35), x = lerp(400, ex, easeOut(k)), y = lerp(760, ey, easeOut(k)) - Math.sin(k * Math.PI) * 120; card(ctx, x, y, 360, 92, rr + (1 - k) * 2, L[i], '#fffaf0', 30); }
  text(ctx, String(shown), 180, 330, 150, '#ffd23a', INK, 16, 'Poppins', 700); text(ctx, 'ideas', 180, 430, 48, '#fff', INK, 8, 'Poppins', 700);
  if (lt > 1.75) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(30,10,20,${.35 * clamp((lt - 1.75) / .2)})`; ctx.fillRect(0, 0, W, H); applyCam(ctx, cam, 1); stamp(ctx, 690, 760, backOut(clamp((lt - 1.75) / .2)) * .95, 'DE MANUAL', '#ff5a4a', -.2); }
  if (lt > 2.3) { tito(ctx, { x: 860, y: 1560, s: 380, face: { eyes: 'half', mouth: 'flat' }, arms: { L: [.2, 0], R: [.2, 0] }, headTilt: -.1 }); text(ctx, 'zzz', 960, 1040 - (lt - 2.3) * 40, 50, '#fff', INK, 8, 'Poppins', 700); }
} });
// E — "Pero el problema no es Claude."
SHOTS.push({ start: 10.75, end: 12.35, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#151018', '#000'); const cam = { x: 540, y: 960, z: 1 + lt * .06 }; applyCam(ctx, cam, 1);
  lightShaft(ctx, 540, -100, 140, 620, 1500, .5);
  drawClaude(ctx, { x: 540, y: 1200, s: 620, t, face: { eyes: lt > .95 ? 'happy' : 'dot', mouth: lt > .95 ? 'smile' : 'flat', look: [-.4, 0] }, arms: { L: [.4, -.2], R: [.4, -.2] } });
  const inA = kf(lt, [[.1, 0], [.4, 1, backOut], [.85, 1], [1.1, 0]]);
  ctx.save(); ctx.translate(lerp(-300, 200, inA), 640); ctx.rotate(.15); rrect(ctx, -400, -50, 420, 100, 50); fillStroke(ctx, '#f6f2ea', 8); rrect(ctx, 0, -30, 150, 60, 30); fillStroke(ctx, '#f6f2ea', 8); ctx.restore();
  if (lt > .95) { const k = backOut(clamp((lt - .95) / .2)); ctx.save(); ctx.translate(820, 420); ctx.scale(k, k); circle(ctx, 0, 0, 90); fillStroke(ctx, '#3fa35b', 10); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-10, 32); ctx.lineTo(45, -30); ctx.lineWidth = 18; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
} });
// F — "Es que Claude no sabe nada de Tito."
SHOTS.push({ start: 12.35, end: 14.5, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#f6efe2', '#e8dcc6'); const hh = handheld(t, 2), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.02 + lt * .04 }; applyCam(ctx, cam, 1);
  const op = kf(lt, [[.5, 0], [.9, 1]]);
  drawClaude(ctx, { x: 340, y: 1240, s: 560, t, face: { eyes: lt > 1.2 ? 'q' : 'dot', mouth: 'o', look: [.6, .3] }, headTilt: .1 * Math.sin(t * 3), arms: { L: [1.5, -1.2], R: [1.5, -1.2] } });
  folder(ctx, 760, 720, 380, 300, .08, '#2f63c9', 'TITO', op);
  if (op > .5) text(ctx, '(vacía)', 760, 920, 46, '#8a7a6a', null, 0, 'Poppins', 700);
  for (let i = 0; i < 3; i++) qmark(ctx, 220 + i * 130, 380 - i * 40 + Math.sin(t * 5 + i) * 12, backOut(clamp((lt - 1.1 - i * .12) / .2)));
} });
// G — "No sabe qué vende, a qué hora se le llena, ni quiénes son sus clientes."
SHOTS.push({ start: 14.5, end: 18.2, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#2a63c8', '#1a3f8a'); const cam = { x: 540, y: 960 - lt * 8, z: 1 + lt * .02 }; applyCam(ctx, cam, 1);
  const items = [[.5, 'qué vende', iconJar], [1.2, 'a qué hora', iconClock], [1.95, 'sus clientes', iconPeople]];
  items.forEach(([t0, lab, fn], i) => { const k = backOut(clamp((lt - t0) / .25)); if (k <= 0) return; const y = 330 + i * 300; ctx.save(); ctx.translate(540, y); ctx.scale(k, k); rrect(ctx, -440, -125, 880, 250, 40); fillStroke(ctx, '#fff', 8); fn(ctx, -300, i === 2 ? -40 : 0, 1.4, t * 3); text(ctx, lab, 70, 0, 62, '#1f1a1e', null, 0, 'Poppins', 700); qmark(ctx, 360, 0, .8); ctx.restore(); });
  drawClaude(ctx, { x: 870, y: 1560, s: 300, t, face: { eyes: 'q', mouth: 'flat' }, headTilt: -.15 });
} });
// H — "Rosa, la del kiosco de enfrente,"
SHOTS.push({ start: 18.2, end: 19.95, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: lerp(420, 560, ease(clamp(lt / 1.2))), y: 940, z: 1.0 + lt * .05 }; streetBG(ctx, cam, t); applyCam(ctx, cam, 1);
  kioskFront(ctx, 640, 1180, 1.0, 'KIOSCO ROSA', '#7a4bc4', 1);
  rosa(ctx, { x: 640, y: 900, s: 440, face: { eyes: 'normal', mouth: 'grin' }, arms: { L: [.4, -.2], R: [2.6 + .3 * Math.sin(t * 10), -.3] } });
  ctx.fillStyle = '#7a4a2a'; rrect(ctx, 340, 900, 600, 40, 8); fillStroke(ctx, '#7a4a2a', 6);
  tito(ctx, { x: 110, y: 2000, s: 1000, face: { eyes: 'wide', look: [1, -.4], mouth: 'o' }, arms: { L: [.2, 0], R: [.2, 0] } });
  if (lt > .2) { ctx.globalAlpha = clamp((lt - .2) / .2); text(ctx, 'ROSA', 250, 520, 90, '#fff', INK, 12, 'Poppins', 700); line(ctx, 330, 580, 540, 640, 10); ctx.globalAlpha = 1; }
} });
// I — "le cargó todo eso una sola vez, en un Proyecto de Claude."
SHOTS.push({ start: 19.95, end: 23.3, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 2), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + lt * .03 };
  kioskBack(ctx, cam, { sign: 'KIOSCO ROSA', signCol: '#7a4bc4', wall: '#e6dcf6', seed: 4 }); applyCam(ctx, cam, 1);
  rosa(ctx, { x: 280, y: 1500, s: 640, face: { eyes: 'normal', mouth: 'smile', look: [.6, 0] }, arms: { L: [.4, -.2], R: [1.8, -1.2] } });
  counter(ctx, 1420, '#7a4bc4');
  const fx = 760, fy = 900, glow = lt > 2.2;
  if (glow) rays(ctx, fx, fy, .5, 'rgba(255,200,120,.25)', t);
  folder(ctx, fx, fy, 420, 330, -.04, CL, 'PROYECTO', 0);
  [[iconJar, .2], [iconClock, .5], [iconPeople, .8]].forEach(([fn, t0], i) => { const k = clamp((lt - t0) / .5); if (k >= 1) return; const x = lerp(420, fx, easeIn(k)), y = lerp(720 - i * 30, fy - 40, easeIn(k)) - Math.sin(k * Math.PI) * 220; ctx.save(); ctx.translate(x, y); ctx.scale(1 - k * .6, 1 - k * .6); fn(ctx, 0, 0, 1.2, t * 3); ctx.restore(); });
  if (lt > .95) { const k = backOut(clamp((lt - .95) / .25)); ctx.save(); ctx.translate(760, 560); ctx.scale(k, k); rrect(ctx, -200, -55, 400, 110, 55); fillStroke(ctx, '#fff', 7); text(ctx, '1 sola vez', 0, 4, 54, '#1f1a1e', null, 0, 'Poppins', 700); ctx.restore(); }
  if (glow) drawClaude(ctx, { x: 930, y: 1340, s: 280, t, glow: true, face: { eyes: 'star', mouth: 'smile' }, arms: { L: [2.6, -.3], R: [2.6, -.3] } });
} });
// J — "Y ahora cada respuesta sale a medida: el cartel, la promo, y el mensaje de WhatsApp."
SHOTS.push({ start: 23.3, end: 28.3, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#ffd9a0', '#f2a65a'); rays(ctx, 540, 760, .5, 'rgba(255,255,255,.22)', t);
  const sh = hit(lt, 2.2, 8), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 + lt * .02 }; applyCam(ctx, cam, 1);
  drawClaude(ctx, { x: 540, y: 1330, s: 430, t, glow: true, face: { eyes: 'happy', mouth: 'smile' }, arms: { L: [2.2 + .3 * Math.sin(t * 7), -.5], R: [2.2 + .3 * Math.sin(t * 7 + 2), -.5] } });
  const pop = (t0) => backOut(clamp((lt - t0) / .25));
  let k = pop(2.15); if (k > 0) { ctx.save(); ctx.translate(270, 420); ctx.rotate(-.08); ctx.scale(k, k); rrect(ctx, -210, -150, 420, 300, 16); fillStroke(ctx, '#fff59a', 8); text(ctx, '2x1', 0, -60, 110, '#d8312b', INK, 8, 'Poppins', 700); text(ctx, 'ALFAJORES', 0, 30, 52, '#1f1a1e', null, 0, 'Poppins', 700); text(ctx, 'a la salida del cole', 0, 95, 32, '#5a4a3a', null, 0, 'Poppins', 700); ctx.restore(); }
  k = pop(2.7); if (k > 0) { ctx.save(); ctx.translate(820, 460); ctx.rotate(.08); ctx.scale(k, k); rrect(ctx, -200, -110, 400, 220, 20); fillStroke(ctx, '#e85a9a', 8); text(ctx, 'COMBO', 0, -40, 70, '#fff', INK, 8, 'Poppins', 700); text(ctx, 'gaseosa + alfajor', 0, 40, 36, '#fff', null, 0, 'Poppins', 700); ctx.restore(); }
  k = pop(3.8); if (k > 0) { ctx.save(); ctx.translate(540, 730); ctx.scale(k, k); bubble(ctx, 40, 0, 760, 160, '#dcf8c6', -1); circle(ctx, -300, 0, 58); fillStroke(ctx, '#25d366', 7); logo(ctx, 'whatsapp', -300, 0, 66, '#fff'); text(ctx, '¡Hoy 2x1 hasta las 13!', 90, 0, 44, '#1f1a1e', null, 0, 'Poppins', 700); ctx.restore(); }
  if (lt > .9 && lt < 2.1) stamp(ctx, 540, 600, backOut(clamp((lt - .9) / .2)), 'A MEDIDA', '#2f8f5b', -.1);
} });
// K — "Eso trae el Kit Negocio en Marcha: cinco proyectos ya armados. Vos solo completás tus datos."
SHOTS.push({ start: 28.3, end: 33.9, tr: 'whip', draw(ctx, lt, t) {
  flat(ctx, '#1f1a1e', '#0d0a0c'); rays(ctx, 540, 820, .6, 'rgba(217,119,87,.16)', t);
  const land = .75, sh = hit(lt, land, 26, 9), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 }; applyCam(ctx, cam, 1);
  const by = kf(lt, [[0, -500], [land, 1120, easeIn]]), open = kf(lt, [[1.9, 0], [2.25, 1, backOut]]);
  if (lt < 3.45) {
    const names = ['VENTAS', 'CLIENTES', 'CONTENIDO', 'PRECIOS', 'ATENCIÓN'], cols = ['#e0392f', '#2f63c9', '#3fa35b', '#f2b52a', '#7a4bc4'];
    names.forEach((n, i) => { const k = clamp((lt - 2.05 - i * .1) / .4); if (k <= 0) return; const a = -Math.PI / 2 + (i - 2) * .5, r = 470 * easeOut(k); folder(ctx, 540 + Math.cos(a) * r * 1.05, by - 330 + Math.sin(a) * r * .85, 250, 180, (i - 2) * .12, cols[i], n, 0); });
    kitBox(ctx, 540, by, 1.15 * (1 + .08 * Math.max(0, Math.sin((lt - land) * 20)) * Math.exp(-(lt - land) * 6)), open, t);
    if (lt > land) { puff(ctx, 280, 1120, 70, t, '#d8cfc0', 2, clamp(1 - (lt - land) * 2)); puff(ctx, 800, 1120, 80, t, '#d8cfc0', 5, clamp(1 - (lt - land) * 2)); }
  } else {
    const lt2 = lt - 3.45;
    tito(ctx, { x: 290, y: 1500, s: 640, face: { eyes: 'normal', mouth: 'grin', look: [.8, -.2] }, arms: { L: [.5, -.3], R: [1.9 + .15 * Math.sin(t * 22), -1.5] } });
    rrect(ctx, 560, 360, 440, 640, 20); fillStroke(ctx, '#fff', 8); text(ctx, 'TUS DATOS', 780, 430, 52, '#1f1a1e', null, 0, 'Poppins', 700);
    ['Qué vendés', 'Horarios', 'Clientes', 'Precios'].forEach((l, i) => { const y = 540 + i * 115, k = clamp((lt2 - .15 - i * .3) / .25); text(ctx, l, 740, y, 40, '#5a4a3a', null, 0, 'Poppins', 700); line(ctx, 600, y + 38, 960, y + 38, 4, '#d8cfc0'); if (k > 0) { ctx.save(); ctx.translate(945, y); ctx.scale(backOut(k), backOut(k)); circle(ctx, 0, 0, 26); fillStroke(ctx, '#3fa35b', 5); ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-3, 10); ctx.lineTo(13, -10); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); } });
    kitBox(ctx, 800, 1180, .42, 1, t);
  }
} });
// L — "Comentá KIT, y te sumo a la comunidad."
SHOTS.push({ start: 33.9, end: 36.8, tr: 'cut', draw(ctx, lt, t) {
  flat(ctx, '#d97757', '#a8492c'); rays(ctx, 540, 700, .6, 'rgba(255,255,255,.16)', t);
  const cam = { x: 540, y: 960, z: 1 + lt * .03 }; applyCam(ctx, cam, 1);
  const k = backOut(clamp(lt / .25)); ctx.save(); ctx.translate(540, 420); ctx.scale(k, k); bubble(ctx, 0, 0, 760, 220, '#fff', -1, 8); const n = Math.floor(clamp((lt - .25) / .5) * 3); text(ctx, 'KIT'.slice(0, n) + (Math.floor(t * 4) % 2 ? '|' : ''), 0, 6, 130, '#d97757', INK, 10, 'Poppins', 700); ctx.restore();
  const cs = [PAL.red, PAL.green, PAL.yellow, PAL.navy];
  for (let i = 0; i < 4; i++) { const kk = clamp((lt - .8 - i * .2) / .3); if (kk <= 0) continue; drawStick(ctx, { x: lerp(i % 2 ? 1300 : -200, 140 + i * 265, easeOut(kk)), y: 1180, s: 260, cols: cs[i], hat: 'none', face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [2.6, -.3], R: [2.6, -.3] } }); }
  [[200, 'rosa'], [520, 'tito'], [860, 'claude']].forEach(([x, who], i) => { const o = { x, y: 1240 + 260, s: 520, bob: -Math.abs(Math.sin(t * 6 + i)) * .03, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [.4, -.2], R: [2.7 + .3 * Math.sin(t * 9 + i), -.3] } };
    if (who === 'claude') drawClaude(ctx, C(o, { t, s: 480, glow: true, face: { eyes: 'happy', mouth: 'smile' } })); else if (who === 'rosa') rosa(ctx, o); else tito(ctx, o); });
} });
