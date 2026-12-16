import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 4: "Claude vs tu cuñado" (duelo por rounds en el asado del domingo).
// Pablo tiene una parrilla al paso. El cuñado que sabe de todo (camiseta, panza, pinza) contra Claudio con delantal.
// Patio con parrilla humeante, guirnalda de lamparitas, campana de box, marcador y el remate: el cuñado también le pregunta a Claude.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROJO = '#d62839';
const VERDE = '#2ED47A';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

// ---------- el cuñado ----------
export const Cunado: React.FC<{f: number; gesto?: 'canchero' | 'sorpresa' | 'celular'; size?: number}> = ({f, gesto = 'canchero', size = 320}) => {
  const habla = gesto === 'canchero' ? Math.abs(Math.sin(f / 2.5)) * 8 : 0;
  return (
    <svg viewBox="0 0 260 340" width={size} height={size * (340 / 260)} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${Math.sin(f / 10) * 3})`}>
        {/* panza con camiseta a bastones */}
        <path d="M 30 340 Q 10 230 70 196 L 190 196 Q 250 230 230 340 Z" fill="#5B8CFF" stroke={LINEA} strokeWidth={6} />
        {[0, 1, 2].map((k) => <path key={k} d={`M ${86 + k * 44} 198 L ${80 + k * 48} 340`} stroke="white" strokeWidth={18} />)}
        <path d="M 30 340 Q 10 230 70 196 L 190 196 Q 250 230 230 340 Z" fill="none" stroke={LINEA} strokeWidth={6} />
        <text x="130" y="300" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={44} fill={ORO} stroke={LINEA} strokeWidth={2}>10</text>
        {/* brazo con la pinza de asado */}
        {gesto === 'celular' ? (
          <>
            <path d="M 200 220 L 220 150" stroke="#e8b48a" strokeWidth={24} strokeLinecap="round" />
            <rect x="200" y="96" width="40" height="64" rx="8" fill="#222" stroke={LINEA} strokeWidth={4} />
          </>
        ) : (
          <>
            <path d={`M 200 220 L ${236} ${170 - Math.sin(f / 4) * 14}`} stroke="#e8b48a" strokeWidth={24} strokeLinecap="round" />
            <path d={`M 236 ${170 - Math.sin(f / 4) * 14} l 10 -80 m -10 80 l 22 -76`} stroke="#9aa0a6" strokeWidth={7} strokeLinecap="round" />
          </>
        )}
        {/* cabeza */}
        <ellipse cx="130" cy="118" rx="64" ry="70" fill="#e8b48a" stroke={LINEA} strokeWidth={6} />
        <path d="M 66 100 Q 70 40 130 40 Q 192 40 196 100 Q 178 70 130 70 Q 84 70 66 100 Z" fill="#2b1a10" stroke={LINEA} strokeWidth={5} />
        {/* anteojos de sol en la frente */}
        <rect x="84" y="62" width="40" height="20" rx="8" fill="#111" /><rect x="136" y="62" width="40" height="20" rx="8" fill="#111" />
        <path d="M 124 72 L 136 72" stroke="#111" strokeWidth={5} />
        {gesto === 'sorpresa' ? (
          <><circle cx="106" cy="112" r="10" fill={LINEA} /><circle cx="154" cy="112" r="10" fill={LINEA} /></>
        ) : (
          <path d="M 94 112 L 118 108 M 142 108 L 166 112" stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
        )}
        {/* bigote y boca */}
        <path d="M 130 140 Q 104 130 90 150 Q 112 150 130 146 Q 148 150 170 150 Q 156 130 130 140 Z" fill="#2b1a10" />
        {gesto === 'sorpresa' ? <ellipse cx="130" cy="166" rx="12" ry="14" fill="#7a1e2c" stroke={LINEA} strokeWidth={4} /> : <path d={`M 110 160 Q 130 ${166 + habla} 150 160`} stroke={LINEA} strokeWidth={5} fill="#7a1e2c" />}
        {/* cadenita */}
        <path d="M 92 196 Q 130 226 168 196" stroke={ORO} strokeWidth={5} fill="none" />
      </g>
    </svg>
  );
};

// ---------- la parrilla con humo ----------
export const Parrilla: React.FC<{f: number; size?: number}> = ({f, size = 420}) => (
  <svg viewBox="0 0 420 300" width={size} height={size * (300 / 420)} style={{overflow: 'visible'}}>
    {Array.from({length: 5}, (_, k) => {
      const t = ((f + k * 12) % 60) / 60;
      return <circle key={k} cx={120 + k * 45 + Math.sin(t * 6 + k) * 20} cy={90 - t * 200} r={20 + t * 40} fill="#ddd" opacity={0.5 * (1 - t)} />;
    })}
    <rect x="20" y="110" width="380" height="120" rx="10" fill="#5a2e1e" stroke={LINEA} strokeWidth={7} />
    {Array.from({length: 14}, (_, k) => <circle key={k} cx={50 + k * 24} cy={208} r={10} fill={k % 3 ? '#ff7a3d' : ORO} opacity={0.6 + 0.4 * Math.sin(f / 3 + k)} />)}
    <line x1="20" y1="120" x2="400" y2="120" stroke="#9aa0a6" strokeWidth={6} />
    {/* chorizos y un vacío */}
    {[0, 1, 2].map((k) => <rect key={k} x={50 + k * 70} y={98} width={60} height={24} rx={12} fill="#a3322a" stroke={LINEA} strokeWidth={4} transform={`rotate(${Math.sin(f / 6 + k) * 2} ${80 + k * 70} 110)`} />)}
    <path d="M 270 120 Q 260 92 300 90 Q 370 88 380 110 Q 372 126 300 124 Z" fill="#8b3a2a" stroke={LINEA} strokeWidth={4} />
    <path d="M 40 230 L 30 300 M 380 230 L 390 300" stroke={LINEA} strokeWidth={10} />
  </svg>
);

const Patio: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #ff9a5a 0%, #c0392b 40%, #3a1420 70%)'}}>
    {/* medianera de ladrillo */}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x="0" y="620" width="1080" height="700" fill="#7a3b2e" />
      {Array.from({length: 16}, (_, r) => Array.from({length: 12}, (_, c) => <rect key={`${r}-${c}`} x={c * 96 - (r % 2) * 48} y={624 + r * 44} width={90} height={38} fill="#8f4a3a" opacity={0.65} />))}
      <rect x="0" y="1180" width="1080" height="740" fill="#3b2a24" />
      {/* guirnalda de lamparitas */}
      <path d="M -20 560 Q 270 660 540 570 Q 810 660 1100 560" stroke={LINEA} strokeWidth={4} fill="none" />
      {Array.from({length: 13}, (_, k) => {
        const x = k * 90;
        const t = (x % 540) / 540;
        const y = 566 + Math.sin(t * Math.PI) * 50;
        return <circle key={k} cx={x} cy={y + 14} r={12} fill={ORO} opacity={0.6 + 0.4 * Math.sin(f / 5 + k)} style={{filter: `drop-shadow(0 0 10px ${ORO})`}} />;
      })}
    </svg>
    {children}
  </AbsoluteFill>
);

const Delantal: React.FC<{size: number}> = ({size}) => (
  <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <path d="M 108 196 L 192 196 L 206 312 L 94 312 Z" fill="#fdfbf4" stroke={LINEA} strokeWidth={4} />
    <text x="150" y="270" textAnchor="middle" fontSize={44}>🔥</text>
  </svg>
);
const ClaudioAsador: React.FC<{size?: number; pose?: 'flota' | 'saluda' | 'senala' | 'festeja' | 'trabaja' | 'brazos-abiertos'; desfase?: number}> = ({size = 260, pose = 'flota', desfase = 0}) => {
  const f = useCurrentFrame() + desfase;
  return (
    <div style={{position: 'relative', width: size, height: size * 1.25}}>
      <Robot size={size} pose={pose} emocion="feliz" desfase={desfase} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${Math.sin(f / 9) * 10}px)`}}><Delantal size={size} /></div>
    </div>
  );
};

const Globo: React.FC<{texto: string; color: string; lado: 'izq' | 'der'; t: number; escala: number}> = ({texto, color, lado, t, escala}) => {
  const ch = Array.from(texto);
  return (
    <div style={{position: 'relative', background: 'white', color: LINEA, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 18px', fontWeight: 800, fontSize: 36, lineHeight: 1.15, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${escala})`, transformOrigin: lado === 'izq' ? '0 100%' : '100% 100%', minHeight: 60}}>
      {ch.slice(0, Math.floor(t * ch.length)).join('')}
      <div style={{position: 'absolute', bottom: -30, [lado === 'izq' ? 'left' : 'right']: 50, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: `30px solid ${color}`}} />
    </div>
  );
};

const Marcador: React.FC<{c: number; k: number; acento: string}> = ({c, k, acento}) => (
  <div style={{...mono, display: 'flex', alignItems: 'center', gap: 16, background: LINEA, border: `5px solid ${ORO}`, borderRadius: 16, padding: '6px 20px', fontWeight: 900, fontSize: 34, color: 'white', boxShadow: `6px 6px 0 #000`}}>
    <span>CUÑADO</span><span style={{color: ROJO, fontSize: 48}}>{c}</span><span style={{color: '#888'}}>–</span><span style={{color: VERDE, fontSize: 48}}>{k}</span><span style={{color: acento}}>CLAUDE</span>
  </div>
);

// ---------- 1. GOLPE: cara a cara con fuego ----------
export const AsadoHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const choque = entre(f, 4, 14);
  return (
    <Patio f={f}>
      <div style={{position: 'absolute', left: interpolate(choque, [0, 1], [-400, 20]), top: 600}}><Cunado f={f} size={380} /></div>
      <div style={{position: 'absolute', left: interpolate(choque, [0, 1], [1200, 700]), top: 640}}><ClaudioAsador size={300} pose="brazos-abiertos" /></div>
      <div style={{position: 'absolute', left: 390, top: 700, fontWeight: 900, fontSize: 180, color: ORO, WebkitTextStroke: `6px ${LINEA}`, transform: `scale(${pop(f, fps, 14, 260)}) rotate(-8deg)`, textShadow: `0 0 40px ${ROJO}`}}>VS</div>
      <Explosion x={540} y={820} alFrame={14} color={ORO} cantidad={50} radio={520} semilla="ah" />
      <div style={{position: 'absolute', left: 330, top: 1050}}><Parrilla f={f} size={420} /></div>
      <div style={{...caja, position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 60, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '16px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Patio>
  );
};

// ---------- 2. CADA ROUND ----------
export const RoundAsado: React.FC<Base & {n: number; pregunta: string; cunado: string; claude: string}> = ({n, pregunta, cunado, claude, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t1 = Math.round(duracion * 0.22);
  const tX = Math.round(duracion * 0.5);
  const t2 = Math.round(duracion * 0.54);
  const tOk = Math.round(duracion * 0.86);
  const campana = Math.abs(Math.sin(f / 1.5)) * (f < 12 ? 1 : 0);
  return (
    <Patio f={f}>
      {/* sogas de ring */}
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 1110 + k * 34, height: 10, background: k === 1 ? 'white' : ROJO, border: `2px solid ${LINEA}`}} />)}
      <div style={{position: 'absolute', left: 40, top: 190, display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{fontWeight: 900, fontSize: 56, color: ORO, WebkitTextStroke: `3px ${LINEA}`, transform: `scale(${pop(f, fps, 0, 260)}) rotate(${campana * 6}deg)`}}>🔔 ROUND {n}</div>
        <div style={{marginLeft: 'auto', position: 'absolute', left: 520, top: 4, transform: 'scale(0.8)', transformOrigin: '0 0'}}><Marcador c={0} k={n - 1 + (f >= tOk ? 1 : 0)} acento={acento} /></div>
      </div>
      <div style={{...caja, position: 'absolute', left: 40, right: 40, top: 290, border: `6px solid ${acento}`, padding: '12px 20px', fontWeight: 900, fontSize: 50, lineHeight: 1.05, transform: `scale(${pop(f, fps, 4, 200)})`}}>{pregunta}</div>
      {/* el cuñado opina */}
      <div style={{position: 'absolute', left: 50, top: 480, width: 540, opacity: f >= t1 ? 1 : 0}}>
        <Globo texto={cunado} color={ROJO} lado="izq" t={entre(f, t1, tX - 4)} escala={pop(f, fps, t1, 200) * (f >= t2 ? 0.85 : 1)} />
        {f >= tX && <div style={{position: 'absolute', left: 180, top: -30, fontSize: 200, color: ROJO, fontWeight: 900, WebkitTextStroke: `6px ${LINEA}`, transform: `scale(${3 - pop(f, fps, tX, 260) * 2})`}}>✗</div>}
      </div>
      {/* Claude responde */}
      <div style={{position: 'absolute', right: 70, top: 680, width: 540, opacity: f >= t2 ? 1 : 0}}>
        <Globo texto={claude} color={VERDE} lado="der" t={entre(f, t2, tOk - 2)} escala={pop(f, fps, t2, 200)} />
        {f >= tOk && <div style={{position: 'absolute', right: -10, top: -60, fontSize: 120, transform: `scale(${pop(f, fps, tOk, 260)})`}}>✅</div>}
      </div>
      <div style={{position: 'absolute', left: 10, top: 880}}><Cunado f={f} gesto={f >= tX ? 'sorpresa' : 'canchero'} size={260} /></div>
      <div style={{position: 'absolute', left: 760, top: 880}}><ClaudioAsador size={240} pose={f >= tOk ? 'festeja' : 'senala'} desfase={n} /></div>
      <div style={{position: 'absolute', left: 340, top: 1000, transform: 'scale(0.75)', transformOrigin: '0 0'}}><Parrilla f={f} /></div>
      <Explosion x={760} y={700} alFrame={tOk} color={VERDE} cantidad={36} radio={420} semilla={`r${n}`} />
    </Patio>
  );
};

// ---------- 3. REMATE: 3 a 0 y el cuñado le pregunta a Claude ----------
export const CunadoPregunta: React.FC<Base & {pedido: string; sello: string}> = ({pedido, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const giro = Math.round(duracion * 0.35);
  const selloEn = Math.round(duracion * 0.7);
  const s = pop(f, fps, selloEn, 260);
  const ch = Array.from(pedido);
  return (
    <Patio f={f}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center', transform: `scale(${1.3 * pop(f, fps, 0, 220)})`}}><Marcador c={0} k={3} acento={acento} /></div>
      {/* confeti de servilletas */}
      {Array.from({length: 16}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`x${k}`) * 1000, top: ((f * (4 + random(`v${k}`) * 4) + random(`y${k}`) * 900) % 1000) + 260, width: 30, height: 30, background: k % 2 ? 'white' : ROJO, transform: `rotate(${f * 6 + k * 40}deg)`}} />)}
      <div style={{position: 'absolute', left: 60, top: 640}}><Cunado f={f} gesto={f >= giro ? 'celular' : 'sorpresa'} size={360} /></div>
      {f >= giro && (
        <div style={{position: 'absolute', left: 400, top: 420, width: 620, background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 24, padding: 18, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, giro, 200)})`}}>
          <div style={{...mono, fontSize: 24, color: acento, fontWeight: 900, marginBottom: 8}}>CUÑADO → CLAUDE</div>
          <div style={{background: '#005c4b', borderRadius: 16, padding: '10px 14px', fontSize: 34, fontWeight: 700, color: 'white'}}>{ch.slice(0, Math.floor(entre(f, giro + 4, selloEn - 2) * ch.length)).join('')}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 700, top: 760}}><ClaudioAsador size={260} pose="festeja" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </Patio>
  );
};
