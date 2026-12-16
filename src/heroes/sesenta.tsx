import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion, Onda} from '../fx/Particulas';
import {CajaKit} from './agenda';
import type {Base} from '../scenes/basicas';

// "Claude para tu negocio, desde cero, en 60 segundos" (estructura @andreww.ai): temporizador 3D gigante y Claudio
// que recorre las 5 áreas del Kit (como un circuito con banderas) antes de que llegue a cero. Negocio: la lavandería Burbujas.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

export const AREAS60 = [
  {nombre: 'CLIENTES', color: '#5B8CFF', icono: '👥'},
  {nombre: 'VENTAS', color: '#2ED47A', icono: '🏷️'},
  {nombre: 'CONTENIDO', color: '#C86BFA', icono: '📸'},
  {nombre: 'IDEAS', color: '#FFC857', icono: '💡'},
  {nombre: 'SISTEMA', color: '#3DD6FF', icono: '📊'},
];

// temporizador 3D (dígitos con profundidad)
const Timer3D: React.FC<{seg: number; f: number}> = ({seg, f}) => {
  const s = Math.max(0, Math.ceil(seg));
  const txt = `00:${String(s).padStart(2, '0')}`;
  const urgente = s <= 10;
  const lat = urgente ? 1 + Math.abs(Math.sin(f / 3)) * 0.06 : 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', zIndex: 6, transform: `scale(${lat}) perspective(800px) rotateX(18deg)`}}>
      <div style={{position: 'relative', fontFamily: theme.fuente, fontWeight: 900, fontSize: 170, letterSpacing: 6}}>
        {Array.from({length: 10}, (_, k) => <div key={k} style={{position: 'absolute', left: k * 1.2, top: k * 1.6, color: urgente ? '#7a0a0a' : '#7a3a10', zIndex: 0}}>{txt}</div>)}
        <div style={{position: 'relative', color: urgente ? '#ff3b3b' : '#FFC857', WebkitTextStroke: `5px ${LINEA}`, textShadow: `0 0 40px ${urgente ? '#ff3b3b' : '#FFC857'}88`, zIndex: 1}}>{txt}</div>
      </div>
    </div>
  );
};

// circuito visto desde arriba: puntos del camino
const PTS = [
  {x: 540, y: 1700}, {x: 260, y: 1400}, {x: 780, y: 1100}, {x: 280, y: 800}, {x: 780, y: 500}, {x: 540, y: 200},
];
const Circuito: React.FC<{f: number; hecho: number; acento: string}> = ({f, hecho, acento}) => {
  const d = 'M ' + PTS.map((p, k) => (k === 0 ? `${p.x} ${p.y}` : `Q ${(PTS[k - 1].x + p.x) / 2 + (k % 2 ? -260 : 260)} ${(PTS[k - 1].y + p.y) / 2} ${p.x} ${p.y}`)).join(' ');
  return (
    <svg width="1080" height="1900" viewBox="0 0 1080 1900" style={{position: 'absolute', left: 0, top: 0}}>
      <rect width="1080" height="1900" fill="#2c6b3a" />
      {Array.from({length: 40}, (_, k) => <circle key={k} cx={random(`t${k}`) * 1080} cy={random(`u${k}`) * 1900} r={20 + random(`v${k}`) * 30} fill="#245a30" />)}
      <path d={d} stroke={LINEA} strokeWidth={130} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#5a5a66" strokeWidth={110} fill="none" strokeLinecap="round" />
      <path d={d} stroke="white" strokeWidth={6} fill="none" strokeDasharray="30 30" strokeDashoffset={-f * 4} />
      {/* meta a cuadros */}
      {Array.from({length: 8}, (_, k) => <rect key={k} x={480 + (k % 4) * 30} y={160 + Math.floor(k / 4) * 30} width={30} height={30} fill={(k + Math.floor(k / 4)) % 2 ? 'white' : LINEA} />)}
    </svg>
  );
};

const Estacion: React.FC<{i: number; on: boolean; s: number}> = ({i, on, s}) => {
  const a = AREAS60[i];
  const p = PTS[i + 1 > 4 ? 4 : i + 1];
  const pos = [PTS[1], PTS[2], PTS[3], PTS[4], {x: 540, y: 330}][i];
  return (
    <div style={{position: 'absolute', left: pos.x - 120, top: pos.y - 230, width: 240, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
      {/* edificio pop-up */}
      <svg viewBox="0 0 240 200" width={240} height={200} style={{overflow: 'visible'}}>
        <path d="M 30 70 L 120 20 L 210 70 Z" fill={on ? a.color : '#777'} stroke={LINEA} strokeWidth={7} strokeLinejoin="round" />
        <rect x="40" y="70" width="160" height="120" fill={on ? '#fdfbf4' : '#bbb'} stroke={LINEA} strokeWidth={7} />
        <rect x="100" y="120" width="40" height="70" fill={on ? a.color : '#888'} stroke={LINEA} strokeWidth={5} />
        <line x1="200" y1="70" x2="200" y2="-20" stroke={LINEA} strokeWidth={6} />
        <path d="M 200 -20 L 240 -8 L 200 4 Z" fill={on ? a.color : '#999'} stroke={LINEA} strokeWidth={4} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center'}}><span style={{background: on ? a.color : '#666', color: LINEA, border: `4px solid ${LINEA}`, borderRadius: 10, padding: '2px 10px', fontWeight: 900, fontSize: 26}}>{a.icono} {a.nombre}</span></div>
    </div>
  );
};

// ---------- escena del circuito: estacion -1 = largada; 0..4 = cada área; 5 = meta ----------
export const Circuito60: React.FC<Base & {estacion: number; tIni: number; tFin: number; resultado?: string; titulo?: string; resaltar?: string[]}> = ({estacion, tIni, tFin, resultado, titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seg = interpolate(f, [0, duracion], [tIni, tFin], clamp);
  // Claudio va del punto estacion al estacion+1
  const desde = Math.max(0, estacion);
  const hasta = Math.min(5, estacion + 1);
  const t = entre(f, 0, Math.min(duracion * 0.45, 30));
  const A = PTS[desde];
  const B = PTS[hasta];
  const cx = A.x + (B.x - A.x) * t;
  const cy = A.y + (B.y - A.y) * t;
  // cámara: sigue a Claudio, encuadre de 1080x1920 sobre mundo de 1080x1900, con zoom
  const zoom = estacion === 5 ? interpolate(f, [0, 20], [1.4, 0.75], clamp) : 1.4;
  const camY = Math.min(1900 - 1920 / zoom / 2, Math.max(1920 / zoom / 2, cy));
  const llegada = Math.round(Math.min(duracion * 0.45, 30));
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#245a30', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1900, transformOrigin: '0 0', transform: `translate(${540 - 540 * zoom}px, ${960 - camY * zoom}px) scale(${zoom})`}}>
        <Circuito f={f} hecho={estacion} acento={acento} />
        {AREAS60.map((_, i) => <Estacion key={i} i={i} on={i < estacion || (i === estacion && f >= llegada)} s={i === estacion && f >= llegada ? 1 + Math.max(0, 1 - (f - llegada) / 8) * 0.25 : 1} />)}
        {/* estela */}
        {[1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: cx - 70 - (B.x - A.x) * 0.04 * k, top: cy - 140 - (B.y - A.y) * 0.04 * k, opacity: t > 0 && t < 1 ? 0.2 * (4 - k) : 0}}><Robot size={140} pose="flota" emocion="enfocado" /></div>)}
        <div style={{position: 'absolute', left: cx - 70, top: cy - 140}}><Robot size={140} pose={estacion === 5 && f > llegada ? 'festeja' : 'flota'} emocion={estacion === 5 && f > llegada ? 'feliz' : 'enfocado'} /></div>
      </div>
      <Timer3D seg={seg} f={f} />
      {estacion >= 0 && estacion < 5 && resultado && (
        <div style={{position: 'absolute', left: 70, right: 70, top: 1080, background: '#fdfbf4', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 22, padding: '14px 22px', boxShadow: `8px 8px 0 ${AREAS60[estacion].color}`, transform: `translateY(${(1 - pop(f, fps, llegada + 2, 220)) * 700}px) rotate(-1.5deg)`, zIndex: 7}}>
          <div style={{...mono, fontWeight: 900, fontSize: 24, color: '#8a3b12'}}>{AREAS60[estacion].icono} {AREAS60[estacion].nombre} ✓</div>
          <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>{resultado}</div>
        </div>
      )}
      {estacion === 5 && (
        <>
          <Explosion x={540} y={900} alFrame={llegada} color={acento} cantidad={80} radio={700} semilla="meta" />
          <div style={{position: 'absolute', left: 290, top: 780, transform: `scale(${pop(f, fps, llegada + 4, 200) * 0.9})`, transformOrigin: '50% 50%', zIndex: 7}}><CajaKit abre={entre(f, llegada + 6, llegada + 20)} size={500} acento={acento} f={f} /></div>
        </>
      )}
      {titulo && (
        <div style={{position: 'absolute', top: 440, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 7}}>
          {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
        </div>
      )}
    </AbsoluteFill>
  );
};
