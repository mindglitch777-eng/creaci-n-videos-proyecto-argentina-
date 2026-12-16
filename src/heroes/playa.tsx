import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 3: "Nico se fue de vacaciones y dejó a Claude a cargo de su kiosco de playa" (diario en postales).
// Playa con mar animado, parador de madera, Claudios con lentes de sol y ojotas, una gaviota chorra,
// y Nico que aprueba todo desde la reposera con un pulgar.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

// ---------- fondo: cielo, sol, mar que va y viene, arena ----------
export const Playa: React.FC<{f: number; atardecer?: boolean}> = ({f, atardecer = false}) => (
  <AbsoluteFill style={{background: atardecer ? 'linear-gradient(180deg, #3b1f5c 0%, #ff7a3d 45%, #ffc857 60%)' : 'linear-gradient(180deg, #4fb3ff 0%, #a8e0ff 55%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <circle cx={atardecer ? 540 : 880} cy={atardecer ? 700 : 300} r={atardecer ? 160 : 110} fill={atardecer ? '#ffdd77' : ORO} stroke={LINEA} strokeWidth={6} />
      {!atardecer && Array.from({length: 10}, (_, k) => <line key={k} x1={880 + Math.cos(k * 0.63 + f / 40) * 130} y1={300 + Math.sin(k * 0.63 + f / 40) * 130} x2={880 + Math.cos(k * 0.63 + f / 40) * 170} y2={300 + Math.sin(k * 0.63 + f / 40) * 170} stroke={ORO} strokeWidth={10} strokeLinecap="round" />)}
      {/* nubes */}
      {[0, 1].map((k) => <g key={k} transform={`translate(${((f * (0.6 + k * 0.4) + k * 500) % 1400) - 250} ${380 + k * 120})`}><ellipse cx="0" cy="0" rx="90" ry="34" fill="white" /><ellipse cx="50" cy="-20" rx="60" ry="34" fill="white" /><ellipse cx="-50" cy="-10" rx="50" ry="28" fill="white" /></g>)}
      {/* mar */}
      <rect x="0" y="760" width="1080" height="420" fill={atardecer ? '#6a3a8a' : '#1f7fd6'} />
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M -40 ${800 + k * 110} ${Array.from({length: 14}, (_, i) => `Q ${i * 90 + 45 - 40} ${800 + k * 110 - 22 + Math.sin(f / 8 + i + k) * 8} ${i * 90 + 50} ${800 + k * 110}`).join(' ')}`} stroke="white" strokeWidth={8} fill="none" opacity={0.55} />
      ))}
      {/* orilla que va y viene */}
      <path d={`M 0 ${1150 + Math.sin(f / 14) * 24} Q 270 ${1120 + Math.sin(f / 14) * 24} 540 ${1150 + Math.sin(f / 14) * 24} T 1080 ${1150 + Math.sin(f / 14) * 24} L 1080 1920 L 0 1920 Z`} fill="#f3d9a4" stroke="white" strokeWidth={10} />
      {Array.from({length: 40}, (_, k) => <circle key={k} cx={random(`s${k}`) * 1080} cy={1200 + random(`t${k}`) * 700} r={4} fill="#d9b97a" />)}
    </svg>
  </AbsoluteFill>
);

// ---------- el parador ----------
export const Parador: React.FC<{f: number; size?: number}> = ({f, size = 560}) => (
  <svg viewBox="0 0 560 520" width={size} height={size * (520 / 560)} style={{overflow: 'visible'}}>
    {/* techo de paja */}
    <path d="M -20 150 L 280 20 L 580 150 Z" fill="#e0b04a" stroke={LINEA} strokeWidth={8} />
    {Array.from({length: 16}, (_, k) => <path key={k} d={`M ${k * 38} 150 l ${8 + Math.sin(f / 10 + k) * 4} 34`} stroke="#b9862e" strokeWidth={8} strokeLinecap="round" />)}
    {/* cuerpo de madera */}
    <rect x="30" y="150" width="500" height="340" fill="#b5793f" stroke={LINEA} strokeWidth={8} />
    {Array.from({length: 8}, (_, k) => <line key={k} x1={30} x2={530} y1={190 + k * 40} y2={190 + k * 40} stroke="#8f5a2a" strokeWidth={4} />)}
    <rect x="70" y="190" width="420" height="150" fill="#3a2414" stroke={LINEA} strokeWidth={6} />
    <rect x="50" y="340" width="460" height="30" fill="#e0b04a" stroke={LINEA} strokeWidth={6} />
    <rect x="130" y="400" width="300" height="64" rx="10" fill="#fdfbf4" stroke={LINEA} strokeWidth={6} />
    <text x="280" y="446" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={34} fill="#1f7fd6">PARADOR NICO</text>
    {/* churros, hielo y protector en el mostrador */}
    <text x="100" y="334" fontSize={54}>🧴</text>
    <text x="400" y="334" fontSize={54}>🧊</text>
    <text x="250" y="334" fontSize={54}>🥖</text>
  </svg>
);

// ---------- Nico en la reposera ----------
export const Nico: React.FC<{f: number; pulgar?: number; tostado?: boolean; size?: number}> = ({f, pulgar = 0, tostado = false, size = 420}) => {
  const piel = tostado ? '#c47a45' : '#f1c8a2';
  return (
    <svg viewBox="0 0 420 300" width={size} height={size * (300 / 420)} style={{overflow: 'visible'}}>
      {/* reposera a rayas */}
      <path d="M 40 280 L 120 180 M 380 280 L 300 170 M 120 180 L 360 200" stroke="#7a4a20" strokeWidth={10} strokeLinecap="round" />
      <path d="M 60 140 L 150 230 L 380 230 L 400 200 L 160 196 L 90 110 Z" fill="#2ED47A" stroke={LINEA} strokeWidth={6} />
      {[0, 1, 2].map((k) => <path key={k} d={`M ${190 + k * 60} 198 L ${185 + k * 60} 230`} stroke="white" strokeWidth={16} />)}
      {/* cuerpo recostado */}
      <path d="M 120 170 Q 170 150 240 196 L 380 200 L 380 218 L 220 222 Q 150 220 110 190 Z" fill="#ff5c8a" stroke={LINEA} strokeWidth={5} />
      <path d="M 300 204 L 400 210 M 300 216 L 398 222" stroke={piel} strokeWidth={14} strokeLinecap="round" />
      <ellipse cx="400" cy="214" rx="12" ry="8" fill="#5B8CFF" stroke={LINEA} strokeWidth={3} />
      {/* cabeza con sombrero y lentes */}
      <g transform={`translate(96 ${118 + Math.sin(f / 16) * 2}) rotate(-20)`}>
        <circle cx="0" cy="0" r="44" fill={piel} stroke={LINEA} strokeWidth={5} />
        <path d="M -26 -6 L 26 -6" stroke={LINEA} strokeWidth={6} />
        <rect x="-32" y="-14" width="28" height="18" rx="7" fill={LINEA} />
        <rect x="4" y="-14" width="28" height="18" rx="7" fill={LINEA} />
        <path d="M -14 22 Q 0 32 16 22" stroke={LINEA} strokeWidth={5} fill="none" />
        <ellipse cx="0" cy="-36" rx="70" ry="14" fill="#e0b04a" stroke={LINEA} strokeWidth={5} />
        <path d="M -36 -40 Q -30 -80 0 -80 Q 30 -80 36 -40 Z" fill="#e0b04a" stroke={LINEA} strokeWidth={5} />
        <rect x="-36" y="-50" width="72" height="10" fill="#d62839" />
      </g>
      {/* brazo con el celular y el pulgar */}
      <path d={`M 170 180 L ${210 - pulgar * 20} ${120 - pulgar * 30}`} stroke={piel} strokeWidth={18} strokeLinecap="round" />
      <rect x={196 - pulgar * 20} y={82 - pulgar * 30} width="34" height="56" rx="7" fill="#222" stroke={LINEA} strokeWidth={4} />
      {pulgar > 0.5 && <text x={232} y={60 - pulgar * 30} fontSize={70}>👍</text>}
    </svg>
  );
};

// ---------- Claudio en modo playa: lentes de sol y collar de flores ----------
export const ClaudioPlaya: React.FC<{size?: number; pose?: 'flota' | 'saluda' | 'senala' | 'festeja' | 'trabaja' | 'brazos-abiertos'; color?: string; desfase?: number}> = ({size = 200, pose = 'flota', color, desfase = 0}) => {
  const f = useCurrentFrame() + desfase;
  return (
    <div style={{position: 'relative', width: size, height: size * 1.25}}>
      <Robot size={size} pose={pose} emocion="feliz" color={color} desfase={desfase} />
      <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateY(${Math.sin(f / 9) * 10}px)`}}>
        <rect x="84" y="88" width="66" height="44" rx="18" fill="#111" stroke={LINEA} strokeWidth={5} />
        <rect x="152" y="88" width="66" height="44" rx="18" fill="#111" stroke={LINEA} strokeWidth={5} />
        <path d="M 96 96 L 120 96" stroke="white" strokeWidth={5} opacity={0.6} />
        <path d="M 164 96 L 188 96" stroke="white" strokeWidth={5} opacity={0.6} />
        {Array.from({length: 9}, (_, k) => <circle key={k} cx={92 + k * 15} cy={190 + Math.sin((k / 8) * Math.PI) * 22} r={11} fill={['#ff5c8a', ORO, '#2ED47A'][k % 3]} stroke={LINEA} strokeWidth={3} />)}
      </svg>
    </div>
  );
};

// ---------- gaviota chorra ----------
const Gaviota: React.FC<{f: number; x: number; y: number; churro?: boolean}> = ({f, x, y, churro}) => (
  <svg width={160} height={100} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <path d={`M 10 ${40 - Math.sin(f / 3) * 26} Q 50 30 80 50 Q 110 30 150 ${40 - Math.sin(f / 3) * 26}`} stroke={LINEA} strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx="80" cy="54" rx="24" ry="14" fill="white" stroke={LINEA} strokeWidth={4} />
    <path d="M 100 52 L 120 56 L 100 60 Z" fill={ORO} stroke={LINEA} strokeWidth={2} />
    {churro && <text x="104" y="78" fontSize={40}>🥖</text>}
  </svg>
);

const Titulo: React.FC<{titulo: string; resaltar?: string[]; acento: string; f: number; fps: number; top?: number}> = ({titulo, resaltar = [], acento, f, fps, top = 190}) => (
  <div style={{...caja, position: 'absolute', top, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
    {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
  </div>
);

// ---------- 1. GOLPE: el resultado, Nico al sol y el parador andando solo ----------
export const VacacionesHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar, acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Playa f={f} />
      <div style={{position: 'absolute', left: 260, top: 480, transform: `scale(${pop(f, fps, 3, 180)})`, transformOrigin: '50% 100%'}}><Parador f={f} /></div>
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: [150, 440, 760][k], top: 600 + (k === 1 ? -40 : 30), transform: `scale(${pop(f, fps, 8 + k * 4, 200)})`}}><ClaudioPlaya size={170} pose={['trabaja', 'saluda', 'trabaja'][k] as 'trabaja'} color={['#FF7A3D', '#5B8CFF', '#2ED47A'][k]} desfase={k * 7} /></div>)}
      <div style={{position: 'absolute', left: 120, top: 900}}><Nico f={f} size={560} /></div>
      <Gaviota f={f} x={((f * 9) % 1400) - 200} y={430} />
      <Titulo titulo={titulo} resaltar={resaltar} acento={acento} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ---------- 2. POSTALES: cada día, una tarea que resolvió Claude ----------
type Tipo = 'whatsapp' | 'historia' | 'pedido';
export const PostalDia: React.FC<Base & {dia: number; titulo: string; modo: Tipo; pregunta?: string; respuesta: string}> = ({dia, titulo, modo: tipo, pregunta, respuesta, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entra = pop(f, fps, 0, 160);
  const escribe = entre(f, 14, Math.round(duracion * 0.55));
  const pulgarEn = Math.round(duracion * 0.62);
  const pulgar = tipo === 'pedido' ? entre(f, pulgarEn, pulgarEn + 8) : 0;
  const color = ['#FF7A3D', '#5B8CFF', '#2ED47A'][dia % 3];
  const txt = Array.from(respuesta);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Playa f={f} />
      {/* postal: borde blanco, estampilla y matasellos */}
      <div style={{position: 'absolute', left: 50, top: 240, width: 980, height: 960, background: '#fdfbf4', border: `8px solid ${LINEA}`, borderRadius: 18, boxShadow: `14px 14px 0 ${LINEA}`, transform: `rotate(${-3 + entra * 2}deg) scale(${entra})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 24, top: 24, right: 24, bottom: 120, overflow: 'hidden', borderRadius: 8, border: `5px solid ${LINEA}`}}>
          <div style={{position: 'absolute', left: -50, top: -330, width: 1080, height: 1920}}><Playa f={f} atardecer={dia === 5} /></div>
          <div style={{position: 'absolute', left: tipo === 'pedido' ? 20 : 560, top: 330}}><ClaudioPlaya size={250} pose="trabaja" color={color} desfase={dia} /></div>
          {tipo === 'historia' && <Gaviota f={f} x={interpolate(f, [0, duracion], [900, -200])} y={60} churro />}
          {/* lo que hace Claude */}
          <div style={{position: 'absolute', left: tipo === 'pedido' ? 300 : 30, top: 40, width: 560, transform: `scale(${pop(f, fps, 8, 200)})`, transformOrigin: '0 0'}}>
            {tipo === 'historia' ? (
              <div style={{width: 300, height: 520, borderRadius: 30, background: 'linear-gradient(160deg, #ff7a3d, #b45cff)', border: `6px solid ${LINEA}`, padding: 16, position: 'relative'}}>
                <div style={{height: 6, background: '#fff6', borderRadius: 3}}><div style={{height: 6, width: `${escribe * 100}%`, background: 'white', borderRadius: 3}} /></div>
                <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 10}}><Logo marca="instagram" size={34} /><div style={{fontWeight: 800, fontSize: 22}}>paradornico</div></div>
                <div style={{fontSize: 140, textAlign: 'center', marginTop: 30, transform: `rotate(${Math.sin(f / 5) * 8}deg)`}}>🥖</div>
                <div style={{position: 'absolute', left: 16, right: 16, bottom: 60, background: 'white', color: LINEA, fontWeight: 900, fontSize: 30, textAlign: 'center', borderRadius: 12, padding: 8, transform: 'rotate(-4deg)'}}>{txt.slice(0, Math.floor(escribe * txt.length)).join('')}</div>
              </div>
            ) : (
              <div style={{background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 24, padding: 16}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10}}><Logo marca="whatsapp" size={36} /><div style={{fontWeight: 800, fontSize: 24, color: '#8fa3ad'}}>{tipo === 'pedido' ? 'Pedido para Nico · aprobar' : 'Parador Nico'}</div></div>
                {pregunta && <div style={{background: '#202c33', borderRadius: 16, padding: '10px 14px', fontSize: 28, fontWeight: 700, color: 'white', marginBottom: 10, width: '80%'}}>{pregunta}</div>}
                <div style={{background: '#005c4b', borderRadius: 16, padding: '10px 14px', fontSize: 28, fontWeight: 700, color: 'white', marginLeft: '12%', minHeight: 40}}>{txt.slice(0, Math.floor(escribe * txt.length)).join('')}</div>
              </div>
            )}
          </div>
          {tipo === 'pedido' && <div style={{position: 'absolute', left: 340, top: 400, transform: `scale(${0.8 + pulgar * 0.2})`, transformOrigin: '0 100%'}}><Nico f={f} pulgar={pulgar} size={460} /></div>}
          {tipo === 'pedido' && pulgar > 0.9 && <div style={{position: 'absolute', left: 420, top: 260, fontWeight: 900, fontSize: 60, color: '#2ED47A', background: LINEA, padding: '4px 20px', borderRadius: 14, transform: `scale(${pop(f, fps, pulgarEn + 8, 220)}) rotate(-6deg)`}}>DALE ✔</div>}
        </div>
        <div style={{position: 'absolute', left: 30, bottom: 26, color: LINEA, fontWeight: 900, fontSize: 52}}><span style={{color: acento}}>Día {dia}:</span> {titulo}</div>
        {/* estampilla con Claudio */}
        <div style={{position: 'absolute', right: 30, bottom: 18, width: 92, height: 92, border: `4px dashed ${LINEA}`, background: ORO, display: 'grid', placeItems: 'center', fontSize: 50}}>🏖️</div>
      </div>
      <Explosion x={540} y={600} alFrame={tipo === 'pedido' ? pulgarEn + 8 : Math.round(duracion * 0.55)} color={ORO} cantidad={30} radio={420} semilla={`p${dia}`} />
    </AbsoluteFill>
  );
};

// ---------- 3. VUELVE NICO: tostado, el parador sigue andando ----------
export const VuelveNico: React.FC<Base & {items: string[]; sello: string}> = ({items, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.62);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Playa f={f} atardecer />
      <div style={{position: 'absolute', left: 520, top: 640, transform: 'scale(0.9)', transformOrigin: '0 0'}}><Parador f={f} size={520} /></div>
      <div style={{...caja, position: 'absolute', left: 40, top: 200, width: 600, border: `6px solid ${acento}`, padding: '18px 22px'}}>
        <div style={{...mono, fontSize: 26, color: acento, fontWeight: 900, marginBottom: 10}}>MIENTRAS NICO NO ESTABA</div>
        {items.map((it, k) => {
          const v = entre(f, 6 + k * 8, 12 + k * 8);
          return <div key={k} style={{display: 'flex', gap: 12, alignItems: 'center', fontSize: 36, fontWeight: 800, opacity: v, transform: `translateX(${(1 - v) * -40}px)`, marginTop: 6}}><span style={{color: '#2ED47A'}}>✔</span>{it}</div>;
        })}
      </div>
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 680 + k * 120, top: 450 - Math.abs(Math.sin((f + k * 6) / 4)) * 40}}><ClaudioPlaya size={120} pose="festeja" color={['#FF7A3D', '#5B8CFF', '#2ED47A'][k]} desfase={k * 5} /></div>)}
      <div style={{position: 'absolute', left: 20, top: 820}}><Nico f={f} tostado pulgar={1} size={520} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1120, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};
