import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {THREE};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7; export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}; export const setSeed=s=>{seed=s};
// ---------- ruido
function h3(x,y,z){let n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)}
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);const f=t=>t*t*(3-2*t);const a=f(x-X),b=f(y-Y),c=f(z-Z);const L=(p,q,t)=>p+(q-p)*t;
 return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),a),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),a),b),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),a),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),a),b),c)}
export class Kit{
 constructor(st){this.st=st;this.cache={};this.seg=st.seg||10;this.shapes=[]}
 mat(k,tex){const key=k+(tex?tex.uuid:'');if(this.cache[key])return this.cache[key];const m=this.st.mat(k,tex,THREE);return this.cache[key]=m}
 rbox(w,h,d,r,k,tex){const s=this.st.low?2:this.seg;r=Math.min(r,w/2,h/2,d/2);const g=new THREE.BoxGeometry(w,h,d,s,s,s);const p=g.attributes.position,n=g.attributes.normal;
  if(!this.st.low||r>0.12)for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));
   // concentrar vértices en las esquinas
   const c=(a,H)=>{const u=a/H;const e=(H-r);const au=Math.abs(u);const kk=0.5;let o=au<kk?au/kk*e:e+(au-kk)/(1-kk)*r;return Math.sign(u)*o};
   const q=V(c(v.x,w/2),c(v.y,h/2),c(v.z,d/2));const i2=V(THREE.MathUtils.clamp(q.x,-(w/2-r),w/2-r),THREE.MathUtils.clamp(q.y,-(h/2-r),h/2-r),THREE.MathUtils.clamp(q.z,-(d/2-r),d/2-r));
   const dd=q.clone().sub(i2);if(dd.lengthSq()>1e-9){dd.normalize();n.setXYZ(i,dd.x,dd.y,dd.z);q.copy(i2).addScaledVector(dd,r)}p.setXYZ(i,q.x,q.y,q.z);
   const uv=g.attributes.uv; const face=Math.floor(i/((s+1)*(s+1)));if(face==4||face==5)uv.setXY(i,(face==5?-1:1)*q.x/w+.5,q.y/h+.5)}
  return this.mesh(g,k,tex,{t:'box',w,h,d,r})}
 ell(rx,ry,rz,k){const g=this.st.low?new THREE.IcosahedronGeometry(1,1):new THREE.SphereGeometry(1,40,28);g.scale(rx,ry,rz);return this.mesh(g,k,null,{t:'ell',rx,ry,rz})}
 cyl(r1,r2,h,k){const g=new THREE.CylinderGeometry(r1,r2,h,this.st.low?8:36,this.st.low?1:6);return this.mesh(g,k,null,{t:'cyl',r:Math.max(r1,r2),h})}
 limb(a,b,r,k){a=V(...a);b=V(...b);const L=a.distanceTo(b);const g=new THREE.CapsuleGeometry(r,L,this.st.low?2:10,this.st.low?6:22);const m=this.mesh(g,k,null,{t:'cap',L,r});m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m}
 shard(s,k){const g=new THREE.TetrahedronGeometry(s);g.scale(1,.35+rnd()*.5,1);return this.mesh(g,k,null,{t:'ell',rx:s*.6,ry:s*.4,rz:s*.6})}
 mesh(g,k,tex,shape){const c=this.st.clay;if(c&&k!='wall'&&k!='floor'&&!(tex)){const p=g.attributes.position,n=g.attributes.normal;const o=rnd()*50;const mn=shape.t=='box'?Math.min(shape.w,shape.h,shape.d):shape.t=='ell'?2*Math.min(shape.rx,shape.ry,shape.rz):2*(shape.r||.1);const cc=Math.min(c,mn*(mn<.3?.12:.25));for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=(noise(x*3.2+o,y*3.2,z*3.2)-.5)*cc+(noise(x*8+o,y*8,z*8)-.5)*cc*.35;p.setXYZ(i,x+n.getX(i)*e,y+n.getY(i)*e,z+n.getZ(i)*e)}g.computeVertexNormals()}
  let mat=this.mat(k);if(tex){const f=this.mat(k,tex);mat=[mat,mat,mat,mat,f,mat]}
  const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.userData={k,shape,tex};return m}
 G(...a){const g=new THREE.Group();a.flat().forEach(o=>o&&g.add(o));return g}
 at(o,x,y,z,rx=0,ry=0,rz=0,s=1){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.multiplyScalar(s);return o}
 // ---------- personajes y objetos
 robot({l=[-1.0,.35,.35],r=[1.0,.35,.35],look=0,tilt=0,happy=false,cara='',ll=[-.28,0,.05],rl=[.28,0,.05],k='org'}={}){
  const T=this,h=T.G(T.rbox(1.62,1.2,1.12,.46,k),T.at(T.rbox(1.26,.76,.3,.3,'visor'),0,0,.47),
   T.at(T.cyl(.2,.2,.16,'ear'),-.86,0,0,0,0,Math.PI/2),T.at(T.cyl(.2,.2,.16,'ear'),.86,0,0,0,0,Math.PI/2),
   T.limb([0,.58,0],[0,.86,0],.035,'ear'));
  if(cara=='sorpresa'){for(const s of[-1,1])h.add(T.at(T.rbox(.25,.36,.08,.12,'eye'),s*.29,0,.62));h.add(T.at(T.rbox(.13,.13,.07,.06,'eye'),0,-.23,.62))}
  else if(cara=='furia'){for(const s of[-1,1])h.add(T.at(T.G(T.limb([-.16,-s*.09,0],[.16,s*.09,0],.06,'eye')),s*.3,.02,.63))}
  else if(happy){for(const s of[-1,1])h.add(T.at(T.G(T.limb([-.15,-.08,0],[0,.08,0],.045,'eye'),T.limb([0,.08,0],[.15,-.08,0],.045,'eye')),s*.29,.0,.63))}
  else for(const s of[-1,1])h.add(T.at(T.rbox(.25,.13,.08,.06,'eye'),s*.28+look*.1,0,.62));
  const st=T.G();for(let i=0;i<4;i++){const a=i*Math.PI/4;st.add(T.limb([-Math.cos(a)*.15,-Math.sin(a)*.15,0],[Math.cos(a)*.15,Math.sin(a)*.15,0],.03,'star'))}T.at(st,0,1.03,0);h.add(st);
  T.at(h,0,1.95,0,0,look*.35,tilt);
  const b=T.G(T.at(T.rbox(1.12,1.0,.86,.36,k),0,.82,0),T.at(T.rbox(.56,.4,.12,.12,'visor'),0,.84,.42),T.at(T.ell(.1,.1,.05,'green'),0,.84,.49),T.at(T.cyl(.2,.2,.2,'ear'),0,1.34,0));
  const arm=(s,e)=>{const S=[s*.56,1.08,.05];const m=[(S[0]+e[0])/2+s*.12,(S[1]+e[1])/2-.06,(S[2]+e[2])/2+.02];return[T.limb(S,m,.13,k),T.limb(m,e,.13,k),T.at(T.ell(.19,.19,.19,'hand'),...e)]};
  const leg=(e)=>[T.limb([Math.sign(e[0])*.28,.45,0],[e[0],.2,e[2]],.14,k),T.at(T.rbox(.4,.24,.52,.11,'ear'),e[0],.12+e[1],e[2]+.08)];
  return T.G(h,b,arm(-1,l),arm(1,r),leg(ll),leg(rl))}
 pc({broken=true,screenTex}={}){const T=this;const g=T.G(T.rbox(2.6,2.05,.5,.16,'pc'),T.at(T.rbox(2.1,1.6,1.3,.3,'pc'),0,0,-.75),T.at(T.rbox(2.12,1.5,.12,.1,'dark'),0,.1,.24));
  g.add(T.at(T.rbox(1.9,1.3,.08,.08,'pcs',screenTex),0,.1,.3));
  g.add(T.at(T.rbox(.2,.07,.06,.02,'dark'),.95,-.83,.26),T.at(T.ell(.045,.045,.03,'red'),.7,-.83,.27));
  return g}
 kb(){const T=this,g=T.G(T.rbox(2.3,.16,.85,.07,'pc'));for(let r=0;r<4;r++)for(let c=0;c<11;c++)if(rnd()>.13)g.add(T.at(T.rbox(.15,.09,.14,.03,'key'),-1+c*.2,.11,-.3+r*.19));return g}
 debris(n,R){const T=this,g=T.G();for(let i=0;i<n;i++){const a=rnd()*6.28,d=R*(.35+rnd()*.65);const k=['pc','dark','key','pc','cy'][i%5];const o=i%3?T.shard(.1+rnd()*.2,k):T.rbox(.16,.1,.15,.03,'key');T.at(o,Math.cos(a)*d,.08,Math.sin(a)*d*.7,rnd()*3,rnd()*3,rnd()*3);g.add(o)}return g}
 phone(w,h,tex,d=.2){const T=this;return T.G(T.rbox(w,h,d,Math.min(.22*w/1.6,d*.49),'phone'),T.at(T.rbox(w*.92,h*.945,.05,.02,'scr',tex),0,0,d/2))}
 card(w,tex,k='card'){return this.rbox(w,w*1.6,.07,.035,k,tex)}
 bed(){const T=this;const g=T.G(T.at(T.rbox(3.9,.5,2.1,.1,'wood'),0,.3,0),T.at(T.rbox(3.7,.42,1.95,.18,'sheet'),0,.66,0),T.at(T.rbox(.25,1.7,2.2,.1,'wood'),-1.95,.85,0),
   T.at(T.rbox(.95,.36,1.35,.17,'pillow'),-1.3,.98,0,0,0,.12));
  // persona durmiendo, de espaldas y tapada
  g.add(T.at(T.ell(.4,.37,.36,'skin'),-1.18,1.3,.05),T.at(T.ell(.45,.42,.36,'hair'),-1.24,1.37,-.09));
  g.add(T.at(T.ell(1.65,.55,.85,'blanket'),.38,1.0,0),T.at(T.ell(.72,.6,.72,'blanket'),-.35,1.08,.02),T.at(T.rbox(3.0,.3,2.12,.14,'blanket'),.42,.84,0));
  return g}
 moonwin(){const T=this;const g=T.G(T.rbox(2.3,2.9,.12,.05,'frame'),T.at(T.rbox(2.05,2.65,.1,.03,'night'),0,0,.04),T.at(T.ell(.42,.42,.06,'moon'),.42,.62,.08));
  for(let i=0;i<7;i++)g.add(T.at(T.ell(.025,.025,.02,'moon'),-.85+rnd()*1.6,-.9+rnd()*2,.1));
  g.add(T.at(T.rbox(.09,2.7,.1,.03,'frame'),0,0,.1),T.at(T.rbox(2.1,.09,.1,.03,'frame'),0,0,.1));return g}
}
// ---------- texturas de pantalla
export const PAL=['#FF7A3D','#2E3A59','#F4E9DA','#7C5CE0','#38B6C9','#E2492F','#F2B33D','#1E1B26'];
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
export function drawThumb(c,x,y,w,h,i,pal=PAL){c.save();rr(c,x,y,w,h,w*.09);c.clip();const bg=pal[i%pal.length],fg=pal[(i*3+2)%pal.length]==bg?pal[(i+2)%pal.length]:pal[(i*3+2)%pal.length];c.fillStyle=bg;c.fillRect(x,y,w,h);c.fillStyle=pal.bw?'#000':fg;
 const k=i%5;if(k==0){c.beginPath();c.arc(x+w*.5,y+h*.62,w*.3,0,7);c.fill()}else if(k==1){for(let j=0;j<4;j++)c.fillRect(x+w*(.16+j*.18),y+h*(.8-.12*(j+1)),w*.12,h*.12*(j+1))}else if(k==2){c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w*.5,y+h*.45);c.lineTo(x+w,y+h);c.fill()}else if(k==3){rr(c,x+w*.24,y+h*.45,w*.52,h*.36,w*.1);c.fill()}else{c.beginPath();c.arc(x+w*.5,y+h*.55,w*.18,0,7);c.fill();rr(c,x+w*.2,y+h*.74,w*.6,h*.3,w*.2);c.fill()}
 c.fillStyle=(bg=='#F4E9DA'||bg=='#fff')?'#1E1B26':'#FFF7EC';c.fillRect(x+w*.14,y+h*.12,w*.72,h*.055);c.fillRect(x+w*.24,y+h*.21,w*.52,h*.055);c.restore()}
export function tex(w,h,f){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');f(c,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export const thumbTex=(i,pal)=>tex(320,512,(c,w,h)=>{const p=pal||PAL;c.fillStyle=p[i%p.length];c.fillRect(0,0,w,h);drawThumb(c,0,0,w,h,i,p)});
export const gridTex=(pal,bg='#15131A',cols=3,rows=5)=>tex(720,1480,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);const m=36,g=22,cw=(w-2*m-(cols-1)*g)/cols,ch=(h-150-(rows)*g)/rows;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++)drawThumb(c,m+k*(cw+g),120+r*(ch+g),cw,ch,(r*cols+k*2+r)%8,pal||PAL)});
export const chatTex=(o={})=>tex(720,1480,(c,w,h)=>{const bg=o.bg||'#FBF6EE',ink=o.ink||'#25212B',a=o.a||'#FF7A3D',so=o.soft||'#EDE4D6';c.fillStyle=bg;c.fillRect(0,0,w,h);
 c.fillStyle=ink;c.font='800 58px Inter';c.fillText('Hoy a la noche',56,190);
 const it=['Buscar la idea','Escribir el guion','Grabar la voz','Editar el video','Hacer la portada','Dejarlo listo'];it.forEach((t,i)=>{const y=250+i*172;c.fillStyle=i==4?a:so;rr(c,44,y,w-88,144,36);c.fill();const done=i<4;c.lineWidth=9;c.strokeStyle=done?a:(i==4?bg:ink);c.fillStyle=a;c.beginPath();c.arc(120,y+72,32,0,7);done?c.fill():c.stroke();if(done){c.strokeStyle=bg;c.beginPath();c.moveTo(105,y+73);c.lineTo(116,y+85);c.lineTo(137,y+59);c.stroke()}c.fillStyle=i==4?bg:ink;c.font='600 47px Inter';c.fillText(t,180,y+89)})});
export const crackTex=(o={})=>tex(900,640,(c,w,h)=>{c.fillStyle=o.bg||'#12161C';c.fillRect(0,0,w,h);c.strokeStyle=o.f||'#9BD7D2';c.lineWidth=14;c.lineCap='round';
 for(const X of[270,630]){c.beginPath();c.moveTo(X-48,170);c.lineTo(X+48,266);c.moveTo(X+48,170);c.lineTo(X-48,266);c.stroke()}c.beginPath();c.arc(450,470,95,Math.PI*1.12,Math.PI*1.88);c.stroke();
 c.lineWidth=4;c.strokeStyle=o.cr||'#E8F4F2';setSeed(11);const cx=640,cy=400;for(let i=0;i<13;i++){let a=i/13*6.28+rnd()*.3,x=cx,y=cy;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){x+=Math.cos(a)*(50+rnd()*50);y+=Math.sin(a)*(50+rnd()*50);a+=(rnd()-.5)*.8;c.lineTo(x,y)}c.stroke()}for(const R of[50,110]){c.beginPath();for(let i=0;i<=13;i++){const a=i/13*6.28,q=R*(.8+rnd()*.4);c.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}c.stroke()}});
// ---------- escenas
export function scene(T,n){setSeed(100+n*31);const s=T.G(),st=T.st,p=st.pal;const room=(z=-3.4)=>{if(st.noRoom)return;s.add(T.at(T.rbox(26,.2,18,.02,'floor'),0,-.1,2));s.add(T.at(T.rbox(26,18,.2,.02,'wall'),0,8.9,z))};
 const th=i=>thumbTex(i,p);let cam;
 if(n==0){room(-6);const pc=T.pc({screenTex:crackTex(st.crack)});T.at(pc,0,1.12,0,-.2,-.24,.07,1.25);s.add(pc);
  const b=T.robot({l:[-1.25,2.05,.1],r:[1.28,2.15,.1],happy:true,tilt:-.06,ll:[-.38,0,.05],rl:[.42,0,-.05]});T.at(b,.05,2.38,-.35,0,-.12,.02,1.0);s.add(b);
  const kb=T.kb();T.at(kb,-1.0,.3,2.15,.12,.35,.14);s.add(kb);s.add(T.debris(46,3.3));
  const d=T.G();for(let i=0;i<14;i++){const o=T.shard(.09+rnd()*.13,['pc','cy','dark'][i%3]);const sd=i%2?1:-1;T.at(o,sd*(1.9+rnd()*.8),.8+rnd()*2.6,.2+rnd(),rnd()*3,rnd()*3,rnd());d.add(o)}s.add(d);
  cam={p:[1.1,1.7,12.2],t:[0,3.55,0],f:36}}
 const fl=st.vx?0:1;
 if(n==1){room(-3.6);const bed=T.bed();T.at(bed,.1,.35,-2.3);s.add(bed);s.add(T.at(T.moonwin(),1.0,3.02,-3.42,0,0,0,.6));
  s.add(T.at(T.rbox(4.6,.2,1.9,.06,'wood'),0,.0,2.1));
  const ph=T.phone(1.75,3.1,chatTex(st.chat),.2);T.at(ph,.85,1.68,2.0,-.12*fl,-.3*fl,0);s.add(ph);
  const b=T.robot({l:[-.62,.95,.9],r:[1.35,1.5,.5],look:.7});T.at(b,-.95,.1,2.35,0,.35,0,.86);s.add(b);
  for(let i=0;i<3;i++)s.add(T.at(T.card(.5,th(i*3+1)),-1.5+i*.62,.5,3.7,-.35*fl,(.2-i*.2)*fl,0));
  cam={p:[0,8.6,13.8],t:[0,2.35,0],f:33}}
 if(n==2){room(-5);const ph=T.phone(2.5,4.9,gridTex(p,st.gbg),.24);T.at(ph,.62,2.55,0,-.03*fl,-.22*fl,.02*fl);s.add(ph);
  const b=T.robot({l:[-1.2,2.05,.35],r:[1.0,1.6,.35],happy:true,tilt:.08});T.at(b,-1.12,0,1.7,0,.2,0,.9);s.add(b);
  const P=[[-1.95,4.75,-.6,.35,.2],[-1.35,3.5,-.9,.3,-.15],[2.35,4.75,.6,-.5,-.18],[1.95,.75,1.7,-.4,.12]];P.forEach((q,i)=>s.add(T.at(T.card(.8,th(i*2+1)),q[0],q[1],q[2],0,q[3]*fl,q[4]*fl)));
  cam={p:[.2,3.0,14.6],t:[0,3.35,0],f:34}}
 const panel=(w,h,t,k='card')=>T.rbox(w,h,.2,.09,k,t);
 if(n==3){room(-5);const p2=panel(4.5,2.5,codeTex(st),'scr');T.at(p2,0,4.55,-.4,-.04,-.1,.03);s.add(p2);
  const b=T.robot({l:[-1.0,.8,.4],r:[1.05,2.25,.35],happy:true,tilt:-.06});T.at(b,-.75,0,1.2,0,.18,0,.98);s.add(b);
  for(let i=0;i<5;i++){const c=T.rbox(.62,.62,.3,.12,i<3?'org':'pc');T.at(c,-1.6+i*.8,.36,2.75,-.12,0,(i%2?-1:1)*.06);s.add(c)}
  cam={p:[.8,2.5,14.6],t:[0,3.4,0],f:34}}
 if(n==4){room(-5);const p2=panel(4.4,2.2,bubTex(st),'scr');T.at(p2,.1,4.7,-.2,-.02,.08,-.03);s.add(p2);s.add(T.at(T.rbox(.7,.7,.1,.05,'sheet'),.75,3.66,-.42,0,0,Math.PI/4));
  const b=T.robot({l:[-1.15,2.15,.3],r:[1.05,1.75,.5],happy:true,tilt:.06});T.at(b,-.35,0,1.4,0,.1,0,1.08);s.add(b);
  cam={p:[-.6,2.4,14.6],t:[0,3.4,0],f:34}}
 if(n==5){const q=[[{l:[-1.1,2.1,.1],r:[1.1,2.1,.1],happy:true},-1.12,3.5],[{l:[-.95,.8,.5],r:[1.1,1.5,.5],look:.7},1.12,3.5],[{cara:'sorpresa',l:[-1.0,1.55,.4],r:[1.0,1.55,.4]},-1.12,.45],[{cara:'furia',l:[-.95,.7,.45],r:[.95,1.75,.75],tilt:.07},1.12,.45]];q.forEach(([o,x,y])=>s.add(T.at(T.robot(o),x,y,0,0,x<0?.15:-.15,0,.82)));
  if(!st.outline){s.add(T.at(T.rbox(26,18,.2,.02,'wall'),0,5,-3))}for(const y of[3.38,.33])s.add(T.at(T.rbox(4.7,.22,1.6,.1,'wood'),0,y,0));
  cam={p:[0,3.6,14.6],t:[0,3.35,0],f:34}}
 if(st.cam)Object.assign(cam,st.cam[n]||{});
 return{s,cam}}
export function isoScene(T,n){setSeed(50+n);const s=T.G(),p=T.st.pal;const th=i=>thumbTex(i,p);const mini=(x,y,z,ry,o={},sc=.36)=>s.add(T.at(T.robot(o),x,y,z,0,ry,0,sc));
 const slab=(w,d,y,k='floor')=>s.add(T.at(T.rbox(w,.3,d,.08,k),0,y-.15,0));const up={l:[-1.1,2.1,.1],r:[1.1,2.1,.1],happy:true},carry={l:[-.5,1,.9],r:[.5,1,.9]};
 if(n==0){slab(7,7,0);const pc=T.pc({screenTex:crackTex(T.st.crack)});T.at(pc,-.3,1.95,-.9,0,.1,.09,1.75);s.add(pc);const kb=T.kb();T.at(kb,.3,.2,2.5,0,.1,0,1.2);s.add(kb);
  mini(-.4,3.72,-.5,.5,up,.5);mini(1.4,3.85,-1.2,.9,carry);mini(2.9,0,1.0,-1.4,carry);mini(-2.9,0,1.2,1.5,{r:[1.1,2.1,.1]});mini(-1.2,.35,2.4,.5,carry);mini(1.3,.35,2.6,-.3,up);mini(2.8,0,2.7,-.6,{});mini(-2.6,0,2.8,.9,carry);
  // grúa
  s.add(T.at(T.rbox(.25,6,.25,.04,'org'),2.9,3,-2.7),T.at(T.rbox(4.2,.22,.25,.04,'org'),1.4,6,-2.7),T.at(T.rbox(.05,1.5,.05,.02,'dark'),-.3,5.2,-2.7),T.at(T.rbox(.8,.5,.5,.08,'pc'),-.3,4.4,-2.7,0,.3,.2));s.add(T.debris(40,3.2));
  return{s,iso:{h:18,t:[0,3.6,0]}}}
 if(n==1){slab(7,5,0);slab(7,5,3.7);s.add(T.at(T.rbox(7,7.2,.2,.05,'wall'),0,3.6,-2.5),T.at(T.rbox(.2,7.2,5,.05,'wall'),-3.5,3.6,0));
  const bed=T.bed();T.at(bed,-.7,3.7,-.9,0,0,0,1.05);s.add(bed);s.add(T.at(T.moonwin(),1.9,5.6,-2.38,0,0,0,.72));s.add(T.at(T.rbox(.9,.9,.9,.08,'wood'),2.3,4.15,-1.5),T.at(T.cyl(.2,.36,.4,'eye'),2.3,5.0,-1.5),T.at(T.rbox(3.2,.06,1.6,.03,'cy'),.6,3.74,1.5));
  for(let i=0;i<3;i++){const x=-2.3+i*2.25;s.add(T.at(T.rbox(1.5,.12,.8,.04,'wood'),x,.85,-.9),T.at(T.rbox(.12,.8,.6,.04,'wood'),x-.6,.4,-.9),T.at(T.rbox(.12,.8,.6,.04,'wood'),x+.6,.4,-.9));const ph=T.phone(.62,1.1,chatTex(T.st.chat),.08);T.at(ph,x,1.5,-1.05,-.15,0,0);s.add(ph);mini(x+.1,0,-.05,Math.PI-.7,{l:[-.4,1.2,.9],r:[.4,1.2,.9]})}
  s.add(T.at(T.rbox(6.4,.3,.8,.1,'dark'),0,.4,1.6));for(let i=0;i<5;i++)s.add(T.at(T.card(.52,th(i*3)),-2.6+i*1.2,.98,1.6,-.25,.2,0));mini(3.0,0,.6,-.7,up);
  return{s,iso:{h:18,t:[0,4.6,0]}}}
 slab(7,7,0);const ph=T.phone(3.1,5.9,gridTex(p,T.st.gbg),.35);T.at(ph,-.7,3.0,-1.6,0,.0,0);s.add(ph);s.add(T.at(T.rbox(1.0,.35,4.6,.1,'dark'),.1,.5,1.0));for(let i=0;i<4;i++)s.add(T.at(T.card(.7,th(i*3+1)),.1,1.28,.0+i*1.05,-.1,.35,0));
 mini(-2,0,1.5,.8,up,.5);mini(2.2,0,.2,-.6,carry);mini(2.6,0,2.4,-.6,up);mini(-2.6,0,2.9,.8,carry);mini(1.9,0,-1.8,.2,up);mini(-.7,5.95,-1.6,.6,up,.42);[[2.4,1.5,2.4],[-2.6,1.35,3.2]].forEach((q,i)=>i&&s.add(T.at(T.card(.6,th(i*4+2)),q[0]+.25,.85,q[2]+.35,0,.8,0)));
 for(let i=0;i<3;i++)s.add(T.at(T.card(.7,th(i*2)),2.75,.1+i*.09,-2.7+0*i,-1.57,0,i*.2));
 return{s,iso:{h:18,t:[0,3.6,0]}}}
// ---------- render
let R;function renderer(){if(!R){R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap}return R}
export function draw({s,cam,iso},st,W,H,o={}){const r=renderer();r.setPixelRatio(1);r.setSize(W,H,false);r.toneMapping=st.tone===false?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;r.toneMappingExposure=st.exp||1;
 const S=new THREE.Scene();if(st.bg&&!o.clear)S.background=new THREE.Color(st.bg);if(st.fog)S.fog=new THREE.Fog(st.fog[0],st.fog[1],st.fog[2]);S.add(s);if(st.env&&!o.flat){const pm=new THREE.PMREMGenerator(r);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=st.env}
 let c;if(iso){const h=iso.h/2,w=h*W/H;c=new THREE.OrthographicCamera(-w,w,h,-h,.1,100);const t=V(...iso.t);c.position.copy(t).add(V(20,17,20));c.lookAt(t)}else{const k=o.cam||cam;c=new THREE.PerspectiveCamera(k.f,W/H,.1,100);c.position.set(...k.p);c.lookAt(...k.t);if(k.roll)c.rotateZ(k.roll)}
 if(st.lights&&!o.flat)st.lights(S,THREE,o.n);
 if(o.flat){s.traverse(m=>{if(m.isMesh){m.userData.om=m.material;m.material=o.flat(m)}})}
 r.shadowMap.enabled=!o.flat;const tm=r.toneMapping;if(o.flat)r.toneMapping=THREE.NoToneMapping;r.render(S,c);r.toneMapping=tm;
 if(o.flat)s.traverse(m=>{if(m.isMesh)m.material=m.userData.om});
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(r.domElement,0,0);return cv}
export function passes(sc,st,W,H,o={}){const lin=c=>new THREE.Color().setRGB(c[0]/255,c[1]/255,c[2]/255,THREE.SRGBColorSpace);const kinds=[];let i=0;
 const col=draw(sc,st,W,H,{...o});const nor=draw(sc,{...st,bg:null,tone:false},W,H,{...o,clear:1,flat:m=>new THREE.MeshNormalMaterial()});
 const id=draw(sc,{...st,bg:null,tone:false},W,H,{...o,clear:1,flat:m=>{const k=m.userData.k;let q=kinds.indexOf(k);if(q<0){kinds.push(k);q=kinds.length-1}i++;return new THREE.MeshBasicMaterial({color:lin([(q+1)*8,(i*37)%251,(i*91)%241])})}});
 return{col,nor,id,kinds}}
export const kindAt=(d,p,kinds)=>d[p+3]<128?null:kinds[Math.round(d[p]/8)-1];
export function vox(T,sc,u,mode){sc.s.updateMatrixWorld(true);const items=[];sc.s.traverse(m=>{if(m.isMesh&&m.userData.shape&&!['wall','floor'].includes(m.userData.k)){const b=new THREE.Box3().setFromObject(m);items.push({m,b,inv:m.matrixWorld.clone().invert(),sh:m.userData.shape,k:m.userData.k,sc:m.getWorldScale(V(0,0,0)).x})}});
 const grid=new Map();const pr={eye:9,star:9,green:9,visor:5,night:3,moon:8,frame:4,scr:6,pcs:6,card:6};const q=V(0,0,0);for(const it of items){const s=it.sh,pad=u*(['scr','pcs','card','phone','eye','night','moon'].includes(it.k)?.75:.4)/it.sc;let cd=null;if(it.m.userData.tex){const im=it.m.userData.tex.image;cd={w:im.width,h:im.height,d:im.getContext('2d').getImageData(0,0,im.width,im.height).data}}
  for(let x=Math.floor(it.b.min.x/u)-1;x<=it.b.max.x/u+1;x++)for(let y=Math.floor(it.b.min.y/u)-1;y<=it.b.max.y/u+1;y++)for(let z=Math.floor(it.b.min.z/u)-1;z<=it.b.max.z/u+1;z++){q.set((x+.5)*u,(y+.5)*u,(z+.5)*u).applyMatrix4(it.inv);let ins;
   if(s.t=='box'){const g=(a,A)=>Math.max(Math.abs(a)-(Math.max(A/2,pad)-s.r),0);ins=Math.hypot(g(q.x,s.w),g(q.y,s.h),g(q.z,s.d))<=Math.max(s.r,.0001)}else if(s.t=='ell')ins=(q.x/Math.max(s.rx,pad))**2+(q.y/Math.max(s.ry,pad))**2+(q.z/Math.max(s.rz,pad))**2<=1;else if(s.t=='cyl')ins=Math.hypot(q.x,q.z)<=Math.max(s.r,pad)&&Math.abs(q.y)<=s.h/2;else ins=Math.hypot(q.x,Math.max(Math.abs(q.y)-s.L/2,0),q.z)<=Math.max(s.r,pad);
   if(ins){const key=x+','+y+','+z,P=pr[it.k]||1,old=grid.get(key);if(!old||old.P<P){let c=null;if(cd&&q.z>0){const X=Math.min(cd.w-1,Math.max(0,Math.floor((q.x/s.w+.5)*cd.w))),Y=Math.min(cd.h-1,Math.max(0,Math.floor((.5-q.y/s.h)*cd.h))),o=(Y*cd.w+X)*4;c=[cd.d[o],cd.d[o+1],cd.d[o+2]]}grid.set(key,{x,y,z,k:it.k,P,c})}}}}
 const L=[...grid.values()].filter(v=>!(grid.has((v.x+1)+','+v.y+','+v.z)&&grid.has((v.x-1)+','+v.y+','+v.z)&&grid.has(v.x+','+(v.y+1)+','+v.z)&&grid.has(v.x+','+v.y+','+(v.z+1))));
 const K=new Kit({mat:()=>null,seg:4});const g=K.rbox(u*.98,u*.98,u*.98,u*.12,'x').geometry;const mat=new THREE.MeshStandardMaterial({roughness:.32});const im=new THREE.InstancedMesh(g,mat,L.length);const sg=new THREE.CylinderGeometry(u*.3,u*.3,u*.2,14);const im2=new THREE.InstancedMesh(sg,mat,L.length);const M=new THREE.Matrix4(),C=new THREE.Color();
 L.forEach((v,i)=>{M.makeTranslation((v.x+.5)*u,(v.y+.5)*u,(v.z+.5)*u);im.setMatrixAt(i,M);const top=!grid.has(v.x+','+(v.y+1)+','+v.z);M.makeTranslation((v.x+.5)*u,(v.y+(top?1.08:.5))*u,(v.z+.5)*u);im2.setMatrixAt(i,M);v.c?C.setRGB(v.c[0]/255,v.c[1]/255,v.c[2]/255,THREE.SRGBColorSpace):C.set(T.st.kc[v.k]||'#888');C.offsetHSL(0,0,(rnd()-.5)*.025);im.setColorAt(i,C);im2.setColorAt(i,C)});
 for(const m of[im,im2])m.castShadow=m.receiveShadow=true;const g2=new THREE.Group();g2.add(im,im2);sc.s.traverse(m=>{if(m.isMesh&&['wall','floor'].includes(m.userData.k))g2.add(m.clone())});return g2}

const codeTex=st=>tex(1350,750,(c,w,h)=>{c.fillStyle='#15121A';c.fillRect(0,0,w,h);c.fillStyle='#8f86a0';c.font='600 84px Inter';c.fillText('Escribile esto',90,170);c.fillStyle='#FFF4E6';c.font='800 250px Inter';c.fillText('/verdad',76,455);c.fillStyle='#FF7A3D';c.fillRect(1035,255,26,230);c.fillStyle='#FFF4E6';c.font='600 76px Inter';c.fillText('y deja de darte la razón',90,630)});
const bubTex=st=>tex(1320,660,(c,w,h)=>{c.fillStyle='#FFF7EC';c.fillRect(0,0,w,h);c.fillStyle='#F2672A';c.beginPath();c.arc(150,190,76,0,7);c.fill();c.fillStyle='#8b7f74';c.font='600 70px Inter';c.fillText('vos',260,175);c.fillStyle='#17141c';c.font='800 210px Inter';c.fillText('VERDAD',240,390);c.fillStyle='#F2672A';c.font='600 74px Inter';c.fillText('Responder',250,540)});
