import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Claude, ¿quién le subió los precios a todo el local?" (estructura @carloseph, sketch pregunta ↔ respuesta).
// Comedia de interrogatorio: Silvia (librería) interroga a Claudio bajo la lámpara; él muestra las pruebas en un pizarrón con hilo rojo.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

type GestoS = 'furiosa' | 'duda' | 'feliz';
export const Silvia: React.FC<{gesto?: GestoS; habla?: boolean; f: number; size?: number}> = ({gesto = 'duda', habla = false, f, size = 300}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.1)) * 11 : 3;
  const temb = gesto === 'furiosa' ? Math.sin(f * 1.7) * 2 : 0;
  return (
    <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
      <g transform={`translate(${temb} ${Math.sin(f / 12) * 2})`}>
        {/* cuerpo: saco verde y pañuelo */}
        <path d="M 30 260 Q 34 172 110 164 Q 186 172 190 260 Z" fill="#2f8f6a" stroke={LINEA} strokeWidth={6} />
        <path d="M 84 168 L 110 210 L 136 168 Z" fill="#FFC857" stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
        {/* pelo rulos atrás */}
        {Array.from({length: 9}, (_, k) => {
          const a = Math.PI * (0.9 + (k / 8) * 1.2);
          return <circle key={k} cx={110 + Math.cos(a) * 64} cy={100 + Math.sin(a) * 60} r={24} fill="#4a2a5a" stroke={LINEA} strokeWidth={5} />;
        })}
        <circle cx="62" cy="140" r="22" fill="#4a2a5a" stroke={LINEA} strokeWidth={5} />
        <circle cx="158" cy="140" r="22" fill="#4a2a5a" stroke={LINEA} strokeWidth={5} />
        {/* cara */}
        <ellipse cx="110" cy="112" rx="52" ry="58" fill="#f2c49b" stroke={LINEA} strokeWidth={6} />
        {/* mechón gris */}
        <path d="M 70 70 Q 100 40 150 66 Q 120 62 96 82 Z" fill="#c9c2d6" stroke={LINEA} strokeWidth={4} />
        {/* anteojos */}
        <circle cx="88" cy="112" r="17" fill="white" fillOpacity={0.35} stroke={LINEA} strokeWidth={5} />
        <circle cx="132" cy="112" r="17" fill="white" fillOpacity={0.35} stroke={LINEA} strokeWidth={5} />
        <line x1="105" y1="112" x2="115" y2="112" stroke={LINEA} strokeWidth={5} />
        {gesto === 'feliz' ? (
          <path d="M 80 114 Q 88 104 96 114 M 124 114 Q 132 104 140 114" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="88" cy="114" r="5.5" fill={LINEA} />
            <circle cx="132" cy="114" r="5.5" fill={LINEA} />
          </>
        )}
        {gesto === 'furiosa' && <path d="M 70 88 L 100 98 M 150 88 L 120 98" stroke={LINEA} strokeWidth={7} strokeLinecap="round" />}
        {gesto === 'duda' && <path d="M 72 92 Q 88 84 102 92 M 120 86 Q 134 80 148 90" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />}
        <ellipse cx="76" cy="138" rx="10" ry="6" fill="#ff8a8a" opacity={0.55} />
        <ellipse cx="144" cy="138" rx="10" ry="6" fill="#ff8a8a" opacity={0.55} />
        {gesto === 'feliz' && !habla ? (
          <path d="M 92 144 Q 110 162 128 144" stroke={LINEA} strokeWidth={5} fill="#7a2a2a" />
        ) : (
          <ellipse cx="110" cy="148" rx={gesto === 'furiosa' ? 16 : 11} ry={boca} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} />
        )}
        {gesto === 'furiosa' && <text x="170" y="60" fontSize="40" fontWeight={900} fill="#ff3b3b">💢</text>}
      </g>
    </svg>
  );
};

// cuarto de interrogatorio con lámpara colgante
const Cuarto: React.FC<{f: number; fiesta?: number; children: React.ReactNode}> = ({f, fiesta = 0, children}) => {
  const balanceo = Math.sin(f / 14) * 6;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#120d16'}}>
      {/* pared de ladrillos */}
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 24}, (_, r) => Array.from({length: 8}, (_, c) => <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={r * 60} width={146} height={56} fill="#2a1e2e" stroke="#1a121e" strokeWidth={4} />))}
      </svg>
      {/* cono de luz */}
      <div style={{position: 'absolute', left: 540 - 520, top: 180, width: 1040, height: 1100, transformOrigin: '50% 0', transform: `rotate(${balanceo}deg)`, background: 'linear-gradient(180deg, #fff6c8aa, #fff6c822 70%, transparent)', clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)'}} />
      {fiesta > 0 && Array.from({length: 14}, (_, k) => <div key={k} style={{position: 'absolute', left: 540, top: 200, width: 1200, height: 40, transformOrigin: '0 50%', transform: `rotate(${k * 26 + f * 3}deg)`, background: `linear-gradient(90deg, ${['#FF7A3D', '#C86BFA', '#2ED47A', '#FFC857'][k % 4]}88, transparent)`, opacity: fiesta}} />)}
      <div style={{position: 'absolute', left: 536, top: 0, width: 8, height: 180, background: '#555', transformOrigin: '50% 0', transform: `rotate(${balanceo}deg)`}} />
      <div style={{position: 'absolute', left: 540 - 90, top: 160, width: 180, transformOrigin: '50% -160px', transform: `rotate(${balanceo}deg)`}}>
        <svg viewBox="0 0 180 90" width={180} height={90}><path d="M 20 80 Q 90 -10 160 80 Z" fill={fiesta > 0 ? '#C86BFA' : '#3a3a44'} stroke={LINEA} strokeWidth={6} /><ellipse cx="90" cy="80" rx="40" ry="12" fill="#fff6c8" /></svg>
      </div>
      {/* mesa */}
      <svg width="1080" height="400" style={{position: 'absolute', left: 0, top: 1000}}>
        <path d="M 80 40 L 1000 40 L 1060 150 L 20 150 Z" fill="#6b4a2a" stroke={LINEA} strokeWidth={7} strokeLinejoin="round" />
        <rect x="20" y="150" width="1040" height="30" fill="#4d3420" stroke={LINEA} strokeWidth={6} />
        <rect x="80" y="180" width="40" height="200" fill="#4d3420" stroke={LINEA} strokeWidth={6} />
        <rect x="960" y="180" width="40" height="200" fill="#4d3420" stroke={LINEA} strokeWidth={6} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

const Globo: React.FC<{texto: string; x: number; y: number; f: number; fps: number; en?: number; color?: string; cola?: 'izq' | 'der'}> = ({texto, x, y, f, fps, en = 2, color = 'white', cola = 'izq'}) => (
  <div style={{position: 'absolute', left: x, top: y, maxWidth: 560, background: color, color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 26, padding: '12px 20px', fontWeight: 900, fontSize: 38, lineHeight: 1.1, boxShadow: `6px 6px 0 ${LINEA}`, transform: `scale(${pop(f, fps, en, 240)})`, transformOrigin: cola === 'izq' ? '10% 100%' : '90% 100%', zIndex: 6}}>
    {texto}
    <div style={{position: 'absolute', bottom: -26, [cola === 'izq' ? 'left' : 'right']: 40, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `26px solid ${LINEA}`}} />
  </div>
);

// ---------- 1. GOLPE: Silvia golpea la mesa ----------
export const Interrogatorio: React.FC<Base & {titulo: string; resaltar?: string[]; pregunta: string}> = ({titulo, resaltar = [], pregunta, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const golpe = 10;
  const sac = f >= golpe && f < golpe + 8 ? Math.sin((f - golpe) * 3) * 12 : 0;
  return (
    <Cuarto f={f}>
      <div style={{transform: `translate(${sac}px, ${sac / 2}px)`, position: 'absolute', inset: 0}}>
        {/* etiquetas de precio que saltan sobre la mesa */}
        {Array.from({length: 8}, (_, k) => {
          const s = pop(f, fps, golpe + k * 2, 220);
          return <div key={k} style={{position: 'absolute', left: 120 + k * 110, top: 1010 - s * (80 + random(`p${k}`) * 120), transform: `rotate(${(random(`r${k}`) - 0.5) * 60}deg)`, background: '#FFC857', border: `4px solid ${LINEA}`, borderRadius: 8, padding: '2px 10px', fontWeight: 900, fontSize: 30, color: LINEA, opacity: s}}>$↑</div>;
        })}
        <div style={{position: 'absolute', left: 40, top: 640}}><Silvia gesto="furiosa" habla f={f} size={380} /></div>
        <div style={{position: 'absolute', left: 660, top: 700}}><Robot size={300} pose="flota" emocion="normal" mirarX={-1} /></div>
        <Onda x={300} y={1060} alFrame={golpe} color="#ff3b3b" max={600} />
        <Globo texto={pregunta} x={80} y={500} f={f} fps={fps} en={4} />
      </div>
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 7}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Cuarto>
  );
};

// ---------- 2. CONFESIÓN: "Fui yo. Lo tomé literal" + recuerdo en sepia ----------
export const Confesion: React.FC<Base & {respuesta: string; recuerdo: string}> = ({respuesta, recuerdo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const flash = Math.round(duracion * 0.45);
  return (
    <Cuarto f={f}>
      <div style={{position: 'absolute', left: 40, top: 680}}><Silvia gesto="duda" f={f} size={340} /></div>
      <div style={{position: 'absolute', left: 620, top: 660}}><Robot size={340} pose="senala" emocion="enfocado" mirarX={-1} /></div>
      <Globo texto={respuesta} x={420} y={430} f={f} fps={fps} en={2} cola="der" />
      {/* recuerdo */}
      {f >= flash && (
        <div style={{position: 'absolute', left: 90, top: 240, width: 560, height: 360, borderRadius: 40, border: '8px dashed #e8d2a8', background: '#5a4630', filter: 'sepia(1)', transform: `scale(${pop(f, fps, flash, 200)}) rotate(-3deg)`, overflow: 'hidden', zIndex: 5}}>
          <div style={{position: 'absolute', left: 10, top: 40}}><Silvia gesto="furiosa" habla f={f} size={200} /></div>
          <div style={{position: 'absolute', left: 230, top: 60, right: 20, background: 'white', color: LINEA, border: `4px solid ${LINEA}`, borderRadius: 20, padding: '10px 16px', fontWeight: 900, fontSize: 40}}>{recuerdo}</div>
          <div style={{position: 'absolute', left: 20, bottom: 14, ...mono, fontSize: 22, color: '#f3e2c0'}}>HACE UNA SEMANA…</div>
        </div>
      )}
    </Cuarto>
  );
};

// ---------- 3. PRUEBAS: pizarrón con hilo rojo, cada producto con su razón ----------
export const Pizarron: React.FC<Base & {pruebas: {producto: string; icono: string; razon: string}[]; activa: number}> = ({pruebas, activa, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pos = [{x: 170, y: 420}, {x: 640, y: 380}, {x: 400, y: 760}];
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#120d16'}}>
      <div style={{position: 'absolute', left: 40, top: 220, width: 1000, height: 880, background: '#8b5a2b', border: `10px solid #5a3818`, borderRadius: 16, boxShadow: `inset 0 0 60px #0006, 10px 10px 0 ${LINEA}`}}>
        {Array.from({length: 60}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`c${k}`) * 980, top: random(`d${k}`) * 860, width: 6, height: 6, borderRadius: 3, background: '#6d4520'}} />)}
      </div>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, zIndex: 2}}>
        {pos.map((p, k) => {
          if (k > activa) return null;
          const q = pos[(k + 1) % 3];
          const t = k === activa ? entre(f, 4, 18) : 1;
          return <line key={k} x1={p.x + 130} y1={p.y + 20} x2={p.x + 130 + (q.x - p.x) * t} y2={p.y + 20 + (q.y - p.y) * t} stroke="#e53935" strokeWidth={6} />;
        })}
      </svg>
      {pruebas.map((pr, k) => {
        if (k > activa) return null;
        const p = pos[k];
        const s = k === activa ? pop(f, fps, 0, 200) : 1;
        const zoom = k === activa ? 1.08 : 0.92;
        return (
          <div key={k} style={{position: 'absolute', left: p.x, top: p.y, width: 280, transform: `rotate(${(k - 1) * 4}deg) scale(${s * zoom})`, zIndex: 3, opacity: k === activa ? 1 : 0.75}}>
            <div style={{position: 'absolute', left: 120, top: -14, width: 30, height: 30, borderRadius: 15, background: '#e53935', border: `4px solid ${LINEA}`, zIndex: 2}} />
            <div style={{background: '#fdfbf4', border: `5px solid ${LINEA}`, padding: 14, boxShadow: `6px 6px 0 #0007`, color: LINEA, textAlign: 'center'}}>
              <div style={{fontSize: 90}}>{pr.icono}</div>
              <div style={{fontWeight: 900, fontSize: 32}}>{pr.producto}</div>
            </div>
            {k === activa && (
              <div style={{marginTop: 14, background: '#fff59d', border: `4px solid ${LINEA}`, padding: '10px 14px', fontWeight: 800, fontSize: 28, color: LINEA, transform: `rotate(-3deg) scale(${pop(f, fps, 12, 220)})`, boxShadow: `5px 5px 0 #0007`, width: 360, marginLeft: -40}}>{pr.razon}</div>
            )}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 50, top: 230, ...mono, fontWeight: 900, fontSize: 28, color: '#140d08', background: acento, border: `4px solid ${LINEA}`, borderRadius: 10, padding: '2px 14px', zIndex: 4}}>CONSTRUCTOR DE OFERTAS · PRUEBA {activa + 1}/3</div>
      <div style={{position: 'absolute', left: 780, top: 900, zIndex: 4}}><Robot size={230} pose="senala" emocion="enfocado" mirarX={-1} /></div>
    </AbsoluteFill>
  );
};

// ---------- 4. REMATE: Silvia pasa de furiosa a feliz y la lámpara se vuelve bola de boliche ----------
export const RemateFiesta: React.FC<Base & {pregunta: string; respuesta: string; sello: string}> = ({pregunta, respuesta, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enResp = Math.round(duracion * 0.3);
  const enSello = Math.round(duracion * 0.65);
  const s = pop(f, fps, enSello, 260);
  return (
    <Cuarto f={f} fiesta={entre(f, enSello, enSello + 10)}>
      <div style={{position: 'absolute', left: 40, top: 660 - (f >= enSello ? Math.abs(Math.sin((f - enSello) / 4)) * 40 : 0)}}><Silvia gesto={f >= enResp + 10 ? 'feliz' : 'duda'} habla={f < enResp} f={f} size={360} /></div>
      <div style={{position: 'absolute', left: 640, top: 680}}><Robot size={320} pose={f >= enSello ? 'festeja' : 'flota'} emocion="feliz" mirarX={-1} /></div>
      {f < enResp + 6 && <Globo texto={pregunta} x={80} y={480} f={f} fps={fps} en={2} />}
      {f >= enResp && <Globo texto={respuesta} x={380} y={440} f={f} fps={fps} en={enResp} cola="der" />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1130, display: 'flex', justifyContent: 'center', opacity: f >= enSello - 1 ? 1 : 0, zIndex: 8}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-6deg)`, border: `10px solid ${theme.color.ok}`, color: theme.color.ok, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 66, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={700} alFrame={enSello} color={acento} cantidad={70} radio={700} semilla="fiesta" />
    </Cuarto>
  );
};
