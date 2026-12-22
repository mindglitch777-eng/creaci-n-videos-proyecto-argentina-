// Motor de Historieta para video: mismo robot y mismo acabado que marca/fuente (estilo "toon"),
// pero con la geometría en caché y la tinta, los puntitos y los rayos calculados en la placa (shader).
import * as THREE from 'three';
import {Kit, tex} from '/marca/fuente/lib3d.js';
export {THREE, tex};
export const W = 1215, H = 2160;
export const KC = {org: '#F2672A', visor: '#15121A', eye: '#FFC46B', ear: '#B9481A', hand: '#F6E7D3', green: '#3DD68C', star: '#FFE0BC', pc: '#E8D9AE', pcs: '#12161C', dark: '#2A2830', key: '#EFE6D0', cy: '#38B6C9', red: '#E2342A', phone: '#26222e', scr: '#FBF6EE', card: '#F4E9DA', wood: '#8A5432', sheet: '#E9DFD0', pillow: '#FFF6E8', skin: '#E0A27C', hair: '#2B1C18', blanket: '#38B6C9', gold: '#FFC83D', violet: '#7C5CE0', wall: '#7C5CE0', floor: '#4b34a0', off: '#8d8399', white: '#FFF7EC'};
const KINDS = Object.keys(KC), FLAT = ['scr', 'card', 'pcs'], GLOW = ['eye', 'star', 'green'];
const lambert = {};
export const ST = {seg: 14, pal: null, mat: (k, t) => new THREE.MeshLambertMaterial({color: t ? '#fff' : KC[k] || '#f0f', map: t || null})};

export class Pieza extends Kit {
  constructor() { super(ST); this.geo = new Map(); this.texs = new Map(); }
  g(key, f) { let g = this.geo.get(key); if (!g) { g = f(); this.geo.set(key, g); } return g; }
  mat(k, t) { const key = k + (t ? t.uuid : ''); return lambert[key] || (lambert[key] = ST.mat(k, t)); }
  rbox(w, h, d, r, k, t) { const g = this.g(`b${[w, h, d, r].map((x) => x.toFixed(3))}`, () => super.rbox(w, h, d, r, k).geometry); return this.mesh(g, k, t, {}); }
  ell(a, b, c, k) { return this.mesh(this.g(`e${a},${b},${c}`, () => super.ell(a, b, c, k).geometry), k, null, {}); }
  cyl(a, b, h, k) { return this.mesh(this.g(`c${a},${b},${h}`, () => super.cyl(a, b, h, k).geometry), k, null, {}); }
  limb(a, b, r, k) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = Math.round(A.distanceTo(B) * 40) / 40;
    const m = this.mesh(this.g(`l${L},${r}`, () => new THREE.CapsuleGeometry(r, L, 10, 22)), k, null, {});
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return m;
  }
  esquirla(i, s, k) { return this.mesh(this.g(`s${i % 6}`, () => { const g = new THREE.TetrahedronGeometry(1); g.scale(1, 0.4 + (i % 6) * 0.09, 1); return g; }), k, null, {}).scale.setScalar(s) && this.ult; }
  mesh(g, k, t, s) { const m = super.mesh(g, k, t, s); this.ult = m; return m; }
  // textura de cartel, guardada por clave (los textos que se tipean generan una por letra)
  cartel(key, w, h, f) { let t = this.texs.get(key); if (!t) { t = tex(w, h, f); this.texs.set(key, t); if (this.texs.size > 60) { const [k0, t0] = this.texs.entries().next().value; t0.dispose(); this.texs.delete(k0); for (const q in lambert) if (q.endsWith(t0.uuid)) { lambert[q].dispose(); delete lambert[q]; } } } return t; }
}

let R, S, rtC, rtI, rtE, rtH, rtV, quad, qs, qc, mE, mH, mV, mF;
const idm = new Map();
const idMat = (k, i) => { const key = k + '|' + i; let m = idm.get(key); if (!m) { m = new THREE.ShaderMaterial({blending: THREE.NoBlending, uniforms: {a: {value: (KINDS.indexOf(k) + 1) / 255}, b: {value: ((i * 37) % 251) / 255}}, vertexShader: 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a,b;varying vec3 n;void main(){vec3 q=normalize(n);gl_FragColor=vec4(a,b,q.x*.5+.5,q.y*.5+.5);}'}); idm.set(key, m); } return m; };
const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsq = (frag, un) => new THREE.ShaderMaterial({vertexShader: vs, fragmentShader: `varying vec2 u;const vec2 P=vec2(1./${W}.,1./${H}.);` + frag, uniforms: un, blending: THREE.NoBlending, depthTest: false, depthWrite: false});
const u = (v) => ({value: v});
function init() {
  R = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true}); R.setPixelRatio(1); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setClearColor(0, 0);
  const rt = (o = {}) => new THREE.WebGLRenderTarget(W, H, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...o});
  rtC = rt({type: THREE.HalfFloatType}); rtI = rt(); rtE = rt({depthBuffer: false}); rtH = rt({depthBuffer: false}); rtV = rt({depthBuffer: false});
  qs = new THREE.Scene(); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const kEye = (KINDS.indexOf('eye') + 1).toFixed(1);
  mE = fsq(`uniform sampler2D I;float e(vec4 a,vec4 b){if(abs(a.x-b.x)>.002)return 1.;if(a.x<.002)return 0.;if(abs(a.y-b.y)>.03)return 1.;vec2 d=abs(a.zw-b.zw);return d.x+d.y>.26?.5:0.;}
   void main(){vec4 a=texture2D(I,u);float q=max(e(a,texture2D(I,u+vec2(P.x,0.))),e(a,texture2D(I,u+vec2(0.,P.y))));if(abs(a.x*255.-${kEye})<.5)q=0.;gl_FragColor=vec4(step(.9,q),step(.4,q),0.,1.);}`, {I: u(rtI.texture)});
  const dil = (dir) => `uniform sampler2D I;void main(){vec2 m=vec2(0.);for(int i=-4;i<=4;i++){vec2 q=texture2D(I,u+${dir}*float(i)).xy;m.x=max(m.x,q.x);if(i>-3&&i<3)m.y=max(m.y,q.y);}gl_FragColor=vec4(m,0.,1.);}`;
  mH = fsq(dil('vec2(P.x,0.)'), {I: u(rtE.texture)}); mV = fsq(dil('vec2(0.,P.y)'), {I: u(rtH.texture)});
  const cols = [new THREE.Vector3(), ...KINDS.map((k) => { const c = parseInt(KC[k].slice(1), 16); return new THREE.Vector3((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); })];
  const tipo = [0, ...KINDS.map((k) => (k === 'wall' ? 3 : k === 'floor' ? 4 : FLAT.includes(k) ? 1 : GLOW.includes(k) ? 2 : 0))];
  mF = fsq(`uniform sampler2D C,I,K;uniform vec3 B[${cols.length}];uniform float T[${cols.length}];uniform vec3 c1,c2;uniform vec2 foco;uniform float giro,liso;
   vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
   float dt(vec2 p,float n){vec2 q=mod(vec2(p.x+p.y,p.x-p.y),n)-n*.5;return dot(q,q);}
   void main(){vec2 p=vec2(u.x*${W}.,(1.-u.y)*${H}.);int k=int(texture2D(I,u).x*255.+.5);vec3 c=s(texture2D(C,u).rgb),q;float ty=T[k];
    if(k==0||ty>2.5){vec2 d=p-foco;float a=atan(d.y,d.x)+giro,r=length(d);q=mix(c1,c2,liso>.5?0.:step(1.,mod(floor(a/6.2831853*44.+88.),2.)));if(dt(p,22.)<(liso>.5?26.:max(0.,(r/${H}.-.25)*110.)))q*=.82;if(ty>3.5)q*=c.b<.42?.38:.6;}
    else if(ty==1.)q=c;
    else{vec3 b=B[k];float v=max(c.r,max(c.g,c.b))/max(b.r,max(b.g,b.b));float z=ty==2.?1.:v>1.05?1.12:v>.72?.98:v>.5?(dt(p,14.)<30.?.62:.98):.58;q=min(b*z,1.);}
    vec2 k2=texture2D(K,u).xy;q=mix(q,vec3(.071,.051,.102),max(k2.x,k2.y));gl_FragColor=vec4(q,1.);}`,
  {C: u(rtC.texture), I: u(rtI.texture), K: u(rtV.texture), B: u(cols), T: u(tipo), c1: u(new THREE.Color()), c2: u(new THREE.Color()), foco: u(new THREE.Vector2()), giro: u(0), liso: u(0)});
  document.body.appendChild(R.domElement);
}
const srgb = (h) => { const c = parseInt(h.slice(1), 16); return [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]; };
const pasa = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(qs, qc); };
export function dibujar({s, cam, bg, foco = [0.5, 0.5], giro = 0, liso = 0}) {
  if (!R) init();
  S = new THREE.Scene(); S.add(s); S.add(new THREE.HemisphereLight('#fff', '#fff', 1.5));
  const l = new THREE.DirectionalLight('#fff', 2.6); l.position.set(-7, 11, 9); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; Object.assign(l.shadow.camera, {left: -8, right: 8, top: 10, bottom: -6, near: 0.5, far: 60}); S.add(l);
  const c = new THREE.PerspectiveCamera(cam.f, W / H, 0.1, 100); c.position.set(...cam.p); c.lookAt(...cam.t); if (cam.roll) c.rotateZ(cam.roll);
  R.shadowMap.needsUpdate = true; R.setRenderTarget(rtC); R.clear(); R.render(S, c);
  const L = []; let i = 0; s.traverse((m) => { if (m.isMesh) { L.push([m, m.material]); m.material = idMat(m.userData.k, i++ % 251); } });
  R.shadowMap.autoUpdate = false; R.setRenderTarget(rtI); R.clear(); R.render(S, c); R.shadowMap.autoUpdate = true; L.forEach(([m, q]) => { m.material = q; }); l.shadow.dispose();
  pasa(mE, rtE); pasa(mH, rtH); pasa(mV, rtV);
  const U = mF.uniforms; U.c1.value.setRGB(...srgb(bg[0]), THREE.LinearSRGBColorSpace); U.c2.value.setRGB(...srgb(bg[1]), THREE.LinearSRGBColorSpace); U.foco.value.set(foco[0] * W, foco[1] * H); U.giro.value = giro; U.liso.value = liso;
  pasa(mF, null); return R.domElement;
}
