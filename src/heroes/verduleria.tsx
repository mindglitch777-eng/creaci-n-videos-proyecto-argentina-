import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 10: "Claude fue dueño de la verdulería por un día" (un día en horas, con el sol cruzando el cielo).
// Rosa, la dueña de rulos, mira desde su silla. Las verduras tienen cara: los tomates maduros sudan,
// el zapallo, el puerro y la zanahoria saltan a la bolsa del combo. A la noche Claude le devuelve las llaves.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const VERDE = '#2a8a4a';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Rosa: React.FC<{f: number; gesto?: 'duda' | 'feliz'; llaves?: boolean; size?: number}> = ({f, gesto = 'duda', llaves = false, size = 260}) => (
  <svg viewBox="0 0 240 300" width={size} height={size * (300 / 240)} style={{overflow: 'visible'}}>
    <path d="M 30 300 Q 34 196 120 186 Q 206 196 210 300 Z" fill="#7a3fa0" stroke={LINEA} strokeWidth={6} />
    <path d="M 70 200 L 80 300 L 160 300 L 170 200 Z" fill={VERDE} stroke={LINEA} strokeWidth={5} />
    {/* rulos */}
    {Array.from({length: 11}, (_, k) => <circle key={k} cx={60 + (k % 6) * 24} cy={70 + Math.floor(k / 6) * 26 + (k % 2) * 6} r={18} fill="#cfcfd8" stroke={LINEA} strokeWidth={4} />)}
    <ellipse cx="120" cy="128" rx="50" ry="54" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
    <circle cx="70" cy="120" r="16" fill="#cfcfd8" stroke={LINEA} strokeWidth={4} /><circle cx="170" cy="120" r="16" fill="#cfcfd8" stroke={LINEA} strokeWidth={4} />
    <circle cx="100" cy="124" r="15" fill="#ffffff55" stroke={LINEA} strokeWidth={4} /><circle cx="140" cy="124" r="15" fill="#ffffff55" stroke={LINEA} strokeWidth={4} />
    {gesto === 'feliz' ? (
      <path d="M 92 126 Q 100 118 108 126 M 132 126 Q 140 118 148 126" stroke={LINEA} strokeWidth={4} fill="none" />
    ) : (
      <><circle cx="100" cy="126" r="4" fill={LINEA} /><circle cx="140" cy="126" r="4" fill={LINEA} /><path d="M 86 104 L 112 110 M 132 100 Q 144 96 154 104" stroke={LINEA} strokeWidth={4} fill="none" /></>
    )}
    {gesto === 'feliz' ? <path d="M 104 156 Q 120 170 136 156" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" /> : <path d={`M 106 160 Q 120 ${156 + Math.sin(f / 10) * 2} 136 162`} stroke={LINEA} strokeWidth={5} fill="none" />}
    {llaves && (
      <g transform={`translate(196 ${210 + Math.sin(f / 4) * 8}) rotate(${Math.sin(f / 3) * 20})`}>
        <circle cx="0" cy="0" r="16" fill="none" stroke={ORO} strokeWidth={6} />
        <path d="M 10 10 L 34 40 M 26 30 l 8 -6 M 30 36 l 8 -6" stroke={ORO} strokeWidth={6} />
        <path d="M -10 12 L -24 44 M -20 34 l -8 -4" stroke="#c0c0c0" strokeWidth={6} />
      </g>
    )}
  </svg>
);

type Verdura = 'tomate' | 'zapallo' | 'puerro' | 'zanahoria' | 'lechuga';
export const Verdu: React.FC<{tipo: Verdura; f: number; cara?: 'suda' | 'feliz' | 'normal'; size?: number}> = ({tipo, f, cara = 'normal', size = 90}) => {
  const cuerpo = {
    tomate: <><circle cx="50" cy="56" r="38" fill="#e03b2c" stroke={LINEA} strokeWidth={5} /><path d="M 36 22 L 50 30 L 64 22 L 58 34 L 50 28 L 42 34 Z" fill="#2a8a4a" stroke={LINEA} strokeWidth={3} /></>,
    zapallo: <><ellipse cx="50" cy="58" rx="44" ry="36" fill="#f08a24" stroke={LINEA} strokeWidth={5} /><path d="M 30 26 Q 24 58 30 92 M 70 26 Q 76 58 70 92" stroke="#c96a10" strokeWidth={4} fill="none" /><rect x="44" y="12" width="12" height="16" fill="#6b3e1f" stroke={LINEA} strokeWidth={3} /></>,
    puerro: <><rect x="36" y="30" width="28" height="68" rx="12" fill="#f3f0dc" stroke={LINEA} strokeWidth={5} /><path d="M 38 34 L 24 -10 M 50 30 L 50 -16 M 62 34 L 78 -10" stroke="#2a8a4a" strokeWidth={10} strokeLinecap="round" /></>,
    zanahoria: <><path d="M 22 30 L 78 30 L 52 100 Z" fill="#ff8a24" stroke={LINEA} strokeWidth={5} /><path d="M 40 28 L 30 4 M 50 28 L 50 0 M 60 28 L 70 4" stroke="#2a8a4a" strokeWidth={8} strokeLinecap="round" /></>,
    lechuga: <><circle cx="50" cy="58" r="40" fill="#7ad04a" stroke={LINEA} strokeWidth={5} /><path d="M 20 50 Q 50 30 80 50 M 24 70 Q 50 52 76 70" stroke="#4a9a2a" strokeWidth={4} fill="none" /></>,
  }[tipo];
  const cy = tipo === 'zanahoria' ? 50 : 60;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{overflow: 'visible'}}>
      {cuerpo}
      {cara === 'feliz' ? (
        <path d={`M 38 ${cy} Q 42 ${cy - 6} 46 ${cy} M 54 ${cy} Q 58 ${cy - 6} 62 ${cy}`} stroke={LINEA} strokeWidth={3} fill="none" />
      ) : (
        <><circle cx="42" cy={cy} r="3.5" fill={LINEA} /><circle cx="58" cy={cy} r="3.5" fill={LINEA} /></>
      )}
      <path d={cara === 'suda' ? `M 42 ${cy + 14} Q 50 ${cy + 9} 58 ${cy + 14}` : `M 42 ${cy + 10} Q 50 ${cy + 16} 58 ${cy + 10}`} stroke={LINEA} strokeWidth={3} fill="none" />
      {cara === 'suda' && <path d={`M 76 ${30 + (f % 16)} q -5 9 0 12 q 5 -3 0 -12 Z`} fill="#a8d0ff" stroke={LINEA} strokeWidth={1.5} />}
    </svg>
  );
};

const Cajon: React.FC<{tipo: Verdura; f: number; cara?: 'suda' | 'feliz' | 'normal'; vacio?: number}> = ({tipo, f, cara, vacio = 0}) => (
  <div style={{position: 'relative', width: 200, height: 150}}>
    {Array.from({length: 5}, (_, k) => k >= 5 - Math.round(vacio * 5) ? null : <div key={k} style={{position: 'absolute', left: 6 + (k % 3) * 60, top: k < 3 ? 6 : -30, transform: `translateY(${Math.sin(f / 6 + k) * 2}px)`}}><Verdu tipo={tipo} f={f + k * 4} cara={cara} size={72} /></div>)}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 80, background: '#c9944a', border: `5px solid ${LINEA}`, borderRadius: 6}}>
      {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 22 + k * 26, height: 6, background: '#a8783a'}} />)}
    </div>
  </div>
);

// el sol cruza el cielo según la hora
const Cielo: React.FC<{hora: number; f: number}> = ({hora, f}) => {
  const t = (hora - 6) / 15;
  const a = Math.PI * (1 - t);
  const noche = hora >= 20;
  return (
    <svg width={1080} height={520} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={noche ? '#0e1630' : hora < 9 ? '#ff9a5a' : hora > 16 ? '#ff7a3d' : '#4fb3ff'} /><stop offset="1" stopColor={noche ? '#2a1a40' : '#ffd9a0'} /></linearGradient></defs>
      <rect width="1080" height="520" fill="url(#cielo)" />
      <path d="M 80 500 A 460 330 0 0 1 1000 500" stroke="#ffffff55" strokeWidth={4} strokeDasharray="10 10" fill="none" />
      {noche ? (
        <circle cx={880} cy={260} r={50} fill="#fdfbf4" stroke={LINEA} strokeWidth={5} />
      ) : (
        <g transform={`translate(${540 + Math.cos(a) * 460} ${500 - Math.sin(a) * 330})`}>
          {Array.from({length: 8}, (_, k) => <line key={k} x1={Math.cos(k * 0.785 + f / 30) * 62} y1={Math.sin(k * 0.785 + f / 30) * 62} x2={Math.cos(k * 0.785 + f / 30) * 84} y2={Math.sin(k * 0.785 + f / 30) * 84} stroke={ORO} strokeWidth={8} strokeLinecap="round" />)}
          <circle r="48" fill={ORO} stroke={LINEA} strokeWidth={5} />
        </g>
      )}
    </svg>
  );
};

const Puesto: React.FC<{hora: number; f: number; children?: React.ReactNode}> = ({hora, f, children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#2a1a14'}}>
    <Cielo hora={hora} f={f} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* toldo verde y blanco */}
      <path d="M -20 500 L 1100 500 L 1080 600 L 0 600 Z" fill={VERDE} stroke={LINEA} strokeWidth={7} />
      {Array.from({length: 12}, (_, k) => <path key={k} d={`M ${k * 94} 500 L ${k * 94 + 47} 500 L ${k * 92 + 47} 600 L ${k * 92} 600 Z`} fill="#fdfbf4" />)}
      {Array.from({length: 12}, (_, k) => <path key={k} d={`M ${k * 92} 600 Q ${k * 92 + 46} 640 ${k * 92 + 92} 600`} fill={k % 2 ? '#fdfbf4' : VERDE} stroke={LINEA} strokeWidth={5} />)}
      <rect x="0" y="640" width="1080" height="1280" fill="#3a2418" />
      <rect x="0" y="1060" width="1080" height="40" fill="#6b3e1f" stroke={LINEA} strokeWidth={6} />
    </svg>
    <div style={{position: 'absolute', left: 30, top: 170, ...mono, fontWeight: 900, fontSize: 64, color: 'white', background: '#000a', padding: '4px 22px', borderRadius: 16, border: `5px solid ${ORO}`}}>{String(hora).padStart(2, '0')}:00</div>
    {children}
  </AbsoluteFill>
);

const ClaudioVerdulero: React.FC<{size?: number; pose?: 'flota' | 'saluda' | 'senala' | 'festeja' | 'trabaja' | 'brazos-abiertos'}> = ({size = 220, pose = 'flota'}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: size, height: size * 1.25}}>
      <Robot size={size} pose={pose} emocion="feliz" />
      <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateY(${Math.sin(f / 9) * 10}px)`}}>
        <path d="M 96 196 L 204 196 L 214 318 L 86 318 Z" fill={VERDE} stroke={LINEA} strokeWidth={4} />
        <rect x="120" y="226" width="60" height="40" rx="6" fill="#246e3c" stroke={LINEA} strokeWidth={3} />
        <path d="M 236 96 L 262 70" stroke="#e0b04a" strokeWidth={10} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- 1. GOLPE ----------
export const DuenoHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Puesto hora={7} f={f}>
      {(['tomate', 'zapallo', 'lechuga', 'zanahoria', 'puerro'] as Verdura[]).map((t, k) => <div key={t} style={{position: 'absolute', left: 20 + (k % 5) * 210, top: 930}}><Cajon tipo={t} f={f} cara={t === 'tomate' ? 'suda' : 'normal'} /></div>)}
      <div style={{position: 'absolute', left: 60, top: 640}}><Rosa f={f} llaves size={260} /></div>
      <div style={{position: 'absolute', left: 620, top: 600, transform: `scale(${pop(f, fps, 6, 200)})`}}>
        <ClaudioVerdulero size={250} pose="saluda" />
        {/* corona de dueño */}
        <div style={{position: 'absolute', left: 80, top: -60, fontSize: 90, transform: `rotate(${Math.sin(f / 6) * 10}deg)`}}>👑</div>
      </div>
      <div style={{...caja, position: 'absolute', top: 300, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Puesto>
  );
};

// ---------- 2. CADA HORA ----------
type Modo = 'tomate' | 'combo' | 'pedido';
export const HoraDueno: React.FC<Base & {hora: number; modo: Modo; titulo: string; pizarra: string; lista?: string[]}> = ({hora, modo, titulo, pizarra, lista = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = entre(f, 10, Math.round(duracion * 0.6));
  const ch = Array.from(pizarra);
  return (
    <Puesto hora={hora} f={f}>
      <div style={{...caja, position: 'absolute', left: 340, right: 40, top: 170, border: `6px solid ${acento}`, padding: '10px 18px', fontWeight: 900, fontSize: 42, lineHeight: 1.05, transform: `scale(${pop(f, fps, 0, 200)})`, transformOrigin: '0 0'}}>{titulo}</div>
      {/* pizarrón que Claude escribe con tiza */}
      <div style={{position: 'absolute', left: 40, top: 650, width: 520, minHeight: 230, background: '#1f3a2a', border: `14px solid #8b5a2b`, borderRadius: 10, padding: 18, boxShadow: `8px 8px 0 ${LINEA}`, transform: 'rotate(-2deg)'}}>
        <div style={{fontFamily: 'Comic Sans MS, ' + theme.fuente, fontWeight: 900, fontSize: 40, lineHeight: 1.15, color: '#f3f0dc'}}>{ch.slice(0, Math.floor(t * ch.length)).join('')}</div>
        {modo === 'pedido' && lista.map((it, k) => {
          const v = entre(f, 14 + k * 10, 20 + k * 10);
          return <div key={k} style={{fontFamily: 'Comic Sans MS, ' + theme.fuente, fontWeight: 900, fontSize: 34, color: '#f3f0dc', opacity: v, marginTop: 6}}><span style={{color: '#7ad04a'}}>✔</span> {it}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: 600, top: 640}}><ClaudioVerdulero size={220} pose={f > 10 ? 'trabaja' : 'senala'} /></div>
      {/* cajones y verduras que reaccionan */}
      {modo === 'tomate' && (
        <>
          <div style={{position: 'absolute', left: 40, top: 930}}><Cajon tipo="tomate" f={f} cara={t > 0.9 ? 'feliz' : 'suda'} vacio={entre(f, Math.round(duracion * 0.65), duracion) * 0.8} /></div>
          {Array.from({length: 4}, (_, k) => {
            const tt = entre(f, Math.round(duracion * 0.65) + k * 6, Math.round(duracion * 0.65) + k * 6 + 16);
            if (tt <= 0 || tt >= 1) return null;
            return <div key={k} style={{position: 'absolute', left: interpolate(tt, [0, 1], [100, 1100]), top: 900 - Math.sin(tt * Math.PI) * 200}}><Verdu tipo="tomate" f={f} cara="feliz" size={80} /></div>;
          })}
        </>
      )}
      {modo === 'combo' && (
        <>
          {(['zapallo', 'puerro', 'zanahoria'] as Verdura[]).map((v, k) => {
            const tt = entre(f, 14 + k * 8, 30 + k * 8);
            return <div key={v} style={{position: 'absolute', left: interpolate(tt, [0, 1], [60 + k * 200, 400]), top: 950 - Math.sin(tt * Math.PI) * 300 + tt * 20, transform: `scale(${1 - tt * 0.3}) rotate(${tt * 360}deg)`}}><Verdu tipo={v} f={f} cara="feliz" size={110} /></div>;
          })}
          <div style={{position: 'absolute', left: 360, top: 960, width: 200, height: 120, background: '#e8d5a8', border: `6px solid ${LINEA}`, borderRadius: '10px 10px 30px 30px', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 24, color: LINEA}}>SOPA DE LA ABUELA</div>
          {f > Math.round(duracion * 0.55) && <div style={{position: 'absolute', left: 620, top: 960, background: '#0b141a', border: `5px solid ${LINEA}`, borderRadius: 18, padding: 12, display: 'flex', gap: 10, alignItems: 'center', transform: `scale(${pop(f, fps, Math.round(duracion * 0.55), 200)})`}}><Logo marca="whatsapp" size={44} /><div style={{fontWeight: 800, fontSize: 28}}>Enviado a tus clientes</div></div>}
        </>
      )}
      {modo === 'pedido' && (
        <div style={{position: 'absolute', left: 40, top: 960, display: 'flex', gap: 10}}>
          {(['tomate', 'lechuga', 'zapallo', 'zanahoria'] as Verdura[]).map((v, k) => <Cajon key={v} tipo={v} f={f} vacio={[0.8, 0.6, 0.2, 0.4][k]} />)}
        </div>
      )}
      <div style={{position: 'absolute', left: 860, top: 780}}><Rosa f={f} gesto={t > 0.95 ? 'feliz' : 'duda'} size={190} /></div>
      <Explosion x={700} y={800} alFrame={Math.round(duracion * 0.6)} color={ORO} cantidad={24} radio={300} semilla={`h${hora}`} />
    </Puesto>
  );
};

// ---------- 3. LAS LLAVES DE VUELTA ----------
export const DevuelveLlaves: React.FC<Base & {plan: string[]; sello: string}> = ({plan, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pasa = Math.round(duracion * 0.3);
  const tt = entre(f, pasa, pasa + 14);
  const selloEn = Math.round(duracion * 0.7);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Puesto hora={20} f={f}>
      <div style={{position: 'absolute', left: 340, top: 170, width: 700, background: '#fdfbf4', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 14, padding: 16, boxShadow: `8px 8px 0 ${LINEA}`, transform: `rotate(2deg) scale(${pop(f, fps, 2, 200)})`}}>
        <div style={{...mono, fontWeight: 900, fontSize: 26, color: VERDE}}>PLAN DE MAÑANA · VERDULERÍA ROSA</div>
        {plan.map((p, k) => <div key={k} style={{fontWeight: 800, fontSize: 32, marginTop: 6, opacity: entre(f, 6 + k * 6, 12 + k * 6)}}>☐ {p}</div>)}
      </div>
      <div style={{position: 'absolute', left: 80, top: 680}}><Rosa f={f} gesto={f > pasa + 10 ? 'feliz' : 'duda'} size={300} /></div>
      <div style={{position: 'absolute', left: 640, top: 640}}><ClaudioVerdulero size={240} pose="brazos-abiertos" /></div>
      {/* llavero que vuela de Claude a Rosa */}
      <div style={{position: 'absolute', left: interpolate(tt, [0, 1], [700, 330]), top: 760 - Math.sin(tt * Math.PI) * 180, fontSize: 90, transform: `rotate(${tt * 540}deg)`}}>🔑</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={360} y={760} alFrame={pasa + 14} color={acento} cantidad={30} radio={360} semilla="ll" />
    </Puesto>
  );
};
