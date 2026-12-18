// ██  SCENE: el kiosco de Doña Rosa, de nivel vacío a cola en la vereda, con Claude de copiloto.
// u (tiempo local): 0-2.8 cola de clientes · 2.8-6.3 nivel vacío · 6.3-9.7 aparece Claude · 9.7-16.8 Kit (promos, carteles, mensajes) · 16.8-19.7 cierre/CTA
const LOGO = __LOGOS__;
const S1 = 2.8, S2 = 6.3, S3 = 9.7, S4 = 16.8;
const stage = new Stage($('c')), scene = stage.scene, LAMPS = [];
mood({});
nightSky(scene);
const city = group(scene);
// calle: vereda delante del kiosco (z 0..3.2), calle (z 3.2..14)
for (const x of [-11, 4.5, 15]) streetLamp(city, LAMPS, x, 3.0, Math.PI / 2);
neon(city, LAMPS, 'KIOSCO', 0, 4.55, .35, 3.4, 1.0, 0xff8a3a, { face: 'z', range: 11, power: 1.5 });
neon(city, LAMPS, 'ABIERTO', 2.95, 2.6, .4, 1.3, .55, 0x39e6ff, { face: 'z', range: 6, power: 1.0 });
neon(city, LAMPS, 'FARMACIA', -9, 4.3, .4, 3.2, .9, 0x7dff6a, { face: 'z', range: 10 });
neon(city, LAMPS, 'PIZZA', 9.5, 5.2, .4, 1.1, 3.6, 0xff3d6e, { face: 'z', vertical: true, range: 10 });
const SH = { kiosco: shopTex('KIOSCO ROSA', 'glass', '#7a3848', '#ffd070', '#ffb45a'), shut: shopTex('', 'shutter', '#584a68', '#000000'), farm: shopTex('FARMACIA', 'glass', '#3c6a4a', '#c8ffe0', '#8dff7a'), pizza: shopTex('PIZZERIA', 'glass', '#7a3848', '#ffb45a', '#ff6a8a'), tv: shopTex('VIDEO', 'glass', '#3a3f70', '#b58cff', '#ffe24a') };
const WL = [wallTex('brick', '#7a4248', '#a89a98'), wallTex('panel', '#5a5c82', '#8c90ac'), wallTex('brick', '#8a6a52', '#c0a890')];
building(city, LAMPS, 0, -6, 7, 12, 10, WL[2], { s: [SH.kiosco] }, { faces: 'se' });
building(city, LAMPS, -8.5, -6, 10, 12, 16, WL[0], { s: [SH.farm, SH.shut] }, { faces: 'se' });
building(city, LAMPS, 9, -6, 11, 12, 13, WL[1], { s: [SH.pizza, SH.tv] }, { faces: 'sw' });
building(city, LAMPS, -22, -6, 16, 12, 20, WL[1], { s: [SH.shut, SH.tv] }, { faces: 'se' });
building(city, LAMPS, 23, -6, 16, 12, 18, WL[0], { s: [SH.farm, SH.shut] }, { faces: 'sw' });
const asphalt = tex(512, 512, (g) => { rect(g, 0, 0, 512, 512, '#5c5a72'); speckle(g, 0, 0, 512, 512, 14000, .30, .20, 2); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(20,16,34,${.1 + rnd() * .22})`; g.fillRect(rnd() * 480, rnd() * 480, 30 + rnd() * 110, 20 + rnd() * 80); } }, { aniso: 8 });
const paving = tex(256, 256, (g) => { rect(g, 0, 0, 256, 256, '#8a86a0'); speckle(g, 0, 0, 256, 256, 5000, .22, .16, 2); for (let i = 0; i < 4; i++) { rect(g, i * 64, 0, 3, 256, 'rgba(20,14,34,.7)'); rect(g, 0, i * 64, 256, 3, 'rgba(20,14,34,.7)'); } }, { aniso: 8 });
const flat = (b, x0, z0, x1, z1, y, s = 1.4) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], Math.ceil((x1 - x0) / s), Math.ceil((z1 - z0) / s));
stage.dry.push(flat(new Build(), -40, 3.2, 40, 30, 0).mesh(wetMat(stage, asphalt, { metres: 8, wet: .85 }), scene, { lamps: LAMPS, amb: .9 }));
stage.dry.push(flat(new Build(), -40, 0, 40, 3.2, .14).mesh(wetMat(stage, paving, { metres: 4, wet: .5 }), scene, { lamps: LAMPS, amb: .95 }));
{ const b = new Build().ink('#e8b83c'); for (let x = -38; x < 38; x += 4.4) flat(b, x, 8.5, x + 2.2, 8.7, .012, 2); const m = b.mesh(mat({ baked: true }), scene, { lamps: LAMPS }); stage.dry.push(m); }

// el mostrador del kiosco con golosinas
const candyT = tex(256, 96, (g) => { rect(g, 0, 0, 256, 96, '#c0392b'); shade(g, 0, 0, 256, 96, 'rgba(255,220,160,.25)', 'rgba(40,0,20,.5)'); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ffd23a', '#3fa35b', '#2f63c9', '#ff7ab0', '#fff'][i % 5]; g.fillRect(8 + (i % 13) * 19, 10 + (i > 12 ? 40 : 0), 13, 30); } words(g, 'GOLOSINAS', 128, 84, 16, '#fff2c0'); });
new Build().box(3.2, .12, .75, 0, 1.08, 1.0).mesh(mat({ map: CLOTH, tint: '#8a5a3a' }), scene);
new Build().box(3.1, 1.0, .65, 0, .55, 1.0).mesh(mat({ map: candyT }), scene);
// Doña Rosa
const rosa = person({ old: true, skin: '#f0bfa0', hair: '#f3eff6', style: 'bun', glasses: true, frames: '#8a1c4a', top: '#e0568c', topTex: KNIT, pearls: true, head: 1.5, build: 1.12, moods: ['calm', 'focus', 'smug', 'shock'] }, scene);
rosa.g.position.set(-.3, .14, .35);

// Claude: robot propio. Cuerpo crema, pantalla oscura con ojos naranja, chispa en el pecho y en la antena
const sparkPath = new Path2D(LOGO.claude), waPath = new Path2D(LOGO.whatsapp);
const faceT = (k) => tex(128, 96, (g) => { rect(g, 0, 0, 128, 96, '#1c1418'); g.fillStyle = '#ffb48a'; g.shadowColor = '#ff8a50'; g.shadowBlur = 12; if (k === 'happy') { g.lineWidth = 8; g.strokeStyle = '#ffb48a'; g.lineCap = 'round'; for (const x of [40, 88]) { g.beginPath(); g.arc(x, 48, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.beginPath(); g.arc(64, 54, 16, .4, Math.PI - .4); g.stroke(); } else { for (const x of [40, 88]) { g.beginPath(); g.ellipse(x, 42, 10, 13, 0, 0, 6.3); g.fill(); } g.lineWidth = 6; g.strokeStyle = '#ffb48a'; g.lineCap = 'round'; g.beginPath(); g.arc(64, 54, 14, .5, Math.PI - .5); g.stroke(); } }, { mip: false });
const chestT = tex(128, 128, (g) => { rect(g, 0, 0, 128, 128, '#f6efe2'); shade(g, 0, 0, 128, 128, 'rgba(255,255,255,.2)', 'rgba(80,40,30,.25)'); g.save(); g.translate(34, 34); g.scale(60 / 24, 60 / 24); g.fillStyle = '#d97757'; g.fill(sparkPath); g.restore(); });
const claude = group(scene), cbody = group(claude);
new Build().box(.52, .56, .34, 0, .95, 0).mesh(mat({ map: chestT, env: .15 }), cbody, { crease: 40 });
const chead = group(cbody, 0, 1.5, 0);
new Build().ink('#f6efe2').box(.62, .48, .4, 0, 0, 0).mesh(mat({ env: .2 }), chead, { crease: 40 });
const faceMats = { dot: mat({ map: faceT('dot'), unlit: true, glow: 1 }), happy: mat({ map: faceT('happy'), unlit: true, glow: 1 }) }, screen = new Build().quad([-.25, -.18, .205], [.25, -.18, .205], [.25, .18, .205], [-.25, .18, .205]).mesh(faceMats.dot, chead);
new Build().ink('#3a2a2a').beam([0, .24, 0], [0, .45, 0], .03).mesh(mat({}), chead); const ant = new Build().ink('#d97757').at(0, .5, 0).ball(.07, .07, .07, 8, 6).mesh(mat({ glow: 1.2, unlit: true }), chead);
new Build().ink('#3a2a2a').beam([-.13, .67, 0], [-.15, 0, 0], .07).beam([.13, .67, 0], [.15, 0, 0], .07).ink('#d97757').box(.16, .08, .24, -.15, .04, .04).box(.16, .08, .24, .15, .04, .04).mesh(mat({}), cbody);
const carmL = group(cbody, .3, 1.15, 0), carmR = group(cbody, -.3, 1.15, 0);
for (const a of [carmL, carmR]) new Build().ink('#3a2a2a').beam([0, 0, 0], [0, -.42, 0], .06).ink('#d97757').at(0, -.46, 0).ball(.07, .07, .07, 8, 5).mesh(mat({}), a);
claude.position.set(1.2, .14, .45);

// el Kit sobre el mostrador
const kitT = tex(256, 160, (g) => { rect(g, 0, 0, 256, 160, '#1f1a1e'); rect(g, 0, 0, 256, 38, '#d97757'); words(g, 'KIT', 128, 76, 46, '#fff'); words(g, 'NEGOCIO EN MARCHA', 128, 118, 19, '#ff9a6a'); g.save(); g.translate(116, 132); g.scale(1, 1); g.fillStyle = '#d97757'; g.scale(22 / 24, 22 / 24); g.fill(sparkPath); g.restore(); });
const kit = group(scene, -1.0, 1.14, 1.05); new Build().box(.9, .55, .5, 0, .275, 0).mesh(mat({ map: kitT, glow: .5 }), kit); const kitLid = group(kit, 0, .55, -.25); new Build().ink('#d97757').box(.94, .08, .54, 0, .04, .25).mesh(mat({ glow: .4 }), kitLid);

// carteles que aparecen en la vidriera y el mensaje holográfico
const posterT = (a, b, bg, fg) => tex(256, 320, (g) => { rect(g, 0, 0, 256, 320, bg); g.strokeStyle = '#1a1018'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 310); words(g, a, 128, 120, 84, fg, { max: 220 }); words(g, b, 128, 220, 30, '#1a1018', { max: 220 }); });
const posters = [[posterT('2x1', 'ALFAJORES', '#fff59a', '#d8312b'), -1.2], [posterT('COMBO', 'GASEOSA + ALFAJOR', '#ff7ab0', '#fff'), 1.2]].map(([t, x]) => { const g = group(scene, x, 2.6, .1); new Build().quad([-.42, -.52, 0], [.42, -.52, 0], [.42, .52, 0], [-.42, .52, 0]).mesh(mat({ map: t, glow: .9, unlit: true }), g); return g; });
const holoT = tex(512, 200, (g) => { g.fillStyle = 'rgba(220,248,198,.95)'; g.beginPath(); g.roundRect(10, 10, 492, 180, 40); g.fill(); g.fillStyle = '#25d366'; g.beginPath(); g.arc(90, 100, 62, 0, 6.3); g.fill(); g.save(); g.translate(50, 60); g.scale(80 / 24, 80 / 24); g.fillStyle = '#fff'; g.fill(waPath); g.restore(); words(g, '¡HOY 2x1!', 320, 78, 54, '#1a1018', { max: 330 }); words(g, 'hasta las 13 hs', 320, 140, 32, '#2a3a2a', { max: 330 }); }, { mip: false });
const holo = group(scene, 1.45, 2.75, .9); new Build().quad([-.85, -.33, 0], [.85, -.33, 0], [.85, .33, 0], [-.85, .33, 0]).mesh(mat({ map: holoT, unlit: true, glow: 1, alpha: 'blend' }), holo);

// la cola de clientes
const crowd = [...Array(11)].map((_, i) => { const p = person({ top: ['#c0a050', '#4a8a9a', '#b04a5a', '#7a5ab0', '#4a6ab0', '#3a8a5a'][i % 6], hair: ['#2a1c18', '#6a4a2a', '#181420', '#a0703a'][i % 4], skin: ['#e6b08c', '#8a5a40', '#c88a64', '#f0c8a8'][i % 4], style: i % 3 === 0 ? 'cap' : 'short', cap: '#2a4dc8', pants: ['#2a3050', '#4a4038'][i % 2], moods: ['calm', 'shock', 'smug'] }, scene); return { p, i, qx: 1.6 + i * .95, qz: 2.0 + (i % 2) * .25 }; });

const air = new Sprites(1400, scene);
const rain = [...Array(500)].map((_, i) => [hash(i, 1) * 24 - 12, hash(i, 2) * 9, hash(i, 3) * 10 - 1]);
const burst = [...Array(160)].map((_, i) => ({ a: hash(i, 7) * 6.28, b: hash(i, 8) * 3.14 - 1.57, v: 1 + hash(i, 9) * 3 }));

// HUD propio: checklist de misión
const chk = document.createElement('div'); chk.className = 'serif'; chk.style.cssText = 'position:absolute;left:600px;top:1060px;font-size:44px;line-height:1.35;white-space:pre;'; $('hud').appendChild(chk);
const lvl = document.createElement('div'); lvl.className = 'serif'; lvl.style.cssText = 'position:absolute;left:70px;top:268px;font-size:56px;color:#fff;'; $('hud').appendChild(lvl);
const starEls = makeStars($('stars'), 5); let curT = '', curP = '';
const ROADS = [[-90, 6, 90, 6, 10], [0, -60, 0, 2, 4], [-30, -60, -30, 60, 7], [30, -60, 30, 60, 7]];

function seg(u) { return u < S1 ? 0 : u < S2 ? 1 : u < S3 ? 2 : u < S4 ? 3 : 4; }
const softU = (u) => u;
function pose(u) {
  const s = seg(u), busy = s === 0 || s === 4;
  lampsNear(LAMPS, 0, 2);
  // gente: en la cola (llegando corriendo al principio del 0), ausente en 1-3 salvo que vuelvan al final de 3
  crowd.forEach(({ p, i, qx, qz }) => { let vis = busy || (s === 3 && u > S4 - 1.6); p.g.visible = vis; if (!vis) return;
    const t0 = s === 0 ? 0 : s === 3 ? S4 - 1.6 : S4, arrive = t0 + .25 + i * .12, k = smooth(arrive - .9, arrive, u), run = u < arrive;
    p.g.position.set(lerp(qx + 9 + i * .4, qx, k), .14, qz); p.g.rotation.y = run ? -Math.PI / 2 : -Math.PI * .85 - .15 * Math.sin(i);
    if (run) POSE.walk(p, u, i, 1.6); else if (s === 4) POSE.cheer(p, u, i); else POSE.idle(p, u, i); p.setMood(s === 4 ? 'smug' : run ? 'shock' : 'calm'); });
  // Rosa
  rosa.setMood(s === 1 ? 'calm' : s === 2 && u < S2 + 2.4 ? 'shock' : s === 3 ? 'focus' : 'smug');
  if (s === 4 || (s === 0 && u > 1.6)) POSE.cheer(rosa, u, 2); else POSE.idle(rosa, u, 1);
  if (s === 1) { rosa.head.rotation.set(.25, 0, .15 * Math.sin(u * .8)); rosa.torso.rotation.set(.12, 0, 0); }
  if (s === 2) rosa.head.rotation.set(-.05, kf(u, [[S2 + .8, 0], [S2 + 1.6, -.7], [S3, -.6]]), 0);
  // Claude: aparece en el 2 (escala + destello), se queda hasta el final
  const cIn = smooth(S2 + 1.6, S2 + 2.4, u), on = u > S2 + 1.6;
  claude.visible = on; const sc = Math.max(.001, cIn) * (1 + .18 * ring(u, S2 + 2.4, 12, 5)); claude.scale.setScalar(sc);
  claude.position.y = .14 + .08 * Math.sin(u * 2.4) + (1 - cIn) * .8; claude.rotation.y = -.35 + .1 * Math.sin(u * .9) + (s === 4 ? .3 : 0);
  chead.rotation.set(.05 * Math.sin(u * 1.7), .2 * Math.sin(u * 1.1), 0); screen.material = s >= 3 && Math.sin(u * 3) > -.6 ? faceMats.happy : faceMats.dot;
  const wave = s === 4 ? 1 : 0; carmL.rotation.z = .25 + wave * (2.2 + .4 * Math.sin(u * 10)) + (s === 3 ? .9 + .3 * Math.sin(u * 6) : 0); carmR.rotation.z = -.25 - (s === 3 ? 1.1 + .3 * Math.sin(u * 6 + 1) : 0) - wave * .2;
  // Kit, carteles, holograma
  const kIn = smooth(S3 + .1, S3 + .6, u) * (s >= 3 ? 1 : 0); kit.visible = kIn > 0; kit.scale.setScalar(Math.max(.001, kIn) * (1 + .2 * ring(u, S3 + .6, 14, 5))); kitLid.rotation.x = -1.9 * smooth(S3 + 1.0, S3 + 1.4, u);
  posters.forEach((g, i) => { const t0 = [S3 + 2.6, S3 + 3.4][i], k = smooth(t0, t0 + .25, u) * (s >= 3 ? 1 : 0); g.visible = k > 0; g.scale.setScalar(Math.max(.001, k) * (1 + .25 * ring(u, t0 + .25, 14, 6))); g.rotation.z = (i ? .06 : -.06); });
  const hIn = smooth(S3 + 4.4, S3 + 4.8, u) * (s >= 3 ? 1 : 0); holo.visible = hIn > 0; holo.scale.set(Math.max(.001, hIn), Math.max(.001, hIn) * (1 + .05 * Math.sin(u * 9)), 1); holo.position.y = 2.75 + .05 * Math.sin(u * 2);
  // luces dinámicas: destello naranja de Claude, luz del holograma
  const fl = u > S2 + 1.6 && u < S2 + 2.9 ? Math.exp(-(u - S2 - 1.7) * 3) * 3 : .35 * (on ? 1 : 0); flashLight(0, 1.2, 1.6, 1.0, 6, 1.0 * fl + .2, .45 * fl + .1, .25 * fl); flashLight(1, 1.45, 2.7, 1.2, 4, .2 * hIn, .6 * hIn, .3 * hIn); for (let i = 2; i < 6; i++) flashLight(i, 0, -50, 0, .1, 0, 0, 0);
  // sprites
  air.begin(); lampGlow(LAMPS, air);
  if (s === 1) for (const [x, y, z] of rain) { const yy = mod(y - u * 9, 9); air.put(2, x, yy, z + 1, .02, .7, .75, 1, .35, { vel: [0, -.5, 0] }); }
  if (u > S2 + 1.5 && u < S2 + 3.1) { const a = u - S2 - 1.6; for (const b of burst) { const r = Math.max(0, a) * b.v; air.put(1, 1.2 + Math.cos(b.a) * Math.cos(b.b) * r, 1.3 + Math.sin(b.b) * r, .45 + Math.sin(b.a) * Math.cos(b.b) * r * .5, .06, 1, .6, .3, Math.max(0, 1 - a * .8), { add: 1 }); } air.put(1, 1.2, 1.3, .5, 3 * Math.exp(-Math.abs(a) * 2), 1, .55, .3, .9, { add: 1 }); }
  if (on) { cbody.getWorldPosition(_v); air.put(1, _v.x, _v.y + 2.0 * sc, _v.z, .7, 1, .5, .25, .6, { add: 1 }); }
  if (kIn > 0 && u < S3 + 2.2) for (let i = 0; i < 40; i++) { const a = u - S3 - 1.1, h = hash(i, 4); if (a < 0) break; air.put(1, -1.0 + (h - .5) * a * 2, 1.7 + a * (1 + hash(i, 5) * 2), 1.05 + (hash(i, 6) - .5) * a, .05, 1, .7, .3, Math.max(0, 1 - a), { add: 1 }); }
  air.end();
  // cámara
  const C = stage.cam; let px, py, pz, lx, ly, lz, fov = 46;
  if (s === 0) { px = lerp(7.5, 3.2, smooth(0, S1, u)); py = 1.25; pz = lerp(7.5, 6.0, smooth(0, S1, u)); lx = .5; ly = 1.7; lz = 1; }
  else if (s === 1) { const k = smooth(S1, S2, u); px = lerp(0, .3, k); py = lerp(3.0, 2.2, k); pz = lerp(10.5, 6.8, k); lx = 0; ly = 1.9; lz = 0; }
  else if (s === 2) { const k = smooth(S2, S3, u); px = lerp(3.4, 2.4, k); py = 1.7; pz = lerp(4.2, 3.6, k); lx = .5; ly = 1.65; lz = .6; fov = 44; }
  else if (s === 3) { const k = smooth(S3, S4, u); px = kf(u, [[S3, -1.0], [S3 + 2.2, 0], [S3 + 3.8, 0], [S3 + 4.6, 1.2], [S3 + 5.8, 1.0], [S4, .6]]); py = kf(u, [[S3, 1.9], [S3 + 2.2, 2.1], [S3 + 4.6, 2.4], [S4, 1.9]]); pz = kf(u, [[S3, 3.8], [S3 + 2.2, 6.6], [S3 + 3.8, 6.6], [S3 + 4.6, 4.9], [S3 + 5.8, 5.2], [S4, 7.6]]); lx = kf(u, [[S3, .4], [S3 + 2.2, 0], [S3 + 3.8, 0], [S3 + 4.6, 1.3], [S3 + 5.8, 1.0], [S4, .6]]); ly = kf(u, [[S3, 1.4], [S3 + 2.2, 2.0], [S3 + 3.8, 2.0], [S3 + 4.6, 2.6], [S4, 1.9]]); lz = kf(u, [[S3, .8], [S3 + 2.2, 0], [S3 + 4.6, .8], [S4, 0]]); fov = 48; }
  else { const k = smooth(S4, S4 + 2.9, u); px = lerp(2.0, 3.6, k); py = 1.5; pz = lerp(8.5, 9.6, k); lx = 2.2; ly = 2.0; lz = 0; fov = 50; }
  C.position.set(px + .02 * wob(u, 53, 71, 97), py + .02 * wob(u, 61, 83, 101), pz); C.up.set(0, 1, 0); C.lookAt(lx, ly, lz); C.rotateZ(.012 * Math.sin(u * 1.3)); C.fov = fov; C.updateProjectionMatrix();
}
function hud(u) {
  const s = seg(u);
  const nStars = s === 0 || s === 4 ? 5 : s === 1 ? 0 : s === 2 ? (u > S2 + 2.45 ? 1 : 0) : (u > S3 + 2.6) + (u > S3 + 3.4) + (u > S3 + 4.4) + (u > S4 - 1.6) * 2;
  starEls.forEach(({ g, s: el }, i) => { const on = i < nStars; el.style.opacity = on ? 1 : .22; el.setAttribute('fill', on ? '#ffd034' : '#3a3450'); g.setAttribute('transform', 'scale(1)'); });
  const blips = s === 0 || s === 4 ? crowd.map(({ p }) => ({ x: p.g.position.x * 3, z: p.g.position.z * 3, c: '#ffe23e', r: 9 })) : s >= 3 && u > S4 - 1.6 ? crowd.map(({ p }) => ({ x: p.g.position.x * 3, z: p.g.position.z * 3, c: '#ffe23e', r: 9 })) : [];
  if (s >= 2 && u > S2 + 1.2) blips.push({ x: 4, z: 1, c: '#ff8a50', r: 13 });
  drawRadar($('radar'), { me: { x: 0, z: 0, yaw: Math.PI }, roads: ROADS, metres: 40, blips });
  lvl.textContent = s === 1 ? 'NIVEL 1 · clientes: 0' : ''; lvl.style.color = '#cfd2ff';
  // títulos
  const T = s === 1 ? ['NIVEL VACÍO', 'ni un cliente', S1 + .4] : s === 2 ? ['NUEVO COPILOTO', 'Claude', S2 + 2.45] : s === 4 ? ['COMENTÁ KIT', 'y desbloqueá el tuyo', S4 + .2] : null;
  const Te = $('title'), Se = $('sub');
  if (T) { if (curT !== T[0]) { makeTitle(Te, T[0]); curT = T[0]; } Se.textContent = T[1]; fitText(Se, 900); const b = u - T[2]; Te.style.visibility = b >= 0 ? 'visible' : 'hidden'; const k = b < .20 ? lerp(2.1, .95, EASE.in(clamp(b / .14))) : 1 + .05 * Math.exp(-(b - .2) * 9) * Math.cos((b - .2) * 24); Te.style.transform = `scale(${k.toFixed(4)})`; Te.style.opacity = clamp(b / .08); const d = b - .08; Se.style.visibility = d >= 0 ? 'visible' : 'hidden'; Se.style.opacity = clamp(d / .1); }
  else { Te.style.visibility = 'hidden'; Se.style.visibility = 'hidden'; }
  // checklist de misión
  if (s === 3) { const it = [['MISIÓN: VENDER MÁS', S3 + .3], ['☐ promos', S3 + .6], ['☐ carteles', S3 + .6], ['☐ mensajes', S3 + .6]], done = [0, S3 + 2.6, S3 + 3.4, S3 + 4.4]; chk.style.visibility = u > S3 + .3 ? 'visible' : 'hidden'; chk.innerHTML = it.map(([l], i) => i && u > done[i] ? `<span style="color:#8dff7a">✔ ${l.slice(2)}</span>` : i === 0 ? `<span style="color:#fff">${l}</span>` : l).join('\n') + (u > S3 + 5.3 ? `\n<span style="color:#fff">⏱ 1:00</span>` : ''); }
  else chk.style.visibility = 'hidden';
  // botón
  const pr = $('prompt'); if (s === 4) { if (curP !== 'cta') { makePrompt(pr, 'Tocá ✕ y comentá KIT'); fitText(pr, 578); curP = 'cta'; } pr.style.visibility = 'visible'; pr.style.opacity = mod(u * 2, 1) < .7 ? 1 : .35; } else if (s === 3 && u > S4 - 1.6) { if (curP !== 'ok') { makePrompt(pr, 'Tocá ✕ para abrir'); curP = 'ok'; } pr.style.visibility = 'visible'; pr.style.opacity = 1; } else pr.style.visibility = 'hidden';
  // filtro de "nivel vacío"
  $('c').style.filter = s === 1 ? 'saturate(.35) brightness(.72) contrast(1.05)' : 'none';
}
function renderAt(t) { const u = t + (SPEC.u0 || 0); stage.render(u, pose, { ghost: .2, back: 1 / 45 }); hud(u); }
