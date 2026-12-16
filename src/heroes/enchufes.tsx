import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion, Onda} from '../fx/Particulas';
import {CajaKit} from './agenda';
import type {Base} from '../scenes/basicas';

// "Los que le sacan provecho a Claude tienen esto" (estructura @piero.ia): revelación FOMO → enchufes animados.
// Claudio es la central; las 5 áreas del Kit son aparatos que se enchufan y se prenden con su resultado.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

export const AREAS = [
  {nombre: 'Clientes', icono: '👥', color: '#5B8CFF'},
  {nombre: 'Ventas', icono: '🏷️', color: '#2ED47A'},
  {nombre: 'Contenido', icono: '📸', color: '#C86BFA'},
  {nombre: 'Ideas', icono: '💡', color: '#FFC857'},
  {nombre: 'Sistema', icono: '📊', color: '#3DD6FF'},
];
const CX = 540;
const CY = 740;
const pos = (i: number) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return {x: CX + Math.cos(a) * 390, y: CY + Math.sin(a) * 280};
};

const Aparato: React.FC<{i: number; on: number; f: number}> = ({i, on, f}) => {
  const a = AREAS[i];
  const {x, y} = pos(i);
  const brillo = on > 0;
  const salto = brillo ? Math.abs(Math.sin((f + i * 7) / 6)) * 8 * on : 0;
  return (
    <div style={{position: 'absolute', left: x - 95, top: y - 85 - salto, width: 190, height: 170, zIndex: 3}}>
      {brillo && <div style={{position: 'absolute', inset: -40, borderRadius: '50%', background: `radial-gradient(circle, ${a.color}88, transparent 70%)`, opacity: on}} />}
      <svg viewBox="0 0 190 170" width={190} height={170} style={{position: 'absolute', overflow: 'visible'}}>
        <rect x="30" y="150" width="22" height="16" rx="4" fill={LINEA} />
        <rect x="138" y="150" width="22" height="16" rx="4" fill={LINEA} />
        <rect x="6" y="6" width="178" height="148" rx="28" fill={brillo ? a.color : '#3b3446'} stroke={LINEA} strokeWidth={7} />
        <path d="M 24 30 Q 40 16 80 16" stroke="white" strokeWidth={7} fill="none" opacity={0.45} strokeLinecap="round" />
        <rect x="26" y="40" width="138" height="78" rx="14" fill={brillo ? '#0f0c14' : '#1d1924'} stroke={LINEA} strokeWidth={5} />
        <circle cx="160" cy="134" r="8" fill={brillo ? '#7CFF9B' : '#555'} stroke={LINEA} strokeWidth={3} />
        {/* ojos del aparato: es un "agente" */}
        {brillo ? (
          <>
            <path d="M 64 66 Q 74 56 84 66" stroke={a.color} strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d="M 106 66 Q 116 56 126 66" stroke={a.color} strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d="M 80 92 Q 95 104 110 92" stroke={a.color} strokeWidth={6} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <line x1="64" y1="70" x2="84" y2="70" stroke="#555" strokeWidth={6} strokeLinecap="round" />
            <line x1="106" y1="70" x2="126" y2="70" stroke="#555" strokeWidth={6} strokeLinecap="round" />
          </>
        )}
      </svg>
      <div style={{position: 'absolute', left: -6, top: -30, fontSize: 56, transform: `rotate(-12deg) scale(${brillo ? 1 : 0.8})`, filter: brillo ? 'none' : 'grayscale(1) brightness(0.6)'}}>{a.icono}</div>
      <div style={{position: 'absolute', left: i === 0 ? 200 : -30, right: i === 0 ? -200 : -30, top: i === 0 ? 60 : 172, textAlign: i === 0 ? 'left' : 'center', fontWeight: 900, fontSize: 30, color: brillo ? 'white' : '#777', fontFamily: theme.fuente, WebkitTextStroke: `1px ${LINEA}`}}>{a.nombre}</div>
    </div>
  );
};

// cable de Claudio al aparato: la ficha viaja y se enchufa en t=1
const Cable: React.FC<{i: number; t: number; f: number; on: boolean}> = ({i, t, f, on}) => {
  const {x, y} = pos(i);
  const mx = (CX + x) / 2 + (i % 2 ? 80 : -80);
  const my = (CY + y) / 2 + 90;
  const d = `M ${CX} ${CY + 40} Q ${mx} ${my} ${x} ${y}`;
  const largo = 900;
  const pulso = (f * 0.04 + i * 0.2) % 1;
  const bx = (1 - pulso) ** 2 * CX + 2 * (1 - pulso) * pulso * mx + pulso ** 2 * x;
  const by = (1 - pulso) ** 2 * (CY + 40) + 2 * (1 - pulso) * pulso * my + pulso ** 2 * y;
  const px = (1 - t) ** 2 * CX + 2 * (1 - t) * t * mx + t ** 2 * x;
  const py = (1 - t) ** 2 * (CY + 40) + 2 * (1 - t) * t * my + t ** 2 * y;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, overflow: 'visible', zIndex: 2}}>
      <path d={d} stroke={LINEA} strokeWidth={22} fill="none" strokeDasharray={largo} strokeDashoffset={largo * (1 - t)} strokeLinecap="round" />
      <path d={d} stroke={on ? AREAS[i].color : '#555'} strokeWidth={12} fill="none" strokeDasharray={largo} strokeDashoffset={largo * (1 - t)} strokeLinecap="round" />
      {on && <circle cx={bx} cy={by} r={14} fill="white" style={{filter: `drop-shadow(0 0 12px ${AREAS[i].color})`}} />}
      {t > 0 && t < 1 && (
        <g transform={`translate(${px} ${py})`}>
          <rect x="-26" y="-20" width="52" height="40" rx="10" fill="#f7f4ea" stroke={LINEA} strokeWidth={5} />
          <rect x="-16" y="-38" width="8" height="20" fill="#c9c9c9" stroke={LINEA} strokeWidth={3} />
          <rect x="8" y="-38" width="8" height="20" fill="#c9c9c9" stroke={LINEA} strokeWidth={3} />
        </g>
      )}
    </svg>
  );
};

const Central: React.FC<{f: number; potencia: number; acento: string}> = ({f, potencia, acento}) => (
  <div style={{position: 'absolute', left: CX - 150, top: CY - 170, zIndex: 4}}>
    <div style={{position: 'absolute', inset: -60, borderRadius: '50%', background: `radial-gradient(circle, ${acento}${potencia > 0.5 ? 'aa' : '33'}, transparent 70%)`, transform: `scale(${1 + potencia * 0.3 + Math.sin(f / 5) * 0.05 * potencia})`}} />
    <div style={{filter: potencia === 0 ? 'grayscale(0.7) brightness(0.7)' : 'none'}}><Robot size={300} pose={potencia >= 1 ? 'brazos-abiertos' : potencia > 0 ? 'trabaja' : 'flota'} emocion={potencia >= 1 ? 'feliz' : potencia > 0 ? 'enfocado' : 'triste'} propulsor={potencia > 0} /></div>
  </div>
);

// ---------- Tablero: conectados = cuántos aparatos ya estaban; nuevo = el que se enchufa en esta escena ----------
export const TableroEnchufes: React.FC<Base & {conectados: number; nuevo?: number; titulo?: string; resaltar?: string[]; resultado?: string; detalle?: string; chatSuelto?: string}> = ({conectados, nuevo, titulo, resaltar = [], resultado, detalle, chatSuelto, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enchufa = 16;
  const tNuevo = nuevo === undefined ? 0 : entre(f, 2, enchufa, 0, 1);
  const total = conectados + (nuevo !== undefined && f >= enchufa ? 1 : 0);
  const potencia = total / 5;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* piso y pared */}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 40%, ${potencia > 0 ? '#2a1d38' : '#16121c'}, #0a070e 75%)`}} />
      {Array.from({length: 5}, (_, i) => (i < conectados || i === nuevo ? <Cable key={i} i={i} t={i === nuevo ? tNuevo : 1} f={f} on={i < conectados || (i === nuevo && f >= enchufa)} /> : null))}
      {AREAS.map((_, i) => <Aparato key={i} i={i} on={i < conectados ? 1 : i === nuevo ? entre(f, enchufa, enchufa + 6) : 0} f={f} />)}
      <Central f={f} potencia={potencia} acento={acento} />
      {nuevo !== undefined && (
        <>
          <Onda x={pos(nuevo).x} y={pos(nuevo).y} alFrame={enchufa} color={AREAS[nuevo].color} max={500} />
          <Explosion x={pos(nuevo).x} y={pos(nuevo).y} alFrame={enchufa} color={AREAS[nuevo].color} cantidad={36} radio={320} semilla={`e${nuevo}`} />
        </>
      )}
      {/* ficha suelta cuando está desenchufado */}
      {conectados === 0 && nuevo === undefined && (
        <svg width="400" height="200" style={{position: 'absolute', left: 560, top: 920, zIndex: 3}}>
          <path d="M 0 20 Q 120 150 260 110" stroke={LINEA} strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d="M 0 20 Q 120 150 260 110" stroke="#555" strokeWidth={10} fill="none" strokeLinecap="round" />
          <g transform={`translate(280 104) rotate(${-10 + Math.sin(f / 4) * 3})`}><rect x="-26" y="-20" width="52" height="40" rx="10" fill="#f7f4ea" stroke={LINEA} strokeWidth={5} /><rect x="26" y="-14" width="20" height="8" fill="#c9c9c9" stroke={LINEA} strokeWidth={3} /><rect x="26" y="6" width="20" height="8" fill="#c9c9c9" stroke={LINEA} strokeWidth={3} /></g>
          {f % 20 < 4 && <path d="M 330 90 l 14 -12 l -4 14 l 16 -6" stroke="#FFC857" strokeWidth={4} fill="none" />}
        </svg>
      )}
      {chatSuelto && (
        <div style={{position: 'absolute', left: 120, right: 120, top: 1100, background: '#2b2733', border: '4px solid #555', borderRadius: 24, padding: '14px 22px', fontSize: 34, fontWeight: 700, color: '#bbb', textAlign: 'center', transform: `scale(${pop(f, fps, 6, 200)})`, zIndex: 5}}>{chatSuelto}</div>
      )}
      {/* resultado del aparato recién enchufado */}
      {resultado && nuevo !== undefined && (
        <div style={{position: 'absolute', left: 70, right: 70, top: 1100, background: '#f7f4ea', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 24, padding: '14px 24px', boxShadow: `8px 8px 0 ${AREAS[nuevo].color}`, transform: `translateY(${(1 - pop(f, fps, enchufa + 4, 200)) * 600}px) rotate(-1.5deg)`, zIndex: 5}}>
          <div style={{...mono, fontWeight: 900, fontSize: 24, color: '#8a3b12'}}>{AREAS[nuevo].nombre.toUpperCase()} · ENCHUFADO</div>
          <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>{resultado}</div>
          {detalle && <div style={{fontWeight: 600, fontSize: 28, marginTop: 4, color: '#4a3a50'}}>{detalle}</div>}
        </div>
      )}
      {/* contador */}
      <div style={{position: 'absolute', right: 50, top: 230, ...mono, fontWeight: 900, fontSize: 34, background: '#000c', border: `4px solid ${acento}`, borderRadius: 14, padding: '4px 16px', zIndex: 6}}>{total}/5 ⚡</div>
      {titulo && (
        <div style={{position: 'absolute', left: 50, right: 50, top: 185, textAlign: 'center', fontWeight: 900, fontSize: 60, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '16px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 7}}>
          {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Final: todo prendido, el Kit se abre y el local se ilumina ----------
export const TodoEnchufado: React.FC<Base & {local: string}> = ({local, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const abre = entre(f, 6, 26);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 55%, ${acento}55, #0a070e 70%)`}} />
      {Array.from({length: 16}, (_, k) => {
        const a = (k / 16) * Math.PI * 2 + f / 40;
        return <div key={k} style={{position: 'absolute', left: 540, top: 820, width: 900, height: 26, background: `linear-gradient(90deg, ${AREAS[k % 5].color}aa, transparent)`, transformOrigin: '0 50%', transform: `rotate(${a}rad)`, opacity: abre * 0.6}} />;
      })}
      <div style={{position: 'absolute', left: 280, top: 560, transform: `scale(${0.8 + abre * 0.2})`}}><CajaKit abre={abre} size={520} acento={acento} f={f} /></div>
      {AREAS.map((a, i) => {
        const s = pop(f, fps, 14 + i * 3, 220);
        const ang = ((-90 + i * 72) * Math.PI) / 180;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(ang) * 360 * s - 70, top: 780 + Math.sin(ang) * 300 * s - 40, background: a.color, color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 18, padding: '6px 14px', fontWeight: 900, fontSize: 30, transform: `scale(${s})`}}>{a.icono} {a.nombre}</div>;
      })}
      <div style={{position: 'absolute', left: 140, right: 140, top: 250, textAlign: 'center', background: '#120c18', border: `6px solid ${LINEA}`, borderRadius: 20, padding: '10px 0', fontWeight: 900, fontSize: 60, color: f > 10 && (f % 16 > 2) ? acento : '#444', textShadow: f > 10 ? `0 0 30px ${acento}` : 'none', boxShadow: `8px 8px 0 ${LINEA}`}}>{local}</div>
      <Explosion x={540} y={820} alFrame={10} color={acento} cantidad={70} radio={700} semilla="todo" />
    </AbsoluteFill>
  );
};
