import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Nadie habla de lo duro que es pasar de esto… a esto" (estructura @stratodiez): local lleno un sábado → vacío un martes
// → giro: el plan que armó Claudio para ese martes y lo que pasó de verdad (sin humo: no se llenó como un sábado, pero ya no está vacío).

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

export const Lu: React.FC<{gesto?: 'triste' | 'feliz' | 'sorpresa'; f: number; size?: number}> = ({gesto = 'feliz', f, size = 260}) => (
  <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
    <g transform={`translate(0 ${Math.sin(f / 12) * 2 + (gesto === 'triste' ? 6 : 0)})`}>
      <path d="M 30 260 Q 34 176 110 168 Q 186 176 190 260 Z" fill="#f4f1e8" stroke={LINEA} strokeWidth={6} />
      <path d="M 66 260 L 70 186 L 150 186 L 154 260 Z" fill="#6b3a1f" stroke={LINEA} strokeWidth={5} />
      <text x="110" y="232" textAnchor="middle" fontSize="30">☕</text>
      {/* pelo con flequillo y gorro de lana */}
      <path d="M 50 130 Q 40 60 110 56 Q 180 60 170 130 Q 172 170 150 176 L 70 176 Q 48 170 50 130 Z" fill="#2a1a3a" stroke={LINEA} strokeWidth={5} />
      <ellipse cx="110" cy="118" rx="48" ry="54" fill="#e8b48e" stroke={LINEA} strokeWidth={6} />
      <path d="M 62 96 Q 80 76 110 86 Q 140 76 158 96 L 158 80 L 62 80 Z" fill="#2a1a3a" />
      <path d="M 56 74 Q 60 30 110 28 Q 160 30 164 74 Z" fill="#e53935" stroke={LINEA} strokeWidth={5} />
      <rect x="54" y="66" width="112" height="18" rx="8" fill="#c62828" stroke={LINEA} strokeWidth={5} />
      <circle cx="110" cy="24" r="12" fill="#f4f1e8" stroke={LINEA} strokeWidth={4} />
      {gesto === 'feliz' ? (
        <path d="M 80 118 Q 88 108 96 118 M 124 118 Q 132 108 140 118" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : gesto === 'sorpresa' ? (
        <>
          <circle cx="88" cy="116" r="9" fill="white" stroke={LINEA} strokeWidth={4} />
          <circle cx="132" cy="116" r="9" fill="white" stroke={LINEA} strokeWidth={4} />
          <circle cx="88" cy="117" r="4" fill={LINEA} />
          <circle cx="132" cy="117" r="4" fill={LINEA} />
        </>
      ) : (
        <>
          <path d="M 80 120 Q 88 126 96 120 M 124 120 Q 132 126 140 120" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 78 104 L 96 108 M 142 104 L 124 108" stroke={LINEA} strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      <circle cx="74" cy="134" r="3" fill="#8a4a2a" />
      <circle cx="80" cy="140" r="3" fill="#8a4a2a" />
      <ellipse cx="76" cy="140" rx="10" ry="6" fill="#ff8a8a" opacity={0.5} />
      <ellipse cx="144" cy="140" rx="10" ry="6" fill="#ff8a8a" opacity={0.5} />
      {gesto === 'triste' ? <path d="M 96 156 Q 110 146 124 156" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" /> : gesto === 'sorpresa' ? <ellipse cx="110" cy="152" rx="10" ry="12" fill="#7a2a2a" stroke={LINEA} strokeWidth={3} /> : <path d="M 94 148 Q 110 164 126 148" stroke={LINEA} strokeWidth={5} fill="#7a2a2a" />}
    </g>
  </svg>
);

// persona simple del público
const Cliente: React.FC<{x: number; y: number; k: number; f: number; laptop?: boolean; s?: number}> = ({x, y, k, f, laptop, s = 1}) => {
  const c = ['#5B8CFF', '#e53935', '#2ED47A', '#FFC857', '#C86BFA', '#3DD6FF', '#ff7a3d'][k % 7];
  const piel = ['#f2c49b', '#c98e6a', '#8a5a3a', '#f6cfa6'][k % 4];
  const bob = Math.sin(f / 5 + k) * 4;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
      <svg viewBox="0 0 100 140" width={100} height={140}>
        <path d="M 10 140 Q 12 80 50 76 Q 88 80 90 140 Z" fill={c} stroke={LINEA} strokeWidth={5} />
        <circle cx="50" cy="46" r="30" fill={piel} stroke={LINEA} strokeWidth={5} />
        <path d={`M 22 40 Q 26 ${10 + (k % 3) * 4} 50 14 Q 74 ${10 + (k % 2) * 6} 78 40 Q 60 26 22 40 Z`} fill={['#2a1a10', '#6b3a1f', '#c9a24a', '#1a1020'][k % 4]} />
        <circle cx="40" cy="48" r="3.5" fill={LINEA} />
        <circle cx="60" cy="48" r="3.5" fill={LINEA} />
        <path d="M 40 60 Q 50 68 60 60" stroke={LINEA} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {laptop && <rect x="18" y="96" width="64" height="40" rx="4" fill="#9aa" stroke={LINEA} strokeWidth={4} />}
      </svg>
    </div>
  );
};

const Cafe: React.FC<{f: number; children?: React.ReactNode; noche?: boolean}> = ({f, children, noche}) => (
  <div style={{position: 'absolute', left: 0, top: 380, width: 1080, height: 860, overflow: 'hidden'}}>
    <svg viewBox="0 0 1080 860" width={1080} height={860} style={{position: 'absolute', inset: 0}}>
      <rect width="1080" height="860" fill={noche ? '#3a2e2a' : '#f3d9b1'} />
      {Array.from({length: 10}, (_, k) => <rect key={k} x={k * 108} y="0" width="54" height="520" fill={noche ? '#33282a' : '#edcfa2'} />)}
      <rect x="0" y="520" width="1080" height="340" fill={noche ? '#4a3426' : '#a8724a'} />
      {Array.from({length: 12}, (_, k) => <line key={k} x1={k * 100} y1={520} x2={k * 100 - 60} y2={860} stroke="#0002" strokeWidth={4} />)}
      {/* pizarra y lámparas */}
      <rect x="380" y="60" width="320" height="200" rx="10" fill="#2a2e2a" stroke="#6b4a2a" strokeWidth={12} />
      <text x="540" y="130" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="40" fill="white">CAFÉ DE LU</text>
      <text x="540" y="190" textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize="28" fill="#f3d9b1">café · medialunas</text>
      {[200, 880].map((x) => <g key={x}><line x1={x} y1={0} x2={x} y2={120} stroke="#333" strokeWidth={4} /><path d={`M ${x - 40} 160 Q ${x} 100 ${x + 40} 160 Z`} fill="#FFC857" stroke={LINEA} strokeWidth={5} /></g>)}
      {/* mesas */}
      {[180, 540, 900].map((x) => <g key={x}><ellipse cx={x} cy={640} rx="110" ry="26" fill="#6b4a2a" stroke={LINEA} strokeWidth={5} /><rect x={x - 10} y={650} width="20" height="130" fill="#4d3420" stroke={LINEA} strokeWidth={4} /></g>)}
    </svg>
    {children}
  </div>
);

// ---------- 1. GOLPE: sábado lleno ----------
export const SabadoLleno: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Cafe f={f}>
        {Array.from({length: 22}, (_, k) => <Cliente key={k} x={(k % 11) * 98 - 10} y={k < 11 ? 420 : 560} k={k} f={f} s={k < 11 ? 0.9 : 1.1} />)}
      </Cafe>
      <div style={{position: 'absolute', left: 60, top: 400, background: acento, color: '#140d08', border: `5px solid ${LINEA}`, borderRadius: 14, padding: '4px 18px', fontWeight: 900, fontSize: 48, transform: 'rotate(-4deg)', zIndex: 4}}>SÁBADO 🔥</div>
      <div style={{position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. MARTES VACÍO: planta rodadora, una mosca, Lu triste ----------
export const MartesVacio: React.FC<Base> = ({acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rx = interpolate(f, [0, duracion], [-200, 1200]);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, filter: 'saturate(0.45)'}}>
      <Cafe f={f}>
        <div style={{position: 'absolute', left: rx, top: 690 - Math.abs(Math.sin(f / 5)) * 60, fontSize: 120, transform: `rotate(${f * 12}deg)`}}>
          <svg viewBox="0 0 100 100" width={130} height={130}>{Array.from({length: 10}, (_, k) => <circle key={k} cx={50} cy={50} r={10 + k * 4} fill="none" stroke="#a88a5a" strokeWidth={4} strokeDasharray={`${8 + k} ${6 + k}`} />)}</svg>
        </div>
        <div style={{position: 'absolute', left: 420, top: 380}}><Lu gesto="triste" f={f} size={240} /></div>
        <div style={{position: 'absolute', left: 540 + Math.sin(f / 3) * 200, top: 200 + Math.cos(f / 2) * 80, fontSize: 40}}>🪰</div>
      </Cafe>
      <div style={{position: 'absolute', left: 60, top: 400, background: '#555', color: 'white', border: `5px solid ${LINEA}`, borderRadius: 14, padding: '4px 18px', fontWeight: 900, fontSize: 48, transform: `rotate(-4deg) scale(${pop(f, fps, 0, 220)})`, zIndex: 4}}>MARTES 16 H</div>
      <div style={{position: 'absolute', left: 70, top: 490, ...mono, fontWeight: 900, fontSize: 34, color: '#ddd', background: '#000a', borderRadius: 10, padding: '2px 12px', zIndex: 4}}>clientes: 0</div>
    </AbsoluteFill>
  );
};

// ---------- 3. EL PLAN DEL MARTES: Claudio pega 3 notas en la pizarra ----------
export const PlanMartes: React.FC<Base & {notas: string[]}> = ({notas, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#1c1510'}}>
      <div style={{position: 'absolute', left: 60, top: 220, width: 960, height: 900, background: '#2a2e2a', border: '18px solid #6b4a2a', borderRadius: 20, boxShadow: `10px 10px 0 ${LINEA}`}}>
        <div style={{textAlign: 'center', fontWeight: 900, fontSize: 64, marginTop: 30, color: 'white', fontFamily: theme.fuente}}>PLAN MARTES</div>
        <div style={{height: 6, width: 400, margin: '6px auto', background: acento, borderRadius: 3}} />
        {notas.map((n, k) => {
          const en = 6 + k * Math.round(duracion / 4);
          const s = pop(f, fps, en, 220);
          return (
            <div key={k} style={{margin: '30px 50px 0', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${(1 - s) * 900}px) rotate(${(k - 1) * 1.5}deg)`}}>
              <div style={{width: 80, height: 80, borderRadius: 40, background: acento, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 48, color: '#140d08', border: `5px solid ${LINEA}`, flexShrink: 0}}>{k + 1}</div>
              <div style={{background: '#fff59d', color: LINEA, border: `4px solid ${LINEA}`, padding: '14px 20px', fontWeight: 800, fontSize: 36, lineHeight: 1.15, boxShadow: '6px 6px 0 #0007'}}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 760, top: 950}}><Robot size={250} pose="senala" emocion="enfocado" mirarX={-1} /></div>
      <div style={{position: 'absolute', left: 60, top: 960}}><Lu gesto="sorpresa" f={f} size={230} /></div>
    </AbsoluteFill>
  );
};

// ---------- 4. EL MARTES SIGUIENTE: no es un sábado, pero ya no está vacío ----------
export const MartesSiguiente: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.55);
  const s = pop(f, fps, selloEn, 260);
  const llegan = [0, 1, 2, 3, 4, 5, 6];
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Cafe f={f}>
        {llegan.map((k) => {
          const p = pop(f, fps, 2 + k * 4, 200);
          const dest = [60, 230, 420, 600, 790, 140, 880][k];
          return <div key={k} style={{position: 'absolute', left: -150 + (dest + 150) * p, top: 0}}><Cliente x={0} y={k < 5 ? 520 : 400} k={k + 3} f={f} laptop={k % 2 === 0} s={k < 5 ? 1.1 : 0.9} /></div>;
        })}
        <div style={{position: 'absolute', left: 440, top: 260}}><Lu gesto="feliz" f={f} size={200} /></div>
        {/* wifi y enchufes para estudiantes */}
        <div style={{position: 'absolute', left: 860, top: 220, fontSize: 70, transform: `scale(${1 + Math.sin(f / 4) * 0.08})`}}>📶</div>
      </Cafe>
      <div style={{position: 'absolute', left: 60, top: 400, background: theme.color.ok, color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 14, padding: '4px 18px', fontWeight: 900, fontSize: 48, transform: `rotate(-4deg) scale(${pop(f, fps, 0, 220)})`, zIndex: 4}}>MARTES SIGUIENTE</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1080, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-4deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};
