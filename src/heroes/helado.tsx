import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 5: "Le di a Claude 1 hora y $0 para salvar la heladería en invierno" (reto con reloj).
// El reloj es un cubito de hielo que se derrite; cada idea es una bocha que se apila en un cucurucho gigante.
// Gaby, la heladera, con gorro de lana y bufanda; afuera llueve y hace 6 grados.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};
const SABORES = ['#7b3f22', '#ff9ec7', '#fff3c4'];

export const Gaby: React.FC<{f: number; frio?: boolean; size?: number}> = ({f, frio = true, size = 280}) => {
  const tirita = frio ? Math.sin(f * 1.7) * 3 : 0;
  return (
    <svg viewBox="0 0 220 280" width={size} height={size * (280 / 220)} style={{overflow: 'visible'}}>
      <g transform={`translate(${tirita} 0)`}>
        <path d="M 30 280 Q 34 186 110 176 Q 186 186 190 280 Z" fill="#fdfbf4" stroke={LINEA} strokeWidth={6} />
        <path d="M 96 180 L 96 280 M 124 180 L 124 280" stroke="#ff9ec7" strokeWidth={6} />
        {/* bufanda a rayas */}
        {frio && <path d="M 60 168 Q 110 196 160 168 L 164 190 Q 110 216 56 190 Z" fill="#5B8CFF" stroke={LINEA} strokeWidth={5} />}
        {frio && <path d="M 130 186 L 140 250 L 164 246 L 150 184 Z" fill="#5B8CFF" stroke={LINEA} strokeWidth={5} />}
        {frio && [0, 1, 2].map((k) => <path key={k} d={`M ${76 + k * 26} ${174 + (k === 1 ? 8 : 4)} l 10 16`} stroke="white" strokeWidth={6} />)}
        <path d="M 54 130 Q 44 58 110 50 Q 176 58 166 130 Z" fill="#5a3a22" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="110" cy="118" rx="48" ry="52" fill="#f6d2b4" stroke={LINEA} strokeWidth={6} />
        {/* gorro de lana con pompón */}
        {frio ? (
          <>
            <path d="M 58 96 Q 60 30 110 26 Q 160 30 162 96 Z" fill="#d62839" stroke={LINEA} strokeWidth={5} />
            <rect x="54" y="84" width="112" height="22" rx="10" fill="#fdfbf4" stroke={LINEA} strokeWidth={5} />
            <circle cx="110" cy="22" r="18" fill="#fdfbf4" stroke={LINEA} strokeWidth={5} />
          </>
        ) : (
          <rect x="64" y="58" width="92" height="22" rx="8" fill="#ff9ec7" stroke={LINEA} strokeWidth={5} />
        )}
        {frio ? (
          <><circle cx="92" cy="120" r="6" fill={LINEA} /><circle cx="128" cy="120" r="6" fill={LINEA} /></>
        ) : (
          <path d="M 84 120 Q 92 110 100 120 M 120 120 Q 128 110 136 120" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
        <circle cx="110" cy="136" r="8" fill={frio ? '#e0485a' : '#f0a58a'} />
        {frio ? <path d="M 96 152 L 104 148 L 110 154 L 116 148 L 124 152" stroke={LINEA} strokeWidth={4} fill="none" /> : <path d="M 94 150 Q 110 166 126 150" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" />}
        {frio && <ellipse cx={150 + (f % 30)} cy={150 - (f % 30) / 2} rx={10 + (f % 30) / 3} ry={6 + (f % 30) / 4} fill="white" opacity={0.6 - (f % 30) / 50} />}
      </g>
    </svg>
  );
};

// local vacío con vitrina de baldes y lluvia afuera
const Heladeria: React.FC<{f: number; lluvia?: boolean; children?: React.ReactNode}> = ({f, lluvia = true, children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #2c3e66, #141a2e 70%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* ventana a la calle con lluvia */}
      <rect x="560" y="380" width="460" height="420" rx="12" fill="#3d5a80" stroke={LINEA} strokeWidth={8} />
      <line x1="790" y1="380" x2="790" y2="800" stroke={LINEA} strokeWidth={8} />
      {lluvia && Array.from({length: 30}, (_, k) => {
        const y = ((f * 22 + random(`ll${k}`) * 420) % 420) + 380;
        const x = 570 + random(`lx${k}`) * 440;
        return <line key={k} x1={x} y1={y} x2={x - 8} y2={Math.min(800, y + 30)} stroke="#a8d0ff" strokeWidth={4} opacity={0.8} />;
      })}
      {/* piso a cuadros */}
      <rect x="0" y="1180" width="1080" height="740" fill="#e9e3d6" />
      {Array.from({length: 12}, (_, k) => <rect key={k} x={k * 90 + ((k % 2) * 0)} y={1180} width={45} height={740} fill="#d4cdbd" />)}
      {/* vitrina */}
      <rect x="40" y="900" width="680" height="280" rx="16" fill="#cfe8f6" stroke={LINEA} strokeWidth={8} />
      <rect x="40" y="900" width="680" height="70" rx="12" fill="#a9d4ee" stroke={LINEA} strokeWidth={6} />
      {Array.from({length: 6}, (_, k) => <g key={k}><rect x={70 + k * 108} y={990} width={90} height={70} rx={8} fill="#9aa0a6" stroke={LINEA} strokeWidth={4} /><ellipse cx={115 + k * 108} cy={994} rx={40} ry={18} fill={['#7b3f22', '#ff9ec7', '#fff3c4', '#2ED47A', '#ff7a3d', '#b45cff'][k]} stroke={LINEA} strokeWidth={3} /></g>)}
      <text x="380" y="1140" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={44} fill="#2c3e66">HELADERÍA GABY</text>
    </svg>
    {children}
  </AbsoluteFill>
);

// reloj: cubito de hielo que se derrite
export const CuboTimer: React.FC<{min: number; size?: number}> = ({min, size = 220}) => {
  const r = min / 60;
  const h = 40 + r * 140;
  return (
    <svg viewBox="0 0 220 260" width={size} height={size * (260 / 220)} style={{overflow: 'visible'}}>
      <ellipse cx="110" cy="238" rx={40 + (1 - r) * 80} ry={10 + (1 - r) * 14} fill="#a8e0ff" opacity={0.8} stroke={LINEA} strokeWidth={3} />
      <rect x={110 - (40 + r * 50)} y={230 - h} width={80 + r * 100} height={h} rx={22 + (1 - r) * 20} fill="#d6f2ff" stroke={LINEA} strokeWidth={6} />
      <path d={`M ${120 + r * 30} ${242 - h} L ${140 + r * 34} ${242 - h}`} stroke="white" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      <text x="110" y={236 - h / 2 + 14} textAnchor="middle" fontFamily={theme.fuenteMono} fontWeight={900} fontSize={22 + r * 16} fill={LINEA}>{String(Math.floor(min)).padStart(2, '0')}:00</text>
    </svg>
  );
};

// cucurucho gigante con bochas apiladas
const Cucurucho: React.FC<{f: number; fps: number; n: number; nuevaEn?: number; etiquetas: string[]}> = ({f, fps, n, nuevaEn = 0, etiquetas}) => (
  <div style={{position: 'relative', width: 340, height: 720}}>
    <svg viewBox="0 0 340 300" width={340} height={300} style={{position: 'absolute', left: 0, bottom: 0, overflow: 'visible'}}>
      <path d="M 40 0 L 300 0 L 170 300 Z" fill="#d9a05b" stroke={LINEA} strokeWidth={8} />
      {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${40 + k * 52} 0 L ${170 + (k - 2.5) * 8} 280`} stroke="#b37a3a" strokeWidth={5} />)}
      {Array.from({length: 4}, (_, k) => <path key={k} d={`M ${60 + k * 30} ${40 + k * 60} L ${280 - k * 30} ${40 + k * 60}`} stroke="#b37a3a" strokeWidth={5} />)}
    </svg>
    {Array.from({length: n}, (_, k) => {
      const nueva = k === n - 1 && nuevaEn > 0;
      const s = nueva ? pop(f, fps, nuevaEn, 220) : 1;
      const caida = nueva ? interpolate(s, [0, 1], [-500, 0]) : 0;
      return (
        <div key={k} style={{position: 'absolute', left: 20, bottom: 260 + k * 150 + caida, width: 300, height: 190, transform: `scale(${Math.max(0.3, s)})`}}>
          <svg viewBox="0 0 300 190" width={300} height={190} style={{overflow: 'visible'}}>
            <path d="M 10 150 Q 0 40 150 20 Q 300 40 290 150 Q 270 180 240 160 Q 210 190 180 165 Q 150 190 120 165 Q 90 190 60 160 Q 30 180 10 150 Z" fill={SABORES[k % 3]} stroke={LINEA} strokeWidth={7} />
            <ellipse cx="100" cy="60" rx="34" ry="14" fill="white" opacity={0.35} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontWeight: 900, fontSize: 32, color: k % 3 === 0 ? 'white' : LINEA}}>{etiquetas[k]}</div>
        </div>
      );
    })}
  </div>
);

// ---------- 1. GOLPE: el reto ----------
export const HeladoHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Heladeria f={f}>
      <div style={{position: 'absolute', left: 600, top: 820, ...mono, fontWeight: 900, fontSize: 60, color: '#a8d0ff', textShadow: `4px 4px 0 ${LINEA}`}}>🌡️ 6°C</div>
      <div style={{position: 'absolute', left: 90, top: 560, transform: `scale(${pop(f, fps, 6, 200)})`}}><CuboTimer min={60} size={260} /></div>
      <div style={{position: 'absolute', left: 800, top: 900}}><Gaby f={f} size={260} /></div>
      <div style={{position: 'absolute', left: 300, top: 470, transform: `scale(${pop(f, fps, 12, 200)})`}}><Robot size={220} pose="saluda" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 360, top: 420, fontWeight: 900, fontSize: 64, color: '#2ED47A', WebkitTextStroke: `3px ${LINEA}`, transform: `scale(${pop(f, fps, 18, 260)}) rotate(-8deg)`}}>$0</div>
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Heladeria>
  );
};

// ---------- 2. CADA IDEA: el cubito se derrite, cae una bocha ----------
export const BochaIdea: React.FC<Base & {n: number; minuto: number; titulo: string; detalle: string; etiquetas: string[]; canal?: 'whatsapp' | 'instagram'}> = ({n, minuto, titulo, detalle, etiquetas, canal, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const antes = n === 0 ? 60 : [60, 50, 30, 10][n];
  const restan = interpolate(f, [0, 14], [antes, 60 - minuto], {extrapolateRight: 'clamp'});
  const cae = 10;
  const ch = Array.from(detalle);
  return (
    <Heladeria f={f}>
      <div style={{position: 'absolute', left: 40, top: 200, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{...mono, fontWeight: 900, fontSize: 40, color: '#a8d0ff', background: LINEA, padding: '6px 16px', borderRadius: 12, border: `4px solid #a8d0ff`}}>MINUTO {minuto}</div>
      </div>
      <div style={{position: 'absolute', left: 820, top: 170}}><CuboTimer min={restan} size={190} /></div>
      <div style={{position: 'absolute', left: 30, top: 440}}><Cucurucho f={f} fps={fps} n={n + 1} nuevaEn={cae} etiquetas={etiquetas} /></div>
      <div style={{...caja, position: 'absolute', left: 400, right: 40, top: 430, border: `6px solid ${acento}`, padding: '16px 20px', transform: `scale(${pop(f, fps, 16, 200)})`, transformOrigin: '0 0'}}>
        <div style={{fontWeight: 900, fontSize: 48, lineHeight: 1.05, color: acento}}>{titulo}</div>
        <div style={{fontWeight: 700, fontSize: 32, lineHeight: 1.2, marginTop: 10, minHeight: 120}}>{ch.slice(0, Math.floor(entre(f, 20, Math.round(duracion * 0.7)) * ch.length)).join('')}</div>
        {canal && <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, ...mono, fontSize: 24, color: '#8fa3ad'}}><Logo marca={canal} size={34} /> listo para publicar</div>}
      </div>
      <div style={{position: 'absolute', left: 480, top: 760}}><Robot size={200} pose="trabaja" emocion="enfocado" color={['#FF7A3D', '#5B8CFF', '#2ED47A'][n]} desfase={n * 3} /></div>
      <div style={{position: 'absolute', left: 800, top: 920}}><Gaby f={f} size={240} /></div>
      <Explosion x={200} y={880 - n * 150} alFrame={cae + 8} color={SABORES[n % 3]} cantidad={30} radio={300} semilla={`b${n}`} />
    </Heladeria>
  );
};

// ---------- 3. RESULTADO: sobró tiempo, Gaby se saca la bufanda ----------
export const HeladoFinal: React.FC<Base & {etiquetas: string[]; sello: string}> = ({etiquetas, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.5);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Heladeria f={f} lluvia={false}>
      <div style={{position: 'absolute', left: 40, top: 300, transform: 'scale(0.9)', transformOrigin: '0 0', rotate: `${Math.sin(f / 8) * 2}deg`}}><Cucurucho f={f} fps={fps} n={3} etiquetas={etiquetas} /></div>
      <div style={{position: 'absolute', left: 820, top: 200}}><CuboTimer min={10} size={190} /></div>
      <div style={{position: 'absolute', left: 640, top: 440, ...mono, fontWeight: 900, fontSize: 34, color: '#a8d0ff', background: LINEA, padding: '6px 14px', borderRadius: 12}}>SOBRARON 10 MIN</div>
      <div style={{position: 'absolute', left: 480, top: 620}}><Robot size={200} pose="festeja" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 760, top: 880, transform: `translateY(${-Math.abs(Math.sin(f / 5)) * 20}px)`}}><Gaby f={f} frio={false} size={260} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={700} alFrame={selloEn} color={acento} cantidad={40} radio={500} semilla="hf" />
    </Heladeria>
  );
};
