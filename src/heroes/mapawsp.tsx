import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Todo el mundo está usando Claude para vender por WhatsApp… y nadie te muestra cómo" (estructura @martivegara.yt):
// FOMO con el mapa de Argentina lleno de burbujas → "yo te muestro" → la campaña paso a paso con agentes → vuelven las respuestas.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const VERDE = '#25D366';

// contorno simplificado (lon, lat)
const CONTORNO: [number, number][] = [
  [-66.2, -21.8], [-64.3, -22.8], [-62.8, -22.0], [-61.0, -23.6], [-57.6, -25.3], [-58.6, -27.3], [-55.7, -27.4], [-54.6, -25.6], [-53.6, -26.2], [-53.8, -27.1],
  [-55.6, -28.0], [-56.5, -29.0], [-57.6, -30.2], [-58.2, -32.4], [-58.4, -33.9], [-57.1, -35.8], [-56.7, -36.4], [-57.5, -38.0], [-59.0, -38.7], [-61.0, -39.0],
  [-62.3, -38.8], [-62.1, -40.6], [-63.8, -41.1], [-65.1, -40.8], [-65.0, -42.0], [-63.6, -42.8], [-64.9, -43.0], [-65.3, -44.5], [-67.5, -46.0], [-65.8, -47.8],
  [-67.6, -49.3], [-68.5, -50.2], [-69.0, -51.6], [-68.4, -52.3], [-71.5, -52.0], [-72.3, -51.0], [-73.4, -49.5], [-71.9, -46.5], [-71.7, -44.0], [-71.9, -42.0],
  [-71.6, -39.6], [-71.0, -37.0], [-70.4, -35.0], [-70.0, -33.0], [-70.5, -31.0], [-69.7, -28.5], [-68.4, -27.0], [-68.6, -24.3], [-67.2, -22.8],
];
const FUEGO: [number, number][] = [[-68.6, -52.6], [-68.6, -54.9], [-66.5, -55.0], [-65.2, -54.7], [-66.4, -54.4], [-68.0, -53.4]];
const CIUDADES: [number, number][] = [
  [-58.4, -34.6], [-64.2, -31.4], [-60.6, -32.9], [-68.8, -32.9], [-65.2, -26.8], [-65.4, -24.8], [-57.5, -38.0], [-68.1, -38.9], [-62.3, -38.7], [-58.8, -27.5],
  [-55.9, -27.4], [-67.5, -45.9], [-68.3, -54.8], [-60.7, -31.6], [-68.5, -31.5], [-71.3, -41.1], [-65.3, -24.2], [-59.0, -27.45], [-57.95, -34.9], [-64.3, -36.6],
  [-66.3, -33.3], [-62.0, -31.0], [-61.5, -34.5], [-59.5, -36.5], [-65.0, -28.5], [-69.5, -35.5], [-66.0, -41.0], [-69.2, -51.6], [-58.0, -31.4], [-63.0, -35.0],
];
const ROSARIO: [number, number] = [-60.6, -32.9];

const proy = ([lon, lat]: [number, number], esc = 1): [number, number] => [(lon + 74) * 22 * esc, (-21 - lat) * 26 * esc];
const camino = (pts: [number, number][], esc = 1) => 'M ' + pts.map((p) => proy(p, esc).join(' ')).join(' L ') + ' Z';

const Mapa: React.FC<{f: number; apagado?: boolean; glow?: string}> = ({f, apagado, glow = VERDE}) => (
  <svg viewBox="0 0 470 900" width={470} height={900} style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="tierra" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor={apagado ? '#5a5068' : '#6fd3ff'} /><stop offset="1" stopColor={apagado ? '#3d3548' : '#3a8fd6'} /></linearGradient>
    </defs>
    <path d={camino(CONTORNO)} fill="#000" opacity={0.35} transform="translate(14 14)" />
    <path d={camino(FUEGO)} fill="#000" opacity={0.35} transform="translate(14 14)" />
    <path d={camino(CONTORNO)} fill="url(#tierra)" stroke={LINEA} strokeWidth={7} strokeLinejoin="round" style={{filter: apagado ? 'none' : `drop-shadow(0 0 30px ${glow}66)`}} />
    <path d={camino(FUEGO)} fill="url(#tierra)" stroke={LINEA} strokeWidth={6} strokeLinejoin="round" />
    {!apagado && <path d={camino(CONTORNO)} fill="none" stroke="white" strokeWidth={3} opacity={0.35} transform="translate(-4 -4)" />}
  </svg>
);

const Burbuja: React.FC<{x: number; y: number; s: number; texto?: string}> = ({x, y, s, texto}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: '50% 100%', display: 'flex', alignItems: 'center', gap: 6, background: 'white', border: `4px solid ${LINEA}`, borderRadius: 18, padding: texto ? '4px 12px' : 6, fontWeight: 800, fontSize: 24, color: LINEA, whiteSpace: 'nowrap', boxShadow: `4px 4px 0 ${LINEA}`}}>
    <Logo marca="whatsapp" size={texto ? 28 : 34} />
    {texto}
  </div>
);

// ---------- 1. GOLPE: el mapa se llena de burbujas ----------
export const MapaBurbujas: React.FC<Base & {titulo: string; resaltar?: string[]; modo?: 'todos' | 'vos'}> = ({titulo, resaltar = [], modo = 'todos', acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ox = 330;
  const oy = 450;
  const n = modo === 'todos' ? Math.floor(entre(f, 0, duracion * 0.8, 2, 60)) : 0;
  const [rx, ry] = proy(ROSARIO);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 55% 55%, ${modo === 'todos' ? '#123a2a' : '#1a1622'}, #08060c 70%)`}} />
      <div style={{position: 'absolute', left: ox, top: oy, transform: `scale(${0.82 + (modo === 'todos' ? entre(f, 0, duracion) * 0.05 : 0)})`, transformOrigin: '235px 0px'}}>
        <Mapa f={f} apagado={modo === 'vos'} />
        {modo === 'todos' &&
          Array.from({length: n}, (_, k) => {
            const c = CIUDADES[k % CIUDADES.length];
            const [x, y] = proy(c);
            const jx = (random(`jx${k}`) - 0.5) * (k >= CIUDADES.length ? 60 : 0);
            const jy = (random(`jy${k}`) - 0.5) * (k >= CIUDADES.length ? 50 : 0);
            const nace = (k / 60) * duracion * 0.8;
            return <Burbuja key={k} x={x + jx} y={y + jy} s={pop(f, fps, nace, 260) * 0.85} />;
          })}
        {/* el pin de tu negocio */}
        <div style={{position: 'absolute', left: rx - 30, top: ry - 80, fontSize: 64, transform: `translateY(${modo === 'vos' ? Math.sin(f / 5) * 6 : 0}px)`, filter: modo === 'vos' ? `drop-shadow(0 0 20px ${acento})` : 'none', opacity: modo === 'vos' ? 1 : 0}}>📍</div>
      </div>
      {modo === 'todos' && (
        <div style={{position: 'absolute', left: 60, top: 370, ...mono, fontWeight: 900, fontSize: 32, background: '#000c', border: `4px solid ${VERDE}`, borderRadius: 14, padding: '6px 16px', color: VERDE}}>● VENDIENDO POR WHATSAPP: {n}</div>
      )}
      {modo === 'vos' && (
        <>
          <div style={{position: 'absolute', left: 20, top: 760}}><Comerciante tipo="novato" pose="desesperado" cara="confundido" objeto="celular" size={360} /></div>
          <div style={{position: 'absolute', left: ox + 235 + (rx - 235) * 0.82 - 120, top: oy + ry * 0.82 + 20, background: 'white', color: LINEA, border: `4px solid ${LINEA}`, borderRadius: 16, padding: '6px 14px', fontWeight: 900, fontSize: 30, transform: `scale(${pop(f, fps, 6, 220)})`, transformOrigin: '50% 0', whiteSpace: 'nowrap', boxShadow: `5px 5px 0 ${acento}`}}>Dietética Grano de Oro · 0 💬</div>
        </>
      )}
      <div style={{position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 60, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${modo === 'todos' ? VERDE : acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? (modo === 'todos' ? VERDE : acento) : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. LA CAMPAÑA PASO A PASO (cada paso, un agente) ----------
const GRUPOS = [
  {nombre: 'FRECUENTES', color: '#2ED47A'},
  {nombre: 'DORMIDOS', color: '#5B8CFF'},
  {nombre: 'NUEVOS', color: '#FFC857'},
];
const NOMBRES = ['Ana', 'Beto', 'Caro', 'Dani', 'Eli', 'Fede', 'Gabi', 'Hugo', 'Isa'];

const Paso1: React.FC<{f: number; fps: number}> = ({f, fps}) => (
  <>
    {GRUPOS.map((g, k) => (
      <div key={k} style={{position: 'absolute', left: 90 + k * 320, top: 860, width: 260}}>
        <svg viewBox="0 0 260 200" width={260} height={200}>
          <path d="M 10 40 L 250 40 L 220 190 L 40 190 Z" fill="#c58b4a" stroke={LINEA} strokeWidth={7} strokeLinejoin="round" />
          {[0, 1, 2].map((j) => <path key={j} d={`M ${20 + j * 5} ${80 + j * 40} L ${240 - j * 5} ${80 + j * 40}`} stroke={LINEA} strokeWidth={4} opacity={0.4} />)}
          <rect x="0" y="28" width="260" height="26" rx="10" fill="#9c6a35" stroke={LINEA} strokeWidth={6} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontWeight: 900, fontSize: 30, color: '#140d08', background: g.color, border: `4px solid ${LINEA}`, borderRadius: 10, margin: '0 30px'}}>{g.nombre}</div>
      </div>
    ))}
    {NOMBRES.map((nm, k) => {
      const g = k % 3;
      const t = entre(f, 6 + k * 3, 18 + k * 3);
      const x0 = 470;
      const y0 = 540;
      const x1 = 160 + g * 320 + (Math.floor(k / 3) - 1) * 50;
      const y1 = 880 - Math.floor(k / 3) * 10;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 260;
      return (
        <div key={k} style={{position: 'absolute', left: x, top: y, transform: `rotate(${t * 360}deg)`, background: '#f7f4ea', color: LINEA, border: `4px solid ${LINEA}`, borderRadius: 12, padding: '4px 10px', fontWeight: 800, fontSize: 26, display: 'flex', gap: 6, alignItems: 'center', zIndex: 3}}>
          <div style={{width: 26, height: 26, borderRadius: 13, background: GRUPOS[g].color, border: `2px solid ${LINEA}`}} />
          {nm}
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 400, top: 470}}><Robot size={200} pose="senala" emocion="enfocado" color="#2ED47A" /></div>
  </>
);

const Paso2: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const msgs = ['¡Hola! Te guardé la granola de siempre 😉', '¡Hace mucho! Volvé con 10% en tu próxima compra', '¡Bienvenida! Te paso la lista de precios'];
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 480}}><Robot size={190} pose="trabaja" emocion="enfocado" color="#C86BFA" /></div>
      {msgs.map((m, k) => {
        const s = pop(f, fps, 6 + k * 8, 220);
        const letras = Math.floor(entre(f, 8 + k * 8, 22 + k * 8) * m.length);
        return (
          <div key={k} style={{position: 'absolute', left: 290, right: 50, top: 470 + k * 170, transform: `scale(${s})`, transformOrigin: 'left center'}}>
            <div style={{...mono, fontWeight: 900, fontSize: 22, color: GRUPOS[k].color}}>PARA {GRUPOS[k].nombre}</div>
            <div style={{background: '#005c4b', border: `4px solid ${LINEA}`, borderRadius: 20, padding: '12px 18px', fontWeight: 700, fontSize: 32, color: 'white', boxShadow: `6px 6px 0 ${GRUPOS[k].color}`}}>{m.slice(0, letras)}{letras < m.length ? '|' : ''}</div>
          </div>
        );
      })}
    </>
  );
};

const Paso3: React.FC<{f: number; fps: number; acento: string}> = ({f, fps, acento}) => {
  const giro = entre(f, 4, 34);
  const hora = interpolate(giro, [0, 1], [0, 360 * 3 + 210]);
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 470, width: 480, height: 480}}>
        <svg viewBox="0 0 200 200" width={480} height={480}>
          <circle cx="100" cy="104" r="88" fill="#000" opacity={0.3} />
          <circle cx="100" cy="100" r="88" fill="#f7f4ea" stroke={LINEA} strokeWidth={8} />
          {Array.from({length: 12}, (_, k) => {
            const a = (k * 30 * Math.PI) / 180;
            return <circle key={k} cx={100 + Math.sin(a) * 70} cy={100 - Math.cos(a) * 70} r={k % 3 === 0 ? 6 : 3.5} fill={LINEA} />;
          })}
          <g transform={`rotate(${hora / 12} 100 100)`}><rect x="96" y="48" width="8" height="56" rx="4" fill={LINEA} /></g>
          <g transform={`rotate(${hora} 100 100)`}><rect x="97" y="28" width="6" height="76" rx="3" fill={acento} /></g>
          <circle cx="100" cy="100" r="8" fill={acento} stroke={LINEA} strokeWidth={3} />
        </svg>
        {/* campanas del despertador */}
        <div style={{position: 'absolute', left: 20, top: -30, fontSize: 90, transform: `rotate(${Math.sin(f) * 10 * (giro < 1 ? 1 : 0)}deg)`}}>🔔</div>
      </div>
      <div style={{position: 'absolute', left: 640, top: 520, width: 330, background: '#f7f4ea', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 20, overflow: 'hidden', boxShadow: `8px 8px 0 ${acento}`, transform: `scale(${pop(f, fps, 30, 220)})`}}>
        <div style={{background: '#e53935', color: 'white', fontWeight: 900, fontSize: 40, textAlign: 'center', padding: '6px 0'}}>MARTES</div>
        <div style={{fontWeight: 900, fontSize: 96, textAlign: 'center'}}>19 h</div>
        <div style={{fontWeight: 700, fontSize: 24, textAlign: 'center', paddingBottom: 10}}>cuando más leen</div>
      </div>
      <div style={{position: 'absolute', left: 700, top: 820}}><Robot size={180} pose="senala" emocion="feliz" color="#3DD6FF" mirarX={-1} /></div>
    </>
  );
};

const Paso4: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const qa = [['¿Hacen envíos?', 'Sí, en Rosario sin cargo los jueves'], ['¿Tienen sin TACC?', 'Sí, góndola entera 👇'], ['¿Precio por kilo?', 'Te paso la lista ✓']];
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 480}}><Robot size={180} pose="trabaja" emocion="enfocado" color="#FFC857" /></div>
      {qa.map(([q, a], k) => {
        const s = pop(f, fps, 4 + k * 8, 220);
        const r = pop(f, fps, 10 + k * 8, 260);
        return (
          <div key={k} style={{position: 'absolute', left: 270, right: 50, top: 470 + k * 175, transform: `translateX(${(1 - s) * 800}px)`}}>
            <div style={{display: 'inline-block', background: '#1f2c34', color: 'white', border: `4px solid ${LINEA}`, borderRadius: 18, padding: '8px 16px', fontWeight: 700, fontSize: 30}}>{q}</div>
            <div style={{marginTop: 8, marginLeft: 60, display: 'inline-block', background: '#005c4b', color: 'white', border: `4px solid ${LINEA}`, borderRadius: 18, padding: '8px 16px', fontWeight: 800, fontSize: 30, transform: `scale(${r})`, transformOrigin: 'left center'}}>{a}</div>
          </div>
        );
      })}
    </>
  );
};

export const PasoCampania: React.FC<Base & {paso: number; titulo: string}> = ({paso, titulo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1d2a24, #08060c 70%)'}} />
      {/* riel de pasos */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 220, display: 'flex', gap: 12}}>
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{flex: 1, height: 18, borderRadius: 9, background: k < paso ? VERDE : k === paso ? `linear-gradient(90deg, ${VERDE} ${entre(f, 0, duracion) * 100}%, #2b2733 0)` : '#2b2733', border: `3px solid ${LINEA}`}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 270, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${pop(f, fps, 0, 220)})`, transformOrigin: 'left center'}}>
        <div style={{width: 96, height: 96, borderRadius: 48, background: VERDE, color: '#06140c', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 60, border: `5px solid ${LINEA}`, boxShadow: `5px 5px 0 ${LINEA}`}}>{paso}</div>
        <div style={{fontWeight: 900, fontSize: 56, lineHeight: 1.05}}>{titulo}</div>
      </div>
      {paso === 1 && <Paso1 f={f} fps={fps} />}
      {paso === 2 && <Paso2 f={f} fps={fps} />}
      {paso === 3 && <Paso3 f={f} fps={fps} acento={acento} />}
      {paso === 4 && <Paso4 f={f} fps={fps} />}
    </AbsoluteFill>
  );
};

// ---------- 3. LO MÁS LOCO: vuelven las respuestas al pin de la dietética ----------
export const VuelvenRespuestas: React.FC<Base & {respuestas: string[]}> = ({respuestas, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const esc = 2.3;
  const [rx, ry] = proy(ROSARIO, esc);
  const cx = 540;
  const cy = 820;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #123a2a, #08060c 70%)'}} />
      <div style={{position: 'absolute', left: cx - rx, top: cy - ry, transform: `scale(${esc})`, transformOrigin: `${rx / esc}px ${ry / esc}px`, opacity: 0.9}}><Mapa f={f} /></div>
      <Onda x={cx} y={cy} alFrame={4} color={VERDE} max={700} />
      <div style={{position: 'absolute', left: cx - 40, top: cy - 100, fontSize: 90, filter: `drop-shadow(0 0 30px ${VERDE})`, transform: `scale(${1 + Math.abs(Math.sin(f / 4)) * 0.1})`}}>📍</div>
      {respuestas.map((r, k) => {
        const s = pop(f, fps, 6 + k * 6, 240);
        const a = -2.4 + k * 0.75;
        const d = 260 + (k % 2) * 60;
        return (
          <div key={k} style={{position: 'absolute', left: cx + Math.cos(a) * d * s, top: cy - 40 + Math.sin(a) * d * 0.9 * s, transform: `translate(-50%, -50%) scale(${s})`}}>
            <Burbuja x={0} y={0} s={1} texto={r} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 640, top: 930}}><Comerciante tipo="pro" pose="festeja" cara="feliz" objeto="celular" size={260} /></div>
      <div style={{position: 'absolute', left: 60, top: 230, ...mono, fontWeight: 900, fontSize: 32, background: '#000c', border: `4px solid ${VERDE}`, borderRadius: 14, padding: '6px 16px', color: VERDE}}>● DIETÉTICA GRANO DE ORO · ROSARIO</div>
      <Explosion x={cx} y={cy} alFrame={6} color={VERDE} cantidad={40} radio={500} semilla="vuelven" />
    </AbsoluteFill>
  );
};
