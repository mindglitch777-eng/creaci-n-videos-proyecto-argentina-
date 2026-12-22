import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 15: "Claude leyó las reseñas de la competencia" (detective con tablero de corcho e hilos rojos).
// Lavadero de autos de Lalo. Claudio detective con sombrero y lupa encuentra las quejas que se repiten
// y cada una se da vuelta en una promesa del lavadero. Final: auto brillante y cartel nuevo.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROJO = '#d62839';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Lalo: React.FC<{f: number; feliz?: boolean; size?: number}> = ({f, feliz = true, size = 260}) => (
  <svg viewBox="0 0 240 300" width={size} height={size * (300 / 240)} style={{overflow: 'visible'}}>
    <path d="M 30 300 Q 34 196 120 186 Q 206 196 210 300 Z" fill="#1f7fd6" stroke={LINEA} strokeWidth={6} />
    <path d="M 70 200 L 70 300 M 170 200 L 170 300" stroke={ORO} strokeWidth={10} />
    <ellipse cx="120" cy="124" rx="52" ry="56" fill="#c98e62" stroke={LINEA} strokeWidth={6} />
    <path d="M 66 96 Q 70 52 120 50 Q 170 52 174 96 Z" fill="#2ED47A" stroke={LINEA} strokeWidth={5} />
    <path d="M 120 92 L 196 100 L 190 112 L 120 104 Z" fill="#2ED47A" stroke={LINEA} strokeWidth={4} />
    {feliz ? (
      <path d="M 92 122 Q 100 112 108 122 M 132 122 Q 140 112 148 122" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <><circle cx="100" cy="122" r="6" fill={LINEA} /><circle cx="140" cy="122" r="6" fill={LINEA} /></>
    )}
    <path d="M 84 150 Q 120 176 156 150 Q 150 170 120 174 Q 90 170 84 150 Z" fill="#3b2314" />
    {feliz ? <path d="M 106 156 Q 120 168 134 156" stroke="white" strokeWidth={4} fill="none" /> : <path d="M 106 160 L 134 160" stroke="white" strokeWidth={4} />}
    {/* esponja con espuma */}
    <g transform={`translate(206 ${230 + Math.sin(f / 3) * 10}) rotate(${Math.sin(f / 3) * 15})`}>
      <rect x="-26" y="-18" width="52" height="36" rx="10" fill={ORO} stroke={LINEA} strokeWidth={4} />
      {[0, 1, 2].map((k) => <circle key={k} cx={-16 + k * 16} cy={-24} r={10} fill="white" stroke="#a8d0ff" strokeWidth={2} />)}
    </g>
  </svg>
);

export const Auto: React.FC<{f: number; brillo?: boolean; espuma?: boolean; size?: number}> = ({f, brillo = false, espuma = false, size = 460}) => (
  <svg viewBox="0 0 460 220" width={size} height={size * (220 / 460)} style={{overflow: 'visible'}}>
    <path d="M 20 150 L 20 110 Q 30 90 70 86 L 130 40 Q 150 28 190 28 L 290 28 Q 320 28 340 46 L 390 86 Q 440 90 444 120 L 444 150 Z" fill="#d62839" stroke={LINEA} strokeWidth={7} />
    <path d="M 146 50 L 200 44 L 200 86 L 104 86 Z M 220 44 L 290 44 Q 310 46 330 70 L 346 86 L 220 86 Z" fill="#a8d0ff" stroke={LINEA} strokeWidth={5} />
    <rect x="400" y="100" width="34" height="18" rx="6" fill={ORO} stroke={LINEA} strokeWidth={3} />
    {[100, 360].map((cx) => <g key={cx}><circle cx={cx} cy={160} r={40} fill="#222" stroke={LINEA} strokeWidth={6} /><circle cx={cx} cy={160} r={16} fill="#9aa0a6" /></g>)}
    {espuma && Array.from({length: 18}, (_, k) => <circle key={k} cx={40 + random(`e${k}`) * 390} cy={40 + random(`f${k}`) * 100 + Math.sin(f / 5 + k) * 4} r={14 + random(`g${k}`) * 16} fill="white" stroke="#a8d0ff" strokeWidth={3} opacity={0.95} />)}
    {brillo && [0, 1, 2, 3].map((k) => {
      const s = Math.max(0, Math.sin(f / 5 + k * 1.6));
      return <path key={k} transform={`translate(${80 + k * 100} ${40 + (k % 2) * 50}) scale(${s})`} d="M 0 -24 L 6 -6 L 24 0 L 6 6 L 0 24 L -6 6 L -24 0 L -6 -6 Z" fill="white" />;
    })}
  </svg>
);

const RESENAS = [
  '★☆☆☆☆ Esperé 2 horas sin saber nada',
  '★★☆☆☆ Por fuera bien, adentro sucio',
  '★☆☆☆☆ Nunca contestan el WhatsApp',
  '★★☆☆☆ No me avisaron que estaba listo',
  '★★☆☆☆ Las alfombras quedaron mojadas',
  '★☆☆☆☆ Llamé 5 veces, nadie atiende',
  '★★☆☆☆ Fui a buscarlo y no estaba',
  '★★☆☆☆ El tablero lleno de polvo',
  '★☆☆☆☆ Pregunté precio y me clavaron el visto',
];
// tarjetas en el corcho: índice → posición
const POS = RESENAS.map((_, k) => ({x: 60 + (k % 3) * 330 + (random(`px${k}`) - 0.5) * 30, y: 380 + Math.floor(k / 3) * 190 + (random(`py${k}`) - 0.5) * 20, r: (random(`pr${k}`) - 0.5) * 10}));
// qué tarjetas forman cada patrón
const PATRONES = [[0, 3, 6], [1, 4, 7], [2, 5, 8]];

const Corcho: React.FC<{f: number; activas?: number[]; caen?: boolean; patron?: number; hilo?: number}> = ({f, activas = [], caen = false, patron = -1, hilo = 0}) => (
  <>
    <div style={{position: 'absolute', left: 30, top: 340, width: 1020, height: 620, background: '#c9944a', border: `14px solid #6b3e1f`, borderRadius: 10, boxShadow: `10px 10px 0 ${LINEA}`, backgroundImage: 'radial-gradient(#b07a3a 2px, transparent 2px)', backgroundSize: '18px 18px'}} />
    {RESENAS.map((r, k) => {
      const p = POS[k];
      const s = caen ? pop(f, 30, k * 3, 200) : 1;
      const on = activas.includes(k);
      return (
        <div key={k} style={{position: 'absolute', left: p.x, top: p.y, width: 300, minHeight: 150, background: on ? '#fff3c4' : '#fdfbf4', border: `5px solid ${on ? ROJO : LINEA}`, padding: 12, color: LINEA, fontWeight: 800, fontSize: 24, lineHeight: 1.2, transform: `rotate(${p.r}deg) scale(${s * (on ? 1.06 : 1)})`, opacity: patron >= 0 && !on ? 0.45 : 1, boxShadow: on ? `0 0 20px ${ROJO}` : 'none'}}>
          <div style={{position: 'absolute', left: 140, top: -14, width: 22, height: 22, borderRadius: '50%', background: ROJO, border: `3px solid ${LINEA}`}} />
          <div style={{fontSize: 28, letterSpacing: 2}}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{color: i < Array.from(r.slice(0, 5)).filter((c) => c === '★').length ? '#e0a020' : '#c9c2b0'}}>★</span>)}</div>
          {r.slice(6)}
        </div>
      );
    })}
    {/* hilos rojos entre las tarjetas del patrón */}
    {patron >= 0 && (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        {PATRONES[patron].slice(0, -1).map((a, i) => {
          const b = PATRONES[patron][i + 1];
          const x1 = POS[a].x + 151, y1 = POS[a].y - 3, x2 = POS[b].x + 151, y2 = POS[b].y - 3;
          const t = Math.max(0, Math.min(1, hilo * 2 - i));
          return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={ROJO} strokeWidth={6} />;
        })}
      </svg>
    )}
  </>
);

const Detective: React.FC<{size?: number; f: number; x?: number}> = ({size = 220, f}) => (
  <div style={{position: 'relative', width: size, height: size * 1.25}}>
    <Robot size={size} pose="senala" emocion="enfocado" />
    <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateY(${Math.sin(f / 9) * 10}px)`}}>
      {/* sombrero de detective */}
      <ellipse cx="150" cy="46" rx="130" ry="20" fill="#7a5a3a" stroke={LINEA} strokeWidth={5} />
      <path d="M 80 46 Q 80 -20 150 -20 Q 220 -20 220 46 Z" fill="#8b6a48" stroke={LINEA} strokeWidth={5} />
      <rect x="82" y="22" width="136" height="14" fill="#3b2314" />
      {/* lupa */}
      <g transform={`translate(270 170) rotate(${Math.sin(f / 5) * 10})`}>
        <circle r="40" fill="#a8d0ff55" stroke={LINEA} strokeWidth={8} />
        <line x1="28" y1="28" x2="70" y2="70" stroke="#6b3e1f" strokeWidth={14} strokeLinecap="round" />
      </g>
    </svg>
  </div>
);

// ---------- 1. GOLPE ----------
export const ResenasHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lupaX = interpolate(f, [10, 120], [100, 800], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #2a2030, #0e0a12 75%)'}}>
      <Corcho f={f} caen />
      <div style={{position: 'absolute', left: lupaX, top: 900 + Math.sin(f / 6) * 10}}><Detective f={f} size={220} /></div>
      <div style={{position: 'absolute', left: 30, top: 980}}><Lalo f={f} feliz={false} size={230} /></div>
      <div style={{...caja, position: 'absolute', top: 180, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 54, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. CADA PATRÓN: hilo rojo, la queja, la promesa ----------
export const PatronResena: React.FC<Base & {n: number; queja: string; promesa: string}> = ({n, queja, promesa, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hilo = entre(f, 4, Math.round(duracion * 0.35));
  const gira = Math.round(duracion * 0.5);
  const g = entre(f, gira, gira + 12);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #2a2030, #0e0a12 75%)'}}>
      <Corcho f={f} activas={PATRONES[n]} patron={n} hilo={hilo} />
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 32, color: ROJO, background: LINEA, padding: '6px 16px', borderRadius: 12, border: `4px solid ${ROJO}`}}>PATRÓN {n + 1} DE 3</div>
      {/* la tarjeta que se da vuelta: queja → promesa */}
      <div style={{position: 'absolute', left: 120, right: 120, top: 990, perspective: 1200}}>
        <div style={{position: 'relative', height: 200, transformStyle: 'preserve-3d', transform: `rotateX(${g * 180}deg) scale(${pop(f, fps, Math.round(duracion * 0.3), 200)})`}}>
          <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: '#2a0a10', border: `7px solid ${ROJO}`, borderRadius: 24, padding: 18, display: 'grid', placeItems: 'center', textAlign: 'center'}}>
            <div><div style={{...mono, fontSize: 24, color: ROJO, fontWeight: 900}}>LA QUEJA QUE SE REPITE</div><div style={{fontWeight: 900, fontSize: 44, lineHeight: 1.05}}>{queja}</div></div>
          </div>
          <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateX(180deg)', background: '#0a2a18', border: `7px solid #2ED47A`, borderRadius: 24, padding: 18, display: 'grid', placeItems: 'center', textAlign: 'center'}}>
            <div><div style={{...mono, fontSize: 24, color: '#2ED47A', fontWeight: 900}}>LA PROMESA DE LALO</div><div style={{fontWeight: 900, fontSize: 42, lineHeight: 1.05}}>{promesa}</div></div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 820, top: 220 + Math.sin(f / 6) * 8, transform: 'scale(0.6)', transformOrigin: '0 0'}}><Detective f={f} size={220} /></div>
      <Explosion x={540} y={1090} alFrame={gira + 10} color="#2ED47A" cantidad={30} radio={360} semilla={`p${n}`} />
    </AbsoluteFill>
  );
};

// ---------- 3. FINAL: el cartel nuevo y el auto brillante ----------
export const ResenasFinal: React.FC<Base & {promesas: string[]; sello: string}> = ({promesas, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.6);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #4fb3ff, #a8e0ff 60%, #5a5a66 60%)'}}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 190, background: '#fdfbf4', color: LINEA, border: `8px solid ${LINEA}`, borderRadius: 18, padding: '16px 22px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`}}>
        <div style={{fontWeight: 900, fontSize: 44, color: '#1f7fd6'}}>🚿 LAVADERO LALO</div>
        {promesas.map((p, k) => <div key={k} style={{fontWeight: 900, fontSize: 36, marginTop: 6, opacity: entre(f, 6 + k * 6, 12 + k * 6)}}><span style={{color: '#2a9a5a'}}>✔</span> {p}</div>)}
      </div>
      <div style={{position: 'absolute', left: 280, top: 760}}><Auto f={f} brillo size={520} /></div>
      <div style={{position: 'absolute', left: 30, top: 760}}><Lalo f={f} size={250} /></div>
      <div style={{position: 'absolute', left: 820, top: 560}}><Robot size={190} pose="festeja" emocion="feliz" /></div>
      {/* espuma que vuela */}
      {Array.from({length: 10}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`b${k}`) * 1000, top: 1100 - ((f * (2 + random(`v${k}`) * 3) + k * 80) % 600), width: 30 + random(`s${k}`) * 30, height: 30 + random(`s${k}`) * 30, borderRadius: '50%', background: '#ffffffcc', border: '3px solid #a8d0ff'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center', paddingRight: 200, opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 50, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={860} alFrame={selloEn} color={acento} cantidad={40} radio={480} semilla="rf" />
    </AbsoluteFill>
  );
};
