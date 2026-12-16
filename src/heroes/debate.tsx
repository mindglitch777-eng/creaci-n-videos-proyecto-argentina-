import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 7: "Puse 5 Claudes a debatir cómo llenar la pizzería un martes" (programa de debate en vivo).
// Estudio de TV con reflectores, 5 atriles con roles, Tano el pizzero de moderador, zócalo "EN VIVO",
// y una pizza-medidor que suma una porción por cada acuerdo.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROJO = '#d62839';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const PANEL = [
  {rol: 'VENTAS', color: '#FF7A3D'},
  {rol: 'NÚMEROS', color: '#5B8CFF'},
  {rol: 'REDES', color: '#2ED47A'},
  {rol: 'CLIENTE', color: '#ff5c8a'},
  {rol: 'DIABLO', color: '#b3182c'},
];

export const Tano: React.FC<{f: number; size?: number; habla?: boolean}> = ({f, size = 240, habla = false}) => (
  <svg viewBox="0 0 220 280" width={size} height={size * (280 / 220)} style={{overflow: 'visible'}}>
    <path d="M 24 280 Q 28 186 110 176 Q 192 186 196 280 Z" fill="#fdfbf4" stroke={LINEA} strokeWidth={6} />
    {[0, 1, 2, 3].map((k) => <circle key={k} cx={70 + k * 30} cy={230 + (k % 2) * 20} r={6} fill="#e8e0cc" />)}
    <path d="M 84 180 L 110 214 L 136 180" fill={ROJO} stroke={LINEA} strokeWidth={4} />
    <ellipse cx="110" cy="122" rx="52" ry="58" fill="#e8b48a" stroke={LINEA} strokeWidth={6} />
    {/* gorro de cocinero */}
    <path d="M 60 80 Q 40 30 80 24 Q 90 -10 130 4 Q 176 0 168 40 Q 190 60 160 82 Z" fill="white" stroke={LINEA} strokeWidth={5} />
    <rect x="62" y="70" width="98" height="20" fill="white" stroke={LINEA} strokeWidth={5} />
    <path d="M 86 116 Q 94 108 102 116 M 118 116 Q 126 108 134 116" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M 110 140 Q 80 130 66 152 Q 90 152 110 146 Q 130 152 154 152 Q 140 130 110 140 Z" fill="#3b2314" />
    <path d={`M 96 160 Q 110 ${164 + (habla ? Math.abs(Math.sin(f / 2.5)) * 10 : 2)} 124 160`} stroke={LINEA} strokeWidth={5} fill="#7a1e2c" />
    {/* mano italiana */}
    <g transform={`translate(196 ${200 + Math.sin(f / 4) * 10}) rotate(${Math.sin(f / 4) * 14})`}>
      <path d="M 0 30 L 0 -6 Q 6 -22 12 -6 L 12 30 Z" fill="#e8b48a" stroke={LINEA} strokeWidth={4} />
    </g>
  </svg>
);

const Cuernitos: React.FC<{size: number}> = ({size}) => (
  <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <path d="M 70 50 Q 50 0 40 -10 Q 90 10 100 40 Z M 230 50 Q 250 0 260 -10 Q 210 10 200 40 Z" fill="#b3182c" stroke={LINEA} strokeWidth={5} />
  </svg>
);

// pizza-medidor: porciones de acuerdo
const PizzaMedidor: React.FC<{porciones: number; f: number; size?: number}> = ({porciones, f, size = 200}) => (
  <svg viewBox="-110 -110 220 220" width={size} height={size} style={{overflow: 'visible'}}>
    <circle r="100" fill="#5a3a22" opacity={0.35} stroke={LINEA} strokeWidth={6} strokeDasharray="10 8" />
    {Array.from({length: 6}, (_, k) => {
      const v = Math.max(0, Math.min(1, porciones - k));
      if (v <= 0) return null;
      const a0 = (k / 6) * Math.PI * 2 - Math.PI / 2;
      const a1 = a0 + (Math.PI * 2 / 6) * v;
      return (
        <g key={k}>
          <path d={`M 0 0 L ${Math.cos(a0) * 100} ${Math.sin(a0) * 100} A 100 100 0 0 1 ${Math.cos(a1) * 100} ${Math.sin(a1) * 100} Z`} fill="#ffcf5c" stroke="#d9a05b" strokeWidth={8} />
          <circle cx={Math.cos(a0 + 0.5) * 60} cy={Math.sin(a0 + 0.5) * 60} r={12} fill={ROJO} />
          <circle cx={Math.cos(a0 + 0.3) * 30} cy={Math.sin(a0 + 0.3) * 30} r={6} fill="#2a6a2a" />
        </g>
      );
    })}
    <circle r="100" fill="none" stroke={LINEA} strokeWidth={6} />
    <text y="150" textAnchor="middle" fontFamily={theme.fuenteMono} fontWeight={900} fontSize={26} fill={ORO}>ACUERDO</text>
    <circle cx={0} cy={0} r={4 + Math.sin(f / 4)} fill="none" />
  </svg>
);

const Estudio: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 30%, #3a1458, #10061a 75%)'}}>
    {/* reflectores que barren */}
    {[0, 1].map((k) => (
      <div key={k} style={{position: 'absolute', left: k ? 820 : 100, top: 0, width: 160, height: 1200, background: 'linear-gradient(180deg, #ffffff40, transparent)', transformOrigin: '50% 0', transform: `rotate(${Math.sin(f / 30 + k * 2) * 25}deg)`, filter: 'blur(8px)'}} />
    ))}
    {/* zócalo EN VIVO */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1150, height: 70, background: LINEA, borderTop: `5px solid ${ORO}`, overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
      <div style={{background: ROJO, height: '100%', padding: '0 20px', display: 'flex', alignItems: 'center', fontWeight: 900, fontSize: 32, zIndex: 2, whiteSpace: 'nowrap'}}><span style={{opacity: f % 30 < 18 ? 1 : 0.3}}>●</span>&nbsp;EN VIVO</div>
      <div style={{...mono, whiteSpace: 'nowrap', fontSize: 28, fontWeight: 900, color: ORO, transform: `translateX(${1000 - ((f * 6) % 2400)}px)`}}>PIZZERÍA TANO · DEBATE: ¿CÓMO LLENAMOS EL MARTES? · 5 AGENTES DE CLAUDE · PIZZERÍA TANO</div>
    </div>
    {children}
  </AbsoluteFill>
);

// fila de atriles con los 5 Claudes
const Atriles: React.FC<{f: number; fps: number; habla?: number; objeta?: number; todos?: boolean; entrada?: boolean}> = ({f, fps, habla = -1, objeta = -1, todos = false, entrada = false}) => (
  <div style={{position: 'absolute', left: 10, top: 820, width: 1060, display: 'flex', justifyContent: 'space-between'}}>
    {PANEL.map((p, k) => {
      const activo = k === habla || k === objeta || todos;
      const s = entrada ? pop(f, fps, 4 + k * 4, 200) : 1;
      return (
        <div key={k} style={{position: 'relative', width: 200, height: 330, transform: `scale(${s}) translateY(${activo ? -30 : 0}px)`, transformOrigin: '50% 100%'}}>
          {activo && <div style={{position: 'absolute', left: -20, right: -20, top: -60, bottom: 40, background: `radial-gradient(ellipse at 50% 60%, ${p.color}88, transparent 70%)`}} />}
          <div style={{position: 'absolute', left: 20, top: 0, opacity: activo || habla < 0 ? 1 : 0.55}}>
            <div style={{position: 'relative'}}>
              <Robot size={160} color={p.color} pose={todos ? 'festeja' : k === habla ? 'senala' : k === objeta ? 'brazos-abiertos' : 'flota'} emocion={k === objeta ? 'sorpresa' : activo ? 'feliz' : 'normal'} propulsor={false} desfase={k * 5} />
              {k === 4 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${Math.sin((f + 20) / 9) * 10}px)`}}><Cuernitos size={160} /></div>}
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: `linear-gradient(180deg, ${p.color}, ${p.color}aa)`, border: `5px solid ${LINEA}`, borderRadius: '14px 14px 0 0', display: 'grid', placeItems: 'center'}}>
            <div style={{...mono, fontWeight: 900, fontSize: 24, color: 'white', background: LINEA, padding: '4px 10px', borderRadius: 8}}>{p.rol}</div>
          </div>
        </div>
      );
    })}
  </div>
);

// ---------- 1. GOLPE ----------
export const DebateHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pelea = f > 60;
  return (
    <Estudio f={f}>
      <div style={{position: 'absolute', left: 400, top: 500, transform: `scale(${pop(f, fps, 2, 200)})`}}><Tano f={f} habla size={260} /></div>
      <Atriles f={f} fps={fps} entrada habla={pelea ? Math.floor(f / 6) % 5 : -1} />
      {pelea && ['¡NO!', '¡SÍ!', '¿Y SI...?', '¡MAL!'].map((t, k) => <div key={k} style={{position: 'absolute', left: 60 + k * 250, top: 700 + (k % 2) * 40, fontWeight: 900, fontSize: 54, color: PANEL[k].color, WebkitTextStroke: `3px ${LINEA}`, transform: `scale(${pop(f, fps, 60 + k * 3, 260)}) rotate(${(k % 2 ? 1 : -1) * 10}deg)`}}>{t}</div>)}
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Estudio>
  );
};

// ---------- 2. CADA TURNO: propone uno, objeta otro, la pizza suma ----------
export const TurnoDebate: React.FC<Base & {habla: number; frase: string; objeta?: number; objecion?: string; porciones: number}> = ({habla, frase, objeta = -1, objecion, porciones, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tObj = Math.round(duracion * 0.5);
  const p = PANEL[habla];
  const ch = Array.from(frase);
  const conObj = objeta >= 0 && objecion;
  const suma = Math.round(duracion * 0.85);
  const porc = porciones - 1 + entre(f, suma, suma + 10);
  return (
    <Estudio f={f}>
      <div style={{position: 'absolute', left: 30, top: 190, ...mono, fontWeight: 900, fontSize: 34, background: p.color, color: 'white', padding: '6px 18px', borderRadius: 12, border: `4px solid ${LINEA}`}}>🎤 {p.rol}</div>
      <div style={{position: 'absolute', left: 30, top: 270, width: conObj ? 640 : 760, background: 'white', color: LINEA, border: `7px solid ${p.color}`, borderRadius: 30, padding: '18px 22px', fontWeight: 900, fontSize: 44, lineHeight: 1.1, boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 2, 200)})`, transformOrigin: '0 0'}}>
        {ch.slice(0, Math.floor(entre(f, 4, conObj ? tObj - 4 : Math.round(duracion * 0.6)) * ch.length)).join('')}
      </div>
      {conObj && f >= tObj && (
        <div style={{position: 'absolute', right: 30, top: 560, width: 560, background: '#2a0a10', color: 'white', border: `7px solid ${PANEL[objeta].color}`, borderRadius: 30, padding: '16px 20px', fontWeight: 900, fontSize: 40, lineHeight: 1.1, boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, tObj, 220)})`, transformOrigin: '100% 0'}}>
          <div style={{...mono, fontSize: 24, color: PANEL[objeta].color, marginBottom: 6}}>{objeta === 4 ? `😈 ${PANEL[objeta].rol} OBJETA:` : `💡 ${PANEL[objeta].rol} RESPONDE:`}</div>
          {objecion}
        </div>
      )}
      <div style={{position: 'absolute', right: 40, top: conObj ? 300 : 280, transform: `scale(${1 + (f >= suma && f < suma + 10 ? 0.1 : 0)})`}}><PizzaMedidor porciones={porc} f={f} size={conObj ? 180 : 220} /></div>
      <div style={{position: 'absolute', left: 50, top: 520}}><Tano f={f} size={220} habla={false} /></div>
      <Atriles f={f} fps={fps} habla={habla} objeta={f >= tObj ? objeta : -1} />
      <Explosion x={940} y={390} alFrame={suma} color={ORO} cantidad={24} radio={260} semilla={`t${habla}`} />
    </Estudio>
  );
};

// ---------- 3. VEREDICTO ----------
export const VeredictoDebate: React.FC<Base & {puntos: string[]; sello: string}> = ({puntos, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.6);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Estudio f={f}>
      <div style={{...caja, position: 'absolute', left: 40, top: 190, width: 680, border: `6px solid ${acento}`, padding: '16px 22px'}}>
        <div style={{...mono, fontSize: 28, fontWeight: 900, color: acento}}>PLAN DEL MARTES · PIZZERÍA TANO</div>
        {puntos.map((t, k) => {
          const v = entre(f, 4 + k * 7, 10 + k * 7);
          return <div key={k} style={{fontSize: 36, fontWeight: 800, marginTop: 8, opacity: v, transform: `translateX(${(1 - v) * -30}px)`}}><span style={{color: '#2ED47A'}}>✔</span> {t}</div>;
        })}
      </div>
      <div style={{position: 'absolute', right: 40, top: 230, transform: `translateY(${Math.sin(f / 5) * 10}px)`}}><PizzaMedidor porciones={6} f={f} size={220} /></div>
      <div style={{position: 'absolute', left: 760, top: 560}}><Tano f={f} size={200} /></div>
      <Atriles f={f} fps={fps} todos />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'flex-start', paddingLeft: 80, opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={800} alFrame={selloEn} color={acento} cantidad={50} radio={560} semilla="vd" />
    </Estudio>
  );
};

