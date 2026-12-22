import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 13: "Mi bicicletería en 2019 vs ahora con Claude" (pantalla partida: arriba VHS sepia con fecha, abajo nítido).
// Facu, el bicicletero de gorra para atrás y grasa en la cara. Bicis con ruedas que giran, teléfono fijo que salta,
// papelito que se pierde volando; y al final Facu y Claudio en una bici doble.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Facu: React.FC<{f: number; gesto?: 'cansado' | 'feliz'; size?: number}> = ({f, gesto = 'feliz', size = 240}) => (
  <svg viewBox="0 0 220 280" width={size} height={size * (280 / 220)} style={{overflow: 'visible'}}>
    <path d="M 24 280 Q 28 186 110 176 Q 192 186 196 280 Z" fill="#2a4a6a" stroke={LINEA} strokeWidth={6} />
    <rect x="60" y="210" width="100" height="70" fill="#3a5a7a" stroke={LINEA} strokeWidth={4} />
    <path d="M 120 230 L 150 250" stroke="#9aa0a6" strokeWidth={8} strokeLinecap="round" />
    <ellipse cx="110" cy="118" rx="50" ry="56" fill="#e8b48a" stroke={LINEA} strokeWidth={6} />
    {/* gorra para atrás */}
    <path d="M 60 92 Q 64 46 110 44 Q 158 46 162 92 Z" fill="#d62839" stroke={LINEA} strokeWidth={5} />
    <path d="M 60 84 L 24 96 L 30 104 L 64 96 Z" fill="#d62839" stroke={LINEA} strokeWidth={4} />
    {gesto === 'feliz' ? (
      <path d="M 82 118 Q 90 108 98 118 M 122 118 Q 130 108 138 118" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <><path d="M 82 120 L 98 120 M 122 120 L 138 120" stroke={LINEA} strokeWidth={5} /><path d="M 80 128 Q 90 134 100 128 M 120 128 Q 130 134 140 128" stroke="#8a6a8a" strokeWidth={3} fill="none" /></>
    )}
    {/* grasa en el cachete */}
    <path d="M 132 140 L 150 136 M 134 148 L 148 146" stroke="#333" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    {gesto === 'feliz' ? <path d="M 94 150 Q 110 166 126 150" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" /> : <path d={`M 96 156 Q 110 ${150 + Math.sin(f / 8)} 124 156`} stroke={LINEA} strokeWidth={5} fill="none" />}
    <path d="M 80 168 Q 110 180 140 168" stroke="#5a3a22" strokeWidth={6} fill="none" opacity={0.5} />
  </svg>
);

export const Bici: React.FC<{f: number; size?: number; color?: string; tandem?: boolean}> = ({f, size = 300, color = '#2ED47A', tandem = false}) => {
  const w = tandem ? 460 : 300;
  const giro = f * 12;
  const rueda = (cx: number) => (
    <g transform={`translate(${cx} 150)`}>
      <circle r="56" fill="none" stroke={LINEA} strokeWidth={10} />
      <circle r="50" fill="none" stroke="#9aa0a6" strokeWidth={3} />
      <g transform={`rotate(${giro})`}>{Array.from({length: 8}, (_, k) => <line key={k} x1={0} y1={0} x2={Math.cos(k * 0.785) * 50} y2={Math.sin(k * 0.785) * 50} stroke="#9aa0a6" strokeWidth={3} />)}</g>
      <circle r="8" fill={LINEA} />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${w} 220`} width={size * (w / 300)} height={size * (220 / 300)} style={{overflow: 'visible'}}>
      {rueda(60)}
      {rueda(w - 60)}
      <path d={`M 60 150 L ${tandem ? 140 : 130} 70 L ${w - 110} 70 L ${w - 60} 150 M ${tandem ? 140 : 130} 70 L ${w / 2 - 10} 150 L 60 150 M ${w / 2 - 10} 150 L ${w - 110} 70`} stroke={color} strokeWidth={12} fill="none" strokeLinejoin="round" />
      {tandem && <path d={`M ${w / 2 - 10} 150 L ${w / 2 + 40} 70`} stroke={color} strokeWidth={12} />}
      <path d={`M ${w - 110} 70 L ${w - 96} 36 L ${w - 70} 36`} stroke={LINEA} strokeWidth={8} fill="none" strokeLinecap="round" />
      <rect x={tandem ? 110 : 108} y="54" width="50" height="14" rx="7" fill={LINEA} />
      {tandem && <rect x={w / 2 + 20} y="54" width="50" height="14" rx="7" fill={LINEA} />}
      <circle cx={w / 2 - 10} cy={150} r="16" fill="none" stroke={LINEA} strokeWidth={6} />
      <g transform={`translate(${w / 2 - 10} 150) rotate(${giro / 2})`}><line x1={0} y1={0} x2={0} y2={28} stroke={LINEA} strokeWidth={6} /><rect x={-10} y={24} width={20} height={8} fill={LINEA} /></g>
    </svg>
  );
};

const Telefono: React.FC<{f: number}> = ({f}) => {
  const salta = f % 10 < 5 ? -14 : 0;
  return (
    <svg viewBox="0 0 220 180" width={220} height={180} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${salta}) rotate(${f % 10 < 5 ? -4 : 4} 110 120)`}>
        <path d="M 30 170 L 50 80 L 170 80 L 190 170 Z" fill="#c0392b" stroke={LINEA} strokeWidth={6} />
        <circle cx="110" cy="126" r="30" fill="#fdfbf4" stroke={LINEA} strokeWidth={4} />
        {Array.from({length: 8}, (_, k) => <circle key={k} cx={110 + Math.cos(k * 0.78) * 20} cy={126 + Math.sin(k * 0.78) * 20} r={4} fill={LINEA} />)}
        <path d="M 20 70 Q 20 40 50 44 L 170 44 Q 200 40 200 70 L 176 76 L 164 60 L 56 60 L 44 76 Z" fill="#a82a20" stroke={LINEA} strokeWidth={5} />
      </g>
      {f % 10 < 5 && <text x="160" y="30" fontFamily={theme.fuente} fontWeight={900} fontSize={36} fill={ORO} stroke={LINEA} strokeWidth={1.5}>RIIING</text>}
    </svg>
  );
};

const Taller: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #3a3a4a, #1e1e28)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 8}, (_, k) => <circle key={k} cx={80 + k * 130} cy={120} r={50} fill="none" stroke="#55556a" strokeWidth={8} />)}
      <rect x="0" y="0" width="1080" height="10" fill="#55556a" />
    </svg>
    {children}
  </AbsoluteFill>
);

// mitad retro: sepia + grano + fecha VHS
const Retro: React.FC<{f: number; children?: React.ReactNode; alto: number}> = ({f, children, alto}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: alto, overflow: 'hidden', filter: 'sepia(0.85) contrast(1.05) saturate(0.7)'}}>
    <Taller>{children}</Taller>
    {Array.from({length: 3}, (_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: (f * 37 + k * 300) % alto, height: 6, background: '#ffffff22'}} />)}
    {Array.from({length: 30}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`g${k}${f % 5}`) * 1080, top: random(`h${k}${f % 5}`) * alto, width: 4, height: 4, background: '#fff6'}} />)}
    <div style={{position: 'absolute', right: 30, bottom: 20, ...mono, fontSize: 40, fontWeight: 900, color: '#ffde8a', textShadow: '2px 2px 0 #000'}}>▶ 12/03/2019</div>
  </div>
);

// ---------- 1. GOLPE ----------
export const AnioHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Taller>
        <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 420}}>
          <Retro f={f} alto={420}><div style={{position: 'absolute', left: 80, top: 80}}><Facu f={f} gesto="cansado" size={240} /></div><div style={{position: 'absolute', left: 560, top: 120, transform: `scale(${pop(f, fps, 6, 200)})`}}><Telefono f={f} /></div><div style={{position: 'absolute', left: 40, top: 20, fontWeight: 900, fontSize: 90, color: '#ffde8a', WebkitTextStroke: `4px ${LINEA}`}}>2019</div></Retro>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 800, height: 8, background: ORO}} />
        <div style={{position: 'absolute', left: 40, top: 830, fontWeight: 900, fontSize: 90, color: acento, WebkitTextStroke: `4px ${LINEA}`, transform: `scale(${pop(f, fps, 12, 220)})`}}>AHORA</div>
        <div style={{position: 'absolute', left: interpolate(f, [0, 120], [1100, 380], {extrapolateRight: 'clamp'}), top: 920}}><Bici f={f} size={260} /></div>
        <div style={{position: 'absolute', left: 60, top: 940}}><Facu f={f} size={220} /></div>
        <div style={{position: 'absolute', left: 820, top: 820, transform: `scale(${pop(f, fps, 16, 200)})`}}><Robot size={190} pose="saluda" emocion="feliz" /></div>
      </Taller>
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. CADA COMPARACIÓN ----------
type Modo = 'presupuesto' | 'lista' | 'service';
export const Comparacion: React.FC<Base & {modo: Modo; titulo: string; antes: string; ahora: string; mensaje: string}> = ({modo, titulo, antes, ahora, mensaje, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tA = Math.round(duracion * 0.45);
  const ch = Array.from(mensaje);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Taller>
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, height: 440}}>
          <Retro f={f} alto={440}>
            <div style={{position: 'absolute', left: 40, top: 20, ...mono, fontWeight: 900, fontSize: 34, color: '#ffde8a', background: '#000a', padding: '4px 12px', borderRadius: 8}}>2019 · {antes}</div>
            <div style={{position: 'absolute', left: 60, top: 140}}><Facu f={f} gesto="cansado" size={220} /></div>
            {modo === 'presupuesto' && (
              <div style={{position: 'absolute', left: interpolate(f, [0, tA], [420, 1100]), top: 160 - Math.sin(f / 6) * 40, width: 220, height: 160, background: '#fdfbf4', border: `4px solid ${LINEA}`, transform: `rotate(${f * 6}deg)`, padding: 10, fontFamily: 'Comic Sans MS', fontSize: 22, color: '#555'}}>Cambio cubierta + frenos $ ?? Facu</div>
            )}
            {modo === 'lista' && <div style={{position: 'absolute', left: 480, top: 160}}><Telefono f={f} /></div>}
            {modo === 'service' && (
              <div style={{position: 'absolute', left: 420, top: 120, fontWeight: 900, fontSize: 40, color: '#ffde8a'}}>
                <div style={{fontSize: 90}}>🕸️</div>
                <div>Nadie volvía...</div>
              </div>
            )}
          </Retro>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 740, height: 8, background: ORO}} />
        <div style={{position: 'absolute', left: 40, top: 770, ...mono, fontWeight: 900, fontSize: 34, color: acento, background: '#000a', padding: '4px 12px', borderRadius: 8, opacity: f >= tA ? 1 : 0.3}}>AHORA · {ahora}</div>
        {f >= tA && (
          <div style={{position: 'absolute', left: 340, top: 840, width: 600, background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 24, padding: 14, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, tA, 200)})`, transformOrigin: '0 0'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Logo marca="whatsapp" size={34} /><div style={{fontWeight: 800, fontSize: 24, color: '#8fa3ad'}}>Bicicletería Facu</div></div>
            <div style={{background: '#005c4b', borderRadius: 16, padding: '10px 14px', marginTop: 8, fontWeight: 700, fontSize: 28, lineHeight: 1.2}}>{ch.slice(0, Math.floor(entre(f, tA + 4, Math.round(duracion * 0.9)) * ch.length)).join('')}</div>
          </div>
        )}
        <div style={{position: 'absolute', left: 40, top: 860}}><Facu f={f} gesto="feliz" size={190} /></div>
        <div style={{position: 'absolute', left: 880, top: 1000, transform: `scale(${f >= tA ? 1 : 0.8})`, opacity: f >= tA ? 1 : 0.5}}><Robot size={150} pose={f >= tA ? 'trabaja' : 'flota'} emocion="feliz" /></div>
        <Explosion x={640} y={900} alFrame={tA} color={acento} cantidad={24} radio={320} semilla={`c${modo}`} />
      </Taller>
      <div style={{...caja, position: 'absolute', top: 180, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 52, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '10px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>{titulo}</div>
    </AbsoluteFill>
  );
};

// ---------- 3. FINAL: bici doble ----------
export const BiciFinal: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.5);
  const s = pop(f, fps, selloEn, 260);
  const x = interpolate(f, [0, duracion], [-500, 500]);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #4fb3ff, #a8e0ff 60%, #6ac46a 60%)'}}>
      {/* calle que corre */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 120, background: '#4a4a55', borderTop: `6px solid ${LINEA}`}} />
      {Array.from({length: 8}, (_, k) => <div key={k} style={{position: 'absolute', top: 1110, left: ((k * 200 - f * 14) % 1600 + 1600) % 1600 - 200, width: 100, height: 14, background: 'white'}} />)}
      <div style={{position: 'absolute', left: x, top: 640}}>
        <div style={{position: 'absolute', left: 70, top: -60}}><Facu f={f} size={200} /></div>
        <div style={{position: 'absolute', left: 300, top: -100}}><Robot size={180} pose="festeja" emocion="feliz" propulsor={false} /></div>
        <div style={{position: 'absolute', left: 0, top: 120}}><Bici f={f} size={300} tandem color={acento} /></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 52, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={400} alFrame={selloEn} color={acento} cantidad={40} radio={480} semilla="bf" />
    </AbsoluteFill>
  );
};
