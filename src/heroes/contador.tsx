import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Mirá cuántas consultas tiene este local desde que usa esto" (estructura @conyaprende): primero el contador que no para,
// después cómo lo hizo con el Kit. Escenario: el gimnasio de barrio de Coco; el contador es un cuentakilómetros gigante.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

export const Coco: React.FC<{gesto?: 'orgulloso' | 'esfuerzo' | 'sorpresa'; habla?: boolean; f: number; size?: number}> = ({gesto = 'orgulloso', habla, f, size = 300}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.2)) * 10 : 3;
  const flex = gesto === 'esfuerzo' ? Math.sin(f / 3) * 6 : 0;
  return (
    <svg viewBox="0 0 260 260" width={size} height={size} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${Math.sin(f / 10) * 2})`}>
        {/* hombros enormes y musculosa */}
        <path d={`M 0 260 Q 0 170 70 160 Q 130 150 190 160 Q 260 170 260 260 Z`} fill="#c98e6a" stroke={LINEA} strokeWidth={6} />
        <path d="M 70 260 L 78 166 Q 130 186 182 166 L 190 260 Z" fill="#2ED47A" stroke={LINEA} strokeWidth={6} />
        <text x="130" y="232" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="26" fill={LINEA}>FUERZA</text>
        {/* bíceps */}
        <ellipse cx={30} cy={200 - flex} rx="34" ry="26" fill="#d9a07a" stroke={LINEA} strokeWidth={5} />
        <ellipse cx={230} cy={200 - flex} rx="34" ry="26" fill="#d9a07a" stroke={LINEA} strokeWidth={5} />
        {/* cabeza */}
        <rect x="104" y="126" width="52" height="40" fill="#c98e6a" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="130" cy="96" rx="50" ry="54" fill="#d9a07a" stroke={LINEA} strokeWidth={6} />
        {/* pelo rapado y vincha */}
        <path d="M 82 80 Q 86 40 130 40 Q 174 40 178 80 Z" fill="#3a2418" />
        <rect x="78" y="62" width="104" height="18" rx="8" fill="#e53935" stroke={LINEA} strokeWidth={5} />
        {gesto === 'sorpresa' ? (
          <>
            <circle cx="110" cy="98" r="10" fill="white" stroke={LINEA} strokeWidth={4} />
            <circle cx="150" cy="98" r="10" fill="white" stroke={LINEA} strokeWidth={4} />
            <circle cx="110" cy="99" r="4" fill={LINEA} />
            <circle cx="150" cy="99" r="4" fill={LINEA} />
          </>
        ) : gesto === 'esfuerzo' ? (
          <path d="M 98 98 L 118 94 M 162 98 L 142 94" stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
        ) : (
          <path d="M 100 100 Q 110 90 120 100 M 140 100 Q 150 90 160 100" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
        {gesto === 'esfuerzo' && <circle cx="176" cy="88" r="6" fill="#8fd0ff" />}
        <path d="M 96 84 L 122 88 M 138 88 L 164 84" stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
        {gesto === 'esfuerzo' ? <rect x="112" y="120" width="36" height="12" rx="4" fill="white" stroke={LINEA} strokeWidth={4} /> : <ellipse cx="130" cy="126" rx={gesto === 'sorpresa' ? 10 : 14} ry={gesto === 'orgulloso' && !habla ? 5 : boca + (gesto === 'sorpresa' ? 6 : 0)} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} />}
      </g>
    </svg>
  );
};

// cuentakilómetros: valor puede ser fraccionario, los dígitos ruedan
export const Odometro: React.FC<{valor: number; digitos?: number; alto?: number; color?: string}> = ({valor, digitos = 3, alto = 200, color = '#FFC857'}) => {
  const ancho = alto * 0.68;
  return (
    <div style={{display: 'flex', gap: 10, padding: 18, background: '#15111c', border: `8px solid ${LINEA}`, borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}, inset 0 0 30px #000`}}>
      {Array.from({length: digitos}, (_, k) => {
        const pot = 10 ** (digitos - 1 - k);
        const v = (valor / pot) % 10;
        const sig = Math.floor(valor / pot) % 10;
        // el dígito rueda solo cuando el de la derecha pasa de 9 a 0
        const resto = valor % pot;
        const frac = pot === 1 ? v - Math.floor(v) : Math.max(0, (resto - (pot - 1)) / 1);
        const pos = sig + Math.min(1, frac);
        return (
          <div key={k} style={{width: ancho, height: alto, overflow: 'hidden', borderRadius: 14, background: 'linear-gradient(180deg, #000, #2a2433 30%, #2a2433 70%, #000)', border: `5px solid ${LINEA}`, position: 'relative'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: -pos * alto}}>
              {Array.from({length: 11}, (_, d) => <div key={d} style={{height: alto, display: 'grid', placeItems: 'center', fontFamily: theme.fuente, fontWeight: 900, fontSize: alto * 0.78, color, textShadow: `0 0 20px ${color}88`}}>{d % 10}</div>)}
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: alto / 2 - 2, height: 4, background: '#0008'}} />
          </div>
        );
      })}
    </div>
  );
};

// Fachada del gimnasio
const Gimnasio: React.FC<{f: number}> = ({f}) => (
  <svg viewBox="0 0 900 520" width={900} height={520}>
    <rect width="900" height="520" fill="#2b2240" />
    <rect x="40" y="110" width="820" height="410" fill="#4a4a58" stroke={LINEA} strokeWidth={6} />
    <rect x="40" y="70" width="820" height="70" fill="#e53935" stroke={LINEA} strokeWidth={6} />
    <text x="450" y="124" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="52" fill="white">GYM FUERZA</text>
    {/* ventanal con pesas */}
    <rect x="80" y="180" width="500" height="300" fill="#9fd0ff" stroke={LINEA} strokeWidth={6} />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${150 + k * 150} ${360 + Math.sin(f / 6 + k) * 10})`}>
        <rect x="-50" y="-5" width="100" height="10" fill="#555" stroke={LINEA} strokeWidth={3} />
        <rect x="-62" y="-26" width="16" height="52" rx="4" fill={LINEA} />
        <rect x="46" y="-26" width="16" height="52" rx="4" fill={LINEA} />
      </g>
    ))}
    <rect x="640" y="220" width="180" height="300" fill="#6b4a2a" stroke={LINEA} strokeWidth={6} />
    <circle cx="800" cy="370" r="8" fill="#FFC857" />
  </svg>
);

const Consultas: React.FC<{f: number; desde: number; cantidad: number; destinoX: number; destinoY: number}> = ({f, desde, cantidad, destinoX, destinoY}) => (
  <>
    {Array.from({length: cantidad}, (_, k) => {
      const t = ((f - desde) * 0.03 + random(`q${k}`)) % 1;
      if (f < desde) return null;
      const lado = k % 2 ? 1 : -1;
      const x0 = 540 + lado * (500 + random(`a${k}`) * 100);
      const y0 = 300 + random(`b${k}`) * 1100;
      const x = x0 + (destinoX - x0) * t;
      const y = y0 + (destinoY - y0) * t - Math.sin(t * Math.PI) * 120;
      const icono = ['whatsapp', 'instagram', 'google'][k % 3];
      return <div key={k} style={{position: 'absolute', left: x - 26, top: y - 26, opacity: t < 0.9 ? 1 : 0, transform: `scale(${1 - t * 0.4})`}}><Logo marca={icono} size={52} /></div>;
    })}
  </>
);

// ---------- 1. GOLPE: el contador que no para ----------
export const ContadorLocal: React.FC<Base & {titulo: string; resaltar?: string[]; hasta: number}> = ({titulo, resaltar = [], hasta, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const valor = interpolate(f, [6, duracion - 6], [0, hasta], {...clamp, easing: (t) => 1 - (1 - t) ** 2});
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 90, top: 760, borderRadius: 20, overflow: 'hidden', border: `6px solid ${LINEA}`}}><Gimnasio f={f} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, fps, 2, 200)})`}}><Odometro valor={valor} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 730, textAlign: 'center', ...mono, fontWeight: 900, fontSize: 32, color: '#FFC857'}}>CONSULTAS ESTA SEMANA</div>
      <Consultas f={f} desde={6} cantidad={14} destinoX={540} destinoY={600} />
      <div style={{position: 'absolute', left: 700, top: 1000}}><Coco gesto="sorpresa" habla f={f} size={330} /></div>
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. CÓMO: 3 palancas del Kit, cada una suma al contador ----------
export const PalancaConsultas: React.FC<Base & {n: number; titulo: string; detalle: string; desde: number; hasta: number}> = ({n, titulo, detalle, desde, hasta, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tirar = entre(f, 6, 14);
  const valor = interpolate(f, [14, duracion - 4], [desde, hasta], clamp);
  let visual: React.ReactNode = null;
  if (n === 0)
    visual = (
      <div style={{position: 'absolute', left: 80, top: 760, width: 600, height: 420, borderRadius: 24, background: '#e8f0e0', border: `6px solid ${LINEA}`, overflow: 'hidden'}}>
        {/* mapa estilizado con calles */}
        {Array.from({length: 6}, (_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 40 + k * 70, height: 16, background: 'white'}} />)}
        {Array.from({length: 5}, (_, k) => <div key={k} style={{position: 'absolute', top: 0, bottom: 0, left: 50 + k * 130, width: 16, background: 'white'}} />)}
        <div style={{position: 'absolute', left: 250, top: 120 - Math.abs(Math.sin(f / 5)) * 20, fontSize: 100, transform: `scale(${pop(f, fps, 10, 240)})`}}>📍</div>
        <div style={{position: 'absolute', left: 120, top: 270, right: 40, background: 'white', border: `4px solid ${LINEA}`, borderRadius: 14, padding: '10px 14px', color: LINEA, transform: `scale(${pop(f, fps, 14, 240)})`}}>
          <div style={{fontWeight: 900, fontSize: 30}}>Gym Fuerza ⭐⭐⭐⭐⭐</div>
          <div style={{fontWeight: 600, fontSize: 22}}>Abierto · fotos · horarios · WhatsApp</div>
        </div>
      </div>
    );
  if (n === 1)
    visual = (
      <div style={{position: 'absolute', left: 100, top: 740, width: 470, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
        {['Clase de prueba GRATIS', 'Antes y después de Pocho', 'Comentá PRUEBA', 'Horarios nuevos'].map((p, k) => (
          <div key={k} style={{aspectRatio: '1', borderRadius: 16, border: `5px solid ${LINEA}`, background: ['#e53935', '#2ED47A', '#FFC857', '#5B8CFF'][k], display: 'grid', placeItems: 'center', padding: 10, textAlign: 'center', fontWeight: 900, fontSize: 28, color: LINEA, transform: `scale(${pop(f, fps, 8 + k * 3, 240)}) rotate(${(k % 2 ? 3 : -3)}deg)`}}>{p}</div>
        ))}
      </div>
    );
  if (n === 2)
    visual = (
      <div style={{position: 'absolute', left: 80, top: 760, width: 600, background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 24, padding: 18}}>
        {[['¿Cuánto sale?', 'Te regalo una clase de prueba 💪 ¿Mañana a las 19?'], ['¿Hay para principiantes?', 'Sí, turno tranqui a las 10 ✓']].map(([q, a], k) => (
          <div key={k} style={{marginBottom: 14}}>
            <div style={{display: 'inline-block', background: '#1f2c34', borderRadius: 14, padding: '8px 14px', fontSize: 28, fontWeight: 600, transform: `scale(${pop(f, fps, 8 + k * 10, 240)})`}}>{q}</div>
            <div style={{marginTop: 8, marginLeft: 70, background: '#005c4b', borderRadius: 14, padding: '8px 14px', fontSize: 28, fontWeight: 700, transform: `scale(${pop(f, fps, 12 + k * 10, 240)})`}}>{a}</div>
          </div>
        ))}
      </div>
    );
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 35%, #2a1d38, #0b0910 75%)'}}>
      <div style={{position: 'absolute', left: 60, top: 230, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${pop(f, fps, 0, 220)})`, transformOrigin: 'left center'}}>
        <div style={{width: 100, height: 100, borderRadius: 24, background: acento, color: '#140d08', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 64, border: `5px solid ${LINEA}`, boxShadow: `6px 6px 0 ${LINEA}`, transform: 'rotate(-6deg)'}}>{n + 1}</div>
        <div>
          <div style={{fontWeight: 900, fontSize: 54, lineHeight: 1.05}}>{titulo}</div>
          <div style={{fontWeight: 700, fontSize: 30, color: '#cfc8db'}}>{detalle}</div>
        </div>
      </div>
      {/* contador chico arriba a la derecha, con palanca */}
      <div style={{position: 'absolute', left: 120, top: 430, transform: 'scale(0.7)', transformOrigin: '0 0'}}><Odometro valor={valor} /></div>
      <div style={{position: 'absolute', left: 560, top: 420, width: 40, height: 220}}>
        <div style={{position: 'absolute', left: 14, top: 40, width: 14, height: 180, background: '#888', border: `4px solid ${LINEA}`, borderRadius: 7, transformOrigin: '50% 100%', transform: `rotate(${-30 + tirar * 60}deg)`}}>
          <div style={{position: 'absolute', left: -22, top: -40, width: 50, height: 50, borderRadius: 25, background: '#e53935', border: `5px solid ${LINEA}`}} />
        </div>
      </div>
      {visual}
      <div style={{position: 'absolute', left: 720, top: 820}}><Robot size={260} pose={tirar >= 1 ? 'festeja' : 'senala'} emocion="feliz" mirarX={-1} /></div>
      <Consultas f={f} desde={16} cantidad={6} destinoX={330} destinoY={540} />
    </AbsoluteFill>
  );
};

// ---------- 3. COCO ENTRENA Y EL CONTADOR SIGUE ----------
export const SigueSumando: React.FC<Base & {desde: number; hasta: number; sello: string}> = ({desde, hasta, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const valor = interpolate(f, [0, duracion], [desde, hasta], clamp);
  const selloEn = Math.round(duracion * 0.5);
  const s = pop(f, fps, selloEn, 260);
  const rep = Math.abs(Math.sin(f / 6));
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 50%, #3a1d1d, #0b0910 75%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 240, display: 'flex', justifyContent: 'center'}}><Odometro valor={valor} /></div>
      {/* Coco levantando una barra con los logos como discos */}
      <div style={{position: 'absolute', left: 300, top: 600}}><Coco gesto="esfuerzo" f={f} size={420} /></div>
      <div style={{position: 'absolute', left: 140, top: 600 - rep * 120, width: 800, height: 20, background: '#888', border: `5px solid ${LINEA}`, borderRadius: 10}}>
        <div style={{position: 'absolute', left: -60, top: -60}}><Logo marca="whatsapp" size={130} /></div>
        <div style={{position: 'absolute', right: -60, top: -60}}><Logo marca="instagram" size={130} /></div>
      </div>
      <Consultas f={f} desde={0} cantidad={10} destinoX={540} destinoY={360} />
      <div style={{position: 'absolute', left: 60, top: 1000}}><Robot size={200} pose="festeja" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 64, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};
