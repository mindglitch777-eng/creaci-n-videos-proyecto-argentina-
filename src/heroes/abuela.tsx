import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 12: "Mi abuela tiene 74 y vende tortas con Claude" (testimonio tierno + resultado).
// Nelly en su cocina de azulejos, horno encendido, torta de ricota humeante. Manda audios ("nene, poné que...")
// y Claude los convierte en posteo, cuaderno de pedidos y recordatorios del sábado.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROSA = '#ff9ec7';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Nelly: React.FC<{f: number; habla?: boolean; celular?: boolean; size?: number}> = ({f, habla = false, celular = false, size = 300}) => (
  <svg viewBox="0 0 260 320" width={size} height={size * (320 / 260)} style={{overflow: 'visible'}}>
    {/* delantal floreado */}
    <path d="M 36 320 Q 40 206 130 196 Q 220 206 224 320 Z" fill="#8bb4e8" stroke={LINEA} strokeWidth={6} />
    <path d="M 80 214 L 72 320 L 188 320 L 180 214 Z" fill="#fdfbf4" stroke={LINEA} strokeWidth={5} />
    {Array.from({length: 7}, (_, k) => <g key={k} transform={`translate(${92 + (k % 3) * 36} ${238 + Math.floor(k / 3) * 28})`}>{[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={Math.cos(p * 1.26) * 6} cy={Math.sin(p * 1.26) * 6} r={5} fill={k % 2 ? ROSA : '#ff7a3d'} />)}<circle r={3} fill={ORO} /></g>)}
    {/* pelo blanco con rodete */}
    <circle cx="130" cy="52" r="28" fill="#f0f0f4" stroke={LINEA} strokeWidth={5} />
    <path d="M 72 140 Q 62 70 130 64 Q 198 70 188 140 Z" fill="#f0f0f4" stroke={LINEA} strokeWidth={5} />
    <ellipse cx="130" cy="138" rx="52" ry="58" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
    <path d="M 80 112 Q 130 84 180 112 Q 130 98 80 120 Z" fill="#f0f0f4" />
    {/* anteojos grandes */}
    <circle cx="106" cy="134" r="20" fill="#ffffff66" stroke="#8b3a6a" strokeWidth={6} />
    <circle cx="154" cy="134" r="20" fill="#ffffff66" stroke="#8b3a6a" strokeWidth={6} />
    <path d="M 126 134 L 134 134" stroke="#8b3a6a" strokeWidth={5} />
    <path d="M 98 136 Q 106 128 114 136 M 146 136 Q 154 128 162 136" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
    <circle cx="92" cy="162" r="9" fill="#f0a0a0" opacity={0.7} /><circle cx="168" cy="162" r="9" fill="#f0a0a0" opacity={0.7} />
    <path d={habla ? `M 114 172 Q 130 ${178 + Math.abs(Math.sin(f / 2.5)) * 10} 146 172` : 'M 114 172 Q 130 184 146 172'} stroke={LINEA} strokeWidth={5} fill="#7a1e2c" />
    {/* collar de perlas */}
    <path d="M 96 200 Q 130 222 164 200" stroke="white" strokeWidth={8} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
    {celular && (
      <g transform={`translate(210 ${170 + Math.sin(f / 6) * 4})`}>
        <path d="M -10 60 L 0 10" stroke="#8bb4e8" strokeWidth={22} strokeLinecap="round" />
        <rect x="-20" y="-50" width="44" height="70" rx="8" fill="#222" stroke={LINEA} strokeWidth={4} />
        {habla && <circle cx="2" cy="-15" r={10 + Math.sin(f / 2) * 3} fill="#25D366" />}
      </g>
    )}
  </svg>
);

const Torta: React.FC<{f: number; size?: number}> = ({f, size = 220}) => (
  <svg viewBox="0 0 220 180" width={size} height={size * (180 / 220)} style={{overflow: 'visible'}}>
    {[0, 1, 2].map((k) => {
      const t = ((f + k * 14) % 42) / 42;
      return <path key={k} d={`M ${70 + k * 40} ${50 - t * 60} q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.7 * (1 - t)} />;
    })}
    <ellipse cx="110" cy="150" rx="104" ry="22" fill="#e0e0e8" stroke={LINEA} strokeWidth={5} />
    <path d="M 20 80 L 20 140 Q 110 170 200 140 L 200 80 Z" fill="#e8b46a" stroke={LINEA} strokeWidth={6} />
    <ellipse cx="110" cy="80" rx="90" ry="24" fill="#fff3c4" stroke={LINEA} strokeWidth={6} />
    {/* enrejado de masa */}
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${40 + k * 40} 62 L ${60 + k * 40} 98`} stroke="#d99a4a" strokeWidth={8} strokeLinecap="round" />)}
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${60 + k * 40} 62 L ${40 + k * 40} 98`} stroke="#d99a4a" strokeWidth={8} strokeLinecap="round" />)}
  </svg>
);

const Cocina: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#f6e7c8'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* azulejos */}
      {Array.from({length: 12}, (_, r) => Array.from({length: 10}, (_, c) => <rect key={`${r}-${c}`} x={c * 110} y={380 + r * 60} width={108} height={58} fill={(r + c) % 2 ? '#fdfbf4' : '#cfe6d8'} />))}
      {/* horno con brillo */}
      <rect x="760" y="760" width="300" height="300" rx="16" fill="#e8e0d0" stroke={LINEA} strokeWidth={7} />
      <rect x="790" y="830" width="240" height="160" rx="10" fill="#3a2010" stroke={LINEA} strokeWidth={5} />
      <rect x="800" y="840" width="220" height="140" rx="8" fill="#ff8a24" opacity={0.5 + Math.sin(f / 6) * 0.15} />
      {[0, 1, 2].map((k) => <circle key={k} cx={820 + k * 50} cy={795} r={12} fill="#9aa0a6" stroke={LINEA} strokeWidth={3} />)}
      {/* mesada */}
      <rect x="0" y="1060" width="1080" height="40" fill="#8b5a2b" stroke={LINEA} strokeWidth={6} />
      <rect x="0" y="1100" width="1080" height="820" fill="#c9944a" />
    </svg>
    {children}
  </AbsoluteFill>
);

const Onda: React.FC<{f: number; activo: boolean}> = ({f, activo}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 4, height: 60}}>
    {Array.from({length: 26}, (_, k) => <div key={k} style={{width: 7, borderRadius: 4, background: '#8fa3ad', height: activo ? 10 + Math.abs(Math.sin(f / 3 + k * 0.7)) * 44 : 10 + Math.abs(Math.sin(k * 0.9)) * 30}} />)}
  </div>
);

// ---------- 1. GOLPE ----------
export const AbuelaHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Cocina f={f}>
      <div style={{position: 'absolute', left: 60, top: 660}}><Nelly f={f} size={340} /></div>
      <div style={{position: 'absolute', left: 420, top: 900, transform: `scale(${pop(f, fps, 4, 200)})`}}><Torta f={f} size={300} /></div>
      <div style={{position: 'absolute', left: 520, top: 560, transform: `scale(${pop(f, fps, 10, 200)})`}}><Robot size={200} pose="saluda" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 360, top: 460, fontWeight: 900, fontSize: 120, color: ROSA, WebkitTextStroke: `5px ${LINEA}`, transform: `scale(${pop(f, fps, 16, 260)}) rotate(-10deg)`}}>74</div>
      <div style={{...caja, position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Cocina>
  );
};

// ---------- 2. EL AUDIO SE VUELVE POSTEO ----------
export const AudioPosteo: React.FC<Base & {audio: string; posteo: string}> = ({audio, posteo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const conv = Math.round(duracion * 0.45);
  const habla = f < conv;
  const ch = Array.from(posteo);
  return (
    <Cocina f={f}>
      <div style={{position: 'absolute', left: 40, top: 200, width: 640, background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 26, padding: 16, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, transformOrigin: '0 0'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Logo marca="whatsapp" size={36} /><div style={{fontWeight: 800, fontSize: 26, color: '#8fa3ad'}}>Nelly → Claude · audio 0:0{Math.min(9, Math.floor(f / 10))}</div></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#005c4b', borderRadius: 18, padding: '10px 16px', marginTop: 10}}><div style={{fontSize: 40}}>▶</div><Onda f={f} activo={habla} /></div>
        <div style={{fontStyle: 'italic', fontSize: 30, marginTop: 8, color: '#cfe'}}>“{audio}”</div>
      </div>
      {/* flecha mágica */}
      {f >= conv && <div style={{position: 'absolute', left: 300, top: 520, fontSize: 90, transform: `scale(${pop(f, fps, conv, 260)})`}}>✨⬇️</div>}
      {/* el posteo */}
      {f >= conv && (
        <div style={{position: 'absolute', left: 400, top: 560, width: 420, background: 'white', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 22, overflow: 'hidden', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, conv + 4, 200)}) rotate(2deg)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8, padding: 10}}><Logo marca="instagram" size={34} /><div style={{fontWeight: 900, fontSize: 24}}>lastortasdenelly</div></div>
          <div style={{height: 210, background: 'linear-gradient(160deg, #fff3c4, #ffd9a0)', display: 'grid', placeItems: 'center'}}><Torta f={f} size={240} /></div>
          <div style={{padding: 12, fontWeight: 800, fontSize: 24, lineHeight: 1.2, minHeight: 90}}>{ch.slice(0, Math.floor(entre(f, conv + 6, Math.round(duracion * 0.9)) * ch.length)).join('')}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 30, top: 720}}><Nelly f={f} habla={habla} celular size={320} /></div>
      <div style={{position: 'absolute', left: 840, top: 420}}><Robot size={180} pose={habla ? 'flota' : 'trabaja'} emocion={habla ? 'normal' : 'enfocado'} /></div>
      <Explosion x={600} y={760} alFrame={conv + 4} color={acento} cantidad={30} radio={340} semilla="ap" />
    </Cocina>
  );
};

// ---------- 3. EL CUADERNO DE PEDIDOS ----------
export const CuadernoPedidos: React.FC<Base & {pedidos: string[]; titulo: string}> = ({pedidos, titulo, acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Cocina f={f}>
      <div style={{...caja, position: 'absolute', left: 40, right: 40, top: 190, border: `6px solid ${acento}`, padding: '10px 20px', fontWeight: 900, fontSize: 46, lineHeight: 1.05}}>{titulo}</div>
      <div style={{position: 'absolute', left: 80, top: 340, width: 620, minHeight: 600, background: '#fdfbf4', border: `7px solid ${LINEA}`, borderRadius: 12, padding: '24px 24px 24px 70px', boxShadow: `12px 12px 0 ${LINEA}`, backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 58px, #a8c8e8 58px 61px)', transform: `rotate(-2deg) scale(${pop(f, fps, 2, 200)})`}}>
        <div style={{position: 'absolute', left: 50, top: 0, bottom: 0, width: 4, background: '#ff8a8a'}} />
        {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{position: 'absolute', left: -18, top: 40 + k * 96, width: 30, height: 30, borderRadius: '50%', background: '#c9c2b0', border: `4px solid ${LINEA}`}} />)}
        <div style={{fontFamily: 'Comic Sans MS, ' + theme.fuente, fontWeight: 900, fontSize: 40, color: '#2a4a8a', lineHeight: '61px'}}>Pedidos del sábado</div>
        {pedidos.map((p, k) => {
          const v = entre(f, 10 + k * 10, 18 + k * 10);
          return <div key={k} style={{fontFamily: 'Comic Sans MS, ' + theme.fuente, fontWeight: 800, fontSize: 34, color: LINEA, lineHeight: '61px', opacity: v, transform: `translateX(${(1 - v) * 40}px)`, whiteSpace: 'nowrap'}}>{k + 1}. {p}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: 760, top: 420}}><Robot size={200} pose="trabaja" emocion="enfocado" /></div>
      <div style={{position: 'absolute', left: 740, top: 840}}><Nelly f={f} size={260} /></div>
    </Cocina>
  );
};

// ---------- 4. RECORDATORIOS DEL SÁBADO ----------
export const RecordatorioSabado: React.FC<Base & {mensaje: string; nombres: string[]}> = ({mensaje, nombres, acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Cocina f={f}>
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 44, color: LINEA, background: ORO, padding: '6px 18px', borderRadius: 14, border: `5px solid ${LINEA}`}}>SÁBADO 9:00</div>
      <div style={{position: 'absolute', left: 440, top: 330}}><Robot size={200} pose="senala" emocion="feliz" /></div>
      {nombres.map((n, k) => {
        const t = entre(f, 8 + k * 10, 30 + k * 10);
        const x = interpolate(t, [0, 1], [540, [40, 560, 60, 580][k % 4]]);
        const y = interpolate(t, [0, 1], [480, 560 + Math.floor(k / 2) * 190]);
        return (
          <div key={k} style={{position: 'absolute', left: x, top: y, width: 460, background: '#0b141a', border: `5px solid ${LINEA}`, borderRadius: 20, padding: 12, transform: `scale(${t})`, opacity: t}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 8}}><Logo marca="whatsapp" size={30} /><div style={{fontWeight: 900, fontSize: 24}}>Para {n}</div></div>
            <div style={{background: '#005c4b', borderRadius: 14, padding: '8px 12px', marginTop: 6, fontWeight: 700, fontSize: 24}}>{mensaje.replace('{n}', n)}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 40, top: 960, transform: `translateY(${-Math.abs(Math.sin(f / 6)) * 10}px)`}}><Torta f={f} size={240} /></div>
      <div style={{position: 'absolute', left: 760, top: 900}}><Nelly f={f} size={220} /></div>
      <Explosion x={540} y={520} alFrame={10} color={acento} cantidad={20} radio={300} semilla="rs" />
    </Cocina>
  );
};

// ---------- 5. FINAL ----------
export const AbuelaFinal: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.5);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Cocina f={f}>
      <div style={{position: 'absolute', left: 80, top: 600, transform: `rotate(${Math.sin(f / 8) * 3}deg)`}}><Nelly f={f} size={380} /></div>
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 520 + k * 150, top: 920 - k * 20, transform: `translateY(${-Math.abs(Math.sin((f + k * 6) / 6)) * 20}px)`}}><Torta f={f + k * 9} size={170} /></div>)}
      <div style={{position: 'absolute', left: 620, top: 520}}><Robot size={220} pose="festeja" emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ROSA}`, color: ROSA, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={700} alFrame={selloEn} color={acento} cantidad={50} radio={520} semilla="af" />
    </Cocina>
  );
};
