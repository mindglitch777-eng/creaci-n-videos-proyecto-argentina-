// ██  SCENE g02 "EL GOLPE": un pibe + Claude le roban los clientes a la competencia mientras vos dormís.
// Tramos (t global): A 0 gancho · B 4.45 pibe · C 7.9 paso1 radar · D 11.7 paso2 mensajes · E 15.0 paso3 venta · F 19.2 bando · G 22.4 kit · H 27.7 CTA
const LOGO = __LOGOS__;
const TA = 0, TB = 4.45, TC = 7.9, TD = 11.7, TE = 15.0, TF = 19.2, TG = 22.4, TH = 27.7;
const stage = new Stage($('c')), scene = stage.scene, LAMPS = [];
mood({});
nightSky(scene);
const city = group(scene);
for (const x of [-14, -2, 10, 22]) streetLamp(city, LAMPS, x, 3.0, Math.PI / 2);
const SH = { tu: shopTex('TU NEGOCIO', 'shutter', '#584a68', '#000000'), ag: shopTex('AGENCIA', 'glass', '#3a3f70', '#b58cff', '#ffe24a'), es: shopTex('ESTUDIO', 'glass', '#3c6a4a', '#c8ffe0', '#8dff7a'), co: shopTex('CONSULTORA', 'glass', '#7a3848', '#ffb45a', '#ff6a8a'), shut: shopTex('', 'shutter', '#584a68', '#000000') };
const WL = [wallTex('brick', '#7a4248', '#a89a98'), wallTex('panel', '#5a5c82', '#8c90ac'), wallTex('brick', '#8a6a52', '#c0a890')];
// x, ancho, alto, textura de pared, local
const BL = [[-10, 8, 11, 2, SH.tu], [-1, 8, 15, 0, SH.ag], [8.5, 9, 12, 1, SH.es], [18.5, 9, 17, 0, SH.co], [-20, 10, 19, 1, SH.shut], [28.5, 10, 14, 2, SH.shut]];
for (const [x, w, h, wl, sh] of BL) building(city, LAMPS, x, -6, w, 12, h, WL[wl], { s: [sh] }, { faces: 'se' });
neon(city, LAMPS, 'TU NEGOCIO', -10, 4.6, .35, 3.6, .8, 0x6a6a90, { face: 'z', range: 4, power: .25 });
const RIV = [['AGENCIA', -1, 0xb58cff], ['ESTUDIO', 8.5, 0x7dff6a], ['CONSULTORA', 18.5, 0xff6a8a]];
for (const [n, x, c] of RIV) neon(city, LAMPS, n, x, 4.6, .35, 3.6, .9, c, { face: 'z', range: 9, power: 1.2 });
neon(city, LAMPS, 'COMUNIDAD', 3.8, 8.2, .35, 4.6, 1.2, 0xff8a3a, { face: 'z', range: 14, power: 0 });
const asphalt = tex(512, 512, (g) => { rect(g, 0, 0, 512, 512, '#5c5a72'); speckle(g, 0, 0, 512, 512, 14000, .30, .20, 2); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(20,16,34,${.1 + rnd() * .22})`; g.fillRect(rnd() * 480, rnd() * 480, 30 + rnd() * 110, 20 + rnd() * 80); } }, { aniso: 8 });
const paving = tex(256, 256, (g) => { rect(g, 0, 0, 256, 256, '#8a86a0'); speckle(g, 0, 0, 256, 256, 5000, .22, .16, 2); for (let i = 0; i < 4; i++) { rect(g, i * 64, 0, 3, 256, 'rgba(20,14,34,.7)'); rect(g, 0, i * 64, 256, 3, 'rgba(20,14,34,.7)'); } }, { aniso: 8 });
const flat = (b, x0, z0, x1, z1, y, s = 1.4) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], Math.ceil((x1 - x0) / s), Math.ceil((z1 - z0) / s));
stage.dry.push(flat(new Build(), -50, 3.2, 50, 30, 0).mesh(wetMat(stage, asphalt, { metres: 8, wet: .9 }), scene, { lamps: LAMPS, amb: .9 }));
stage.dry.push(flat(new Build(), -50, 0, 50, 3.2, .14).mesh(wetMat(stage, paving, { metres: 4, wet: .55 }), scene, { lamps: LAMPS, amb: .95 }));
{ const b = new Build().ink('#e8b83c'); for (let x = -48; x < 48; x += 4.4) flat(b, x, 8.5, x + 2.2, 8.7, .012, 2); stage.dry.push(b.mesh(mat({ baked: true }), scene, { lamps: LAMPS })); }

// ventanas que se prenden (clientes que reciben el mensaje)
const winT = tex(64, 80, (g) => { rect(g, 0, 0, 64, 80, '#ffd070'); shade(g, 0, 0, 64, 80, 'rgba(255,250,220,.5)', 'rgba(255,120,40,.4)'); rect(g, 30, 0, 4, 80, '#3a2a30'); rect(g, 0, 38, 64, 4, '#3a2a30'); });
const WINS = []; { let k = 0; for (const [x, w, h] of BL.slice(1, 4)) for (let fy = 5.6; fy < h - 1; fy += 2.1) for (let fx = x - w / 2 + 1.2; fx < x + w / 2 - .8; fx += 1.7) { const m = new Build().quad([-.42, -.55, 0], [.42, -.55, 0], [.42, .55, 0], [-.42, .55, 0]).mesh(mat({ map: winT, unlit: true, glow: 1.1 }), scene); m.position.set(fx, fy, .06); m.visible = false; WINS.push({ m, x: fx, y: fy, k: hash(k++, 11) }); } }

// estrellas doradas = clientes
const starB = new Build().ink('#ffd23a'); { const P = (i) => { const r = i % 2 ? .16 : .4, a = Math.PI / 2 + i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }; for (let i = 0; i < 10; i++) starB.tri([0, 0, .04], P(i), P(i + 1)).tri([0, 0, -.04], P(i + 1), P(i)); }
const starM = mat({ tint: '#ffd23a', unlit: true, glow: 1.4 });
const STARS = [...Array(30)].map((_, i) => { const m = starB.mesh(starM, scene); m.visible = false; return m; });

// el auto del pibe
const ride = car({ paint: '#1f1a1e', plate: 'CLAUDE', shine: .95, seats: '#d97757', lights: 1 }, scene);
const kidCar = person({ skin: '#c88a64', hair: '#181420', style: 'short', top: '#e0392f', pants: '#2a3050', seated: true, lift: .36, head: 1.6, moods: ['smug', 'focus'] }, ride.seat.L); kidCar.g.position.set(0, -.92, .30); kidCar.g.scale.setScalar(.94);
const kid = person({ skin: '#c88a64', hair: '#181420', style: 'short', top: '#e0392f', pants: '#2a3050', head: 1.45, build: 1.0, moods: ['smug', 'focus', 'calm', 'shock'] }, scene);
const phoneT = tex(64, 112, (g) => { rect(g, 0, 0, 64, 112, '#111'); rect(g, 4, 6, 56, 100, '#d97757'); g.save(); g.translate(14, 36); g.scale(36 / 24, 36 / 24); g.fillStyle = '#fff'; g.fill(new Path2D(LOGO.claude)); g.restore(); }, { mip: false });
const phone = new Build().quad([-.07, -.12, 0], [.07, -.12, 0], [.07, .12, 0], [-.07, .12, 0]).mesh(mat({ map: phoneT, unlit: true, glow: 1.3 }), scene);
// vos, en pijama
const pijT = tex(64, 64, (g) => { rect(g, 0, 0, 64, 64, '#8fb8e8'); for (let y = 0; y < 64; y += 16) rect(g, 0, y, 64, 7, '#e8f0ff'); });
const vos = person({ skin: '#f0c8a8', hair: '#6a4a2a', style: 'short', top: '#8fb8e8', topTex: pijT, pants: '#8fb8e8', head: 1.45, moods: ['calm', 'shock', 'focus', 'smug'] }, scene);
vos.g.position.set(-10, .14, 1.4);
const zzT = tex(128, 128, (g) => { words(g, 'Z', 64, 70, 100, '#cfd2ff'); }, { mip: false });
const zz = [0, 1, 2].map(() => new Build().quad([-.3, -.3, 0], [.3, -.3, 0], [.3, .3, 0], [-.3, .3, 0]).mesh(mat({ map: zzT, unlit: true, glow: 1, alpha: 'blend' }), scene));
const qT = tex(512, 160, (g) => { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect(8, 8, 496, 144, 40); g.fill(); words(g, '¿qué publico hoy?', 256, 84, 52, '#1a1018', { max: 460 }); }, { mip: false });
const qb = new Build().quad([-1, -.31, 0], [1, -.31, 0], [1, .31, 0], [-1, .31, 0]).mesh(mat({ map: qT, unlit: true, glow: 1, alpha: 'blend' }), scene);

// Claude: robot propio (cuerpo crema, pantalla oscura, chispa)
const sparkPath = new Path2D(LOGO.claude);
const faceT = (k) => tex(128, 96, (g) => { rect(g, 0, 0, 128, 96, '#1c1418'); g.fillStyle = '#ffb48a'; g.strokeStyle = '#ffb48a'; g.shadowColor = '#ff8a50'; g.shadowBlur = 12; g.lineCap = 'round'; g.lineWidth = 8;
  if (k === 'happy') { for (const x of [40, 88]) { g.beginPath(); g.arc(x, 48, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.beginPath(); g.arc(64, 54, 16, .4, Math.PI - .4); g.stroke(); }
  else if (k === 'scan') { g.fillStyle = '#ff3a3a'; g.shadowColor = '#ff2020'; g.fillRect(16, 36, 96, 16); }
  else if (k === 'smug') { for (const x of [40, 88]) { g.beginPath(); g.moveTo(x - 13, 44); g.lineTo(x + 13, 44); g.stroke(); } g.beginPath(); g.moveTo(48, 66); g.quadraticCurveTo(74, 74, 88, 58); g.stroke(); }
  else { for (const x of [40, 88]) { g.beginPath(); g.ellipse(x, 42, 10, 13, 0, 0, 6.3); g.fill(); } g.lineWidth = 6; g.beginPath(); g.arc(64, 54, 14, .5, Math.PI - .5); g.stroke(); } }, { mip: false });
const chestT = tex(128, 128, (g) => { rect(g, 0, 0, 128, 128, '#f6efe2'); shade(g, 0, 0, 128, 128, 'rgba(255,255,255,.2)', 'rgba(80,40,30,.25)'); g.save(); g.translate(34, 34); g.scale(60 / 24, 60 / 24); g.fillStyle = '#d97757'; g.fill(sparkPath); g.restore(); });
const claude = group(scene), cbody = group(claude);
new Build().box(.52, .56, .34, 0, .95, 0).mesh(mat({ map: chestT, env: .15 }), cbody, { crease: 40 });
const chead = group(cbody, 0, 1.5, 0);
new Build().ink('#f6efe2').box(.62, .48, .4, 0, 0, 0).mesh(mat({ env: .2 }), chead, { crease: 40 });
const FM = Object.fromEntries(['dot', 'happy', 'scan', 'smug'].map((k) => [k, mat({ map: faceT(k), unlit: true, glow: 1 })])), screen = new Build().quad([-.25, -.18, .205], [.25, -.18, .205], [.25, .18, .205], [-.25, .18, .205]).mesh(FM.dot, chead);
new Build().ink('#3a2a2a').beam([0, .24, 0], [0, .45, 0], .03).mesh(mat({}), chead); new Build().ink('#d97757').at(0, .5, 0).ball(.07, .07, .07, 8, 6).mesh(mat({ glow: 1.2, unlit: true }), chead);
new Build().ink('#3a2a2a').beam([-.13, .67, 0], [-.15, 0, 0], .07).beam([.13, .67, 0], [.15, 0, 0], .07).ink('#d97757').box(.16, .08, .24, -.15, .04, .04).box(.16, .08, .24, .15, .04, .04).mesh(mat({}), cbody);
const carmL = group(cbody, .3, 1.15, 0), carmR = group(cbody, -.3, 1.15, 0);
for (const a of [carmL, carmR]) new Build().ink('#3a2a2a').beam([0, 0, 0], [0, -.42, 0], .06).ink('#d97757').at(0, -.46, 0).ball(.07, .07, .07, 8, 5).mesh(mat({}), a);

// mira roja sobre cada competidor
const tgtT = tex(128, 128, (g) => { g.strokeStyle = '#ff2a2a'; g.shadowColor = '#ff0000'; g.shadowBlur = 10; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 44, 0, 6.3); g.stroke(); for (const [a, b, c, d] of [[64, 4, 64, 34], [64, 94, 64, 124], [4, 64, 34, 64], [94, 64, 124, 64]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } }, { mip: false });
const TGT = RIV.map(([, x]) => { const m = new Build().quad([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]).mesh(mat({ map: tgtT, unlit: true, glow: 1.2, alpha: 'blend' }), scene); m.position.set(x, 6.6, .5); m.visible = false; return m; });
// burbujas de chat que vuelan a las ventanas
const chatT = tex(256, 128, (g) => { g.fillStyle = 'rgba(220,248,198,.97)'; g.beginPath(); g.roundRect(6, 6, 244, 96, 30); g.fill(); g.beginPath(); g.moveTo(40, 100); g.lineTo(30, 126); g.lineTo(70, 100); g.fill(); words(g, '¡Hola!', 128, 56, 40, '#1a1018', { max: 220 }); }, { mip: false });
const CHATS = [...Array(14)].map(() => { const m = new Build().quad([-.5, -.25, 0], [.5, -.25, 0], [.5, .25, 0], [-.5, .25, 0]).mesh(mat({ map: chatT, unlit: true, glow: 1, alpha: 'blend' }), scene); m.visible = false; return m; });
// el Kit
const kitT = tex(256, 160, (g) => { rect(g, 0, 0, 256, 160, '#1f1a1e'); rect(g, 0, 0, 256, 38, '#d97757'); words(g, 'KIT', 128, 76, 46, '#fff'); words(g, 'NEGOCIO EN MARCHA', 128, 118, 19, '#ff9a6a'); g.save(); g.translate(117, 132); g.scale(22 / 24, 22 / 24); g.fillStyle = '#d97757'; g.fill(sparkPath); g.restore(); });
const kit = group(scene); new Build().box(1.8, 1.1, 1.0, 0, .55, 0).mesh(mat({ map: kitT, glow: .55 }), kit); const kitLid = group(kit, 0, 1.1, -.5); new Build().ink('#d97757').box(1.88, .14, 1.08, 0, .07, .5).mesh(mat({ glow: .4 }), kitLid);
// la banda de la comunidad (aparece en G-H)
const crew = [...Array(8)].map((_, i) => ({ p: person({ top: ['#c0a050', '#4a8a9a', '#b04a5a', '#7a5ab0', '#4a6ab0', '#3a8a5a'][i % 6], hair: ['#2a1c18', '#6a4a2a', '#181420', '#a0703a'][i % 4], skin: ['#e6b08c', '#8a5a40', '#c88a64', '#f0c8a8'][i % 4], style: i % 3 === 0 ? 'cap' : 'short', cap: '#d97757', pants: ['#2a3050', '#4a4038'][i % 2], moods: ['smug', 'shock'] }, scene), i }));

const air = new Sprites(1600, scene);
const rain = [...Array(520)].map((_, i) => [hash(i, 1) * 30 - 15, hash(i, 2) * 9, hash(i, 3) * 10 - 1]);
const burst = [...Array(160)].map((_, i) => ({ a: hash(i, 7) * 6.28, b: hash(i, 8) * 3.14 - 1.57, v: 1 + hash(i, 9) * 3 }));

// HUD propio
const chk = document.createElement('div'); chk.className = 'serif'; chk.style.cssText = 'position:absolute;left:560px;top:1010px;font-size:54px;line-height:1.35;white-space:pre;text-shadow:0 4px 0 #12081e,0 0 6px #12081e;'; $('hud').appendChild(chk);
const tag = document.createElement('div'); tag.className = 'serif'; tag.style.cssText = 'position:absolute;left:70px;top:268px;font-size:52px;color:#cfd2ff;text-shadow:0 4px 0 #12081e;'; $('hud').appendChild(tag);
const pickEl = document.createElement('div'); pickEl.className = 'serif'; pickEl.style.cssText = 'position:absolute;left:90px;right:90px;top:1000px;font-size:66px;text-shadow:0 5px 0 #12081e;background:rgba(18,8,30,.72);padding:18px 30px;border-radius:24px;line-height:1.6;color:#fff;'; $('hud').appendChild(pickEl);
const starEls = makeStars($('stars'), 5); let curT = '', curP = '';
const ROADS = [[-90, 6, 90, 6, 10], [-5, -60, -5, 2, 4], [-30, -60, -30, 60, 7], [30, -60, 30, 60, 7]];
const seg = (u) => u < TB ? 0 : u < TC ? 1 : u < TD ? 2 : u < TE ? 3 : u < TF ? 4 : u < TG ? 5 : u < TH ? 6 : 7;
const _w = new THREE.Vector3();
const KIDX = 3.6, CARX = 5.6;
const kitLand = 25.25;
function pose(u) {
  const s = seg(u);
  lampsNear(LAMPS, s === 0 ? -6 : s === 4 && u > 17.3 ? -8 : 4, 3);
  // auto: entra a toda velocidad en A, frena junto al pibe
  const carX = kf(u, [[0, 40], [2.6, 12, 'l'], [3.6, CARX, 'out']]), carV = u < 3.6 ? 1 : 0;
  ride.g.position.set(carX, 0, 6.0); ride.g.rotation.y = -Math.PI / 2; ride.spin(-carX * 1.35); ride.lean(0, carV * .02 * Math.sin(u * 20), 0);
  kidCar.g.visible = s === 0; kid.g.visible = s >= 1; kidCar.setMood('smug');
  // pibe parado al lado del auto, con el celu
  kid.g.position.set(KIDX, .14, 4.4); kid.g.rotation.y = s === 5 ? .1 : s >= 6 ? .2 : .35;
  if (s >= 6) POSE.cheer(kid, u, 1); else { POSE.idle(kid, u, 1); kid.arm.R.sh.rotation.set(-.7, 0, -.15); kid.arm.R.el.rotation.set(-1.2, 0, 0); kid.head.rotation.set(s === 1 && u < 6.2 ? .35 : 0, 0, 0); }
  kid.setMood(s === 1 && u < 6.2 ? 'focus' : 'smug');
  kid.arm.R.el.updateWorldMatrix(true, false); _w.set(0, -.3, .1).applyMatrix4(kid.arm.R.el.matrixWorld); phone.position.copy(_w); phone.lookAt(stage.cam.position); phone.visible = s >= 1 && s < 6;
  // Claude: arriba del techo en A, parado junto al pibe después
  ride.body.updateWorldMatrix(true, false);
  if (s === 0) { _w.set(0, 1.0, -.4).applyMatrix4(ride.body.matrixWorld); claude.position.copy(_w); claude.rotation.y = -Math.PI / 2 + .3; claude.scale.setScalar(.85); }
  else { const hop = s === 5 && u > 21.0 ? Math.abs(Math.sin((u - 21) * 8)) * .25 * Math.exp(-(u - 21) * 1.5) : 0; claude.position.set(KIDX + 1.3, .14 + .06 * Math.sin(u * 2.4) + hop + (s >= 6 ? Math.abs(Math.sin(u * 9)) * .2 : 0), 4.2); claude.rotation.y = s === 2 ? -.9 : s === 3 ? -.5 : .15; claude.scale.setScalar(1 + .15 * ring(u, TB + .2, 12, 5)); }
  chead.rotation.set(.05 * Math.sin(u * 1.7), s === 2 ? .4 * Math.sin(u * 2.4) : .2 * Math.sin(u * 1.1), 0);
  screen.material = s === 2 ? FM.scan : s === 0 || s === 5 ? FM.smug : s >= 6 || s === 4 ? FM.happy : FM.dot;
  const waveA = s >= 6 ? 2.4 + .4 * Math.sin(u * 10) : s === 3 ? 1.5 + .5 * Math.sin(u * 14) : s === 2 ? 1.4 : .25; carmL.rotation.z = waveA; carmR.rotation.z = -(s >= 6 ? 2.4 : s === 3 ? 1.5 + .5 * Math.sin(u * 14 + 1.5) : .25);
  // vos: durmiendo parado en A, mirando el celu en E, en shock en F, festejando en G-H
  vos.g.position.x = s >= 6 ? kf(u, [[TG + 3.4, -10], [TG + 4.6, 1.2]]) : -10; vos.g.rotation.y = s >= 6 && u < TG + 4.6 ? Math.PI / 2 : s === 5 ? .3 : .15;
  if (s >= 6 && u > TG + 3.4 && u < TG + 4.6) POSE.walk(vos, u, 3, 1.6); else if (s >= 6) POSE.cheer(vos, u, 4); else { POSE.idle(vos, u, 3); if (s === 0) { vos.head.rotation.set(.45, 0, .25); vos.torso.rotation.set(.1, 0, .05); } if (s === 4) { vos.arm.R.sh.rotation.set(-1.2, 0, -.2); vos.arm.R.el.rotation.set(-1.3, 0, 0); vos.head.rotation.set(.3, 0, .1 * Math.sin(u * 2)); } if (s === 5) { vos.arm.L.sh.rotation.set(0, 0, 2.6); vos.arm.R.sh.rotation.set(0, 0, -2.6); } }
  vos.setMood(s === 0 ? 'calm' : s === 4 ? 'focus' : s === 5 ? 'shock' : s >= 6 ? 'smug' : 'calm');
  zz.forEach((m, i) => { const a = mod(u * .6 + i / 3, 1); m.visible = s === 0; m.position.set(-9.6 + a * .8, 2.3 + a * 1.4, 1.5); m.scale.setScalar(.4 + a * .6); m.lookAt(stage.cam.position); });
  qb.visible = s === 4 && u > 17.3; qb.position.set(-10, 2.75 + .04 * Math.sin(u * 3), 1.6); qb.scale.setScalar(.7 * smooth(17.3, 17.55, u) * (1 + .2 * ring(u, 17.55, 14, 6)) || .001); qb.lookAt(stage.cam.position);
  // radar: miras rojas sobre cada competidor
  TGT.forEach((m, i) => { const t0 = 9.4 + i * .45, on = u > t0 && s >= 2 && s <= 4; m.visible = on; if (!on) return; const k = smooth(t0, t0 + .25, u); m.scale.setScalar(lerp(3, 1, k) * (1 + .05 * Math.sin(u * 8))); m.rotation.z = (1 - k) * 2 + u * .5; m.lookAt(stage.cam.position); });
  // chats a las ventanas (D) y ventanas que se prenden
  CHATS.forEach((m, i) => { const t0 = 12.35 + i * .17, k = clamp((u - t0) / .75); const w = WINS[(i * 7) % WINS.length]; m.visible = s === 3 && k > 0 && k < 1; if (!m.visible) return; const sx = KIDX + .1, sy = 1.6, sz = 4.4; m.position.set(lerp(sx, w.x, k), lerp(sy, w.y, k) + Math.sin(k * Math.PI) * 2.2, lerp(sz, .5, k)); m.scale.setScalar(.6 + .6 * Math.sin(k * Math.PI)); m.lookAt(stage.cam.position); });
  WINS.forEach((w, j) => { const t0 = 12.9 + w.k * 2.0; w.m.visible = s >= 3 && u > t0; });
  // estrellas (clientes) que salen de las ventanas hacia el pibe en E
  STARS.forEach((m, i) => { const t0 = 15.6 + i * .05, k = clamp((u - t0) / .9), w = WINS[(i * 5) % WINS.length]; m.visible = s === 4 && k > 0 && k < 1; if (!m.visible) return; m.position.set(lerp(w.x, KIDX, EASE.in(k)), lerp(w.y, 1.6, EASE.in(k)) + Math.sin(k * Math.PI) * 1.5, lerp(.5, 4.4, k)); m.rotation.set(0, u * 6 + i, 0); m.scale.setScalar(1.2 - k * .7); });
  // Kit: cae del cielo en "Kit", se abre
  const kIn = u > kitLand - .55 && s >= 6; kit.visible = kIn; kit.position.set(1.0, kf(u, [[kitLand - .55, 14], [kitLand, .14, 'in']]), 3.4); kit.rotation.y = -.25; kit.scale.set(1 + .25 * ring(u, kitLand, 12, 6), 1 - .25 * ring(u, kitLand, 12, 6), 1 + .25 * ring(u, kitLand, 12, 6)); kitLid.rotation.x = -1.9 * smooth(kitLand + .6, kitLand + 1.0, u);
  // banda de la comunidad
  crew.forEach(({ p, i }) => { const vis = s >= 6 && u > 23.0; p.g.visible = vis; if (!vis) return; const arrive = 23.0 + .3 + i * .1, k = smooth(arrive - .8, arrive, u), run = u < arrive; p.g.position.set(lerp(3.8 + (i - 3.5) * 1.1, -2.2 + (i % 4) * 1.5, 0) + 0, .14, lerp(-.2, 1.2 + Math.floor(i / 4) * .9, k)); p.g.rotation.y = run ? 0 : .1 * Math.sin(i); if (run) POSE.walk(p, u, i, 1.6); else POSE.cheer(p, u, i); p.setMood('smug'); });
  // luces dinámicas
  const fl = (a, b) => u > a && u < b ? Math.exp(-(u - a) * 4) * 3 : 0;
  flashLight(0, 1.0, 2.2, 3.6, 7, .9 * fl(kitLand, kitLand + 1.5) + (u > kitLand + .6 && s >= 6 ? .8 : 0), .5 * fl(kitLand, kitLand + 1.5) + (u > kitLand + .6 && s >= 6 ? .45 : 0), .25 * fl(kitLand, kitLand + 1.5));
  flashLight(1, 8.5, 7, 2, 30, s === 2 ? .9 + .5 * Math.sin(u * 12) : 0, 0, 0);
  flashLight(2, 3.8, 8.2, 2, 16, s >= 6 && u > 23.2 ? 1.2 : 0, s >= 6 && u > 23.2 ? .55 : 0, s >= 6 && u > 23.2 ? .2 : 0);
  flashLight(3, carX + 2.4, .8, 6, 9, s === 0 ? .9 : .3, s === 0 ? .9 : .3, s === 0 ? .75 : .25);
  for (let i = 4; i < 6; i++) flashLight(i, 0, -50, 0, .1, 0, 0, 0);
  // sprites
  air.begin(); lampGlow(LAMPS, air);
  if (s <= 1) for (const [x, y, z] of rain) { const yy = mod(y - u * 9, 9); air.put(2, x + (s === 0 ? -2 : 4), yy, z + 1, .02, .7, .75, 1, .35, { vel: [0, -.5, 0] }); }
  if (s === 0) for (let i = 0; i < 26; i++) { const a = mod(u * 1.4 + i / 26, 1); air.put(1, lerp(-9.5, carX, a), 1.2 + Math.sin(a * Math.PI) * 2.5 + hash(i, 3) * .6, lerp(1.5, 6, a), .18, 1, .82, .2, Math.min(1, u * 2) * (1 - a), { add: 1 }); }
  if (s === 0 && u < 3.6) for (let i = 0; i < 12; i++) air.put(0, carX + 2.3 + i * .35, .3 + hash(i, 5) * .3, 6 + (hash(i, 6) - .5), .4 + i * .05, .6, .6, .7, .25 * (1 - i / 12));
  if (s === 2) { const a = mod(u - TC, 1.4) / 1.4, R = a * 26; for (let i = 0; i < 90; i++) { const th = i / 90 * Math.PI; air.put(1, KIDX + 1.3 + Math.cos(th) * R, 1.0, 4.2 - Math.sin(th) * R, .7, 1, .25, .2, .7 * (1 - a), { add: 1 }); } }
  if (s === 4) for (let i = 0; i < 30; i++) { const a = mod(u * 1.2 + i / 30, 1); air.put(1, KIDX + Math.cos(i) * a * 1.5, 1.6 + a * 2, 4.4 + Math.sin(i) * a, .08, 1, .85, .3, 1 - a, { add: 1 }); }
  if (s >= 6 && u > kitLand - .05 && u < kitLand + 1.6) { const a = u - kitLand; for (const b of burst) { const r = Math.max(0, a) * b.v * 1.5; air.put(a < .4 ? 0 : 1, 1.0 + Math.cos(b.a) * Math.cos(b.b) * r, .8 + Math.abs(Math.sin(b.b)) * r, 3.4 + Math.sin(b.a) * Math.cos(b.b) * r * .5, a < .4 ? .5 : .07, 1, .75, .35, Math.max(0, 1 - a * .7), { add: a < .4 ? 0 : 1 }); } }
  if (s >= 6 && u > kitLand + .6) for (let i = 0; i < 50; i++) { const a = mod(u * .8 + hash(i, 4), 1); air.put(1, 1.0 + (hash(i, 5) - .5) * 1.4, 1.3 + a * 5, 3.4 + (hash(i, 6) - .5) * .8, .07, 1, .7, .3, 1 - a, { add: 1 }); }
  claude.getWorldPosition(_w); air.put(1, _w.x, _w.y + 2.0 * claude.scale.x, _w.z, .6, 1, .5, .25, .6, { add: 1 });
  air.end();
  // cámara por tramo
  const C = stage.cam; let p, l, fov = 46, sh = 0;
  if (s === 0) { const k = smooth(0, TB, u); p = [lerp(-6.5, -4.0, k), lerp(1.4, 1.2, k), lerp(4.5, 9.5, k)]; l = [kf(u, [[0, -9.8], [1.8, -9], [2.6, 2], [3.6, 5, 'out']]), 1.6, kf(u, [[0, 1.5], [2.6, 5]])]; fov = kf(u, [[0, 34], [2.4, 46]]); sh = ring(u, 2.4, 6, 3) * .06; }
  else if (s === 1) { const a = lerp(-.7, .5, smooth(TB, TC, u)); p = [KIDX + .6 + Math.sin(a) * 4.4, 1.5, 4.4 + Math.cos(a) * 4.4]; l = [KIDX + .6, 1.35, 4.3]; fov = 44; }
  else if (s === 2) { const k = smooth(TC, TD, u); p = [lerp(10, 6, k), lerp(4, 9, k), lerp(22, 20, k)]; l = [7, 4.5, 0]; fov = 50; sh = ring(u, 9.4, 10, 5) * .03 + ring(u, 9.85, 10, 5) * .03 + ring(u, 10.3, 10, 5) * .03; }
  else if (s === 3) { const k = smooth(TD, TE, u); p = [lerp(KIDX - 2, 8, k), lerp(1.6, 3.5, k), lerp(8, 17, k)]; l = [lerp(KIDX + 1, 8.5, k), lerp(1.8, 7, k), lerp(4, 0, k)]; fov = 50; }
  else if (s === 4) { if (u < 17.3) { const k = smooth(TE, 17.3, u); p = [lerp(9, 6.5, k), 2.0, lerp(13, 9, k)]; l = [KIDX + 1, 2.4, 2]; fov = 52; } else { const k = smooth(17.3, TF, u); p = [-10 + .8, 2.0, lerp(7.4, 6.4, k)]; l = [-10, 2.1, 1.2]; fov = 44; } }
  else if (s === 5) { if (u < 20.9) { const k = smooth(TF, 20.9, u); p = [-9.3, 1.8, lerp(6.2, 4.8, k)]; l = [-10, 1.7, 1.4]; fov = 44; } else { const k = smooth(20.9, TG, u); p = [KIDX + .6, 1.6, lerp(8.6, 7.4, k)]; l = [KIDX + .6, 1.4, 4.3]; fov = 46; } sh = ring(u, 20.9, 10, 4) * .06; }
  else { const k = smooth(TG, 31.2, u); p = [lerp(4.0, 1.6, k), lerp(5.5, 2.4, k), lerp(16, 11.5, k)]; l = [lerp(3.8, 1.0, smooth(TG, kitLand, u)), lerp(6.5, 2.9, smooth(TG + .8, kitLand, u)), lerp(0, 3, k)]; fov = 48; sh = ring(u, kitLand, 8, 3) * .12; }
  C.position.set(p[0] + .02 * wob(u, 53, 71, 97) + sh * Math.sin(u * 61), p[1] + .02 * wob(u, 61, 83, 101) + sh * Math.cos(u * 53), p[2]); C.up.set(0, 1, 0); C.lookAt(...l); C.rotateZ(.012 * Math.sin(u * 1.3) + (s === 0 ? -.06 * smooth(1.8, 2.6, u) : 0)); C.fov = fov; C.updateProjectionMatrix();
}
function hud(u) {
  const s = seg(u);
  const nStars = s === 0 ? Math.min(5, Math.floor(u * 2.2)) : s === 1 ? 5 : s === 2 ? 3 : s === 3 ? 4 : 5;
  starEls.forEach(({ g, s: el }, i) => { const on = i < nStars; el.style.opacity = on ? 1 : .22; el.setAttribute('fill', on ? (s === 0 ? (Math.floor(u * 6) % 2 ? '#ff3a3a' : '#ffd034') : '#ffd034') : '#3a3450'); });
  const blips = [{ x: (ride.g.position.x - 4) * 2, z: (ride.g.position.z - 4) * 2, c: '#ff8a50', r: 13 }];
  if (s >= 2 && s <= 4) RIV.forEach(([, x], i) => { if (u > 9.4 + i * .45) blips.push({ x: (x - 4) * 2, z: -8, c: '#ff2a2a', r: 11 }); });
  if (s >= 3) WINS.forEach((w, j) => { if (j % 3 === 0 && w.m.visible) blips.push({ x: (w.x - 4) * 2, z: -10 - (j % 5) * 2, c: '#ffe23e', r: 7 }); });
  drawRadar($('radar'), { me: { x: 0, z: 0, yaw: Math.PI }, roads: ROADS, metres: 40, blips });
  tag.textContent = s === 0 ? '02:47 AM' : s === 2 ? '⏱ ' + String(Math.min(10, Math.floor((u - TC) * 3.2))).padStart(2, '0') + ':00 min' : ''; 
  const T = s === 0 ? ['ROBO EN CURSO', 'mientras dormís', 2.2, 0] : s === 1 ? ['EL GOLPE', 'un pibe · un celu · un plan', 6.3, 0] : s === 4 && u < 17.3 ? ['VENTA CERRADA', '', 16.2, 0] : s === 5 ? ['ELEGÍ BANDO', '', 21.0, 0] : s === 6 && u > kitLand ? ['KIT DESBLOQUEADO', 'Negocio en Marcha', kitLand + .1, 0] : s === 7 ? ['COMENTÁ CLAUDE', u > 29.85 ? 'y te sumo · GRATIS' : 'y te sumo', 28.25, 0] : null;
  const Te = $('title'), Se = $('sub');
  if (T) { if (curT !== T[0]) { makeTitle(Te, T[0]); curT = T[0]; } Se.textContent = T[1]; fitText(Se, 900); const b = u - T[2]; Te.style.visibility = b >= 0 ? 'visible' : 'hidden'; const k = b < .20 ? lerp(2.1, .95, EASE.in(clamp(b / .14))) : 1 + .05 * Math.exp(-(b - .2) * 9) * Math.cos((b - .2) * 24); Te.style.transform = `scale(${k.toFixed(4)})`; Te.style.opacity = clamp(b / .08); const d = b - .08; Se.style.visibility = d >= 0 && T[1] ? 'visible' : 'hidden'; Se.style.opacity = clamp(d / .1); }
  else { Te.style.visibility = 'hidden'; Se.style.visibility = 'hidden'; }
  // plan del golpe
  if (s >= 2 && s <= 4) { const it = [['PLAN DEL GOLPE', TC], ['estudiar competencia', TC + .2, 11.2], ['escribirle a cada cliente', TD + .1, 14.6], ['cerrar la venta', TE + .1, 16.2]]; chk.style.visibility = 'visible'; chk.innerHTML = it.filter((x) => u > x[1]).map(([l, , d], i) => i === 0 ? `<span style="color:#ffd23a">${l}</span>` : u > d ? `<span style="color:#8dff7a">✔ ${l}</span>` : `<span style="color:#fff">☐ ${l}</span>`).join('\n'); chk.style.left = s === 2 ? '90px' : '90px'; chk.style.top = '1010px'; chk.style.display = s === 4 && u > 17.3 ? 'none' : 'block'; }
  else chk.style.visibility = 'hidden';
  // elegí bando
  if (s === 5) { const sel = u > 21.4; pickEl.style.visibility = u > 20.9 ? 'visible' : 'hidden'; pickEl.innerHTML = `<div style="opacity:${sel ? .4 : 1}">□ seguir pidiendo ideas</div><div style="color:${sel ? '#ffd23a' : '#fff'};transform:scale(${sel ? 1.08 + .04 * Math.sin(u * 10) : 1});transform-origin:left">✕ jugar con Claude</div>`; } else pickEl.style.visibility = 'hidden';
  // botón
  const pr = $('prompt'); if (s === 7) { pr.style.top = '930px'; if (curP !== 'cta') { makePrompt(pr, 'Tocá ✕ y comentá CLAUDE'); fitText(pr, 700); curP = 'cta'; } pr.style.visibility = 'visible'; pr.style.opacity = mod(u * 2, 1) < .7 ? 1 : .35; } else if (s === 1 && u > 6.8) { if (curP !== 'go') { makePrompt(pr, 'Tocá ✕ para empezar'); curP = 'go'; } pr.style.visibility = 'visible'; pr.style.opacity = 1; } else pr.style.visibility = 'hidden';
  $('c').style.filter = s === 0 ? 'saturate(.8) hue-rotate(-8deg)' : s === 5 ? 'saturate(1.15) contrast(1.05)' : 'none';
}
function renderAt(t) { const u = t + (SPEC.u0 || 0); stage.render(u, pose, { ghost: .2, back: 1 / 45 }); hud(u); }
