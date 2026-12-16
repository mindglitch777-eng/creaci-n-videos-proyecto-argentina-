import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 14: "¿Cuánto vale tu hora?" (el día de Mirta, la costurera, medido con su propia cinta métrica).
// La cinta es la línea del día (0 a 10 hs) pintada por tareas. Claudio con una tijera gigante corta los tramos
// que no son coser (contestar, explicar, perseguir) y la cinta queda para lo que vale.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const TAREAS = [
  {h: 2, nombre: '¿CUÁNTO SALE?', color: '#ff5c8a', coser: false},
  {h: 2, nombre: 'COSER', color: '#2ED47A', coser: true},
  {h: 2, nombre: 'EXPLICAR PRECIOS', color: '#b45cff', coser: false},
  {h: 2, nombre: 'COSER', color: '#2ED47A', coser: true},
  {h: 2, nombre: 'PERSEGUIR CLIENTES', color: '#ff7a3d', coser: false},
];

export const Mirta: React.FC<{f: number; cosiendo?: boolean; feliz?: boolean; size?: number}> = ({f, cosiendo = false, feliz = false, size = 260}) => (
  <svg viewBox="0 0 240 300" width={size} height={size * (300 / 240)} style={{overflow: 'visible'}}>
    <path d="M 30 300 Q 34 196 120 186 Q 206 196 210 300 Z" fill="#e05a7a" stroke={LINEA} strokeWidth={6} />
    {/* cinta métrica colgada del cuello */}
    <path d="M 84 190 L 74 300 M 156 190 L 166 300" stroke={ORO} strokeWidth={14} />
    {Array.from({length: 8}, (_, k) => <g key={k}><line x1={70 + 0} y1={200 + k * 12} x2={80} y2={200 + k * 12} stroke={LINEA} strokeWidth={2} /><line x1={160} y1={200 + k * 12} x2={170} y2={200 + k * 12} stroke={LINEA} strokeWidth={2} /></g>)}
    <path d="M 60 130 Q 50 60 120 54 Q 190 60 180 130 L 182 160 L 58 160 Z" fill="#3b2314" stroke={LINEA} strokeWidth={5} />
    <ellipse cx="120" cy="126" rx="50" ry="56" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
    <path d="M 70 104 Q 120 70 170 104 Q 120 88 70 112 Z" fill="#3b2314" />
    {/* anteojos en la cabeza */}
    <rect x="84" y="68" width="30" height="18" rx="6" fill="#ffffff55" stroke={LINEA} strokeWidth={4} /><rect x="126" y="68" width="30" height="18" rx="6" fill="#ffffff55" stroke={LINEA} strokeWidth={4} />
    {feliz || cosiendo ? (
      <path d="M 92 126 Q 100 118 108 126 M 132 126 Q 140 118 148 126" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <><circle cx="100" cy="126" r="5" fill={LINEA} /><circle cx="140" cy="126" r="5" fill={LINEA} /><path d="M 88 110 L 110 116 M 152 110 L 130 116" stroke={LINEA} strokeWidth={4} /></>
    )}
    {/* alfileres en la boca */}
    {!feliz && <><path d="M 104 160 L 136 160" stroke={LINEA} strokeWidth={5} /><path d="M 110 160 L 96 176 M 124 160 L 140 178" stroke="#9aa0a6" strokeWidth={3} /><circle cx="96" cy="176" r="3" fill="#d62839" /><circle cx="140" cy="178" r="3" fill="#5B8CFF" /></>}
    {feliz && <path d="M 104 156 Q 120 170 136 156" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" />}
    {/* alfiletero en la muñeca */}
    <g transform={`translate(210 ${236 + (cosiendo ? Math.sin(f) * 6 : 0)})`}>
      <circle r="20" fill="#d62839" stroke={LINEA} strokeWidth={4} />
      {[0, 1, 2].map((k) => <line key={k} x1={-8 + k * 8} y1={-6} x2={-12 + k * 10} y2={-28} stroke="#9aa0a6" strokeWidth={3} />)}
    </g>
  </svg>
);

const Maquina: React.FC<{f: number; rapido?: boolean; size?: number}> = ({f, rapido = false, size = 360}) => {
  const aguja = Math.abs(Math.sin(f * (rapido ? 1.2 : 0.4))) * 26;
  return (
    <svg viewBox="0 0 360 240" width={size} height={size * (240 / 360)} style={{overflow: 'visible'}}>
      <rect x="10" y="200" width="340" height="30" rx="8" fill="#8b5a2b" stroke={LINEA} strokeWidth={6} />
      <path d="M 60 200 L 60 70 Q 60 40 90 40 L 300 40 Q 330 40 330 70 L 330 120 L 290 120 L 290 90 L 110 90 L 110 200 Z" fill="#2a2a3a" stroke={LINEA} strokeWidth={6} />
      <path d="M 120 60 L 280 60" stroke={ORO} strokeWidth={6} />
      <circle cx="330" cy="80" r="30" fill="#9aa0a6" stroke={LINEA} strokeWidth={5} />
      <line x1="330" y1="80" x2={330 + Math.cos(f * (rapido ? 0.6 : 0.2)) * 26} y2={80 + Math.sin(f * (rapido ? 0.6 : 0.2)) * 26} stroke={LINEA} strokeWidth={5} />
      <line x1="300" y1="120" x2="300" y2={150 + aguja} stroke="#c0c0c0" strokeWidth={5} />
      <rect x="140" y="170" width="200" height="30" fill="#5B8CFF" stroke={LINEA} strokeWidth={4} transform={`translate(${-(f * (rapido ? 4 : 1)) % 40} 0)`} />
      <path d={`M 150 185 ${Array.from({length: 10}, (_, k) => `L ${160 + k * 14} ${k % 2 ? 180 : 190}`).join(' ')}`} stroke="white" strokeWidth={3} fill="none" strokeDasharray="6 4" />
    </svg>
  );
};

const Taller: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #4a2a4a, #1a0e1a 75%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* carreteles de hilo en la pared */}
      {Array.from({length: 10}, (_, k) => <g key={k} transform={`translate(${70 + k * 104} 1170)`}><rect x="-22" y="-40" width="44" height="12" fill="#8b5a2b" /><rect x="-16" y="-30" width="32" height="50" fill={['#ff5c8a', '#5B8CFF', '#2ED47A', ORO, '#b45cff'][k % 5]} stroke={LINEA} strokeWidth={3} /><rect x="-22" y="18" width="44" height="12" fill="#8b5a2b" /></g>)}
    </svg>
    {children}
  </AbsoluteFill>
);

// la cinta métrica = el día (10 hs)
const Cinta: React.FC<{f: number; revela?: number; cortados?: number[]; cortando?: number; tCorte?: number; todoCoser?: boolean}> = ({f, revela = 5, cortados = [], cortando = -1, tCorte = 0, todoCoser = false}) => {
  let x = 0;
  return (
    <div style={{position: 'relative', width: 1000, height: 280}}>
      {/* base amarilla con marcas */}
      <div style={{position: 'absolute', left: 0, top: 80, width: 1000, height: 150, background: ORO, border: `6px solid ${LINEA}`, borderRadius: 8}} />
      {Array.from({length: 51}, (_, k) => <div key={k} style={{position: 'absolute', left: k * 20, top: 86, width: 3, height: k % 5 ? 20 : 40, background: LINEA}} />)}
      {Array.from({length: 11}, (_, k) => <div key={k} style={{...mono, position: 'absolute', left: k * 100 - 14, top: 240, fontSize: 28, fontWeight: 900, color: 'white'}}>{k}h</div>)}
      {TAREAS.map((t, k) => {
        const left = x * 100;
        x += t.h;
        if (k >= revela) return null;
        const cortado = cortados.includes(k);
        const corte = k === cortando ? tCorte : cortado ? 1 : 0;
        const color = todoCoser || (cortado && !t.coser) ? '#2ED47A' : t.color;
        const cae = k === cortando ? tCorte : 0;
        return (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: left + 4, top: 124, width: t.h * 100 - 8, height: 96, background: color, border: `4px solid ${LINEA}`, borderRadius: 6, display: 'grid', placeItems: 'center', textAlign: 'center', fontWeight: 900, fontSize: t.coser || cortado || todoCoser ? 32 : 26, lineHeight: 1, color: LINEA, padding: 4, transform: `scale(${pop(f, 30, k * 6, 200)})`}}>{todoCoser || cortado ? '🧵 COSER' : t.nombre}</div>
            {/* el pedazo cortado se cae */}
            {k === cortando && !t.coser && corte > 0 && corte < 1 && (
              <div style={{position: 'absolute', left: left + 4, top: 124 + cae * 600, width: t.h * 100 - 8, height: 96, background: t.color, border: `4px solid ${LINEA}`, borderRadius: 6, transform: `rotate(${cae * 70}deg)`, opacity: 1 - cae, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 24, color: LINEA}}>{t.nombre}</div>
            )}
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: -50, top: 60, width: 80, height: 160, borderRadius: 20, background: '#d62839', border: `6px solid ${LINEA}`, transform: `rotate(${f * 2}deg)`}} />
    </div>
  );
};

// ---------- 1. GOLPE ----------
export const HoraHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Taller>
      <div style={{position: 'absolute', left: 40, top: 440, transform: `scaleX(${entre(f, 6, 26)})`, transformOrigin: '0 50%'}}><Cinta f={f} revela={0} /></div>
      <div style={{position: 'absolute', left: 80, top: 760}}><Mirta f={f} cosiendo size={300} /></div>
      <div style={{position: 'absolute', left: 520, top: 880}}><Maquina f={f} size={420} /></div>
      <div style={{position: 'absolute', left: 760, top: 640, transform: `scale(${pop(f, fps, 14, 200)})`}}><Robot size={190} pose="senala" emocion="feliz" mirarX={-0.4} /></div>
      <div style={{...caja, position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 70, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Taller>
  );
};

// ---------- 2. LA MEDIDA DEL DÍA ----------
export const MedidaDia: React.FC<Base & {titulo: string}> = ({titulo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const revela = Math.min(5, Math.floor(interpolate(f, [4, duracion * 0.75], [0, 5.99], {extrapolateRight: 'clamp'})));
  return (
    <Taller>
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, border: `6px solid ${acento}`, padding: '12px 20px', fontWeight: 900, fontSize: 50, lineHeight: 1.05, transform: `scale(${pop(f, fps, 0, 200)})`}}>{titulo}</div>
      <div style={{position: 'absolute', left: 40, top: 440}}><Cinta f={f} revela={revela} /></div>
      {revela >= 5 && (
        <div style={{position: 'absolute', left: 40, right: 40, top: 760, display: 'flex', gap: 20, justifyContent: 'center', transform: `scale(${pop(f, fps, Math.round(duracion * 0.78), 200)})`}}>
          <div style={{background: '#2ED47A', color: LINEA, fontWeight: 900, fontSize: 44, padding: '10px 22px', borderRadius: 16, border: `5px solid ${LINEA}`}}>COSER: 4 h</div>
          <div style={{background: '#ff5c8a', color: LINEA, fontWeight: 900, fontSize: 44, padding: '10px 22px', borderRadius: 16, border: `5px solid ${LINEA}`}}>LO DEMÁS: 6 h</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 60, top: 880}}><Mirta f={f} size={260} /></div>
      <div style={{position: 'absolute', left: 560, top: 940}}><Maquina f={f} size={380} /></div>
    </Taller>
  );
};

// ---------- 3. LA TIJERA ----------
export const CorteCinta: React.FC<Base & {n: number; cortados: number[]; titulo: string; detalle: string; canal: 'whatsapp' | 'gmail'}> = ({n, cortados, titulo, detalle, canal, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const corteEn = Math.round(duracion * 0.35);
  const tC = entre(f, corteEn, corteEn + 20);
  // posición del tramo a cortar
  let x = 0;
  for (let k = 0; k < n; k++) x += TAREAS[k].h;
  const cx = 40 + x * 100 + TAREAS[n].h * 50;
  const cierra = Math.abs(Math.sin(f / 2)) * (f < corteEn + 6 ? 1 : 0);
  return (
    <Taller>
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, border: `6px solid ${acento}`, padding: '12px 20px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        <div style={{fontWeight: 900, fontSize: 46, lineHeight: 1.05}}>{titulo}</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 560}}><Cinta f={f} cortados={cortados} cortando={n} tCorte={tC} /></div>
      {/* Claudio con tijera gigante */}
      <div style={{position: 'absolute', left: cx - 120, top: 340 + (f < corteEn ? interpolate(f, [0, corteEn], [-60, 120]) : 120)}}>
        <svg viewBox="0 0 200 200" width={300} height={300} style={{position: 'absolute', left: -20, top: 110, overflow: 'visible'}}>
          <g transform={`rotate(${-cierra * 18} 100 100)`}><path d="M 100 100 L 180 70 L 182 84 Z" fill="#c0c0c0" stroke={LINEA} strokeWidth={4} /><circle cx="70" cy="130" r="24" fill="none" stroke="#d62839" strokeWidth={10} /></g>
          <g transform={`rotate(${cierra * 18} 100 100)`}><path d="M 100 100 L 180 130 L 182 116 Z" fill="#c0c0c0" stroke={LINEA} strokeWidth={4} /><circle cx="70" cy="70" r="24" fill="none" stroke="#d62839" strokeWidth={10} /></g>
        </svg>
      </div>
      <div style={{position: 'absolute', left: Math.min(800, cx + 80), top: 380}}><Robot size={180} pose="trabaja" emocion="enfocado" /></div>
      {f >= corteEn + 16 && (
        <div style={{position: 'absolute', left: 330, top: 900, width: 700, background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 22, padding: 14, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, corteEn + 16, 200)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Logo marca={canal} size={34} /><div style={{fontWeight: 800, fontSize: 24, color: '#8fa3ad'}}>Arreglos Mirta · lo hace Claude</div></div>
          <div style={{background: '#005c4b', borderRadius: 14, padding: '10px 14px', marginTop: 8, fontWeight: 700, fontSize: 28, lineHeight: 1.2}}>{detalle}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 40, top: 860}}><Mirta f={f} feliz={f > corteEn + 20} size={280} /></div>
      <Explosion x={cx} y={720} alFrame={corteEn + 4} color={ORO} cantidad={30} radio={300} semilla={`k${n}`} />
    </Taller>
  );
};

// ---------- 4. FINAL ----------
export const HoraFinal: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.45);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Taller>
      <div style={{position: 'absolute', left: 40, top: 440}}><Cinta f={f} todoCoser /></div>
      <div style={{position: 'absolute', left: 60, top: 760}}><Mirta f={f} cosiendo feliz size={300} /></div>
      <div style={{position: 'absolute', left: 500, top: 860}}><Maquina f={f} rapido size={460} /></div>
      <div style={{position: 'absolute', left: 820, top: 660}}><Robot size={170} pose="festeja" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 60, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={560} alFrame={selloEn} color={acento} cantidad={50} radio={520} semilla="hf" />
    </Taller>
  );
};
