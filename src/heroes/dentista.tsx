import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 11: "El WhatsApp de un consultorio un lunes a las 9, sin Claude y con Claude" (pantalla partida + clasificadora).
// La Dra. Paula con el torno en una mano y el celular en la otra, el paciente con la boca abierta esperando.
// Con Claude: una clasificadora de tubos neumáticos manda cada mensaje a AGENDA, RESPUESTA o URGENTE.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROJO = '#e5484d';
const CELESTE = '#7cc6e8';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Paula: React.FC<{f: number; caos?: boolean; size?: number}> = ({f, caos = false, size = 260}) => {
  const sacude = caos ? Math.sin(f * 1.4) * 6 : 0;
  return (
    <svg viewBox="0 0 260 300" width={size} height={size * (300 / 260)} style={{overflow: 'visible'}}>
      <g transform={`translate(${sacude} 0)`}>
        <path d="M 40 300 Q 44 196 130 186 Q 216 196 220 300 Z" fill={CELESTE} stroke={LINEA} strokeWidth={6} />
        <path d="M 110 190 L 130 230 L 150 190" fill="white" stroke={LINEA} strokeWidth={4} />
        <path d="M 74 130 Q 66 60 130 54 Q 194 60 186 130 L 190 170 L 70 170 Z" fill="#2b1a10" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="130" cy="126" rx="50" ry="56" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
        {/* cofia */}
        <path d="M 78 96 Q 80 50 130 46 Q 180 50 182 96 Q 130 80 78 96 Z" fill="#a8dcf0" stroke={LINEA} strokeWidth={5} />
        {caos ? (
          <><circle cx="110" cy="120" r="9" fill="white" stroke={LINEA} strokeWidth={3} /><circle cx="150" cy="120" r="9" fill="white" stroke={LINEA} strokeWidth={3} /><circle cx={110 + Math.sin(f) * 3} cy="120" r="4" fill={LINEA} /><circle cx={150 + Math.cos(f) * 3} cy="120" r="4" fill={LINEA} /></>
        ) : (
          <path d="M 102 120 Q 110 112 118 120 M 142 120 Q 150 112 158 120" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
        {/* barbijo en el mentón */}
        <path d="M 92 150 Q 130 176 168 150 L 166 172 Q 130 192 94 172 Z" fill="#e0f4fb" stroke={LINEA} strokeWidth={4} />
        <path d="M 92 152 L 80 132 M 168 152 L 180 132" stroke={LINEA} strokeWidth={3} />
        {caos && <path d={`M 190 ${90 + (f % 18)} q -6 10 0 14 q 6 -4 0 -14 Z`} fill="#a8d0ff" stroke={LINEA} strokeWidth={2} />}
        {/* torno en una mano */}
        <g transform={`translate(30 ${220 + (caos ? Math.sin(f * 2) * 8 : 0)}) rotate(-30)`}>
          <rect x="-8" y="-60" width="16" height="70" rx="6" fill="#d8d8de" stroke={LINEA} strokeWidth={4} />
          <line x1="0" y1="-60" x2={caos ? 4 : 0} y2="-80" stroke="#9aa0a6" strokeWidth={4} />
        </g>
        {/* celular en la otra */}
        {caos && (
          <g transform={`translate(226 ${200 + Math.sin(f * 1.7) * 10}) rotate(${Math.sin(f) * 12})`}>
            <rect x="-18" y="-34" width="36" height="60" rx="6" fill="#222" stroke={LINEA} strokeWidth={4} />
            <rect x="-12" y="-26" width="24" height="40" fill={f % 8 < 4 ? '#25D366' : '#3a4a5a'} />
          </g>
        )}
      </g>
    </svg>
  );
};

const Paciente: React.FC<{f: number; espera?: boolean; size?: number}> = ({f, espera = true, size = 360}) => (
  <svg viewBox="0 0 360 200" width={size} height={size * (200 / 360)} style={{overflow: 'visible'}}>
    {/* sillón */}
    <path d="M 20 150 L 300 150 L 330 120 L 340 130 L 310 170 L 20 170 Z" fill="#5B8CFF" stroke={LINEA} strokeWidth={6} />
    <path d="M 20 150 L 0 80 L 20 74 L 44 150 Z" fill="#5B8CFF" stroke={LINEA} strokeWidth={6} />
    <path d="M 160 170 L 150 200 M 220 170 L 230 200" stroke={LINEA} strokeWidth={8} />
    {/* cuerpo recostado */}
    <path d="M 60 140 L 280 128 L 300 112 L 300 140 L 60 150 Z" fill="#ff7a3d" stroke={LINEA} strokeWidth={4} />
    <circle cx="40" cy="104" r="36" fill="#c98e62" stroke={LINEA} strokeWidth={5} />
    <path d="M 10 92 Q 30 60 66 84" stroke="#2b1a10" strokeWidth={10} fill="none" />
    {espera ? (
      <><ellipse cx="44" cy="120" rx="14" ry="12" fill="#7a1e2c" stroke={LINEA} strokeWidth={3} /><circle cx="30" cy="96" r="4" fill={LINEA} /><circle cx="52" cy="94" r="4" fill={LINEA} /><path d="M 24 86 L 36 90 M 58 86 L 46 90" stroke={LINEA} strokeWidth={3} /></>
    ) : (
      <><path d="M 32 118 Q 44 128 56 116" stroke={LINEA} strokeWidth={4} fill="none" /><path d="M 26 96 Q 30 90 34 96 M 48 94 Q 52 88 56 94" stroke={LINEA} strokeWidth={3} fill="none" /></>
    )}
    {espera && <text x="70" y="60" fontFamily={theme.fuente} fontWeight={900} fontSize={34} fill="white" stroke={LINEA} strokeWidth={1.5}>{'z'.repeat(1 + (Math.floor(f / 10) % 3))}</text>}
  </svg>
);

const MENSAJES = [
  {t: '¿Tenés turno esta semana?', c: 0},
  {t: '¿Cuánto sale una limpieza?', c: 1},
  {t: '¡¡ME DUELE UNA MUELA!!', c: 2},
  {t: '¿Atienden mi obra social?', c: 1},
  {t: 'Quiero turno para mi hijo', c: 0},
  {t: '¿Hacen blanqueamiento?', c: 1},
  {t: '¿Mañana a la tarde hay?', c: 0},
  {t: 'Se me salió un arreglo 😭', c: 2},
];
const TUBOS = [
  {nombre: 'AGENDA', color: '#5B8CFF', x: 180, logo: 'googlecalendar' as const},
  {nombre: 'RESPUESTA', color: '#2ED47A', x: 540, logo: 'whatsapp' as const},
  {nombre: 'URGENTE', color: ROJO, x: 900, logo: null},
];

const Consultorio: React.FC<{children?: React.ReactNode; tinte?: string}> = ({children, tinte}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: tinte || 'linear-gradient(180deg, #d8f0f8, #a8d4e6)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x="0" y="1060" width="1080" height="860" fill="#e8f4f8" />
      {Array.from({length: 12}, (_, k) => <rect key={k} x={k * 90} y={1060} width={45} height={860} fill="#d6eaf2" />)}
    </svg>
    {children}
  </AbsoluteFill>
);

// ---------- 1. GOLPE: pantalla partida ----------
export const LunesHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(180deg, #5a1420, #2a0a10)', overflow: 'hidden'}}>
        {Array.from({length: 10}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`hx${k}`) * 800, top: ((f * 10 + k * 70) % 700) + 330, fontSize: 30, fontWeight: 800, background: '#202c33', padding: '6px 12px', borderRadius: 12, whiteSpace: 'nowrap', transform: `rotate(${(random(`hr${k}`) - 0.5) * 20}deg)`}}>{MENSAJES[k % 8].t}</div>)}
        <div style={{position: 'absolute', left: 700, top: 360}}><Paula f={f} caos size={260} /></div>
        <div style={{position: 'absolute', left: 40, top: 340, ...mono, fontWeight: 900, fontSize: 40, color: ROJO, background: LINEA, padding: '4px 16px', borderRadius: 12}}>SIN CLAUDE</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, height: 1160, background: 'linear-gradient(180deg, #d8f0f8, #a8d4e6)', overflow: 'hidden', borderTop: `8px solid ${LINEA}`}}>
        <div style={{position: 'absolute', left: 40, top: 30, ...mono, fontWeight: 900, fontSize: 40, color: '#2a9a5a', background: LINEA, padding: '4px 16px', borderRadius: 12}}>CON CLAUDE</div>
        <div style={{position: 'absolute', left: 60, top: 110}}><Robot size={200} pose="trabaja" emocion="feliz" /></div>
        <div style={{position: 'absolute', left: 700, top: 120}}><Paula f={f} size={240} /></div>
        <div style={{position: 'absolute', left: 300, top: 260}}><Paciente f={f} espera={false} size={360} /></div>
      </div>
      <div style={{...caja, position: 'absolute', top: 180, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 54, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. EL CAOS ----------
export const CaosLunes: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [0, duracion], [3, 40]));
  return (
    <Consultorio tinte="linear-gradient(180deg, #5a1420, #2a0a10)">
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 48, color: ROJO, background: LINEA, padding: '6px 18px', borderRadius: 14, border: `5px solid ${ROJO}`}}>LUNES 9:00 · SIN CLAUDE</div>
      {/* contador de no leídos */}
      <div style={{position: 'absolute', right: 40, top: 300, width: 200, height: 200, borderRadius: '50%', background: '#25D366', border: `8px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 96, color: 'white', zIndex: 4, transform: `scale(${1 + (f % 6 < 2 ? 0.08 : 0)})`}}>{n}</div>
      {Array.from({length: 14}, (_, k) => {
        const nace = k * 5;
        if (f < nace) return null;
        const t = ((f - nace) % 60) / 60;
        return <div key={k} style={{position: 'absolute', left: 30 + random(`cx${k}`) * 380, top: 290 + t * 480 + (k % 3) * 20, fontSize: 32, fontWeight: 800, background: '#202c33', color: MENSAJES[k % 8].c === 2 ? '#ff8a8a' : 'white', padding: '8px 14px', borderRadius: 14, border: `3px solid ${LINEA}`, whiteSpace: 'nowrap', opacity: t > 0.9 ? (1 - t) * 10 : 1, transform: `rotate(${(random(`cr${k}`) - 0.5) * 16}deg)`}}>{MENSAJES[k % 8].t}</div>;
      })}
      <div style={{position: 'absolute', left: 60, top: 780}}><Paula f={f} caos size={300} /></div>
      <div style={{position: 'absolute', left: 520, top: 920}}><Paciente f={f} size={460} /></div>
      <div style={{position: 'absolute', left: 720, top: 760, fontSize: 80, transform: `rotate(${f * 12}deg)`}}>⏰</div>
    </Consultorio>
  );
};

// ---------- 3. LA CLASIFICADORA ----------
export const ClasificaLunes: React.FC<Base & {paso: number; titulo: string}> = ({paso, titulo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tubo = TUBOS[paso];
  const lista = MENSAJES.filter((m) => m.c === paso);
  const urgente = paso === 2 && f > Math.round(duracion * 0.5);
  return (
    <Consultorio>
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 40, color: '#2a9a5a', background: LINEA, padding: '6px 18px', borderRadius: 14, border: `5px solid #2a9a5a`}}>LUNES 9:00 · CON CLAUDE</div>
      <div style={{...caja, position: 'absolute', left: 40, right: 40, top: 270, border: `6px solid ${tubo.color}`, padding: '10px 20px', fontWeight: 900, fontSize: 46, lineHeight: 1.05, transform: `scale(${pop(f, fps, 0, 200)})`}}>{titulo}</div>
      {/* tubos neumáticos */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {TUBOS.map((t, k) => (
          <g key={k} opacity={k === paso ? 1 : 0.35}>
            <path d={`M 540 620 Q ${t.x} 640 ${t.x} 760 L ${t.x} 860`} stroke={LINEA} strokeWidth={70} fill="none" />
            <path d={`M 540 620 Q ${t.x} 640 ${t.x} 760 L ${t.x} 860`} stroke={k === paso ? t.color : '#cfe8f2'} strokeWidth={54} fill="none" opacity={0.6} />
          </g>
        ))}
      </svg>
      {/* la clasificadora: Claudio en el centro */}
      <div style={{position: 'absolute', left: 440, top: 430}}><Robot size={200} pose="trabaja" emocion="enfocado" color={tubo.color} /></div>
      {/* cápsulas que viajan por el tubo activo */}
      {lista.map((m, k) => {
        const t = entre(f, 8 + k * 14, 30 + k * 14);
        if (t <= 0 || t >= 1) return null;
        const x = t < 0.5 ? interpolate(t, [0, 0.5], [540, tubo.x]) : tubo.x;
        const y = t < 0.5 ? interpolate(t, [0, 0.5], [620, 720]) : interpolate(t, [0.5, 1], [720, 900]);
        return <div key={k} style={{position: 'absolute', left: x - 150, top: y - 30, width: 300, fontSize: 26, fontWeight: 800, textAlign: 'center', background: '#202c33', padding: '6px 10px', borderRadius: 14, border: `4px solid ${tubo.color}`}}>{m.t}</div>;
      })}
      {/* destinos */}
      {TUBOS.map((t, k) => (
        <div key={k} style={{position: 'absolute', left: t.x - 140, top: 880, width: 280, height: 160, background: '#fdfbf4', color: LINEA, border: `7px solid ${k === paso ? t.color : '#9aa0a6'}`, borderRadius: 22, display: 'grid', placeItems: 'center', opacity: k === paso ? 1 : 0.5, transform: `scale(${k === paso ? 1 + Math.max(0, Math.sin(f / 4)) * 0.04 : 0.9})`, boxShadow: k === 2 && urgente ? `0 0 ${30 + Math.sin(f) * 20}px ${ROJO}` : 'none'}}>
          {t.logo ? <Logo marca={t.logo} size={60} /> : <div style={{fontSize: 60, transform: urgente ? `rotate(${Math.sin(f * 2) * 20}deg)` : 'none'}}>🚨</div>}
          <div style={{fontWeight: 900, fontSize: 32}}>{t.nombre}</div>
        </div>
      ))}
      {paso === 2 && urgente && <div style={{position: 'absolute', left: 640, top: 1060, transform: `scale(${pop(f, fps, Math.round(duracion * 0.5), 200)})`}}><div style={{background: ROJO, color: 'white', fontWeight: 900, fontSize: 40, padding: '6px 14px', borderRadius: 12, border: `4px solid ${LINEA}`}}>→ DRA. PAULA YA</div></div>}
      <Explosion x={tubo.x} y={900} alFrame={30} color={tubo.color} cantidad={24} radio={260} semilla={`c${paso}`} />
    </Consultorio>
  );
};

// ---------- 4. FINAL ----------
export const LunesFinal: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.4);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Consultorio>
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 40, color: '#2a9a5a', background: LINEA, padding: '6px 18px', borderRadius: 14}}>LUNES 9:05</div>
      <div style={{position: 'absolute', right: 60, top: 300, width: 160, height: 160, borderRadius: '50%', background: '#9aa0a6', border: `8px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 80, color: 'white'}}>0</div>
      <div style={{position: 'absolute', left: 80, top: 640}}><Paula f={f} size={320} /></div>
      <div style={{position: 'absolute', left: 480, top: 840}}><Paciente f={f} espera={false} size={520} /></div>
      <div style={{position: 'absolute', left: 420, top: 360}}><Robot size={200} pose="saluda" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', paddingLeft: 260, opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={700} y={620} alFrame={selloEn} color={acento} cantidad={40} radio={480} semilla="lf" />
    </Consultorio>
  );
};
