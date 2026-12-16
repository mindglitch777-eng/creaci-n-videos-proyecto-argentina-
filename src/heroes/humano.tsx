import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Vos, ¿qué tarea de tu negocio no podría hacer nunca una IA?" (estructura @auto_desarrollo2):
// concurso en la florería de Ana. Claudio intenta 5 tareas: gana 3 y pierde 2 (atender en persona y decidir). La honestidad es el gancho.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ROJO = '#ff3b3b';
const VERDE = '#2ED47A';

export const Ana: React.FC<{gesto?: 'pregunta' | 'feliz' | 'conmovida'; habla?: boolean; f: number; size?: number}> = ({gesto = 'pregunta', habla, f, size = 300}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.2)) * 10 : 3;
  return (
    <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${Math.sin(f / 12) * 2})`}>
        {/* delantal verde */}
        <path d="M 30 260 Q 34 176 110 168 Q 186 176 190 260 Z" fill="#f4a3c0" stroke={LINEA} strokeWidth={6} />
        <path d="M 66 260 L 70 192 L 150 192 L 154 260 Z" fill="#3f9a5a" stroke={LINEA} strokeWidth={5} />
        <text x="110" y="236" textAnchor="middle" fontSize="28">🌷</text>
        {/* pelo con rodete */}
        <circle cx="110" cy="38" r="26" fill="#a0522d" stroke={LINEA} strokeWidth={5} />
        <path d="M 52 120 Q 44 56 110 52 Q 176 56 168 120 Z" fill="#a0522d" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="110" cy="118" rx="50" ry="56" fill="#f6cfa6" stroke={LINEA} strokeWidth={6} />
        <path d="M 62 96 Q 90 64 160 92 Q 120 78 62 104 Z" fill="#a0522d" />
        {/* flor en el pelo */}
        <g transform="translate(150 60)">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 10} cy={Math.sin((a * Math.PI) / 180) * 10} rx={9} ry={9} fill="#ff6fa0" stroke={LINEA} strokeWidth={3} />)}
          <circle r={7} fill="#FFC857" stroke={LINEA} strokeWidth={3} />
        </g>
        {gesto === 'feliz' ? (
          <path d="M 82 118 Q 90 108 98 118 M 122 118 Q 130 108 138 118" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx="90" cy="118" rx="6" ry={gesto === 'conmovida' ? 7 : 8} fill={LINEA} />
            <ellipse cx="130" cy="118" rx="6" ry={gesto === 'conmovida' ? 7 : 8} fill={LINEA} />
            <circle cx="92" cy="115" r="2" fill="white" />
            <circle cx="132" cy="115" r="2" fill="white" />
          </>
        )}
        {gesto === 'pregunta' && <path d="M 120 98 Q 132 90 144 98" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />}
        {gesto === 'conmovida' && <path d="M 128 128 q 2 10 -2 18" stroke="#8fd0ff" strokeWidth={4} fill="none" />}
        <ellipse cx="78" cy="138" rx="10" ry="6" fill="#ff8a8a" opacity={0.55} />
        <ellipse cx="142" cy="138" rx="10" ry="6" fill="#ff8a8a" opacity={0.55} />
        {gesto === 'feliz' && !habla ? <path d="M 94 146 Q 110 162 126 146" stroke={LINEA} strokeWidth={5} fill="#7a2a2a" /> : <ellipse cx="110" cy="150" rx={10} ry={boca} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} />}
      </g>
    </svg>
  );
};

export const TAREAS = [
  {texto: 'Describir los ramos para Instagram', icono: '📸'},
  {texto: 'Contestar "¿hacen envíos?" a las 23 h', icono: '💬'},
  {texto: 'Calcular cuánto cobrar el ramo de novia', icono: '💐'},
  {texto: 'Atender en persona a quien entra triste', icono: '🫂'},
  {texto: 'Decidir si abrir un segundo local', icono: '🏪'},
];
const GANA = [true, true, true, false, false];

const Tablero: React.FC<{hasta: number; f: number; fps: number; nueva?: number; enNueva?: number}> = ({hasta, f, fps, nueva, enNueva = 0}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 230, display: 'flex', gap: 12, justifyContent: 'center', zIndex: 4}}>
    {TAREAS.map((t, k) => {
      const hecho = k < hasta || (k === nueva && f >= enNueva);
      const s = k === nueva ? pop(f, fps, enNueva, 260) : 1;
      return (
        <div key={k} style={{width: 170, height: 120, borderRadius: 18, border: `5px solid ${LINEA}`, background: hecho ? (GANA[k] ? VERDE : ROJO) : '#2b2733', display: 'grid', placeItems: 'center', boxShadow: `5px 5px 0 ${LINEA}`, position: 'relative'}}>
          <div style={{fontSize: 56, filter: hecho ? 'none' : 'grayscale(1) brightness(0.6)'}}>{t.icono}</div>
          {hecho && <div style={{position: 'absolute', right: -12, top: -18, fontSize: 52, fontWeight: 900, color: 'white', WebkitTextStroke: `3px ${LINEA}`, transform: `scale(${s})`}}>{GANA[k] ? '✓' : '✗'}</div>}
        </div>
      );
    })}
  </div>
);

// Florería de fondo (escenario del concurso)
const Escenario: React.FC<{f: number; children: React.ReactNode; tinte?: string}> = ({f, children, tinte}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#1a1222'}}>
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
      {/* luces de show */}
      {Array.from({length: 8}, (_, k) => <circle key={k} cx={70 + k * 135} cy={150} r={20} fill={(Math.floor(f / 6) + k) % 2 ? '#FFC857' : '#5a4a2a'} stroke={LINEA} strokeWidth={4} />)}
      {/* estantes de flores */}
      {[0, 1].map((r) => (
        <g key={r}>
          <rect x="0" y={1020 + r * 200} width="1080" height="20" fill="#7a4a2a" />
          {Array.from({length: 9}, (_, k) => (
            <g key={k} transform={`translate(${60 + k * 120} ${1020 + r * 200})`}>
              <path d="M -30 0 L -24 -60 L 24 -60 L 30 0 Z" fill={['#e07a5f', '#81b29a', '#f2cc8f', '#3d405b'][(k + r) % 4]} stroke={LINEA} strokeWidth={4} />
              {[-16, 0, 16].map((dx, j) => <circle key={j} cx={dx} cy={-80 - (j % 2) * 16 + Math.sin(f / 10 + k + j) * 3} r={16} fill={['#ff6fa0', '#FFC857', '#c86bfa', '#ff7a3d'][(k + j + r) % 4]} stroke={LINEA} strokeWidth={3} />)}
            </g>
          ))}
        </g>
      ))}
    </svg>
    {tinte && <div style={{position: 'absolute', inset: 0, background: tinte}} />}
    {children}
  </AbsoluteFill>
);

// ---------- 1. GOLPE ----------
export const ConcursoHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Escenario f={f}>
      <div style={{position: 'absolute', top: 400, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 64, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
      <Tablero hasta={0} f={f} fps={fps} />
      <div style={{position: 'absolute', left: 60, top: 700}}><Ana gesto="pregunta" habla f={f} size={330} /></div>
      <div style={{position: 'absolute', left: 620, top: 700 + Math.sin(f / 6) * 10}}><Robot size={300} pose="brazos-abiertos" emocion="feliz" mirarX={-1} /></div>
      <div style={{position: 'absolute', left: 650, top: 650, background: acento, color: '#140d08', border: `4px solid ${LINEA}`, borderRadius: 12, padding: '2px 14px', fontWeight: 900, fontSize: 30, transform: `rotate(6deg) scale(${pop(f, fps, 10, 240)})`}}>RETO: 5 TAREAS</div>
    </Escenario>
  );
};

// ---------- 2. CADA TAREA ----------
export const TareaReto: React.FC<Base & {n: number}> = ({n, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const gana = GANA[n];
  const veredicto = Math.round(duracion * 0.6);
  const v = f >= veredicto;
  const t = TAREAS[n];
  // animaciones de intento
  let intento: React.ReactNode = null;
  if (n === 0)
    intento = (
      <div style={{position: 'absolute', left: 470, top: 560, width: 480, background: '#fdfbf4', color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 18, padding: 18, display: 'flex', gap: 14}}>
        <div style={{width: 150, height: 150, borderRadius: 14, background: 'linear-gradient(135deg, #ff6fa0, #FFC857)', display: 'grid', placeItems: 'center', fontSize: 80, border: `4px solid ${LINEA}`}}>💐</div>
        <div style={{flex: 1}}><Logo marca="instagram" size={40} /><div style={{fontWeight: 700, fontSize: 24, marginTop: 6}}>{Array.from('Ramo "Domingo": peonías y eucalipto, para decir gracias sin palabras 🌿').slice(0, Math.floor(entre(f, 4, 26) * 70)).join('')}</div></div>
      </div>
    );
  if (n === 1)
    intento = (
      <div style={{position: 'absolute', left: 470, top: 560, width: 480, background: '#0b141a', border: `5px solid ${LINEA}`, borderRadius: 18, padding: 18}}>
        <div style={{...mono, fontSize: 22, color: '#8fa3ad'}}>23:04</div>
        <div style={{background: '#1f2c34', borderRadius: 14, padding: '8px 14px', fontSize: 28, fontWeight: 600, marginTop: 8, display: 'inline-block'}}>¿Hacen envíos?</div>
        <div style={{background: '#005c4b', borderRadius: 14, padding: '8px 14px', fontSize: 28, fontWeight: 700, marginTop: 10, marginLeft: 60, transform: `scale(${pop(f, fps, 10, 240)})`}}>¡Sí! Mañana desde las 9 por todo el barrio 🌷 ✓✓</div>
      </div>
    );
  if (n === 2)
    intento = (
      <div style={{position: 'absolute', left: 470, top: 560, width: 480, background: '#fdfbf4', color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 18, padding: 18, fontWeight: 800, fontSize: 30}}>
        {['Flores + follaje', 'Cintas y armado', 'Horas de trabajo', 'Tu ganancia'].map((l, k) => <div key={k} style={{display: 'flex', justifyContent: 'space-between', borderBottom: '3px dashed #ccc', padding: '6px 0', opacity: entre(f, 4 + k * 4, 10 + k * 4)}}><span>{l}</span><span>✓</span></div>)}
        <div style={{marginTop: 10, color: '#0a7a3a', fontWeight: 900, fontSize: 34, transform: `scale(${pop(f, fps, 22, 240)})`}}>= precio justo 💐</div>
      </div>
    );
  if (n === 3)
    intento = (
      <>
        {/* clienta triste en la puerta, Claudio intenta abrazar desde una pantalla */}
        <div style={{position: 'absolute', left: 500, top: 560, width: 420, height: 300, background: '#0f0c14', border: `8px solid ${LINEA}`, borderRadius: 20, display: 'grid', placeItems: 'center', boxShadow: `6px 6px 0 ${LINEA}`}}>
          <div style={{transform: `translateX(${Math.sin(f / 3) * 10}px)`}}><Robot size={190} pose="brazos-abiertos" emocion={v ? 'triste' : 'normal'} propulsor={false} /></div>
          <div style={{position: 'absolute', bottom: 8, ...mono, fontSize: 20, color: '#8fa3ad'}}>abrazo.exe no encontrado</div>
        </div>
      </>
    );
  if (n === 4)
    intento = (
      <div style={{position: 'absolute', left: 470, top: 560, width: 480, height: 300}}>
        {/* moneda que gira y no cae */}
        <div style={{position: 'absolute', left: 170, top: 30 - Math.abs(Math.sin(f / 5)) * 60, width: 140, height: 140, borderRadius: 70, background: '#FFC857', border: `6px solid ${LINEA}`, transform: `scaleX(${Math.cos(f / 2)})`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 40, color: LINEA}}>{Math.cos(f / 2) > 0 ? 'SÍ' : 'NO'}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', background: '#fdfbf4', color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 14, padding: '8px 12px', fontWeight: 800, fontSize: 26}}>Te armo los números y los riesgos. Decidís vos.</div>
      </div>
    );
  return (
    <Escenario f={f} tinte={v ? (gana ? '#2ED47A18' : '#ff3b3b22') : undefined}>
      <Tablero hasta={n} f={f} fps={fps} nueva={n} enNueva={veredicto} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 400, display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${pop(f, fps, 0, 220)})`, transformOrigin: 'left center'}}>
        <div style={{fontSize: 70}}>{t.icono}</div>
        <div style={{fontWeight: 900, fontSize: 46, lineHeight: 1.05}}>{t.texto}</div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 600}}><Robot size={300} pose={v ? (gana ? 'festeja' : 'flota') : 'trabaja'} emocion={v ? (gana ? 'feliz' : 'triste') : 'enfocado'} /></div>
      {intento}
      {v && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center', zIndex: 6}}>
          <div style={{transform: `scale(${3 - pop(f, fps, veredicto, 260) * 2}) rotate(-6deg)`, border: `10px solid ${gana ? VERDE : ROJO}`, color: gana ? VERDE : ROJO, background: '#0a0a0fe6', borderRadius: 22, padding: '4px 26px', fontWeight: 900, fontSize: 70, whiteSpace: 'nowrap'}}>{gana ? 'LO HACE' : 'ESO ES TUYO'}</div>
        </div>
      )}
      {v && gana && <Explosion x={540} y={960} alFrame={veredicto} color={VERDE} cantidad={40} radio={500} semilla={`g${n}`} />}
    </Escenario>
  );
};

// ---------- 3. RESULTADO HONESTO ----------
export const ResultadoHonesto: React.FC<Base & {marcador: string; sello: string}> = ({marcador, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.45);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Escenario f={f}>
      <Tablero hasta={5} f={f} fps={fps} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontWeight: 900, fontSize: 150, color: 'white', WebkitTextStroke: `6px ${LINEA}`, transform: `scale(${pop(f, fps, 2, 200)})`}}>{marcador}</div>
      <div style={{position: 'absolute', left: 80, top: 640}}><Ana gesto="feliz" f={f} size={330} /></div>
      <div style={{position: 'absolute', left: 600, top: 650}}><Robot size={300} pose="saluda" emocion="feliz" mirarX={-1} /></div>
      <div style={{position: 'absolute', left: 470, top: 830, fontSize: 90, transform: `scale(${pop(f, fps, 10, 240)})`}}>🤝</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 64, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={500} alFrame={4} color={acento} cantidad={50} radio={600} semilla="hon" />
    </Escenario>
  );
};
