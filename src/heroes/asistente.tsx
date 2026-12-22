import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "El asistente que todo dueño quiere:" (estructura @electrohogar.baq): montaje rápido x10 → freno en seco → "y te pregunta antes de mandar nada".
// Escenario: la ferretería de Rosa. Claudio hace 6 tareas a toda velocidad mientras Rosa toma mate.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

// ---------- Ferretería de fondo ----------
const Ferreteria: React.FC<{f: number; vel?: number}> = ({f, vel = 0}) => {
  const temb = vel * Math.sin(f * 2.3) * 3;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateX(${temb}px)`}}>
      <rect width="1080" height="1920" fill="#241a2e" />
      {[380, 640, 900].map((y, r) => (
        <g key={r}>
          <rect x="30" y={y} width="1020" height="22" fill="#7a4a2a" stroke={LINEA} strokeWidth={5} />
          {Array.from({length: 9}, (_, k) => {
            const x = 60 + k * 112;
            const t = (k + r) % 3;
            return t === 0 ? (
              <g key={k}><rect x={x} y={y - 110} width="78" height="110" rx="8" fill={['#5B8CFF', '#e53935', '#2ED47A'][r]} stroke={LINEA} strokeWidth={4} /><rect x={x} y={y - 84} width="78" height="34" fill="#f7f4ea" stroke={LINEA} strokeWidth={3} /><ellipse cx={x + 39} cy={y - 110} rx="39" ry="9" fill="#999" stroke={LINEA} strokeWidth={3} /></g>
            ) : t === 1 ? (
              <g key={k}><rect x={x + 30} y={y - 120} width="16" height="120" fill="#c58b4a" stroke={LINEA} strokeWidth={4} /><rect x={x + 6} y={y - 132} width="64" height="30" rx="6" fill="#8a8f99" stroke={LINEA} strokeWidth={4} /></g>
            ) : (
              <g key={k}><rect x={x} y={y - 70} width="88" height="70" fill="#d9a35a" stroke={LINEA} strokeWidth={4} /><path d={`M ${x} ${y - 70} l 44 18 l 44 -18`} stroke={LINEA} strokeWidth={3} fill="none" /></g>
            );
          })}
        </g>
      ))}
      <rect x="0" y="1300" width="1080" height="620" fill="#2e2238" />
      <rect x="0" y="1300" width="1080" height="16" fill={theme.color.acento} />
      <rect x="0" y="0" width="1080" height="1920" fill="#0b0712" opacity={0.45} />
    </svg>
  );
};

// ---------- Velocímetro x10 ----------
const Velocimetro: React.FC<{nivel: number; f: number}> = ({nivel, f}) => {
  const ang = interpolate(nivel, [0, 1], [-120, 120]) + Math.sin(f * 1.7) * 4 * nivel;
  return (
    <div style={{position: 'absolute', right: 50, top: 220, width: 230, height: 230, zIndex: 4}}>
      <svg viewBox="0 0 200 200" width={230} height={230}>
        <circle cx="100" cy="100" r="92" fill="#15111c" stroke={LINEA} strokeWidth={8} />
        <circle cx="100" cy="100" r="86" fill="none" stroke={theme.color.acento} strokeWidth={4} />
        {Array.from({length: 11}, (_, k) => {
          const a = ((-120 + k * 24 - 90) * Math.PI) / 180;
          return <line key={k} x1={100 + Math.cos(a) * 70} y1={100 + Math.sin(a) * 70} x2={100 + Math.cos(a) * 82} y2={100 + Math.sin(a) * 82} stroke={k > 7 ? '#ff4d4d' : 'white'} strokeWidth={4} />;
        })}
        <g transform={`rotate(${ang} 100 100)`}><path d="M 96 100 L 100 30 L 104 100 Z" fill="#ff4d4d" stroke={LINEA} strokeWidth={2} /></g>
        <circle cx="100" cy="100" r="12" fill={theme.color.acento} stroke={LINEA} strokeWidth={4} />
        <text x="100" y="150" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="38" fill={nivel > 0.8 ? '#ff4d4d' : 'white'}>x{Math.max(1, Math.round(nivel * 10))}</text>
      </svg>
    </div>
  );
};

// ---------- Claudio turbo con estela ----------
const ClaudioTurbo: React.FC<{f: number; x: number; y: number; size?: number}> = ({f, x, y, size = 260}) => (
  <>
    {[3, 2, 1].map((k) => (
      <div key={k} style={{position: 'absolute', left: x - k * 70, top: y + Math.sin((f - k * 2) / 2) * 12, opacity: 0.18 * (4 - k), filter: 'blur(2px)'}}><Robot size={size} pose="trabaja" emocion="enfocado" desfase={-k * 2} /></div>
    ))}
    {Array.from({length: 10}, (_, k) => (
      <div key={k} style={{position: 'absolute', left: x - 380 + ((f * 40 + k * 97) % 300), top: y + 30 + k * 22, width: 160 + random(`l${k}`) * 160, height: 5, borderRadius: 3, background: 'white', opacity: 0.35}} />
    ))}
    <div style={{position: 'absolute', left: x, top: y + Math.sin(f / 2) * 12}}><Robot size={size} pose="trabaja" emocion="enfocado" /></div>
  </>
);

// ---------- Visuales de cada tarea ----------
const VisualTarea: React.FC<{tarea: number; f: number; fps: number; acento: string}> = ({tarea, f, fps, acento}) => {
  const caja: React.CSSProperties = {position: 'absolute', left: 470, top: 560, width: 560, height: 560, borderRadius: 30, background: '#15111c', border: `6px solid ${acento}`, boxShadow: `0 0 50px ${acento}55, 10px 10px 0 ${LINEA}`, overflow: 'hidden', padding: 24};
  if (tarea === 0)
    return (
      <div style={caja}>
        {Array.from({length: 7}, (_, k) => {
          const s = pop(f, fps, k * 3, 260);
          const mia = k % 2 === 1;
          return (
            <div key={k} style={{display: 'flex', justifyContent: mia ? 'flex-end' : 'flex-start', marginBottom: 10, transform: `scale(${s})`}}>
              <div style={{background: mia ? '#1f5c3d' : '#2b2733', borderRadius: 18, padding: '8px 16px', fontSize: 26, fontWeight: 700, color: 'white', display: 'flex', gap: 8, alignItems: 'center'}}>
                {!mia && <Logo marca="whatsapp" size={30} />}
                {['¿Tenés tornillos de 6?', 'Sí, cajas de 100 ✓', '¿Abren el sábado?', 'De 9 a 13 ✓', '¿Hacen envíos?', 'Sí, por la zona ✓', '¡Gracias!'][k]}
              </div>
            </div>
          );
        })}
      </div>
    );
  if (tarea === 1)
    return (
      <div style={{...caja, display: 'grid', placeItems: 'center'}}>
        <div style={{width: 420, height: 420, borderRadius: 20, background: 'linear-gradient(135deg, #FF7A3D, #FFC857)', border: `5px solid ${LINEA}`, position: 'relative', transform: `rotate(${(1 - pop(f, fps, 0, 200)) * 90}deg) scale(${pop(f, fps, 0, 200)})`}}>
          <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontWeight: 900, fontSize: 54, color: LINEA, transform: `scale(${pop(f, fps, 8, 240)})`}}>SEMANA DE<br />PINTURA</div>
          <div style={{position: 'absolute', left: 60, bottom: 50, fontSize: 130, transform: `translateY(${(1 - pop(f, fps, 12, 220)) * 300}px)`}}>🎨</div>
          <div style={{position: 'absolute', right: 50, bottom: 60, fontSize: 110, transform: `translateY(${(1 - pop(f, fps, 16, 220)) * 300}px)`}}>🖌️</div>
        </div>
      </div>
    );
  if (tarea === 2)
    return (
      <div style={caja}>
        <div style={{...mono, fontWeight: 900, fontSize: 28, color: acento}}>PEDIDO AL PROVEEDOR</div>
        {['Tornillos de 6', 'Cinta aisladora', 'Látex blanco 20 L', 'Mechas de 8'].map((p, k) => {
          const s = pop(f, fps, 4 + k * 4, 240);
          return <div key={k} style={{marginTop: 16, display: 'flex', alignItems: 'center', gap: 16, background: '#f7f4ea', color: LINEA, border: `4px solid ${LINEA}`, borderRadius: 14, padding: '10px 16px', fontSize: 32, fontWeight: 800, transform: `translateY(${(1 - s) * -500}px)`}}>📦 {p}</div>;
        })}
      </div>
    );
  if (tarea === 3)
    return (
      <div style={caja}>
        {Array.from({length: 4}, (_, k) => {
          const s = pop(f, fps, k * 4, 220);
          return (
            <div key={k} style={{position: 'absolute', left: 50 + k * 26, top: 40 + k * 30, width: 380, height: 420, background: '#f7f4ea', border: `4px solid ${LINEA}`, borderRadius: 12, transform: `translateX(${(1 - s) * 700}px) rotate(${(k - 1.5) * 4}deg)`, padding: 20, color: LINEA}}>
              <div style={{fontWeight: 900, fontSize: 30}}>PRESUPUESTO</div>
              {[0, 1, 2, 3].map((j) => <div key={j} style={{height: 14, background: '#ccc', borderRadius: 6, marginTop: 18, width: `${90 - j * 15}%`}} />)}
              {k === 3 && <div style={{position: 'absolute', right: 20, bottom: 30, transform: `rotate(-12deg) scale(${pop(f, fps, 20, 260)})`, border: `6px solid ${theme.color.ok}`, color: theme.color.ok, fontWeight: 900, fontSize: 44, padding: '0 14px', borderRadius: 10}}>LISTO</div>}
            </div>
          );
        })}
      </div>
    );
  if (tarea === 4)
    return (
      <div style={caja}>
        {['Muy buena atención', 'Tenían de todo', 'Rápidos y amables'].map((r, k) => {
          const s = pop(f, fps, k * 5, 220);
          return (
            <div key={k} style={{marginBottom: 18, background: '#2b2733', borderRadius: 18, padding: '12px 18px', transform: `scale(${s})`}}>
              <div style={{fontSize: 32}}>{'⭐'.repeat(5)}</div>
              <div style={{fontSize: 28, fontWeight: 700}}>{r}</div>
              <div style={{fontSize: 24, color: theme.color.ok, opacity: f > k * 5 + 10 ? 1 : 0}}>↳ Respondida por Claude ✓</div>
            </div>
          );
        })}
      </div>
    );
  // 5: caja
  return (
    <div style={caja}>
      <div style={{...mono, fontWeight: 900, fontSize: 28, color: acento}}>CIERRE DE CAJA</div>
      <div style={{display: 'flex', gap: 30, alignItems: 'flex-end', height: 380, marginTop: 20, justifyContent: 'center'}}>
        {[0.6, 0.85, 0.5, 1].map((h, k) => {
          const n = Math.floor(entre(f, k * 3, k * 3 + 18) * h * 9);
          return (
            <div key={k} style={{display: 'flex', flexDirection: 'column-reverse', gap: 2}}>
              {Array.from({length: n}, (_, j) => <div key={j} style={{width: 90, height: 34, borderRadius: '50%', background: '#FFC857', border: `4px solid ${LINEA}`}} />)}
            </div>
          );
        })}
      </div>
      <div style={{textAlign: 'center', fontWeight: 900, fontSize: 44, color: theme.color.ok, transform: `scale(${pop(f, fps, 22, 240)})`}}>CUADRA ✓</div>
    </div>
  );
};

// ---------- 1. GOLPE ----------
export const AsistenteHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const x = interpolate(f, [0, 10, duracion], [-500, 380, 420], {...clamp, easing: (t) => 1 - (1 - t) ** 3});
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Ferreteria f={f} vel={f < 12 ? 1 : 0} />
      <div style={{position: 'absolute', left: 60, top: 1000}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="mate" size={340} /></div>
      <ClaudioTurbo f={f} x={x} y={700} size={300} />
      <Onda x={540} y={850} alFrame={10} color={acento} />
      <div style={{position: 'absolute', top: 210, left: 50, right: 50, textAlign: 'center', fontWeight: 900, fontSize: 74, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '18px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. MONTAJE x10 ----------
export const TurboTarea: React.FC<Base & {tarea: number; etiqueta: string}> = ({tarea, etiqueta, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nivel = Math.min(1, (tarea + entre(f, 0, duracion)) / 4.5);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Ferreteria f={f} vel={nivel} />
      <ClaudioTurbo f={f} x={170} y={700} size={260} />
      <VisualTarea tarea={tarea} f={f} fps={fps} acento={acento} />
      <Velocimetro nivel={nivel} f={f} />
      <div style={{position: 'absolute', left: 50, top: 240, ...mono, fontWeight: 900, fontSize: 34, background: '#000c', border: `4px solid ${acento}`, borderRadius: 14, padding: '6px 18px', zIndex: 4}}>TAREA {tarea + 1}/6</div>
      <div style={{position: 'absolute', left: 50, top: 320, fontWeight: 900, fontSize: 46, background: acento, color: '#140d08', border: `5px solid ${LINEA}`, borderRadius: 14, padding: '4px 18px', transform: `rotate(-3deg) scale(${pop(f, fps, 0, 260)})`, zIndex: 4}}>{etiqueta}</div>
      {/* Rosa tranquila en la esquina */}
      <div style={{position: 'absolute', left: 40, top: 960}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="mate" size={230} /></div>
    </AbsoluteFill>
  );
};

// ---------- 3. FRENO EN SECO: te pregunta antes de mandar ----------
export const FrenoPregunta: React.FC<Base & {pregunta: string; sello: string}> = ({pregunta, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const frena = entre(f, 0, 8);
  const toca = Math.round(duracion * 0.55);
  const tocado = f >= toca;
  const selloEn = toca + 8;
  const s = pop(f, fps, selloEn, 260);
  const dedo = entre(f, toca - 14, toca);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Ferreteria f={f} vel={1 - frena} />
      {/* marcas de frenada */}
      <svg width="1080" height="200" style={{position: 'absolute', left: 0, top: 1180, opacity: 0.6}}>
        <path d={`M 0 60 L ${frena * 520} 70 M 0 120 L ${frena * 500} 128`} stroke="#000" strokeWidth={16} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 60 + frena * 120, top: 720, transform: `rotate(${(1 - frena) * -14}deg)`}}><Robot size={240} pose="senala" emocion="feliz" mirarX={1} /></div>
      <div style={{position: 'absolute', left: 640, top: 760}}><Comerciante tipo="pro" pose={tocado ? 'festeja' : 'quieto'} cara={tocado ? 'feliz' : 'canchero'} objeto="mate" size={290} /></div>
      {/* celular con la pregunta */}
      <div style={{position: 'absolute', left: 200, top: 250, width: 680, borderRadius: 40, background: '#15111c', border: `8px solid ${LINEA}`, boxShadow: `0 0 0 4px ${acento}, 12px 12px 0 ${LINEA}`, padding: 30, transform: `scale(${pop(f, fps, 6, 200)})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <Robot size={70} pose="flota" emocion="normal" />
          <div style={{fontWeight: 800, fontSize: 30}}>Claude</div>
          <div style={{marginLeft: 'auto', ...mono, fontSize: 22, color: acento}}>esperando tu OK</div>
        </div>
        <div style={{marginTop: 18, background: '#2b2733', borderRadius: 22, padding: '16px 22px', fontSize: 38, fontWeight: 800, lineHeight: 1.15}}>{pregunta}</div>
        <div style={{display: 'flex', gap: 18, marginTop: 22}}>
          <div style={{flex: 1, textAlign: 'center', borderRadius: 18, padding: '14px 0', fontWeight: 900, fontSize: 36, background: tocado ? theme.color.ok : '#24402f', color: tocado ? '#06140c' : theme.color.ok, border: `4px solid ${theme.color.ok}`, transform: `scale(${tocado ? 1 + 0.1 * Math.max(0, 1 - (f - toca) / 6) : 1})`}}>Sí, mandala</div>
          <div style={{flex: 1, textAlign: 'center', borderRadius: 18, padding: '14px 0', fontWeight: 900, fontSize: 36, background: '#2b2733', border: '4px solid #666'}}>Cambiar</div>
        </div>
        {/* dedo de Rosa */}
        <div style={{position: 'absolute', left: 210, top: 300 + (1 - dedo) * 260, fontSize: 90, opacity: f > toca - 14 && f < toca + 10 ? 1 : 0}}>👆</div>
      </div>
      <Explosion x={380} y={620} alFrame={toca} color={theme.color.ok} cantidad={40} radio={420} semilla="ok" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-8deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 30px', fontWeight: 900, fontSize: 96}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};
