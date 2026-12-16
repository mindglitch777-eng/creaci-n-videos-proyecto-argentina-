import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 1: "3 mensajes que tenés que mandar esta Navidad a tus clientes" (lista práctica de temporada).
// Perfumería de Clara. Calendario de adviento gigante; los agentes son duendes-robot que envuelven cada mensaje como regalo
// y al final un trineo de Claudios reparte los mensajes sobre la ciudad. Navidad argentina: 35 grados.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ROJO = '#d62839';
const VERDE = '#1f8a4c';

export const Clara: React.FC<{gesto?: 'feliz' | 'acalorada' | 'sorpresa'; f: number; size?: number}> = ({gesto = 'feliz', f, size = 280}) => (
  <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
    <g transform={`translate(0 ${Math.sin(f / 12) * 2})`}>
      <path d="M 30 260 Q 34 176 110 168 Q 186 176 190 260 Z" fill="#7a3fa0" stroke={LINEA} strokeWidth={6} />
      {Array.from({length: 9}, (_, k) => <circle key={k} cx={74 + k * 9} cy={178 + Math.sin((k / 8) * Math.PI) * 16} r={5} fill="#fdfbf4" stroke={LINEA} strokeWidth={2} />)}
      {/* melena carré */}
      <path d="M 50 150 Q 40 60 110 52 Q 180 60 170 150 L 150 150 Q 156 90 110 84 Q 64 90 70 150 Z" fill="#c0392b" stroke={LINEA} strokeWidth={5} />
      <ellipse cx="110" cy="116" rx="46" ry="52" fill="#f6d2b4" stroke={LINEA} strokeWidth={6} />
      <path d="M 64 100 Q 100 64 156 96 Q 120 82 64 108 Z" fill="#c0392b" />
      {/* gorro de Papá Noel */}
      <path d="M 62 76 Q 96 10 160 30 Q 176 40 182 70 L 156 70 Q 150 50 130 48 Q 100 50 90 76 Z" fill={ROJO} stroke={LINEA} strokeWidth={5} />
      <rect x="58" y="68" width="110" height="20" rx="10" fill="white" stroke={LINEA} strokeWidth={5} />
      <circle cx="184" cy="74" r="13" fill="white" stroke={LINEA} strokeWidth={4} />
      {gesto === 'feliz' ? (
        <path d="M 82 118 Q 90 108 98 118 M 122 118 Q 130 108 138 118" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="90" cy="118" r={gesto === 'sorpresa' ? 8 : 6} fill={LINEA} />
          <circle cx="130" cy="118" r={gesto === 'sorpresa' ? 8 : 6} fill={LINEA} />
        </>
      )}
      <path d="M 80 104 Q 90 100 100 104 M 120 104 Q 130 100 140 104" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx="78" cy="138" rx="10" ry="6" fill="#ff7a9a" opacity={0.6} />
      <ellipse cx="142" cy="138" rx="10" ry="6" fill="#ff7a9a" opacity={0.6} />
      {gesto === 'sorpresa' ? <ellipse cx="110" cy="152" rx="9" ry="11" fill="#b0203a" stroke={LINEA} strokeWidth={3} /> : <path d="M 94 146 Q 110 160 126 146" stroke={LINEA} strokeWidth={5} fill="#b0203a" />}
      {gesto === 'acalorada' && <path d={`M 160 110 q 4 ${8 + (f % 10)} 0 ${14 + (f % 10)}`} stroke="#8fd0ff" strokeWidth={5} fill="none" />}
    </g>
  </svg>
);

const GorroDuende: React.FC<{color?: string}> = ({color = VERDE}) => (
  <svg viewBox="0 0 120 80" width={120} height={80} style={{position: 'absolute', left: 14, top: -34, overflow: 'visible'}}>
    <path d="M 10 70 Q 40 0 110 20 L 96 40 Q 70 30 60 70 Z" fill={color} stroke={LINEA} strokeWidth={5} />
    <circle cx="110" cy="20" r="10" fill="white" stroke={LINEA} strokeWidth={4} />
    <rect x="4" y="62" width="70" height="14" rx="7" fill="white" stroke={LINEA} strokeWidth={4} />
  </svg>
);

const Duende: React.FC<{size?: number; color?: string; pose?: 'trabaja' | 'festeja' | 'flota'; desfase?: number}> = ({size = 150, color = '#FF7A3D', pose = 'trabaja', desfase = 0}) => (
  <div style={{position: 'relative', width: size, height: size}}>
    <div style={{transform: `scale(${size / 150})`, transformOrigin: '0 0', position: 'relative', width: 150, height: 150}}>
      <Robot size={150} color={color} pose={pose} emocion="feliz" desfase={desfase} />
      <GorroDuende color={desfase % 2 ? ROJO : VERDE} />
    </div>
  </div>
);

const SolNavidad: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', right: 40, top: 400, width: 200, height: 200}}>
    <svg viewBox="0 0 200 200" width={200} height={200} style={{overflow: 'visible'}}>
      {Array.from({length: 12}, (_, k) => <line key={k} x1={100} y1={100} x2={100 + Math.cos(k * 0.52 + f / 30) * 100} y2={100 + Math.sin(k * 0.52 + f / 30) * 100} stroke="#FFC857" strokeWidth={8} strokeLinecap="round" />)}
      <circle cx="100" cy="100" r="62" fill="#FFC857" stroke={LINEA} strokeWidth={6} />
      <path d="M 70 100 Q 80 90 90 100 M 110 100 Q 120 90 130 100" stroke={LINEA} strokeWidth={5} fill="none" />
      <path d="M 84 120 Q 100 132 116 120" stroke={LINEA} strokeWidth={5} fill="none" />
      <path d="M 60 60 Q 100 0 150 40 L 138 56 Q 110 40 80 70 Z" fill={ROJO} stroke={LINEA} strokeWidth={5} />
    </svg>
    <div style={{position: 'absolute', left: 30, top: 180, ...mono, fontWeight: 900, fontSize: 36, color: '#ff7a3d'}}>35°C</div>
  </div>
);

// calendario de adviento: 24 puertitas, 3 brillan
const PUERTAS_CLAVE = [19, 21, 22];
const Calendario: React.FC<{f: number; abierta?: number; t?: number}> = ({f, abierta = -1, t = 0}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, padding: 22, background: '#8b1e2c', border: `8px solid ${LINEA}`, borderRadius: 26, boxShadow: `10px 10px 0 ${LINEA}`, width: 760}}>
    {Array.from({length: 24}, (_, k) => {
      const clave = PUERTAS_CLAVE.indexOf(k);
      const brilla = clave >= 0;
      const abre = clave === abierta ? t : 0;
      return (
        <div key={k} style={{position: 'relative', height: 92, perspective: 400}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: '#fff3c4', border: `4px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontSize: 44}}>{brilla ? ['💌', '🎁', '⏰'][clave] : ''}</div>
          <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: brilla ? '#FFC857' : k % 2 ? '#c0392b' : VERDE, border: `4px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 36, color: brilla ? LINEA : 'white', transformOrigin: '0 50%', transform: `rotateY(${-abre * 110}deg)`, boxShadow: brilla ? `0 0 ${16 + Math.sin(f / 4) * 10}px #FFC857` : 'none'}}>{k + 1}</div>
        </div>
      );
    })}
  </div>
);

// ---------- 1. GOLPE ----------
export const AdvientoHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #3a1420, #12060a 75%)'}}>
      <SolNavidad f={f} />
      <div style={{position: 'absolute', left: 160, top: 440, transform: `scale(${pop(f, fps, 2, 180) * 0.75})`, transformOrigin: '0 0'}}><Calendario f={f} /></div>
      <div style={{position: 'absolute', left: 30, top: 900}}><Clara gesto="acalorada" f={f} size={300} /></div>
      <div style={{position: 'absolute', left: 640, top: 940}}><Duende size={200} pose="flota" desfase={1} /></div>
      <div style={{position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. CADA PUERTITA: se abre, el mensaje, los duendes lo envuelven ----------
export const PuertaMensaje: React.FC<Base & {n: number; titulo: string; mensaje: string; dia: string}> = ({n, titulo, mensaje, dia, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const abre = entre(f, 2, 12);
  const envuelve = Math.round(duracion * 0.62);
  const e = entre(f, envuelve, envuelve + 10);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #3a1420, #12060a 75%)'}}>
      <div style={{position: 'absolute', left: 60, top: 220, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 100, height: 100, borderRadius: 24, background: '#FFC857', color: LINEA, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 64, border: `5px solid ${LINEA}`, boxShadow: `6px 6px 0 ${LINEA}`, transform: 'rotate(-6deg)'}}>{n + 1}</div>
        <div style={{fontWeight: 900, fontSize: 56, lineHeight: 1.05, maxWidth: 820}}>{titulo}</div>
      </div>
      <div style={{position: 'absolute', left: 300, top: 400, transform: 'scale(0.6)', transformOrigin: '0 0'}}><Calendario f={f} abierta={n} t={abre} /></div>
      {/* el mensaje sale de la puertita */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 720, transform: `scale(${pop(f, fps, 10, 200) * (1 - e * 0.55)}) translateY(${e * 80}px)`, transformOrigin: '50% 0'}}>
        <div style={{background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 26, padding: 20, boxShadow: `10px 10px 0 ${LINEA}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12}}><Logo marca="whatsapp" size={42} /><div style={{fontWeight: 800, fontSize: 28, color: '#8fa3ad'}}>Perfumería Clara · programado {dia}</div></div>
          <div style={{background: '#005c4b', borderRadius: 18, padding: '14px 18px', fontSize: 34, fontWeight: 700, lineHeight: 1.2, color: 'white'}}>{Array.from(mensaje).slice(0, Math.floor(entre(f, 12, envuelve - 4) * Array.from(mensaje).length)).join('')}</div>
        </div>
      </div>
      {/* papel de regalo que lo envuelve */}
      {e > 0 && (
        <div style={{position: 'absolute', left: 290, top: 760, width: 500, height: 300, transform: `scale(${e})`, background: `repeating-linear-gradient(45deg, ${ROJO}, ${ROJO} 26px, #fdfbf4 26px, #fdfbf4 52px)`, border: `7px solid ${LINEA}`, borderRadius: 20}}>
          <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 40, marginLeft: -20, background: '#FFC857', borderLeft: `4px solid ${LINEA}`, borderRight: `4px solid ${LINEA}`}} />
          <div style={{position: 'absolute', left: '50%', top: -50, marginLeft: -60, fontSize: 100}}>🎀</div>
        </div>
      )}
      {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: k ? 800 : 60, top: 1040 - (e > 0 ? Math.abs(Math.sin((f + k * 4) / 3)) * 30 : 0)}}><Duende size={180} pose={e > 0 ? 'festeja' : 'trabaja'} color={k ? '#5B8CFF' : '#FF7A3D'} desfase={k + n} /></div>)}
      <Explosion x={540} y={900} alFrame={envuelve + 10} color="#FFC857" cantidad={40} radio={500} semilla={`r${n}`} />
    </AbsoluteFill>
  );
};

// ---------- 3. EL TRINEO: los Claudios reparten los mensajes sobre la ciudad ----------
export const TrineoMensajes: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const x = interpolate(f, [0, duracion], [-700, 1200]);
  const y = 520 + Math.sin(f / 8) * 30;
  const selloEn = Math.round(duracion * 0.55);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #1a2a6c, #b21f1f 75%, #fdbb2d)'}}>
      {/* ciudad de noche de verano */}
      <svg width="1080" height="700" style={{position: 'absolute', left: 0, top: 1000}}>
        {Array.from({length: 10}, (_, k) => {
          const h = 180 + random(`c${k}`) * 300;
          return <g key={k}><rect x={k * 112 - 8} y={700 - h} width={108} height={h} fill="#1a1020" />{Array.from({length: 8}, (_, j) => <rect key={j} x={k * 112 + 10 + (j % 2) * 44} y={700 - h + 20 + Math.floor(j / 2) * 50} width={24} height={30} fill="#FFC857" opacity={0.8} />)}</g>;
        })}
      </svg>
      {/* trineo con renos-Claudio */}
      <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-end', gap: 0}}>
        <div style={{position: 'relative', width: 300, height: 180}}>
          <svg viewBox="0 0 300 180" width={300} height={180}>
            <path d="M 20 60 L 260 60 Q 280 120 240 140 L 40 140 Q 10 120 20 60 Z" fill={ROJO} stroke={LINEA} strokeWidth={7} />
            <path d="M 10 160 L 270 160 Q 300 160 290 140" stroke="#FFC857" strokeWidth={8} fill="none" />
          </svg>
          {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 40 + k * 70, top: 10 - k * 6, fontSize: 56}}>🎁</div>)}
        </div>
        {[0, 1, 2].map((k) => <div key={k} style={{marginLeft: 10, transform: `translateY(${Math.sin(f / 4 + k) * 10}px)`}}><Duende size={130} pose="flota" color={['#FF7A3D', '#5B8CFF', '#2ED47A'][k]} desfase={k} /></div>)}
      </div>
      {/* mensajes que caen sobre la ciudad */}
      {Array.from({length: 18}, (_, k) => {
        const nace = k * 4;
        if (f < nace) return null;
        const t = Math.min(1, (f - nace) / 30);
        const x0 = interpolate(nace, [0, duracion], [-700, 1200]) + 150;
        return <div key={k} style={{position: 'absolute', left: x0 + (random(`m${k}`) - 0.5) * 120, top: y + 120 + t * (500 + random(`n${k}`) * 300), opacity: 1 - Math.max(0, t - 0.8) * 5, transform: `scale(${0.8 + t * 0.4})`}}><Logo marca="whatsapp" size={56} /></div>;
      })}
      <div style={{position: 'absolute', left: 60, top: 230, ...mono, fontWeight: 900, fontSize: 30, background: '#000b', border: `4px solid #FFC857`, borderRadius: 14, padding: '6px 16px', color: '#FFC857'}}>20/12 · 22/12 · 23/12 → PROGRAMADOS</div>
      <div style={{position: 'absolute', left: 40, top: 840}}><Clara gesto="feliz" f={f} size={240} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid #FFC857`, color: '#FFC857', background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 60, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};
