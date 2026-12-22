// Motor de Cine 3D para video: las mismas piezas que Historieta, con los materiales y las luces de marca/fuente/styles.js ("cine").
// El viñeteado y el grano van en Remotion (src/historieta/cine.tsx).
import {THREE, ST, KC} from './motor.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const W = 1080, H = 1920;
Object.assign(KC, {pc: '#CFC3A6', cy: '#5FC9D6', red: '#E2492F', phone: '#1B1920', wood: '#7A4B2E', blanket: '#6A55B8', violet: '#6A55B8', wall: '#17141f', floor: '#1c1820', off: '#6f6880', glow: '#FFB36B', azul: '#5A7CFF'});
const LUZ = {eye: 0.9, green: 0.9, star: 0.8, glow: 1.6, azul: 1.2};
const ROUGH = {org: 0.24, visor: 0.06, floor: 0.55, phone: 0.16, wall: 0.9, blanket: 0.85, pc: 0.45, scr: 0.2, dark: 0.3}, METAL = {phone: 0.6, floor: 0.1, gold: 0.35};
ST.mat = (k, t) => { const o = {color: t ? '#fff' : KC[k] || '#f0f', map: t || null, roughness: ROUGH[k] ?? 0.45, metalness: METAL[k] || 0}; if (t && k === 'wall') Object.assign(o, {color: '#000', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 1.1}); if (t && k === 'scr') Object.assign(o, {color: '#8a8a8a', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.6}); if (LUZ[k]) Object.assign(o, {emissive: KC[k], emissiveIntensity: LUZ[k]}); return new THREE.MeshStandardMaterial(o); };
let R, env, cv, x, bl, bx;
function init() {
  R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
  env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  cv = document.createElement('canvas'); cv.width = W; cv.height = H; x = cv.getContext('2d'); bl = document.createElement('canvas'); bl.width = W / 4; bl.height = H / 4; bx = bl.getContext('2d'); document.body.appendChild(cv);
}
// luz: {frente: [color, fuerza, posición], atras, lado, punto: [color, fuerza, posición]}
export function dibujar({s, cam, luz = {}}) {
  if (!R) init();
  const S = new THREE.Scene(); S.background = new THREE.Color('#07060b'); S.fog = new THREE.Fog('#07060b', 16, 34); S.environment = env; S.environmentIntensity = luz.amb ?? 0.36; S.add(s, new THREE.HemisphereLight('#3a4a80', '#100a08', 0.35));
  const foco = ([c, i, p, t = [0, 2, 0], a = 0.5], sh) => { const l = new THREE.SpotLight(c, i, 0, a, 0.6, 0); l.position.set(...p); l.target.position.set(...t); S.add(l, l.target); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.radius = 5; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.camera.far = 50; } return l; };
  const f = foco(luz.frente ?? ['#FFC08A', 4.4, [-5, 9, 7]], true); foco(luz.atras ?? ['#FF7A3D', 3.4, [6, 5, -4.2], [0, 2.6, 0], 0.7]); foco(luz.lado ?? ['#5a7cff', 1.8, [-7, 5, -3], [0, 2.6, 0], 0.7]);
  if (luz.punto) { const p = new THREE.PointLight(luz.punto[0], luz.punto[1], 0, 2); p.position.set(...luz.punto[2]); S.add(p); }
  const c = new THREE.PerspectiveCamera(cam.f, W / H, 0.1, 100); c.position.set(...cam.p); c.lookAt(...cam.t); if (cam.roll) c.rotateZ(cam.roll); R.render(S, c); f.shadow.dispose();
  // resplandor suave a un cuarto de tamaño
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(R.domElement, 0, 0); bx.filter = 'blur(5px) brightness(.9)'; bx.drawImage(cv, 0, 0, W / 4, H / 4); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.17; x.drawImage(bl, 0, 0, W, H); return cv;
}
