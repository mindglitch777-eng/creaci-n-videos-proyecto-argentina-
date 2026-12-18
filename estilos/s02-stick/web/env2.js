// ---------- kiosco + Claude (props propios de este reel) ----------
const CL = '#d97757', CL_D = '#b45a3c', CREAM = '#f6efe2';
const P2D = {}; const logoPath = k => P2D[k] || (P2D[k] = new Path2D(LOGO[k]));
function logo(ctx, k, x, y, size, col) { ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 24, size / 24); ctx.fillStyle = col; ctx.fill(logoPath(k)); ctx.restore(); }

// gorra (Tito) y rodete (Rosa): se dibujan después de drawStick, en coordenadas del personaje
function headPos(o) { const s = o.s; return [o.x, o.y + (-.765 + (o.bob || 0)) * s, .19 * s]; }
function drawCap(ctx, o, col = '#2f8f5b') {
  const [hx, hy, r] = headPos(o); const f = o.flip || 1; ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0);
  ctx.beginPath(); ctx.arc(0, -r * .12, r * 1.0, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); fillStroke(ctx, col, r * .09);
  ctx.beginPath(); ctx.ellipse(f * r * .75, -r * .18, r * .62, r * .14, 0, 0, TAU); fillStroke(ctx, col, r * .08);
  circle(ctx, 0, -r * 1.1, r * .1); fillStroke(ctx, '#fff', r * .05); ctx.restore();
}
function drawBun(ctx, o, col = '#e9e3dc') {
  const [hx, hy, r] = headPos(o); ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0);
  circle(ctx, 0, -r * 1.18, r * .42); fillStroke(ctx, col, r * .08);
  ctx.beginPath(); ctx.arc(0, -r * .05, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(r * .8, -r * .35); ctx.quadraticCurveTo(0, -r * .75, -r * .8, -r * .35); ctx.closePath(); fillStroke(ctx, col, r * .08);
  ctx.restore();
}
// lentes redondos para Rosa
function drawGlasses(ctx, o) { const [hx, hy, r] = headPos(o); ctx.save(); ctx.translate(hx, hy); ctx.lineWidth = r * .06; ctx.strokeStyle = '#8a1c4a'; for (const s of [-1, 1]) { circle(ctx, s * r * .38, 0, r * .27); ctx.stroke(); } line(ctx, -r * .11, 0, r * .11, 0, r * .06, '#8a1c4a'); ctx.restore(); }

// Claude: robot propio. Pantalla oscura con ojos naranja, cuerpo crema, chispa de Claude en el pecho
function drawClaude(ctx, o) {
  const s = o.s || 400, t = o.t || 0; ctx.save(); ctx.translate(o.x, o.y); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.shadow !== false) { ellipse(ctx, 0, 0, .22 * s, .035 * s); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill(); }
  ctx.scale(s * (o.flip || 1), s * (o.squash || 1)); ctx.rotate(o.lean || 0); ctx.translate(0, o.bob || 0);
  const lw = .017;
  // piernas
  const legs = o.legs || { L: [.1, -.05], R: [.1, -.05] };
  for (const [k, side] of [['L', -1], ['R', 1]]) { const p = limbPts(side * .06, -.3, side, legs[k][0], legs[k][1], .155, .155); ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]); ctx.lineWidth = .03; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); rrect(ctx, p[2][0] - .045 + side * .02, p[2][1] - .02, .09, .04, .02); fillStroke(ctx, CL, .012); }
  // cuerpo
  const body = () => rrect(ctx, -.15, -.64, .3, .36, .08);
  body(); fillStroke(ctx, CREAM, lw); shadeShape(ctx, body, 1, .14, .35, [-.15, -.64, .3, .36]); body(); fillStroke(ctx, null, lw);
  ctx.save(); ctx.translate(0, -.47); const pulse = o.glow ? 1 + .08 * Math.sin(t * 8) : 1; ctx.scale(pulse, pulse); logo(ctx, 'claude', 0, 0, .15, CL); ctx.restore();
  // brazos
  const arms = o.arms || { L: [.4, -.2], R: [.4, -.2] }, hand = {};
  for (const [k, side] of [['L', -1], ['R', 1]]) {
    let a1, a2; if (arms[k].ik) [a1, a2] = ik(side, side * .13, -.58, arms[k].ik[0], arms[k].ik[1], .14, .13, arms[k].bend || 1); else [a1, a2] = arms[k];
    const p = limbPts(side * .13, -.58, side, a1, a2, .14, .13); hand[k] = p; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]); ctx.lineWidth = .028; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    if (o.prop) o.prop(ctx, k, p[2], p[3], side);
    circle(ctx, p[2][0], p[2][1], .035); fillStroke(ctx, CL, .012);
  }
  // cabeza: pantalla
  ctx.save(); ctx.translate(0, -.82); ctx.rotate(o.headTilt || 0);
  line(ctx, 0, -.17, 0, -.25, .014); ctx.save(); ctx.translate(0, -.29); ctx.rotate(t * 1.5); logo(ctx, 'claude', 0, 0, .1 + (o.glow ? .02 * Math.sin(t * 10) : 0), CL); ctx.restore();
  rrect(ctx, -.2, -.17, .4, .32, .09); fillStroke(ctx, CREAM, lw);
  rrect(ctx, -.165, -.135, .33, .25, .06); fillStroke(ctx, '#2a1f22', .01);
  const f = o.face || {}; const ec = f.col || '#ffb48a';
  ctx.save(); ctx.shadowColor = CL; ctx.shadowBlur = 12; ctx.strokeStyle = ec; ctx.fillStyle = ec; ctx.lineWidth = .02; ctx.lineCap = 'round';
  const blink = f.blink ? .15 : 1, kind = f.eyes || 'dot', lk = f.look || [0, 0];
  for (const sd of [-1, 1]) { const x = sd * .07 + lk[0] * .02, y = -.03 + lk[1] * .015;
    if (kind === 'happy') { ctx.beginPath(); ctx.arc(x, y + .012, .03, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (kind === 'q') { ctx.font = '700 .09px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x, y); }
    else if (kind === 'sad') { ellipse(ctx, x, y, .022, .022 * blink); ctx.fill(); line(ctx, x - .03, y - .045 + sd * .01, x + .03, y - .045 - sd * .01, .012, ec); }
    else if (kind === 'star') { star5(ctx, x, y, .035, 0, ec); }
    else { ellipse(ctx, x, y, .024, .03 * blink); ctx.fill(); } }
  const m = f.mouth || 'smile'; ctx.beginPath();
  if (m === 'smile') { ctx.arc(0, .015, .04, .4, Math.PI - .4); ctx.stroke(); } else if (m === 'frown') { ctx.arc(0, .085, .035, Math.PI + .5, -.5); ctx.stroke(); } else if (m === 'o') { ellipse(ctx, 0, .055, .018, .022); ctx.fill(); } else if (m === 'flat') { ctx.moveTo(-.03, .055); ctx.lineTo(.03, .055); ctx.stroke(); }
  ctx.restore(); ctx.restore();
  ctx.restore(); return hand;
}

// fondo kiosco por dentro (Tito o Rosa detrás del mostrador). cam con applyCam
function kioskBack(ctx, cam, o = {}) {
  applyCam(ctx, cam, .6);
  const wall = o.wall || '#f3d9a4'; ctx.fillStyle = wall; ctx.fillRect(-600, -800, 2300, 3000);
  ctx.fillStyle = 'rgba(120,60,20,.07)'; for (let x = -600; x < 1700; x += 90) ctx.fillRect(x, -800, 45, 3000);
  // estantes con golosinas
  const R = rng(o.seed || 7), cols = ['#e0392f', '#2f63c9', '#f2b52a', '#3fa35b', '#7a4bc4', '#ff8a3a', '#e85a9a'];
  for (let r = 0; r < 4; r++) { const y = 360 + r * 230; rrect(ctx, -200, y, 1500, 26, 6); fillStroke(ctx, '#a0663a', 5);
    for (let x = -180; x < 1280; x += 74 + R() * 30) { const h = 70 + R() * 90, w = 50 + R() * 30, c = cols[Math.floor(R() * cols.length)];
      if (R() < .35) { rrect(ctx, x, y - h, w, h, 18); fillStroke(ctx, 'rgba(220,240,255,.75)', 4); for (let k = 0; k < 5; k++) { circle(ctx, x + 10 + R() * (w - 20), y - 12 - R() * (h - 30), 9); fillStroke(ctx, cols[Math.floor(R() * 7)], 2); } rrect(ctx, x + 4, y - h - 14, w - 8, 16, 4); fillStroke(ctx, '#c84', 3); }
      else { rrect(ctx, x, y - h, w, h, 6); fillStroke(ctx, c, 4); rrect(ctx, x + 6, y - h * .7, w - 12, h * .3, 4); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill(); } } }
  // cartel
  if (o.sign) { rrect(ctx, 250, 120, 580, 150, 20); fillStroke(ctx, o.signCol || '#e0392f', 8); text(ctx, o.sign, 540, 197, 84, '#fff', INK, 10, 'Poppins', 700); }
  applyCam(ctx, cam, 1);
}
// mostrador (va delante del personaje)
function counter(ctx, y = 1420, col = '#c0392b') {
  rrect(ctx, -200, y, 1500, 700, 0); fillStroke(ctx, col, 8);
  rrect(ctx, -200, y - 30, 1500, 46, 10); fillStroke(ctx, '#7a4a2a', 7);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -160; x < 1300; x += 160) ctx.fillRect(x, y + 40, 70, 660);
  // vitrina con alfajores
  rrect(ctx, 600, y - 170, 330, 150, 14); fillStroke(ctx, 'rgba(210,240,255,.55)', 6); for (let i = 0; i < 4; i++) { rrect(ctx, 625 + i * 75, y - 80, 60, 45, 10); fillStroke(ctx, ['#5a3220', '#f6efe2', '#5a3220', '#e8c04a'][i], 4); }
}
// teléfono en mano / grande
function phone(ctx, x, y, w, h, rot = 0, screen) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -w / 2, -h / 2, w, h, w * .14); fillStroke(ctx, "#2a2630", w * .05);
  rrect(ctx, -w / 2 + w * .06, -h / 2 + w * .1, w * .88, h - w * .2, w * .08); ctx.fillStyle = '#f7f4ee'; ctx.fill();
  if (screen) { ctx.save(); rrect(ctx, -w / 2 + w * .06, -h / 2 + w * .1, w * .88, h - w * .2, w * .08); ctx.clip(); screen(ctx, w * .88, h - w * .2); ctx.restore(); }
  ctx.restore();
}
function bubble(ctx, x, y, w, h, fill = '#fff', tail = 1, lw = 6) { rrect(ctx, x - w / 2, y - h / 2, w, h, 30); fillStroke(ctx, fill, lw); if (tail) { ctx.beginPath(); ctx.moveTo(x + tail * w * .2, y + h / 2 - 3); ctx.lineTo(x + tail * w * .32, y + h / 2 + 40); ctx.lineTo(x + tail * w * .05, y + h / 2 - 3); fillStroke(ctx, fill, lw); ctx.fillStyle = fill; ctx.fillRect(x + tail * w * .05 - (tail < 0 ? -6 : 6), y + h / 2 - 12, tail * w * .17, 12); } }
function card(ctx, x, y, w, h, rot, label, fill = '#fffaf0', size = 34) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -w / 2, -h / 2, w, h, 14); fillStroke(ctx, fill, 5); line(ctx, -w / 2 + 20, -h / 2 + 30, w / 2 - 20, -h / 2 + 30, 4, '#e0c9a0'); if (label) { const ls = label.split('\n'); ls.forEach((l, i) => text(ctx, l, 0, (i - (ls.length - 1) / 2) * size * 1.15 + 10, size, '#3a2a2a', null, 0, 'Poppins', 700)); } ctx.restore(); }
function stamp(ctx, x, y, s, str, col = '#d8312b', rot = -.18, a = 1) { if (s <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.font = '700 120px Poppins'; const w = ctx.measureText(str).width + 80; rrect(ctx, -w / 2, -85, w, 170, 24); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke(); text(ctx, str, 0, 8, 120, col, null, 0, 'Poppins', 700); ctx.restore(); }
function folder(ctx, x, y, w, h, rot, col, label, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 18); ctx.lineTo(-w / 2, -h / 2 - 12); ctx.lineTo(-w / 2 + w * .35, -h / 2 - 12); ctx.lineTo(-w / 2 + w * .42, -h / 2 + 4); ctx.lineTo(w / 2, -h / 2 + 4); ctx.lineTo(w / 2, -h / 2 + 18); fillStroke(ctx, mix(col, '#000', .2), 5);
  if (open) { rrect(ctx, -w / 2 + 14, -h / 2 - 20 - open * 30, w - 28, h * .7, 8); fillStroke(ctx, '#fff', 4); }
  rrect(ctx, -w / 2, -h / 2 + 12, w, h - 12, 12); fillStroke(ctx, col, 5);
  if (label) text(ctx, label, 0, 8, Math.min(44, w / label.length * 1.6), '#fff', INK, 6, 'Poppins', 700);
  ctx.restore();
}
// mini íconos: frasco, reloj, gente
function iconJar(ctx, x, y, s) { rrect(ctx, x - 45 * s, y - 50 * s, 90 * s, 100 * s, 22 * s); fillStroke(ctx, 'rgba(220,240,255,.9)', 6 * s); const c = ['#e0392f', '#f2b52a', '#3fa35b', '#2f63c9', '#7a4bc4']; for (let i = 0; i < 6; i++) { circle(ctx, x + [-20, 15, -5, 22, -22, 5][i] * s, y + [25, 28, 5, 0, -10, -22][i] * s, 13 * s); fillStroke(ctx, c[i % 5], 3 * s); } rrect(ctx, x - 38 * s, y - 66 * s, 76 * s, 20 * s, 6 * s); fillStroke(ctx, '#c84', 5 * s); }
function iconClock(ctx, x, y, s, t = 0) { circle(ctx, x, y, 55 * s); fillStroke(ctx, '#fff', 7 * s); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.cos(a) * 42 * s, y + Math.sin(a) * 42 * s, x + Math.cos(a) * 48 * s, y + Math.sin(a) * 48 * s, 4 * s); } const a1 = t * 2 - Math.PI / 2, a2 = t * .3 - Math.PI / 2; line(ctx, x, y, x + Math.cos(a1) * 38 * s, y + Math.sin(a1) * 38 * s, 6 * s); line(ctx, x, y, x + Math.cos(a2) * 25 * s, y + Math.sin(a2) * 25 * s, 8 * s); circle(ctx, x, y, 7 * s); ctx.fillStyle = INK; ctx.fill(); }
function iconPeople(ctx, x, y, s) { const cs = [PAL.blue, PAL.green, PAL.purple]; [[-45, 10, .8], [45, 10, .8], [0, 0, 1]].forEach(([dx, dy, k], i) => drawStick(ctx, { x: x + dx * s, y: y + 60 * s + dy * s, s: 120 * s * k, cols: cs[i], hat: 'none', shadow: false, face: { mouth: 'smile' } })); }
function qmark(ctx, x, y, s, a = 1) { if (s <= 0) return; ctx.save(); ctx.globalAlpha = a; text(ctx, '?', x, y, 120 * s, '#ffd23a', INK, 14 * s, 'Poppins', 700); ctx.restore(); }
// calle con dos kioscos enfrentados (vista frontal del de Rosa)
function streetBG(ctx, cam, t) {
  applyCam(ctx, cam, .1); drawSky(ctx, '#58b8f0', '#d8f0fb', -400, 1000);
  applyCam(ctx, cam, .15); drawCloud(ctx, 200 + t * 8, 260, 110, 2); drawCloud(ctx, 860 + t * 6, 180, 80, 4);
  applyCam(ctx, cam, .35); // edificios
  const R = rng(3); for (let x = -500; x < 1700; x += 230) { const h = 520 + R() * 380; rrect(ctx, x, 1000 - h, 210, h + 200, 6); fillStroke(ctx, ['#e8b4a0', '#a8c8e0', '#f0d890', '#c8b0e0'][Math.floor(R() * 4)], 5); for (let wy = 1000 - h + 40; wy < 900; wy += 110) for (let wx = x + 25; wx < x + 190; wx += 65) { rrect(ctx, wx, wy, 40, 60, 4); fillStroke(ctx, '#fdf6e0', 3); } }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a8a96'; ctx.fillRect(-800, 1180, 2700, 1400); ctx.fillStyle = '#b8b4c0'; ctx.fillRect(-800, 1140, 2700, 60);
  for (let x = -700; x < 1800; x += 260) { ctx.fillStyle = '#f2f0e8'; ctx.fillRect(x, 1560, 150, 22); }
}
function kioskFront(ctx, x, y, s, name, col, lit = 0, sign) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -330, -760, 660, 760, 10); fillStroke(ctx, '#efe6d6', 8);
  rrect(ctx, -360, -820, 720, 120, 16); fillStroke(ctx, col, 8); text(ctx, name, 0, -758, 78, '#fff', INK, 10, 'Poppins', 700);
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-360 + i * 80, -700); ctx.lineTo(-280 + i * 80, -700); ctx.lineTo(-320 + i * 80, -650); ctx.closePath(); fillStroke(ctx, i % 2 ? '#fff' : col, 5); }
  rrect(ctx, -260, -600, 520, 330, 12); fillStroke(ctx, lit ? '#ffe9a8' : '#3a3440', 8);
  if (lit) { ctx.fillStyle = 'rgba(255,220,120,.35)'; ctx.fillRect(-260, -600, 520, 330); }
  for (let gx = -200; gx < 260; gx += 65) line(ctx, gx, -600, gx, -270, 5, '#5a5560');
  rrect(ctx, -300, -280, 600, 40, 8); fillStroke(ctx, '#7a4a2a', 6);
  if (sign) { ctx.save(); ctx.translate(0, -140); ctx.rotate(-.03); rrect(ctx, -230, -80, 460, 160, 12); fillStroke(ctx, '#fff59a', 6); sign(ctx); ctx.restore(); }
  ctx.restore();
}
// caja del Kit
function kitBox(ctx, x, y, s, open = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -260, -300, 520, 300, 18); fillStroke(ctx, '#1f1a1e', 9);
  ctx.save(); rrect(ctx, -260, -300, 520, 300, 18); ctx.clip(); ctx.fillStyle = CL; ctx.fillRect(-260, -300, 520, 70); ctx.restore();
  text(ctx, 'KIT', 0, -200, 92, '#fff', null, 0, 'Poppins', 700); text(ctx, 'NEGOCIO EN MARCHA', 0, -105, 48, CL, null, 0, 'Poppins', 700);
  logo(ctx, 'claude', 0, -40, 54, CL);
  ctx.save(); ctx.translate(-270, -300); ctx.rotate(-open * 1.9); rrect(ctx, 0, -40, 540, 50, 14); fillStroke(ctx, CL, 9); ctx.restore();
  ctx.restore();
}
