import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 9: "Tu negocio tiene 3 caños rotos" (el almacén como un sistema de cañerías).
// El agua son clientes (gotitas con carita). Por tres fugas se escapan; Claudios plomeros con gorra y llave
// las tapan con cinta que lleva el logo de la solución. Don Ramón, almacenero de boina y lápiz en la oreja.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const AGUA = '#4fb3ff';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Ramon: React.FC<{f: number; feliz?: boolean; balde?: boolean; size?: number}> = ({f, feliz = false, balde = false, size = 260}) => (
  <svg viewBox="0 0 240 300" width={size} height={size * (300 / 240)} style={{overflow: 'visible'}}>
    <path d="M 30 300 Q 34 196 120 186 Q 206 196 210 300 Z" fill="#8c8c96" stroke={LINEA} strokeWidth={6} />
    <rect x="70" y="210" width="100" height="90" fill="#d8d8de" stroke={LINEA} strokeWidth={4} />
    <ellipse cx="120" cy="124" rx="54" ry="58" fill="#e8b48a" stroke={LINEA} strokeWidth={6} />
    {/* boina */}
    <path d="M 60 96 Q 70 50 130 52 Q 186 56 184 92 Q 130 80 60 96 Z" fill="#2b2b3a" stroke={LINEA} strokeWidth={5} />
    <circle cx="128" cy="50" r="6" fill="#2b2b3a" stroke={LINEA} strokeWidth={3} />
    {/* lápiz en la oreja */}
    <path d="M 168 106 L 196 82" stroke="#e0b04a" strokeWidth={8} strokeLinecap="round" />
    {feliz ? (
      <path d="M 92 120 Q 100 110 108 120 M 132 120 Q 140 110 148 120" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <><circle cx="100" cy="120" r="6" fill={LINEA} /><circle cx="140" cy="120" r="6" fill={LINEA} /><path d="M 88 104 L 112 110 M 152 104 L 128 110" stroke={LINEA} strokeWidth={4} /></>
    )}
    <path d="M 120 144 Q 96 134 80 150 Q 100 152 120 148 Q 140 152 160 150 Q 144 134 120 144 Z" fill="#bbb" stroke={LINEA} strokeWidth={3} />
    {feliz ? <path d="M 104 162 Q 120 176 136 162" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" /> : <path d="M 106 166 Q 120 160 134 166" stroke={LINEA} strokeWidth={5} fill="none" />}
    {balde && (
      <g transform={`translate(150 ${220 + Math.sin(f / 4) * 6})`}>
        <path d="M 0 0 L 70 0 L 60 70 L 10 70 Z" fill="#9aa0a6" stroke={LINEA} strokeWidth={5} />
        <path d="M 0 0 Q 35 -40 70 0" stroke={LINEA} strokeWidth={4} fill="none" />
        <ellipse cx="35" cy="6" rx="30" ry="6" fill={AGUA} />
      </g>
    )}
  </svg>
);

// gotita-cliente con carita
const Gota: React.FC<{x: number; y: number; s?: number; triste?: boolean}> = ({x, y, s = 1, triste}) => (
  <svg width={40 * s} height={52 * s} viewBox="0 0 40 52" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <path d="M 20 0 Q 40 28 36 38 Q 30 52 20 52 Q 10 52 4 38 Q 0 28 20 0 Z" fill={AGUA} stroke={LINEA} strokeWidth={3} />
    <circle cx="14" cy="34" r="2.5" fill={LINEA} /><circle cx="26" cy="34" r="2.5" fill={LINEA} />
    <path d={triste ? 'M 14 44 Q 20 40 26 44' : 'M 14 41 Q 20 46 26 41'} stroke={LINEA} strokeWidth={2} fill="none" />
  </svg>
);

// puntos de fuga sobre el caño (coordenadas de pantalla)
const FUGAS = [{x: 250, y: 560}, {x: 560, y: 560}, {x: 860, y: 700}];

export const Canerias: React.FC<{f: number; rotas: boolean[]; nivel: number; parches?: {n: number; t: number; marca: 'googlemaps' | 'whatsapp' | 'gmail'}[]}> = ({f, rotas, nivel, parches = []}) => (
  <>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* caño: entra arriba a la izquierda, cruza y baja al almacén */}
      <path d="M -20 560 L 900 560 Q 960 560 960 620 L 960 760" stroke="#9aa0a6" strokeWidth={70} fill="none" />
      <path d="M -20 560 L 900 560 Q 960 560 960 620 L 960 760" stroke={LINEA} strokeWidth={78} fill="none" opacity={0.25} />
      <path d="M -20 560 L 900 560 Q 960 560 960 620 L 960 760" stroke="#b8bec4" strokeWidth={56} fill="none" />
      {[120, 400, 700].map((x) => <rect key={x} x={x} y={520} width={24} height={80} fill="#8a9096" stroke={LINEA} strokeWidth={4} />)}
      {/* el almacén-tanque */}
      <rect x="560" y="760" width="480" height="380" fill="#e8d5a8" stroke={LINEA} strokeWidth={8} />
      <path d="M 540 760 L 1060 760 L 1040 820 L 560 820 Z" fill="#2a7a4a" stroke={LINEA} strokeWidth={6} />
      {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${560 + k * 80} 820 q 40 30 80 0`} fill={k % 2 ? '#fdfbf4' : '#2a7a4a'} stroke={LINEA} strokeWidth={4} />)}
      <rect x="600" y="870" width="400" height="250" fill="#20303f" stroke={LINEA} strokeWidth={6} />
      <rect x="606" y={1114 - nivel * 238} width="388" height={nivel * 238} fill={AGUA} opacity={0.9} />
      <path d={`M 606 ${1114 - nivel * 238} ${Array.from({length: 8}, (_, i) => `Q ${606 + i * 50 + 25} ${1114 - nivel * 238 + Math.sin(f / 4 + i) * 8} ${606 + (i + 1) * 50} ${1114 - nivel * 238}`).join(' ')}`} stroke="white" strokeWidth={4} fill="none" />
      <text x="800" y="800" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={34} fill="white">ALMACÉN RAMÓN</text>
      {/* charco */}
      <ellipse cx="400" cy="1150" rx={80 + rotas.filter(Boolean).length * 90} ry={24} fill={AGUA} opacity={0.6} />
    </svg>
    {/* gotitas que entran por el caño */}
    {Array.from({length: 8}, (_, k) => {
      const x = ((f * 8 + k * 130) % 1000) - 30;
      return <Gota key={k} x={x} y={538} s={0.8} />;
    })}
    {/* chorros de las fugas */}
    {FUGAS.map((p, n) => rotas[n] && Array.from({length: 6}, (_, k) => {
      const t = ((f + k * 5) % 30) / 30;
      return <Gota key={`${n}-${k}`} x={p.x + (k % 2 ? 1 : -1) * t * 90} y={p.y + 30 + t * t * 520} s={0.9} triste />;
    }))}
    {FUGAS.map((p, n) => rotas[n] && <div key={n} style={{position: 'absolute', left: p.x - 30, top: p.y - 20, width: 60, height: 40, background: `radial-gradient(ellipse, ${AGUA}, transparent 70%)`, transform: `scale(${1 + Math.sin(f / 2) * 0.2})`}} />)}
    {/* parches de cinta con logo */}
    {parches.map(({n, t, marca}) => t > 0 && (
      <div key={n} style={{position: 'absolute', left: FUGAS[n].x - 60, top: FUGAS[n].y - 50, width: 120, height: 100, background: '#ffe08a', border: `5px solid ${LINEA}`, borderRadius: 10, display: 'grid', placeItems: 'center', transform: `scale(${t}) rotate(${-8 + n * 6}deg)`}}><Logo marca={marca} size={56} /></div>
    ))}
  </>
);

const Sotano: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #1d2b3a, #0e151d 80%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 14}, (_, r) => Array.from({length: 8}, (_, c) => <rect key={`${r}-${c}`} x={c * 140 - (r % 2) * 70} y={400 + r * 60} width={134} height={54} fill="#243446" opacity={0.6} />))}
      <rect x="0" y="1140" width="1080" height="780" fill="#141c26" />
    </svg>
    {children}
  </AbsoluteFill>
);

const Plomero: React.FC<{size?: number; color?: string; desfase?: number; pose?: 'trabaja' | 'festeja' | 'senala'}> = ({size = 180, color, desfase = 0, pose = 'trabaja'}) => {
  const f = useCurrentFrame() + desfase;
  return (
    <div style={{position: 'relative', width: size, height: size * 1.25}}>
      <Robot size={size} pose={pose} emocion="enfocado" color={color} desfase={desfase} />
      <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateY(${Math.sin(f / 9) * 10}px)`}}>
        <path d="M 50 70 Q 60 10 150 10 Q 240 10 250 70 Z" fill="#d62839" stroke={LINEA} strokeWidth={5} />
        <path d="M 240 66 L 300 74 L 248 82 Z" fill="#d62839" stroke={LINEA} strokeWidth={5} />
        <g transform={`translate(250 230) rotate(${pose === 'trabaja' ? Math.sin(f / 2) * 30 : 0})`}>
          <rect x="-8" y="-70" width="16" height="80" rx="6" fill="#9aa0a6" stroke={LINEA} strokeWidth={4} />
          <path d="M -22 -90 Q 0 -60 22 -90 L 14 -70 L -14 -70 Z" fill="#9aa0a6" stroke={LINEA} strokeWidth={4} />
        </g>
      </svg>
    </div>
  );
};

// ---------- 1. GOLPE ----------
export const FugasHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Sotano>
      <Canerias f={f} rotas={[true, true, true]} nivel={0.2} />
      {FUGAS.map((p, n) => <div key={n} style={{position: 'absolute', left: p.x - 40, top: p.y - 130, fontWeight: 900, fontSize: 70, color: '#ff5c5c', WebkitTextStroke: `3px ${LINEA}`, transform: `scale(${pop(f, fps, 10 + n * 6, 260)})`}}>{n + 1}!</div>)}
      <div style={{position: 'absolute', left: 60, top: 880}}><Ramon f={f} balde size={260} /></div>
      <div style={{position: 'absolute', left: 380, top: 700, transform: `scale(${pop(f, fps, 6, 200)})`}}><Plomero size={190} pose="senala" /></div>
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Sotano>
  );
};

// ---------- 2. CADA FUGA: el problema, el plomero, el parche ----------
const MARCAS = ['googlemaps', 'whatsapp', 'gmail'] as const;
export const FugaArreglo: React.FC<Base & {n: number; problema: string; arreglo: string}> = ({n, problema, arreglo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tapa = Math.round(duracion * 0.6);
  const t = pop(f, fps, tapa, 220);
  const rotas = [0, 1, 2].map((k) => k > n || (k === n && f < tapa));
  const nivel = 0.2 + (n + (f >= tapa ? entre(f, tapa, tapa + 30) : 0)) * 0.25;
  const parches = [0, 1, 2].filter((k) => k < n || (k === n && f >= tapa)).map((k) => ({n: k, t: k < n ? 1 : t, marca: MARCAS[k]}));
  const p = FUGAS[n];
  return (
    <Sotano>
      <Canerias f={f} rotas={rotas} nivel={nivel} parches={parches} />
      <div style={{position: 'absolute', left: 60, top: 870}}><Ramon f={f} balde={f < tapa} feliz={f >= tapa + 6} size={230} /></div>
      {/* lupa sobre la fuga */}
      <div style={{position: 'absolute', left: p.x - 110, top: p.y - 110, width: 220, height: 220, borderRadius: '50%', border: `10px solid ${ORO}`, boxShadow: `0 0 0 4000px #0005`, transform: `scale(${pop(f, fps, 0, 200)})`}} />
      <div style={{...caja, position: 'absolute', left: 40, right: 40, top: 190, border: `6px solid #ff5c5c`, padding: '12px 20px'}}>
        <div style={{...mono, fontSize: 26, fontWeight: 900, color: '#ff5c5c'}}>CAÑO {n + 1} · FUGA</div>
        <div style={{fontWeight: 900, fontSize: 44, lineHeight: 1.08}}>{problema}</div>
      </div>
      {f >= tapa - 6 && (
        <div style={{...caja, position: 'absolute', left: 40, right: 40, top: 345, border: `6px solid #2ED47A`, padding: '12px 20px', transform: `scale(${pop(f, fps, tapa - 6, 200)})`}}>
          <div style={{...mono, fontSize: 26, fontWeight: 900, color: '#2ED47A'}}>CLAUDE LA TAPA</div>
          <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>{arreglo}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: p.x + (n === 2 ? -280 : 70), top: p.y - 60 + (f < tapa ? Math.sin(f / 3) * 6 : 0)}}><Plomero size={180} color={['#FF7A3D', '#5B8CFF', '#2ED47A'][n]} desfase={n * 4} pose={f >= tapa + 10 ? 'festeja' : 'trabaja'} /></div>
      <Explosion x={p.x} y={p.y} alFrame={tapa} color={ORO} cantidad={30} radio={300} semilla={`f${n}`} />
    </Sotano>
  );
};

// ---------- 3. FINAL ----------
export const FugasFinal: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.45);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Sotano>
      <Canerias f={f} rotas={[false, false, false]} nivel={0.95} parches={MARCAS.map((m, k) => ({n: k, t: 1, marca: m}))} />
      <div style={{position: 'absolute', left: 60, top: 860, transform: `translateY(${-Math.abs(Math.sin(f / 5)) * 20}px)`}}><Ramon f={f} feliz size={280} /></div>
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 140 + k * 150, top: 380 - Math.abs(Math.sin((f + k * 5) / 4)) * 30}}><Plomero size={140} color={['#FF7A3D', '#5B8CFF', '#2ED47A'][k]} desfase={k * 4} pose="festeja" /></div>)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 60, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={800} y={950} alFrame={selloEn} color={acento} cantidad={40} radio={460} semilla="ff" />
    </Sotano>
  );
};

