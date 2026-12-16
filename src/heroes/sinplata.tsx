import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Los comercios sin presupuesto me van a amar" (estructura @gabyy.ai): promesa para quien tiene poco + tutorial en pantalla dividida.
// Gag recurrente: el chanchito alcancía, que intenta largar una moneda y Claudio se la devuelve. Contador "GASTADO: $0".

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const LINEA = '#1a1020';

// ---------- Chanchito alcancía ----------
export const Chanchito: React.FC<{gordo?: number; animo?: 'triste' | 'feliz' | 'susto'; f: number; size?: number}> = ({gordo = 0.5, animo = 'feliz', f, size = 260}) => {
  const sx = 0.85 + gordo * 0.35;
  const resp = 1 + Math.sin(f / 10) * 0.02;
  return (
    <svg viewBox="0 0 240 200" width={size} height={size * 0.83} style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="chancho" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffc4d6" />
          <stop offset="1" stopColor="#f07fa3" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="192" rx={80 * sx} ry="8" fill="#000" opacity={0.35} />
      <g transform={`translate(120 110) scale(${sx * resp} ${resp}) translate(-120 -110)`}>
        {/* patas */}
        {[70, 100, 140, 170].map((x, k) => <rect key={k} x={x - 12} y={150} width={24} height={36} rx={8} fill={k % 2 ? '#e86f96' : '#f07fa3'} stroke={LINEA} strokeWidth={5} />)}
        {/* cola */}
        <path d={`M 205 100 q 22 -10 14 -26 q -8 -12 -18 0`} stroke={LINEA} strokeWidth={5} fill="none" />
        {/* cuerpo */}
        <ellipse cx="120" cy="110" rx="92" ry="66" fill="url(#chancho)" stroke={LINEA} strokeWidth={6} />
        <path d="M 60 76 Q 90 56 130 58" stroke="#ffe0ea" strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* ranura */}
        <rect x="100" y="46" width="44" height="10" rx="5" fill={LINEA} />
        {/* orejas */}
        <path d="M 56 62 L 44 26 L 82 48 Z" fill="#f07fa3" stroke={LINEA} strokeWidth={5} strokeLinejoin="round" />
        {/* hocico */}
        <ellipse cx="40" cy="116" rx="24" ry="20" fill="#f9a6c0" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="33" cy="116" rx="4" ry="7" fill={LINEA} />
        <ellipse cx="48" cy="116" rx="4" ry="7" fill={LINEA} />
        {/* ojo y cara */}
        {animo === 'feliz' ? (
          <path d="M 70 92 Q 80 82 90 92" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx="80" cy="90" rx={animo === 'susto' ? 11 : 8} ry={animo === 'susto' ? 13 : 10} fill="white" stroke={LINEA} strokeWidth={3} />
            <circle cx="78" cy="92" r={4.5} fill={LINEA} />
          </>
        )}
        {animo === 'triste' && <path d={`M 74 102 q 4 ${8 + ((f / 2) % 10)} 0 ${14 + ((f / 2) % 10)}`} stroke="#8fd0ff" strokeWidth={5} fill="none" strokeLinecap="round" />}
        <ellipse cx="66" cy="136" rx="10" ry="6" fill="#ff7a9a" opacity={0.6} />
        <path d={animo === 'feliz' ? 'M 54 140 Q 66 152 80 140' : 'M 56 146 Q 66 138 78 146'} stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ---------- Lavadero de autos dibujado ----------
const Lavadero: React.FC<{f: number}> = ({f}) => (
  <svg viewBox="0 0 900 520" width={900} height={520} style={{display: 'block'}}>
    <rect width="900" height="520" fill="#3a6ea5" />
    <rect y="380" width="900" height="140" fill="#5b5b63" />
    {/* edificio */}
    <rect x="60" y="120" width="780" height="280" fill="#e8e2d0" stroke={LINEA} strokeWidth={6} />
    <rect x="60" y="120" width="780" height="30" fill="#2ED47A" stroke={LINEA} strokeWidth={5} />
    <rect x="220" y="40" width="460" height="90" rx="14" fill="#FFC857" stroke={LINEA} strokeWidth={6} />
    <text x="450" y="102" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="52" fill={LINEA}>LAVADERO NICO</text>
    {/* boca del túnel */}
    <path d="M 300 400 L 300 220 Q 450 160 600 220 L 600 400 Z" fill="#2a2d3a" stroke={LINEA} strokeWidth={6} />
    {/* rodillos */}
    {[340, 560].map((x, k) => (
      <g key={k}>
        <rect x={x - 22} y={230} width={44} height={160} rx={20} fill={k ? '#5B8CFF' : '#C86BFA'} stroke={LINEA} strokeWidth={4} />
        {Array.from({length: 7}, (_, j) => <line key={j} x1={x - 20} x2={x + 20} y1={240 + ((j * 24 + f * 6) % 150)} y2={246 + ((j * 24 + f * 6) % 150)} stroke="white" strokeWidth={3} opacity={0.6} />)}
      </g>
    ))}
    {/* auto */}
    <g transform={`translate(${interpolate((f * 3) % 600, [0, 600], [180, 520])} 0)`}>
      <path d="M 40 380 L 50 330 Q 70 290 120 286 L 220 286 Q 262 290 280 330 L 300 336 Q 320 340 320 360 L 320 380 Z" fill="#e53935" stroke={LINEA} strokeWidth={5} />
      <path d="M 90 330 L 110 298 L 170 298 L 170 330 Z" fill="#9fd0ff" stroke={LINEA} strokeWidth={4} />
      <path d="M 180 330 L 180 298 L 220 298 Q 246 304 256 330 Z" fill="#9fd0ff" stroke={LINEA} strokeWidth={4} />
      {[100, 260].map((x) => <g key={x}><circle cx={x} cy={384} r={26} fill="#222" stroke={LINEA} strokeWidth={4} /><circle cx={x} cy={384} r={10} fill="#aaa" /></g>)}
    </g>
    {/* burbujas */}
    {Array.from({length: 18}, (_, k) => {
      const t = ((f * 0.8 + k * 13) % 60) / 60;
      return <circle key={k} cx={320 + random(`b${k}`) * 260 + Math.sin(f / 6 + k) * 10} cy={380 - t * 260} r={6 + random(`br${k}`) * 14} fill="white" opacity={(1 - t) * 0.7} stroke="#cfe8ff" strokeWidth={2} />;
    })}
    {/* manguera */}
    <path d="M 760 400 Q 720 330 680 300" stroke="#2ED47A" strokeWidth={10} fill="none" />
    {Array.from({length: 8}, (_, k) => <line key={k} x1={680} y1={300} x2={640 - k * 6} y2={260 + ((f * 4 + k * 9) % 60)} stroke="#9fd0ff" strokeWidth={4} opacity={0.7} />)}
  </svg>
);

// ---------- Contador de gasto ----------
const Gastado: React.FC<{top?: number}> = ({top = 230}) => (
  <div style={{position: 'absolute', right: 60, top, ...mono, fontWeight: 900, fontSize: 36, color: theme.color.ok, background: '#000c', border: `4px solid ${theme.color.ok}`, borderRadius: 14, padding: '4px 16px', zIndex: 6}}>GASTADO: $0</div>
);

// ---------- 1. GOLPE ----------
export const AmorSinPlata: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const llega = 14;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {Array.from({length: 26}, (_, k) => {
        if (f < llega) return null;
        const t = ((f - llega) * 0.025 + random(`h${k}`)) % 1;
        return <div key={k} style={{position: 'absolute', left: random(`hx${k}`) * 1000, top: 1250 - t * 1100, fontSize: 40 + random(`hs${k}`) * 50, opacity: 1 - t, transform: `rotate(${Math.sin(f / 8 + k) * 20}deg)`}}>{k % 3 ? '🧡' : '💛'}</div>;
      })}
      <div style={{position: 'absolute', left: 120, top: 560}}><Chanchito gordo={0.05} animo={f < llega ? 'triste' : 'feliz'} f={f} size={460} /></div>
      {f < llega + 4 && <svg width="200" height="160" style={{position: 'absolute', left: 520, top: 440}}><path d="M 0 0 L 200 160 M 0 40 L 160 160 M 40 0 L 200 120 M 100 0 Q 120 80 200 80 M 0 100 Q 80 110 100 160" stroke="#ffffff55" strokeWidth={2} fill="none" /></svg>}
      <div style={{position: 'absolute', left: 600, top: 560 + interpolate(f, [0, llega], [-600, 0], {...clamp, easing: (t) => t * t})}}><Robot size={220} pose={f > llega ? 'brazos-abiertos' : 'flota'} emocion="feliz" mirarX={-1} /></div>
      <Onda x={640} y={760} alFrame={llega} color="#ff7a9a" max={900} />
      <div style={{position: 'absolute', top: 220, left: 50, right: 50, display: 'flex', justifyContent: 'center', zIndex: 5}}>
        <div style={{textAlign: 'center', fontWeight: 900, fontSize: 66, lineHeight: 1.05, WebkitTextStroke: `3px ${LINEA}`, transform: `scale(${pop(f, fps, 2, 200)})`}}>{titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. PROMESA: el lavadero y la condición ----------
export const PresentaLavadero: React.FC<Base & {cartel: string}> = ({cartel, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 90, top: 300, borderRadius: 24, overflow: 'hidden', border: `6px solid ${LINEA}`}}><Lavadero f={f} /></div>
      <div style={{position: 'absolute', left: 80, top: 860, transform: `scale(${pop(f, fps, 8, 200)})`}}><Chanchito gordo={0.15} animo="susto" f={f} size={240} /></div>
      <div style={{position: 'absolute', left: 360, top: 900, transform: `rotate(-4deg) scale(${pop(f, fps, 14, 200)})`, background: 'white', color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 18, padding: '12px 22px', fontWeight: 900, fontSize: 44}}>{cartel}</div>
      <Gastado />
    </AbsoluteFill>
  );
};

// ---------- 3. TUTORIAL en pantalla dividida: arriba el chat, abajo el resultado con sello $0 ----------
type Resultado = {tipo: 'precios' | 'posts' | 'respuestas' | 'promo'; titulo: string; items: string[]};
const Res: React.FC<{r: Resultado; f: number; fps: number}> = ({r, f, fps}) => {
  if (r.tipo === 'posts')
    return (
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10}}>
        {Array.from({length: 8}, (_, k) => {
          const s = pop(f, fps, 18 + k * 3, 220);
          const c = ['#FF7A3D', '#FFC857', '#5B8CFF', '#2ED47A', '#C86BFA', '#3DD6FF', '#F5A3C7', '#9BE15D'][k];
          return <div key={k} style={{aspectRatio: '1', borderRadius: 12, background: `linear-gradient(135deg, ${c}, ${c}88)`, border: `3px solid ${LINEA}`, transform: `scale(${s}) rotate(${(1 - s) * 40}deg)`, display: 'grid', placeItems: 'center', fontSize: 40}}>{['🚗', '🫧', '✨', '🧽', '💦', '🚙', '⭐', '🔥'][k]}</div>;
        })}
      </div>
    );
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
      {r.items.map((it, k) => {
        const s = pop(f, fps, 18 + k * 5, 200);
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 14, transform: `translateX(${(1 - s) * 700}px)`, background: r.tipo === 'respuestas' ? '#1f3a2c' : '#f7f4ea', color: r.tipo === 'respuestas' ? 'white' : LINEA, border: `3px solid ${r.tipo === 'respuestas' ? '#25D366' : LINEA}`, borderRadius: 14, padding: '8px 14px', fontWeight: 800, fontSize: 30}}>
            {r.tipo === 'respuestas' && <Logo marca="whatsapp" size={36} />}
            {it}
          </div>
        );
      })}
    </div>
  );
};

export const TutorialGratis: React.FC<Base & {paso: number; pedido: string; resultado: Resultado}> = ({paso, pedido, resultado, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const letras = Math.floor(entre(f, 2, 14) * pedido.length);
  const selloEn = Math.round(duracion * 0.6);
  const s = pop(f, fps, selloEn, 260);
  // gag: una moneda quiere escaparse del chanchito y Claudio la devuelve
  const moneda = entre(f, duracion * 0.25, duracion * 0.5);
  const vuelve = entre(f, duracion * 0.5, duracion * 0.7);
  const my = -Math.sin(moneda * Math.PI) * 120 + vuelve * 0;
  const mx = moneda * 160 - vuelve * 160;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* ARRIBA: chat */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 230, height: 400, borderRadius: 30, background: '#1b1a22', border: `5px solid ${LINEA}`, overflow: 'hidden'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 22px', background: '#24222c'}}>
          <div style={{width: 46, height: 46, borderRadius: 23, background: acento, display: 'grid', placeItems: 'center', fontWeight: 900, color: '#140d08'}}>{paso}</div>
          <div style={{fontWeight: 800, fontSize: 30}}>Claude · plan gratis</div>
          <div style={{marginLeft: 'auto', ...mono, fontSize: 22, color: theme.color.ok, border: `2px solid ${theme.color.ok}`, borderRadius: 10, padding: '2px 10px'}}>$0</div>
        </div>
        <div style={{position: 'absolute', right: 24, top: 90, maxWidth: 760, background: '#3a3548', borderRadius: '24px 24px 6px 24px', padding: '14px 20px', fontSize: 32, fontWeight: 600}}>{pedido.slice(0, letras)}{letras < pedido.length && f % 10 < 5 ? '|' : ''}</div>
        <div style={{position: 'absolute', left: 24, top: 250, display: 'flex', alignItems: 'center', gap: 14}}>
          <Robot size={110} pose="trabaja" emocion="enfocado" />
          <div style={{background: '#2a2833', borderRadius: '24px 24px 24px 6px', padding: '14px 20px', fontSize: 30, fontWeight: 700, opacity: f > 14 ? 1 : 0}}>{f < 22 ? ['●', '● ●', '● ● ●'][Math.floor(f / 4) % 3] : `Listo: ${resultado.titulo} ✓`}</div>
        </div>
      </div>
      {/* ABAJO: resultado */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 650, height: 590, borderRadius: 30, background: '#15131b', border: `5px solid ${acento}`, boxShadow: `0 0 40px ${acento}44`, padding: '20px 26px'}}>
        <div style={{...mono, fontWeight: 900, fontSize: 30, color: acento, marginBottom: 14}}>{resultado.titulo.toUpperCase()}</div>
        <Res r={resultado} f={f} fps={fps} />
        <div style={{position: 'absolute', right: 40, bottom: 30, transform: `scale(${3 - s * 2}) rotate(-14deg)`, opacity: f >= selloEn - 1 ? Math.min(1, s * 2) : 0, border: `9px solid ${theme.color.ok}`, color: theme.color.ok, borderRadius: 20, padding: '4px 24px', fontWeight: 900, fontSize: 110, background: '#0a0a0fdd'}}>$0</div>
        {/* chanchito con la moneda que se escapa */}
        <div style={{position: 'absolute', left: 20, bottom: 10}}>
          <Chanchito gordo={0.3 + paso * 0.12} animo={moneda > 0 && vuelve < 1 ? 'susto' : 'feliz'} f={f} size={190} />
          {moneda > 0 && vuelve < 1 && (
            <div style={{position: 'absolute', left: 90 + mx, top: -20 + my, width: 46, height: 46, borderRadius: 23, background: '#FFC857', border: `4px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 24, color: '#6b4a05'}}>$</div>
          )}
          {moneda >= 1 && vuelve < 1 && <div style={{position: 'absolute', left: 200, top: -110}}><Robot size={110} pose="senala" emocion="enfocado" mirarX={-1} /></div>}
        </div>
      </div>
      <Explosion x={830} y={1130} alFrame={selloEn} color={theme.color.ok} cantidad={50} radio={500} semilla={`s${paso}`} />
    </AbsoluteFill>
  );
};

// ---------- 4. LO MÁS LOCO: el plan del mes completo y el chanchito explotando de felicidad ----------
export const PlanGratis: React.FC<Base & {semanas: string[]}> = ({semanas, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const gordo = entre(f, 10, duracion * 0.7, 0.4, 1.3);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 240, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
        {semanas.map((s, k) => {
          const p = pop(f, fps, 4 + k * 5, 200);
          return (
            <div key={k} style={{transform: `scale(${p}) rotate(${(k % 2 ? 2 : -2)}deg)`, background: '#f7f4ea', color: LINEA, border: `5px solid ${LINEA}`, borderRadius: 18, padding: '14px 18px', boxShadow: `6px 6px 0 ${acento}`}}>
              <div style={{...mono, fontWeight: 900, fontSize: 24, color: '#c0392b'}}>SEMANA {k + 1}</div>
              <div style={{fontWeight: 800, fontSize: 30, lineHeight: 1.15}}>{s}</div>
            </div>
          );
        })}
      </div>
      {/* lluvia de monedas que entran al chanchito */}
      {Array.from({length: 20}, (_, k) => {
        const t = ((f * 0.03 + random(`m${k}`)) % 1);
        return <div key={k} style={{position: 'absolute', left: 380 + random(`mx${k}`) * 300, top: 650 + t * 330, width: 40, height: 40, borderRadius: 20, background: '#FFC857', border: `4px solid ${LINEA}`, opacity: t < 0.9 ? 1 : 0}} />;
      })}
      <div style={{position: 'absolute', left: 300, top: 840}}><Chanchito gordo={gordo} animo="feliz" f={f} size={420} /></div>
      <Gastado top={1180} />
    </AbsoluteFill>
  );
};
