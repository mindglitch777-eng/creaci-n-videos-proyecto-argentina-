import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion, Onda} from '../fx/Particulas';
import {CajaKit} from './agenda';
import type {Base} from '../scenes/basicas';

// "5 cosas que Claude hace por tu local y casi nadie en Argentina usa" (estructura @isa.munuzuri, 5 tarjetas que se dan vuelta).
// A nuestra forma: Claudio juega al truco con Rulo, el peluquero; cada naipe se da vuelta con un antes y después. El ancho de espadas es el Kit.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

type Palo = 'espada' | 'basto' | 'oro' | 'copa';
const Simbolo: React.FC<{palo: Palo; size?: number}> = ({palo, size = 120}) => (
  <svg viewBox="0 0 100 100" width={size} height={size}>
    {palo === 'oro' && (
      <>
        <circle cx="50" cy="50" r="40" fill="#FFC857" stroke={LINEA} strokeWidth={5} />
        <circle cx="50" cy="50" r="26" fill="none" stroke="#c98a12" strokeWidth={5} />
        <circle cx="50" cy="50" r="8" fill="#e53935" />
      </>
    )}
    {palo === 'copa' && (
      <>
        <path d="M 22 14 L 78 14 Q 78 56 50 60 Q 22 56 22 14 Z" fill="#e53935" stroke={LINEA} strokeWidth={5} />
        <rect x="45" y="58" width="10" height="20" fill="#FFC857" stroke={LINEA} strokeWidth={4} />
        <path d="M 30 90 Q 50 74 70 90 Z" fill="#FFC857" stroke={LINEA} strokeWidth={5} />
      </>
    )}
    {palo === 'espada' && (
      <>
        <path d="M 50 4 L 58 20 L 56 70 L 44 70 L 42 20 Z" fill="#9fd0ff" stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
        <rect x="26" y="68" width="48" height="10" rx="4" fill="#FFC857" stroke={LINEA} strokeWidth={4} />
        <rect x="45" y="78" width="10" height="16" fill="#e53935" stroke={LINEA} strokeWidth={4} />
      </>
    )}
    {palo === 'basto' && (
      <>
        <path d="M 38 94 Q 30 50 46 10 Q 62 4 66 16 Q 58 50 56 94 Z" fill="#6cc04a" stroke={LINEA} strokeWidth={5} />
        {[28, 48, 68].map((y) => <circle key={y} cx={y === 48 ? 58 : 44} cy={y} r={5} fill="#3f7a2a" />)}
      </>
    )}
  </svg>
);

const Naipe: React.FC<{palo: Palo; numero: number; w?: number}> = ({palo, numero, w = 320}) => (
  <div style={{width: w, height: w * 1.5, background: '#fbf5e6', border: `7px solid ${LINEA}`, borderRadius: 24, position: 'relative', boxShadow: `10px 10px 0 ${LINEA}`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 12, border: '4px solid #e53935', borderRadius: 14}} />
    <div style={{position: 'absolute', left: 24, top: 18, fontWeight: 900, fontSize: w * 0.17, color: '#e53935'}}>{numero}</div>
    <div style={{position: 'absolute', right: 24, bottom: 18, fontWeight: 900, fontSize: w * 0.17, color: '#e53935', transform: 'rotate(180deg)'}}>{numero}</div>
    <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}><Simbolo palo={palo} size={w * 0.55} /></div>
  </div>
);

const Dorso: React.FC<{w?: number; acento: string}> = ({w = 320, acento}) => (
  <div style={{width: w, height: w * 1.5, background: `repeating-linear-gradient(45deg, ${acento}, ${acento} 16px, #c4561f 16px, #c4561f 32px)`, border: `7px solid ${LINEA}`, borderRadius: 24, boxShadow: `10px 10px 0 ${LINEA}`, display: 'grid', placeItems: 'center'}}>
    <div style={{width: w * 0.5, height: w * 0.5, borderRadius: '50%', background: '#fbf5e6', border: `6px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: w * 0.12, color: LINEA}}>CLAUDE</div>
  </div>
);

// Rulo, el peluquero (busto)
export const Rulo: React.FC<{gesto?: 'canchero' | 'sorpresa'; habla?: boolean; f: number; size?: number}> = ({gesto = 'canchero', habla, f, size = 300}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.2)) * 10 : 3;
  return (
    <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${Math.sin(f / 12) * 2})`}>
        <path d="M 28 260 Q 32 176 110 166 Q 188 176 192 260 Z" fill="#1d1d24" stroke={LINEA} strokeWidth={6} />
        <path d="M 90 170 L 110 200 L 130 170" fill="none" stroke="#e8e8e8" strokeWidth={6} />
        {/* tatuaje tijera en el cuello */}
        <ellipse cx="110" cy="120" rx="52" ry="58" fill="#c98e6a" stroke={LINEA} strokeWidth={6} />
        {/* jopo gigante */}
        <path d="M 54 96 Q 40 20 120 18 Q 190 22 172 70 Q 160 40 120 44 Q 80 48 66 100 Z" fill="#1a1020" stroke={LINEA} strokeWidth={4} />
        <path d="M 70 60 Q 110 30 160 50" stroke="#4a4a5a" strokeWidth={5} fill="none" />
        {/* barba */}
        <path d="M 60 120 Q 62 184 110 186 Q 158 184 160 120 Q 150 160 110 162 Q 70 160 60 120 Z" fill="#1a1020" />
        {gesto === 'sorpresa' ? (
          <>
            <circle cx="88" cy="112" r="10" fill="white" stroke={LINEA} strokeWidth={4} />
            <circle cx="132" cy="112" r="10" fill="white" stroke={LINEA} strokeWidth={4} />
            <circle cx="88" cy="113" r="4" fill={LINEA} />
            <circle cx="132" cy="113" r="4" fill={LINEA} />
          </>
        ) : (
          <path d="M 78 114 L 98 112 M 122 112 L 142 114" stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
        )}
        <path d="M 76 96 L 100 100 M 120 100 L 144 96" stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx="110" cy="150" rx={gesto === 'sorpresa' ? 12 : 14} ry={gesto === 'sorpresa' ? boca + 6 : boca} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} />
        {/* peine en el bolsillo */}
        <rect x="150" y="200" width="30" height="8" fill="#e53935" stroke={LINEA} strokeWidth={3} />
      </g>
    </svg>
  );
};

// Mesa de truco: paño verde
const Pano: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 50%, #1f7a4a, #0c3a22 70%, #06140c)'}}>
    <div style={{position: 'absolute', inset: 30, border: '6px solid #c9a24a55', borderRadius: 60}} />
    {children}
  </AbsoluteFill>
);

// ---------- 1. GOLPE: abanico de 5 naipes ----------
export const AbanicoCartas: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Pano>
      {Array.from({length: 5}, (_, k) => {
        const s = pop(f, fps, 4 + k * 3, 200);
        const ang = (k - 2) * 14 * s;
        return <div key={k} style={{position: 'absolute', left: 540 - 120, top: 640, transformOrigin: '50% 140%', transform: `rotate(${ang}deg) translateY(${(1 - s) * 600}px)`}}><Dorso w={240} acento={acento} /></div>;
      })}
      <div style={{position: 'absolute', left: 30, top: 1010}}><Rulo gesto="sorpresa" habla f={f} size={260} /></div>
      <div style={{position: 'absolute', left: 760, top: 1030}}><Robot size={240} pose="saluda" emocion="feliz" mirarX={-1} /></div>
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Pano>
  );
};

// ---------- 2. CADA NAIPE: se da vuelta, antes → después ----------
export const NaipeVuelta: React.FC<Base & {n: number; palo: Palo; numero: number; titulo: string; antes: string; despues: string}> = ({n, palo, numero, titulo, antes, despues, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const giro = entre(f, 2, 12);
  const deg = giro * 180;
  const verFrente = deg > 90;
  const despEn = Math.round(duracion * 0.5);
  return (
    <Pano>
      <div style={{position: 'absolute', left: 60, top: 230, ...mono, fontWeight: 900, fontSize: 34, color: '#FFC857'}}>CARTA {n + 1}/5</div>
      <div style={{position: 'absolute', left: 60, top: 290, right: 60, fontWeight: 900, fontSize: 54, lineHeight: 1.05, transform: `scale(${pop(f, fps, 8, 220)})`, transformOrigin: 'left center'}}>{titulo}</div>
      <div style={{position: 'absolute', left: 80, top: 470, transform: `perspective(1200px) rotateY(${verFrente ? deg - 180 : deg}deg) rotate(-6deg)`}}>
        {verFrente ? <Naipe palo={palo} numero={numero} w={300} /> : <Dorso w={300} acento={acento} />}
      </div>
      {/* antes / después */}
      <div style={{position: 'absolute', left: 440, right: 50, top: 500, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{background: '#2b0f12', border: '5px solid #ff3b3b', borderRadius: 20, padding: '12px 18px', transform: `scale(${pop(f, fps, 12, 220)})`, transformOrigin: 'left center'}}>
          <div style={{...mono, fontWeight: 900, fontSize: 22, color: '#ff8a8a'}}>ANTES</div>
          <div style={{fontWeight: 800, fontSize: 32, lineHeight: 1.15}}>{antes}</div>
        </div>
        <div style={{fontSize: 60, textAlign: 'center', opacity: f >= despEn ? 1 : 0}}>⬇️</div>
        <div style={{background: '#0d2a1a', border: '5px solid #2ED47A', borderRadius: 20, padding: '12px 18px', transform: `scale(${pop(f, fps, despEn, 240)})`, transformOrigin: 'left center', boxShadow: '0 0 30px #2ED47A55'}}>
          <div style={{...mono, fontWeight: 900, fontSize: 22, color: '#7CFF9B'}}>CON CLAUDE</div>
          <div style={{fontWeight: 800, fontSize: 32, lineHeight: 1.15}}>{despues}</div>
        </div>
      </div>
      <Explosion x={700} y={900} alFrame={despEn} color="#2ED47A" cantidad={30} radio={350} semilla={`c${n}`} />
      <div style={{position: 'absolute', left: 100, top: 980}}><Robot size={220} pose={f >= despEn ? 'festeja' : 'senala'} emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 760, top: 1000}}><Rulo gesto={f >= despEn ? 'sorpresa' : 'canchero'} f={f} size={230} /></div>
    </Pano>
  );
};

// ---------- 3. EL ANCHO DE ESPADAS: el Kit ----------
export const AnchoEspadas: React.FC<Base & {texto: string}> = ({texto, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const golpe = 12;
  const abre = entre(f, golpe + 6, golpe + 24);
  return (
    <Pano>
      {Array.from({length: 14}, (_, k) => <div key={k} style={{position: 'absolute', left: 540, top: 760, width: 900, height: 30, transformOrigin: '0 50%', transform: `rotate(${k * 25.7 + f * 1.5}deg)`, background: `linear-gradient(90deg, ${acento}99, transparent)`, opacity: entre(f, golpe, golpe + 6)}} />)}
      <div style={{position: 'absolute', left: 390, top: interpolate(f, [0, golpe], [-700, 470], {...clamp, easing: (t) => t * t}), transform: `rotate(${f < golpe ? 20 : 0}deg) scale(${f >= golpe ? 1 + Math.max(0, 1 - (f - golpe) / 8) * 0.15 : 1})`}}><Naipe palo="espada" numero={1} w={300} /></div>
      <Onda x={540} y={800} alFrame={golpe} color={acento} max={900} />
      {f >= golpe + 6 && <div style={{position: 'absolute', left: 290, top: 900, transform: `scale(${0.4 + abre * 0.4})`, transformOrigin: '50% 0'}}><CajaKit abre={abre} size={500} acento={acento} f={f} /></div>}
      <div style={{position: 'absolute', left: 60, right: 60, top: 240, textAlign: 'center', fontWeight: 900, fontSize: 62, lineHeight: 1.05, transform: `scale(${pop(f, fps, golpe, 220)})`}}>{texto}</div>
      <div style={{position: 'absolute', left: 20, top: 1050}}><Rulo gesto="sorpresa" f={f} size={240} /></div>
      <div style={{position: 'absolute', left: 800, top: 1050}}><Robot size={220} pose="festeja" emocion="feliz" mirarX={-1} /></div>
    </Pano>
  );
};
