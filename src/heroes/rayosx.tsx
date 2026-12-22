import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "¿Qué pasa si le preguntás a Claude por qué tu negocio no vende?" (estructura @santiagopedrozae):
// primero el resultado (3 fallas en rojo sobre el local), después el diagnóstico paso a paso. Claudio = médico con rayos X.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ROJO = '#ff3b3b';
const AZ = '#7fe7ff';

// Zapatería dibujada; rx = vista de rayos X (líneas cian sobre azul)
const Zapateria: React.FC<{f: number; rx?: boolean}> = ({f, rx}) => {
  const c = (normal: string) => (rx ? 'none' : normal);
  const st = rx ? AZ : LINEA;
  const sw = rx ? 3 : 6;
  return (
    <svg viewBox="0 0 900 700" width={900} height={700}>
      <rect width="900" height="700" fill={rx ? '#06223a' : '#8fd0ff'} />
      {rx && Array.from({length: 18}, (_, k) => <line key={k} x1={k * 50} y1={0} x2={k * 50} y2={700} stroke={AZ} strokeWidth={1} opacity={0.15} />)}
      <rect x="40" y="120" width="820" height="540" fill={c('#f2e6d0')} stroke={st} strokeWidth={sw} />
      <rect x="40" y="90" width="820" height="60" fill={c('#7b3fa0')} stroke={st} strokeWidth={sw} />
      {/* toldo */}
      {Array.from({length: 10}, (_, k) => <path key={k} d={`M ${40 + k * 82} 150 h 82 v 40 q -41 30 -82 0 Z`} fill={rx ? 'none' : k % 2 ? '#ffffff' : '#C86BFA'} stroke={st} strokeWidth={sw - 2} />)}
      <text x="450" y="133" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="42" fill={rx ? AZ : 'white'}>ZAPATERÍA PASOS</text>
      {/* vidriera */}
      <rect x="80" y="240" width="460" height="300" fill={rx ? 'none' : '#cfeeff'} stroke={st} strokeWidth={sw} />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x={100 + k * 145} y={440} width={120} height={14} fill={c('#7a4a2a')} stroke={st} strokeWidth={sw - 3} />
          <path d={`M ${110 + k * 145} 440 q 0 -40 30 -40 l 20 0 q 10 20 50 26 q 14 4 12 14 Z`} fill={rx ? 'none' : ['#e53935', '#3a3a3a', '#FFC857'][k]} stroke={st} strokeWidth={sw - 2} />
        </g>
      ))}
      {/* puerta */}
      <rect x="600" y="260" width="200" height="400" fill={c('#5b3a22')} stroke={st} strokeWidth={sw} />
      <rect x="625" y="290" width="150" height="180" fill={c('#cfeeff')} stroke={st} strokeWidth={sw - 2} />
      <circle cx="780" cy="480" r="8" fill={rx ? AZ : '#FFC857'} />
      {/* cartel celular en la puerta */}
      <rect x="640" y="500" width="120" height="60" rx="8" fill={c('white')} stroke={st} strokeWidth={sw - 3} />
      <text x="700" y="537" textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize="20" fill={rx ? AZ : LINEA}>WhatsApp</text>
      <rect x="0" y="660" width="900" height="40" fill={c('#6a6a74')} stroke={st} strokeWidth={sw - 3} />
    </svg>
  );
};

// marcas de falla (coordenadas dentro del local de 900x700)
export const FALLAS = [
  {x: 310, y: 380, texto: 'Vidriera sin precios'},
  {x: 700, y: 530, texto: 'WhatsApp: tarda 6 h'},
  {x: 450, y: 110, texto: 'Instagram: 40 días quieto'},
];

const Marca: React.FC<{x: number; y: number; s: number; texto: string; n: number; f: number}> = ({x, y, s, texto, n, f}) => (
  <>
    <div style={{position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 50, border: `8px solid ${ROJO}`, transform: `scale(${s * (1 + Math.sin(f / 4) * 0.08)})`, boxShadow: `0 0 30px ${ROJO}`}} />
    <div style={{position: 'absolute', left: x > 600 ? x - 330 : x - 140, top: y + 56, width: 280, textAlign: x > 600 ? 'left' : 'center', transform: `scale(${s})`}}>
      <span style={{background: ROJO, color: 'white', border: `4px solid ${LINEA}`, borderRadius: 12, padding: '2px 10px', fontWeight: 900, fontSize: 28, whiteSpace: 'nowrap'}}>{n}. {texto}</span>
    </div>
  </>
);

// Claudio con espejo de médico y estetoscopio
const ClaudioDoctor: React.FC<{size?: number; pose?: 'senala' | 'flota' | 'festeja'; f: number}> = ({size = 260, pose = 'senala', f}) => (
  <div style={{position: 'relative', width: size, height: size}}>
    <Robot size={size} pose={pose} emocion="enfocado" />
    <svg viewBox="0 0 300 300" width={size} height={size} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <path d="M 90 50 Q 150 20 210 50" stroke="#ddd" strokeWidth={8} fill="none" />
      <circle cx="150" cy="38" r="22" fill="#e8f6ff" stroke={LINEA} strokeWidth={5} />
      <circle cx="150" cy="38" r="9" fill="#9fd0ff" />
      <path d="M 105 175 Q 110 240 150 240 Q 190 240 195 175" stroke="#555" strokeWidth={7} fill="none" />
      <circle cx="150" cy="248" r="14" fill="#c9c9c9" stroke={LINEA} strokeWidth={4} />
    </svg>
  </div>
);

// ---------- 1. GOLPE: el escáner pasa y aparecen las 3 fallas ----------
export const RayosX: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const barrido = entre(f, 4, duracion * 0.55, 0, 1);
  const bx = barrido * 900;
  const ox = 90;
  const oy = 520;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: ox, top: oy, width: 900, height: 700, borderRadius: 20, overflow: 'hidden', border: `6px solid ${LINEA}`, boxShadow: `10px 10px 0 ${LINEA}`}}>
        <Zapateria f={f} />
        <div style={{position: 'absolute', left: 0, top: 0, width: bx, height: 700, overflow: 'hidden'}}><Zapateria f={f} rx /></div>
        <div style={{position: 'absolute', left: bx - 6, top: 0, width: 12, height: 700, background: AZ, boxShadow: `0 0 40px 10px ${AZ}`, opacity: barrido > 0 && barrido < 1 ? 1 : 0}} />
        {FALLAS.map((m, k) => (bx > m.x ? <Marca key={k} x={m.x} y={m.y} s={pop(f, fps, 4 + (m.x / 900) * duracion * 0.55, 240)} texto={m.texto} n={k + 1} f={f} /> : null))}
      </div>
      <div style={{position: 'absolute', left: 30, top: 1060}}><ClaudioDoctor f={f} size={220} /></div>
      <div style={{position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. CADA FALLA: zoom con la "placa" y el arreglo ----------
export const FallaZoom: React.FC<Base & {n: number; diagnostico: string; arreglo: string}> = ({n, diagnostico, arreglo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = FALLAS[n];
  const zoom = 2.2;
  const arregla = Math.round(duracion * 0.5);
  const ok = f >= arregla;
  const s = pop(f, fps, arregla, 240);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* negatoscopio */}
      <div style={{position: 'absolute', left: 60, top: 230, width: 960, height: 640, borderRadius: 26, background: '#dfefff', border: `8px solid ${LINEA}`, boxShadow: `0 0 60px ${AZ}55, 10px 10px 0 ${LINEA}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 480 - m.x * zoom, top: 320 - m.y * zoom, transform: `scale(${zoom})`, transformOrigin: '0 0', filter: ok ? 'none' : 'none'}}>
          <Zapateria f={f} rx={!ok} />
        </div>
        {!ok && <div style={{position: 'absolute', left: 480 - 90, top: 320 - 90, width: 180, height: 180, borderRadius: 90, border: `10px solid ${ROJO}`, boxShadow: `0 0 40px ${ROJO}`, transform: `scale(${1 + Math.sin(f / 4) * 0.08})`}} />}
        {ok && <div style={{position: 'absolute', left: 480 - 90, top: 320 - 90, width: 180, height: 180, borderRadius: 90, border: `10px solid ${theme.color.ok}`, boxShadow: `0 0 40px ${theme.color.ok}`, transform: `scale(${s})`}} />}
        {ok && n === 0 && [-300, 0, 300].map((dx, k) => <div key={k} style={{position: 'absolute', left: 430 + dx, top: 120, transform: `rotate(${Math.sin(f / 5 + k) * 10}deg) scale(${pop(f, fps, arregla + 4 + k * 3, 240)})`, transformOrigin: '50% 0', background: '#FFC857', border: `5px solid ${LINEA}`, borderRadius: 12, padding: '6px 16px', fontWeight: 900, fontSize: 40, color: LINEA}}>{['¡NUEVO!', '2x1', 'OFERTA'][k]}</div>)}
        {ok && n === 1 && <div style={{position: 'absolute', left: 260, top: 470, display: 'flex', alignItems: 'center', gap: 10, background: '#005c4b', border: `5px solid ${LINEA}`, borderRadius: 20, padding: '10px 20px', fontWeight: 900, fontSize: 38, color: 'white', transform: `scale(${pop(f, fps, arregla + 4, 240)})`}}><Logo marca="whatsapp" size={44} />Respondido al toque ✓✓</div>}
        {ok && n === 2 && <div style={{position: 'absolute', left: 250, top: 420, display: 'flex', gap: 10, transform: `scale(${pop(f, fps, arregla + 4, 240)})`}}><Logo marca="instagram" size={90} />{[0, 1, 2, 3].map((k) => <div key={k} style={{width: 90, height: 90, borderRadius: 12, border: `4px solid ${LINEA}`, background: ['#C86BFA', '#FF7A3D', '#FFC857', '#5B8CFF'][k], display: 'grid', placeItems: 'center', fontSize: 44, transform: `scale(${pop(f, fps, arregla + 8 + k * 3, 260)})`}}>👟</div>)}</div>}
        <div style={{position: 'absolute', left: 20, top: 16, ...mono, fontWeight: 900, fontSize: 28, color: ok ? '#0a5a2a' : '#a01010', background: '#ffffffcc', borderRadius: 10, padding: '2px 12px'}}>PLACA {n + 1}/3 · {ok ? 'ARREGLADO' : 'FALLA'}</div>
      </div>
      <Explosion x={540} y={550} alFrame={arregla} color={theme.color.ok} cantidad={40} radio={420} semilla={`fx${n}`} />
      {/* diagnóstico y arreglo */}
      <div style={{position: 'absolute', left: 280, right: 50, top: 900, display: 'flex', flexDirection: 'column', gap: 12}}>
        <div style={{background: '#2b0f12', border: `5px solid ${ROJO}`, borderRadius: 18, padding: '10px 18px', fontWeight: 800, fontSize: 32, transform: `scale(${pop(f, fps, 4, 220)})`, transformOrigin: 'left center'}}>❌ {diagnostico}</div>
        <div style={{background: '#0d2a1a', border: `5px solid ${theme.color.ok}`, borderRadius: 18, padding: '10px 18px', fontWeight: 800, fontSize: 32, transform: `scale(${s})`, transformOrigin: 'left center', opacity: ok ? 1 : 0}}>✅ {arreglo}</div>
      </div>
      <div style={{position: 'absolute', left: 20, top: 880}}><ClaudioDoctor f={f} size={240} pose={ok ? 'festeja' : 'senala'} /></div>
    </AbsoluteFill>
  );
};

// ---------- 3. RECETA: el Diagnóstico del Kit, con sello de ALTA ----------
export const RecetaKit: React.FC<Base & {lineas: string[]; sello: string}> = ({lineas, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.6);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 140, top: 240, width: 800, height: 700, background: '#fdfbf4', border: `8px solid ${LINEA}`, borderRadius: 18, boxShadow: `14px 14px 0 ${acento}`, transform: `rotate(-2deg) translateY(${(1 - pop(f, fps, 0, 180)) * 900}px)`, color: LINEA, padding: '30px 40px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, borderBottom: `4px solid ${LINEA}`, paddingBottom: 12}}>
          <div style={{fontSize: 70, fontWeight: 900, color: acento}}>℞</div>
          <div>
            <div style={{fontWeight: 900, fontSize: 40}}>Diagnóstico del Kit</div>
            <div style={{...mono, fontSize: 22}}>Dr. Claudio · Zapatería Pasos</div>
          </div>
        </div>
        {lineas.map((l, k) => {
          const p = entre(f, 8 + k * 10, 18 + k * 10);
          return (
            <div key={k} style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 40, fontWeight: 800, fontSize: 46}}>
              <div style={{width: 46, height: 46, border: `4px solid ${LINEA}`, borderRadius: 8, display: 'grid', placeItems: 'center', color: theme.color.ok, fontSize: 40}}>{p > 0.6 ? '✓' : ''}</div>
              <div style={{clipPath: `inset(0 ${100 - p * 100}% 0 0)`}}>{l}</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', right: 40, bottom: 50, transform: `scale(${3 - s * 2}) rotate(-14deg)`, opacity: f >= selloEn - 1 ? 1 : 0, border: `10px solid ${theme.color.ok}`, color: theme.color.ok, borderRadius: 18, padding: '4px 26px', fontWeight: 900, fontSize: 90}}>{sello}</div>
      </div>
      <div style={{position: 'absolute', left: 700, top: 960}}><ClaudioDoctor f={f} size={260} pose="festeja" /></div>
      <div style={{position: 'absolute', left: 40, top: 980}}><Comerciante tipo="pro" pose={f >= selloEn ? 'festeja' : 'quieto'} cara="feliz" size={260} /></div>
      <Explosion x={700} y={900} alFrame={selloEn} color={theme.color.ok} cantidad={60} radio={600} semilla="alta" />
    </AbsoluteFill>
  );
};
