import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "¿Claude se te queda corto? Hacé esto antes de pagar más" (estructura @hectorrubio777): sketch del dueño desesperado
// y Claudio que le muestra 4 trucos; cada truco recarga una batería gigante. Escenario: el taller mecánico de Tito.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

export const Tito: React.FC<{gesto?: 'desesperado' | 'atento' | 'feliz'; habla?: boolean; f: number; size?: number}> = ({gesto = 'atento', habla, f, size = 300}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.2)) * 10 : 3;
  const tiembla = gesto === 'desesperado' ? Math.sin(f * 1.9) * 2.5 : 0;
  return (
    <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
      <g transform={`translate(${tiembla} ${Math.sin(f / 11) * 2})`}>
        {/* mameluco azul con tiradores */}
        <path d="M 28 260 Q 32 176 110 166 Q 188 176 192 260 Z" fill="#2f5fb0" stroke={LINEA} strokeWidth={6} />
        <rect x="70" y="196" width="80" height="64" rx="8" fill="#3b73cc" stroke={LINEA} strokeWidth={5} />
        <circle cx="78" cy="204" r="6" fill="#FFC857" stroke={LINEA} strokeWidth={3} />
        <circle cx="142" cy="204" r="6" fill="#FFC857" stroke={LINEA} strokeWidth={3} />
        <path d="M 96 214 l 28 0" stroke="#f4a261" strokeWidth={6} />
        {/* manchas de grasa */}
        <circle cx="168" cy="236" r="9" fill="#1a1a22" opacity={0.6} />
        <circle cx="52" cy="226" r="6" fill="#1a1a22" opacity={0.6} />
        {/* cara */}
        <ellipse cx="110" cy="116" rx="54" ry="58" fill="#d9a07a" stroke={LINEA} strokeWidth={6} />
        <ellipse cx="56" cy="120" rx="10" ry="16" fill="#d9a07a" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="164" cy="120" rx="10" ry="16" fill="#d9a07a" stroke={LINEA} strokeWidth={5} />
        {/* gorra roja */}
        <path d="M 54 92 Q 56 40 110 40 Q 164 40 166 92 Z" fill="#e53935" stroke={LINEA} strokeWidth={6} />
        <path d="M 110 86 L 190 92 Q 196 100 186 104 L 110 98 Z" fill="#c62828" stroke={LINEA} strokeWidth={5} />
        <circle cx="110" cy="40" r="7" fill="#c62828" stroke={LINEA} strokeWidth={4} />
        {/* ojos */}
        {gesto === 'feliz' ? (
          <path d="M 80 116 Q 88 106 96 116 M 124 116 Q 132 106 140 116" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : gesto === 'desesperado' ? (
          <>
            <circle cx="88" cy="114" r="11" fill="white" stroke={LINEA} strokeWidth={4} />
            <circle cx="132" cy="114" r="11" fill="white" stroke={LINEA} strokeWidth={4} />
            <circle cx="88" cy="116" r="4" fill={LINEA} />
            <circle cx="132" cy="116" r="4" fill={LINEA} />
            <path d={`M 80 126 q 2 ${10 + (f % 12)} -4 ${18 + (f % 12)}`} stroke="#8fd0ff" strokeWidth={5} fill="none" />
          </>
        ) : (
          <>
            <circle cx="88" cy="116" r="6" fill={LINEA} />
            <circle cx="132" cy="116" r="6" fill={LINEA} />
          </>
        )}
        <path d={gesto === 'desesperado' ? 'M 74 98 L 98 104 M 146 98 L 122 104' : 'M 76 100 Q 88 94 100 100 M 120 100 Q 132 94 144 100'} stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* bigote */}
        <path d="M 78 142 Q 94 128 110 138 Q 126 128 142 142 Q 126 148 110 142 Q 94 148 78 142 Z" fill="#3a2418" stroke={LINEA} strokeWidth={4} />
        <ellipse cx="110" cy="156" rx={gesto === 'desesperado' ? 14 : 10} ry={gesto === 'feliz' && !habla ? 6 : boca} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} />
        <path d="M 60 150 Q 72 162 70 172" stroke="#1a1a22" strokeWidth={4} opacity={0.5} fill="none" />
      </g>
    </svg>
  );
};

// batería gigante con cara
const Bateria: React.FC<{nivel: number; f: number; x: number; y: number; alto?: number}> = ({nivel, f, x, y, alto = 520}) => {
  const color = nivel < 0.25 ? '#ff3b3b' : nivel < 0.6 ? '#FFC857' : '#2ED47A';
  const ancho = alto * 0.5;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: ancho, height: alto}}>
      <div style={{position: 'absolute', left: ancho * 0.3, top: 0, width: ancho * 0.4, height: alto * 0.07, background: '#9aa', border: `6px solid ${LINEA}`, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 0, top: alto * 0.06, width: ancho, height: alto * 0.94, background: '#1b1a22', border: `8px solid ${LINEA}`, borderRadius: 30, overflow: 'hidden', boxShadow: `8px 8px 0 ${LINEA}`}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${nivel * 100}%`, background: `linear-gradient(180deg, ${color}, ${color}aa)`, boxShadow: `0 0 40px ${color}`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -10, height: 20, borderRadius: '50%', background: `${color}`, filter: 'brightness(1.3)', transform: `translateX(${Math.sin(f / 5) * 8}px)`}} />
        </div>
        {/* cara */}
        <svg viewBox="0 0 100 60" width={ancho * 0.8} style={{position: 'absolute', left: ancho * 0.1, top: alto * 0.3}}>
          {nivel < 0.25 ? (
            <>
              <path d="M 22 20 l 14 10 M 36 20 l -14 10 M 64 20 l 14 10 M 78 20 l -14 10" stroke="white" strokeWidth={5} strokeLinecap="round" />
              <path d="M 34 50 Q 50 38 66 50" stroke="white" strokeWidth={5} fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M 22 28 Q 30 16 38 28 M 62 28 Q 70 16 78 28" stroke={nivel >= 0.6 ? LINEA : 'white'} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M 32 40 Q 50 58 68 40" stroke={nivel >= 0.6 ? LINEA : 'white'} strokeWidth={6} fill="none" strokeLinecap="round" />
            </>
          )}
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', ...mono, fontWeight: 900, fontSize: alto * 0.09, color: nivel >= 0.6 ? LINEA : 'white'}}>{Math.round(nivel * 100)}%</div>
      </div>
    </div>
  );
};

// ---------- 1. GOLPE: "límite alcanzado" y Tito de rodillas ----------
export const LimiteGolpe: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nivel = interpolate(f, [0, 20], [0.35, 0.02], clamp);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#16121c'}}>
      {/* lluvia dramática */}
      {Array.from({length: 50}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`x${k}`) * 1080, top: ((f * 40 + random(`y${k}`) * 1920) % 1920), width: 3, height: 50, background: '#8fd0ff', opacity: 0.35, transform: 'rotate(12deg)'}} />)}
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, background: '#2b0f12', border: `6px solid #ff3b3b`, borderRadius: 22, padding: '16px 22px', boxShadow: `0 0 40px #ff3b3b66`, transform: `scale(${pop(f, fps, 14, 240)}) rotate(-2deg)`, zIndex: 3}}>
        <div style={{...mono, fontWeight: 900, fontSize: 30, color: '#ff3b3b'}}>⚠ LÍMITE DE USO ALCANZADO</div>
        <div style={{fontWeight: 700, fontSize: 28, color: '#f2d0d0'}}>Volvé a intentar más tarde…</div>
      </div>
      <Bateria nivel={nivel} f={f} x={660} y={720} alto={460} />
      <div style={{position: 'absolute', left: 40, top: 760}}><Tito gesto="desesperado" habla f={f} size={420} /></div>
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 60, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. TRUCOS: cada uno con su metáfora exagerada, la batería sube ----------
const Truco0: React.FC<{f: number; fps: number}> = ({f, fps}) => (
  // Proyecto: la lista de precios se guarda UNA vez en una carpeta gigante
  <>
    <div style={{position: 'absolute', left: 120, top: 560, width: 460, height: 380}}>
      <svg viewBox="0 0 460 380" width={460} height={380}>
        <path d="M 10 60 L 170 60 L 200 30 L 450 30 L 450 370 L 10 370 Z" fill="#FFC857" stroke={LINEA} strokeWidth={8} strokeLinejoin="round" />
        <path d="M 10 110 L 450 110 L 450 370 L 10 370 Z" fill="#ffd978" stroke={LINEA} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 30, right: 30, top: 160, textAlign: 'center', fontWeight: 900, fontSize: 44, color: LINEA}}>PROYECTO<br />TALLER EL TUERCA</div>
    </div>
    {['Lista de precios', 'Horarios', 'Servicios'].map((d, k) => {
      const t = entre(f, 6 + k * 6, 18 + k * 6);
      return <div key={k} style={{position: 'absolute', left: 620 - t * 330, top: 520 + k * 20 + Math.sin(t * Math.PI) * -160 + t * 120, transform: `rotate(${(1 - t) * 30}deg) scale(${1 - t * 0.4})`, background: '#fdfbf4', border: `4px solid ${LINEA}`, borderRadius: 8, padding: '8px 14px', fontWeight: 800, fontSize: 28, color: LINEA, opacity: t < 1 ? 1 : 0}}>📄 {d}</div>;
    })}
    <div style={{position: 'absolute', left: 140, top: 960, fontWeight: 900, fontSize: 38, transform: `scale(${pop(f, fps, 24, 240)})`}}>Se carga <span style={{color: '#2ED47A'}}>una sola vez</span></div>
  </>
);
const Truco1: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const corte = 18;
  return (
    // chat larguísimo que se corta con una tijera gigante
    <>
      <div style={{position: 'absolute', left: 140, top: 520, width: 360, height: f < corte ? 1400 : 300, background: '#fdfbf4', border: `5px solid ${LINEA}`, borderRadius: 10, overflow: 'hidden', transform: f >= corte ? `translateX(${-entre(f, corte, corte + 12) * 700}px) rotate(${-entre(f, corte, corte + 12) * 30}deg)` : 'none'}}>
        {Array.from({length: 40}, (_, k) => <div key={k} style={{height: 14, margin: '14px 20px', width: `${50 + random(`l${k}`) * 45}%`, background: k % 3 ? '#cfc8b8' : '#f4a261', borderRadius: 6, transform: `translateY(${-f * 10}px)`}} />)}
      </div>
      {f >= corte && (
        <div style={{position: 'absolute', left: 140, top: 520, width: 360, height: 220, background: '#fdfbf4', border: `5px solid ${LINEA}`, borderRadius: 10, transform: `scale(${pop(f, fps, corte + 6, 220)})`, padding: 20, color: LINEA, fontWeight: 900, fontSize: 34}}>✨ Chat nuevo<div style={{height: 14, marginTop: 20, width: '70%', background: '#f4a261', borderRadius: 6}} /></div>
      )}
      <div style={{position: 'absolute', left: 380, top: 640, fontSize: 150, transform: `rotate(${f < corte ? Math.sin(f / 2) * 20 : -30}deg)`}}>✂️</div>
    </>
  );
};
const Truco2: React.FC<{f: number; fps: number}> = ({f, fps}) => (
  // 5 viajes del cadete vs 1 caja con todo
  <>
    <div style={{position: 'absolute', left: 80, top: 540, ...mono, fontWeight: 900, fontSize: 28, color: '#ff8a8a'}}>ANTES: 5 MENSAJES</div>
    {Array.from({length: 5}, (_, k) => {
      const t = ((f * 0.06 + k * 0.2) % 1);
      return <div key={k} style={{position: 'absolute', left: 80 + t * 520, top: 590 + k * 60, fontSize: 64, opacity: f < 22 ? 1 : 0.15}}>✉️</div>;
    })}
    <div style={{position: 'absolute', left: 80, top: 900, ...mono, fontWeight: 900, fontSize: 28, color: '#2ED47A', opacity: f >= 22 ? 1 : 0}}>AHORA: 1 MENSAJE CON TODO</div>
    <div style={{position: 'absolute', left: 80 + entre(f, 24, 40) * 120, top: 950, transform: `scale(${pop(f, fps, 22, 220)})`, background: '#c58b4a', border: `6px solid ${LINEA}`, borderRadius: 12, padding: '18px 26px', fontWeight: 900, fontSize: 44, color: LINEA}}>📦 5 preguntas juntas</div>
  </>
);
const Truco3: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const borra = entre(f, 8, 22);
  return (
    // editar el mensaje con una goma gigante en vez de mandar "no, me equivoqué"
    <>
      <div style={{position: 'absolute', left: 120, top: 560, width: 520, background: '#3a3548', border: `5px solid ${LINEA}`, borderRadius: 22, padding: '16px 22px', fontWeight: 700, fontSize: 34, color: 'white'}}>
        <span style={{color: borra > 0.5 ? '#FFC857' : 'white'}}>{borra > 0.5 ? 'Presupuesto de frenos para un Gol Trend 2015 ✓' : 'Presupuesto de frenos para un Gol'}</span>
      </div>
      <div style={{position: 'absolute', left: 140 + borra * 380, top: 500, fontSize: 110, transform: `rotate(${-30 + Math.sin(f / 2) * 15}deg)`}}>✏️</div>
      <div style={{position: 'absolute', left: 120, top: 760, width: 520, background: '#2b0f12', border: '4px dashed #ff3b3b', borderRadius: 22, padding: '12px 20px', fontWeight: 700, fontSize: 30, color: '#ff8a8a', textDecoration: 'line-through', opacity: pop(f, fps, 18, 220)}}>"No, me equivoqué, era un Gol Trend…"</div>
    </>
  );
};

export const TrucoBateria: React.FC<Base & {n: number; titulo: string}> = ({n, titulo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nivel = interpolate(f, [duracion * 0.4, duracion * 0.8], [0.04 + n * 0.24, 0.04 + (n + 1) * 0.24], {...clamp, easing: (t) => 1 - (1 - t) ** 3});
  const sube = Math.round(duracion * 0.4);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #242033, #0b0910 75%)'}}>
      <div style={{position: 'absolute', left: 60, top: 230, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${pop(f, fps, 0, 220)})`, transformOrigin: 'left center'}}>
        <div style={{width: 100, height: 100, borderRadius: 24, background: acento, color: '#140d08', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 64, border: `5px solid ${LINEA}`, boxShadow: `6px 6px 0 ${LINEA}`, transform: 'rotate(-6deg)'}}>{n + 1}</div>
        <div style={{fontWeight: 900, fontSize: 56, lineHeight: 1.05, maxWidth: 820}}>{titulo}</div>
      </div>
      {n === 0 && <Truco0 f={f} fps={fps} />}
      {n === 1 && <Truco1 f={f} fps={fps} />}
      {n === 2 && <Truco2 f={f} fps={fps} />}
      {n === 3 && <Truco3 f={f} fps={fps} />}
      <Bateria nivel={nivel} f={f} x={760} y={430} alto={420} />
      {/* rayo de carga */}
      {f >= sube && f < sube + 14 && <div style={{position: 'absolute', left: 850, top: 330, fontSize: 110, transform: `scale(${pop(f, fps, sube, 260)})`}}>⚡</div>}
      <div style={{position: 'absolute', left: 740, top: 900}}><Robot size={230} pose={f >= sube ? 'festeja' : 'senala'} emocion="feliz" mirarX={-1} /></div>
    </AbsoluteFill>
  );
};

// ---------- 3. TITO FELIZ con la batería llena ----------
export const BateriaLlena: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.4);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 50%, #1e3a2a, #0b0910 75%)'}}>
      {Array.from({length: 16}, (_, k) => <div key={k} style={{position: 'absolute', left: 760, top: 700, width: 900, height: 22, transformOrigin: '0 50%', transform: `rotate(${k * 22.5 + f}deg)`, background: 'linear-gradient(90deg, #2ED47A88, transparent)'}} />)}
      <Bateria nivel={0.99} f={f} x={640} y={420} alto={560} />
      <div style={{position: 'absolute', left: 40, top: 640 - (f >= selloEn ? Math.abs(Math.sin((f - selloEn) / 4)) * 40 : 0)}}><Tito gesto="feliz" f={f} size={400} /></div>
      <div style={{position: 'absolute', left: 340, top: 520}}><Robot size={200} pose="festeja" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${theme.color.ok}`, color: theme.color.ok, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 66, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={760} y={700} alFrame={selloEn} color={theme.color.ok} cantidad={60} radio={600} semilla="llena" />
    </AbsoluteFill>
  );
};
