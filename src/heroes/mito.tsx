import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Cómo creés que es usar IA en tu negocio:" (estructura @maylet_mell, expectativa vs realidad).
// Mito: un robot gigante de película destruyendo la ciudad y un laboratorio con pantallas de código.
// Realidad: Julio, el kiosquero, saca una foto, hace una pregunta y toca 3 veces.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

export const Julio: React.FC<{gesto?: 'miedo' | 'tranqui' | 'feliz'; habla?: boolean; f: number; size?: number; bata?: boolean}> = ({gesto = 'tranqui', habla, f, size = 300, bata}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.2)) * 9 : 3;
  const temb = gesto === 'miedo' ? Math.sin(f * 2.1) * 3 : 0;
  return (
    <svg viewBox="0 0 220 260" width={size} height={size * 1.18} style={{overflow: 'visible'}}>
      <g transform={`translate(${temb} ${Math.sin(f / 12) * 2})`}>
        <path d="M 30 260 Q 34 176 110 168 Q 186 176 190 260 Z" fill={bata ? '#f4f4f4' : '#7d7f8c'} stroke={LINEA} strokeWidth={6} />
        {!bata && Array.from({length: 4}, (_, k) => <circle key={k} cx={110} cy={196 + k * 18} r={5} fill="#c9a24a" stroke={LINEA} strokeWidth={2} />)}
        {bata && <path d="M 92 170 L 110 230 L 128 170" fill="none" stroke="#bbb" strokeWidth={5} />}
        <path d="M 92 172 L 110 186 L 128 172" fill="#e53935" stroke={LINEA} strokeWidth={4} />
        <ellipse cx="110" cy="112" rx="52" ry="58" fill="#f0c7a0" stroke={LINEA} strokeWidth={6} />
        {/* pelado con pelo blanco a los costados */}
        <path d="M 58 100 Q 50 70 66 62 Q 62 96 72 112 Z" fill="white" stroke={LINEA} strokeWidth={4} />
        <path d="M 162 100 Q 170 70 154 62 Q 158 96 148 112 Z" fill="white" stroke={LINEA} strokeWidth={4} />
        <path d="M 80 70 Q 110 58 140 70" stroke="#ffffff88" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* anteojos redondos */}
        <circle cx="88" cy="112" r="16" fill="white" fillOpacity={0.3} stroke={LINEA} strokeWidth={5} />
        <circle cx="132" cy="112" r="16" fill="white" fillOpacity={0.3} stroke={LINEA} strokeWidth={5} />
        <line x1="104" y1="112" x2="116" y2="112" stroke={LINEA} strokeWidth={5} />
        {gesto === 'feliz' ? (
          <path d="M 80 114 Q 88 104 96 114 M 124 114 Q 132 104 140 114" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : gesto === 'miedo' ? (
          <>
            <circle cx="88" cy="112" r="7" fill="white" stroke={LINEA} strokeWidth={3} />
            <circle cx="132" cy="112" r="7" fill="white" stroke={LINEA} strokeWidth={3} />
            <circle cx="88" cy="112" r="2.5" fill={LINEA} />
            <circle cx="132" cy="112" r="2.5" fill={LINEA} />
          </>
        ) : (
          <>
            <circle cx="88" cy="114" r="5" fill={LINEA} />
            <circle cx="132" cy="114" r="5" fill={LINEA} />
          </>
        )}
        <path d="M 74 92 Q 88 86 100 92 M 120 92 Q 132 86 146 92" stroke="white" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* bigote blanco */}
        <path d="M 82 140 Q 96 130 110 138 Q 124 130 138 140 Q 124 146 110 142 Q 96 146 82 140 Z" fill="white" stroke={LINEA} strokeWidth={3} />
        <ellipse cx="110" cy="154" rx={gesto === 'miedo' ? 12 : 10} ry={gesto === 'feliz' && !habla ? 5 : gesto === 'miedo' ? boca + 6 : boca} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} />
        {gesto === 'miedo' && <path d="M 160 80 q 6 10 0 18" stroke="#8fd0ff" strokeWidth={5} fill="none" />}
      </g>
    </svg>
  );
};

// Robot gigante "de película" (diseño propio, oscuro y amenazante)
const Gigante: React.FC<{f: number; size?: number}> = ({f, size = 700}) => {
  const paso = Math.sin(f / 6);
  return (
    <svg viewBox="0 0 400 520" width={size} height={size * 1.3} style={{overflow: 'visible'}}>
      <g transform={`rotate(${paso * 3} 200 500)`}>
        <rect x="120" y="360" width="60" height="160" fill="#2a2a33" stroke="#000" strokeWidth={6} />
        <rect x="220" y="360" width="60" height="160" fill="#2a2a33" stroke="#000" strokeWidth={6} />
        <path d="M 90 170 L 310 170 L 290 380 L 110 380 Z" fill="#3a3a46" stroke="#000" strokeWidth={8} />
        {Array.from({length: 4}, (_, k) => <rect key={k} x={130} y={200 + k * 40} width={140} height={14} fill="#ff2a2a" opacity={0.4 + 0.6 * ((Math.floor(f / 4) + k) % 2)} />)}
        <path d={`M 90 190 L 20 ${300 + paso * 20} L 50 ${320 + paso * 20} L 110 230 Z`} fill="#2a2a33" stroke="#000" strokeWidth={6} />
        <path d={`M 310 190 L 380 ${290 - paso * 20} L 350 ${310 - paso * 20} L 290 230 Z`} fill="#2a2a33" stroke="#000" strokeWidth={6} />
        <rect x="140" y="60" width="120" height="110" rx="16" fill="#2a2a33" stroke="#000" strokeWidth={8} />
        <path d="M 156 100 L 196 112 L 156 120 Z" fill="#ff2a2a" />
        <path d="M 244 100 L 204 112 L 244 120 Z" fill="#ff2a2a" />
        <rect x="180" y="20" width="40" height="44" fill="#2a2a33" stroke="#000" strokeWidth={6} />
        <circle cx="200" cy="14" r="10" fill="#ff2a2a" opacity={(Math.floor(f / 5) % 2) ? 1 : 0.3} />
      </g>
    </svg>
  );
};

const Ciudad: React.FC<{f: number}> = ({f}) => (
  <svg width="1080" height="700" style={{position: 'absolute', left: 0, top: 1000}}>
    {Array.from({length: 9}, (_, k) => {
      const h = 200 + random(`h${k}`) * 300;
      return (
        <g key={k}>
          <rect x={k * 125 - 10} y={700 - h} width={120} height={h} fill="#1d1a28" stroke="#000" strokeWidth={4} />
          {Array.from({length: 12}, (_, j) => <rect key={j} x={k * 125 + 8 + (j % 3) * 34} y={700 - h + 20 + Math.floor(j / 3) * 50} width={20} height={28} fill={random(`w${k}${j}${Math.floor(f / 8)}`) > 0.5 ? '#ffd36b' : '#333'} />)}
        </g>
      );
    })}
  </svg>
);

// ---------- 1. MITO: robot gigante en la ciudad ----------
export const MitoGigante: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const temblor = Math.sin(f * 2) * 6;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #3a0a0a, #120508)', transform: `translate(${temblor}px, ${temblor / 2}px)`}}>
      {/* sirenas */}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${50 + Math.sin(f / 4) * 40}% 30%, #ff2a2a44, transparent 50%)`}} />
      <div style={{position: 'absolute', left: 190, top: 420, transform: `scale(${0.9 + entre(f, 0, duracion) * 0.15})`, transformOrigin: '50% 100%'}}><Gigante f={f} size={700} /></div>
      {/* láseres de los ojos */}
      {f % 20 < 10 && (
        <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
          <line x1={540} y1={690} x2={160 + Math.sin(f / 3) * 100} y2={1500} stroke="#ff2a2a" strokeWidth={14} opacity={0.9} />
          <line x1={540} y1={690} x2={900 + Math.cos(f / 3) * 80} y2={1500} stroke="#ff2a2a" strokeWidth={14} opacity={0.9} />
        </svg>
      )}
      <Ciudad f={f} />
      <div style={{position: 'absolute', left: 40, top: 1060}}><Julio gesto="miedo" habla f={f} size={300} /></div>
      <div style={{position: 'absolute', left: 60, top: 440, background: '#000c', border: '5px solid #ff2a2a', borderRadius: 14, padding: '4px 16px', ...mono, fontWeight: 900, fontSize: 40, color: '#ff2a2a', transform: 'rotate(-4deg)'}}>LO QUE CREÉS</div>
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 62, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. MITO: laboratorio con 12 pantallas de código ----------
export const MitoLaboratorio: React.FC<Base> = ({acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const codigo = ['if(x>0){neural.init()}', '0x7F3A::train(GPU)', 'import tensor as t', 'sudo rm -rf /dudas', 'while(true){aprender}', 'λ→∑∫∂'];
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#04100a'}}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 220, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14}}>
        {Array.from({length: 12}, (_, k) => (
          <div key={k} style={{height: 170, background: '#000', border: `5px solid #2a3a30`, borderRadius: 10, overflow: 'hidden', padding: 8, transform: `scale(${pop(f, fps, k * 1.5, 240)})`}}>
            {Array.from({length: 8}, (_, j) => <div key={j} style={{...mono, fontSize: 16, color: '#3dff7a', opacity: 0.4 + random(`o${k}${j}`) * 0.6, whiteSpace: 'nowrap', transform: `translateX(${-((f * 4 + k * 30 + j * 17) % 200)}px)`}}>{codigo[(k + j) % codigo.length]} {codigo[(k + j + 2) % codigo.length]}</div>)}
          </div>
        ))}
      </div>
      {/* humo */}
      {Array.from({length: 10}, (_, k) => <div key={k} style={{position: 'absolute', left: 300 + random(`s${k}`) * 400, top: 1100 - ((f * 3 + k * 40) % 400), width: 120, height: 120, borderRadius: '50%', background: '#ffffff22', filter: 'blur(10px)'}} />)}
      <div style={{position: 'absolute', left: 340, top: 860}}><Julio gesto="miedo" habla f={f} size={360} bata /></div>
      <div style={{position: 'absolute', left: 700, top: 900, background: '#ff2a2a', color: 'white', border: `4px solid ${LINEA}`, borderRadius: 12, padding: '4px 14px', fontWeight: 900, fontSize: 32, transform: `rotate(${Math.sin(f / 3) * 6}deg)`}}>ERROR 404 ⚠</div>
    </AbsoluteFill>
  );
};

// ---------- 3. REALIDAD: el kiosco, en tres pasos ----------
const Kiosco: React.FC<{f: number}> = ({f}) => (
  <svg viewBox="0 0 1080 700" width={1080} height={700} style={{position: 'absolute', left: 0, top: 560}}>
    <rect width="1080" height="700" fill="#ffe2a8" />
    {[120, 280, 440].map((y, r) => (
      <g key={r}>
        <rect x="60" y={y} width="960" height="16" fill="#8b5a2b" stroke={LINEA} strokeWidth={4} />
        {Array.from({length: 10}, (_, k) => <rect key={k} x={80 + k * 92} y={y - 70} width={70} height={70} rx={8} fill={['#e53935', '#5B8CFF', '#FFC857', '#2ED47A', '#C86BFA'][(k + r) % 5]} stroke={LINEA} strokeWidth={4} />)}
      </g>
    ))}
    <rect x="0" y="540" width="1080" height="160" fill="#c58b4a" stroke={LINEA} strokeWidth={6} />
    <text x="540" y="640" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="60" fill={LINEA}>KIOSCO JULIO</text>
  </svg>
);

export const RealidadPaso: React.FC<Base & {paso: number}> = ({paso, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const flash = paso === 1 && f >= 10 && f < 14;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #fff4dc 0, #fff4dc 1250px, #2a1d14 1250px)'}}>
      <Kiosco f={f} />
      {flash && <div style={{position: 'absolute', inset: 0, background: 'white', opacity: 0.85, zIndex: 9}} />}
      <div style={{position: 'absolute', left: 50, top: 220, display: 'flex', gap: 16, alignItems: 'center', zIndex: 5}}>
        <div style={{background: '#2ED47A', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 18, padding: '6px 22px', fontWeight: 900, fontSize: 56, boxShadow: `6px 6px 0 ${LINEA}`, transform: `rotate(-3deg) scale(${paso === 1 ? pop(f, fps, 0, 260) : 1})`}}>REALIDAD:</div>
        {[1, 2, 3].map((k) => <div key={k} style={{width: 70, height: 70, borderRadius: 35, background: k <= paso ? acento : '#ddd', border: `5px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 38, color: LINEA}}>{k}</div>)}
      </div>
      {/* celular de Julio */}
      <div style={{position: 'absolute', left: 520, top: 380, width: 460, height: 760, borderRadius: 50, background: '#15111c', border: `10px solid ${LINEA}`, boxShadow: `12px 12px 0 ${LINEA}`, overflow: 'hidden', zIndex: 4, transform: `scale(${pop(f, fps, 2, 200)})`}}>
        {paso === 1 && (
          <div style={{position: 'absolute', inset: 16, borderRadius: 30, overflow: 'hidden', background: '#ffe2a8'}}>
            {Array.from({length: 9}, (_, k) => <div key={k} style={{position: 'absolute', left: 20 + (k % 3) * 130, top: 120 + Math.floor(k / 3) * 140, width: 100, height: 100, borderRadius: 12, background: ['#e53935', '#5B8CFF', '#FFC857'][k % 3], border: `4px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontSize: 50}}>🍫</div>)}
            <div style={{position: 'absolute', left: '50%', bottom: 30, width: 100, height: 100, marginLeft: -50, borderRadius: 50, border: '8px solid white', background: f >= 10 ? '#fff' : '#ffffff55'}} />
            <div style={{position: 'absolute', left: 10, top: 10, ...mono, fontSize: 22, color: LINEA, fontWeight: 900}}>📷 FOTO</div>
          </div>
        )}
        {paso === 2 && (
          <div style={{position: 'absolute', inset: 16, padding: 14}}>
            <div style={{width: 200, height: 160, borderRadius: 14, background: '#ffe2a8', marginLeft: 'auto', border: '4px solid #333', display: 'grid', placeItems: 'center', fontSize: 70}}>🍫</div>
            <div style={{marginTop: 12, marginLeft: 60, background: '#3a3548', borderRadius: '20px 20px 6px 20px', padding: '12px 16px', fontSize: 30, fontWeight: 700}}>{Array.from('¿Qué promo hago con esto para vender más alfajores?').slice(0, Math.floor(entre(f, 4, 26) * 52)).join('')}</div>
            <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 10, opacity: f > 26 ? 1 : 0}}><Robot size={90} pose="trabaja" emocion="enfocado" /><div style={{fontSize: 30, fontWeight: 800}}>{['●', '● ●', '● ● ●'][Math.floor(f / 4) % 3]}</div></div>
          </div>
        )}
        {paso === 3 && (
          <div style={{position: 'absolute', inset: 16, padding: 14}}>
            {['Elegir plantilla del Kit', 'Ajustar el texto', 'Listo para imprimir'].map((b, k) => {
              const toca = 4 + k * 7;
              const on = f >= toca;
              return <div key={k} style={{marginBottom: 14, borderRadius: 18, padding: '16px 18px', fontWeight: 900, fontSize: 30, background: on ? '#2ED47A' : '#2b2733', color: on ? LINEA : 'white', border: `4px solid ${LINEA}`, transform: `scale(${on && f < toca + 4 ? 0.94 : 1})`}}>{k + 1}. {b}</div>;
            })}
            <div style={{marginTop: 10, background: '#FFC857', border: `6px solid ${LINEA}`, borderRadius: 18, padding: 18, color: LINEA, textAlign: 'center', transform: `scale(${pop(f, fps, 26, 220)}) rotate(-2deg)`}}>
              <div style={{fontWeight: 900, fontSize: 48, lineHeight: 1}}>LLEVÁ 3</div>
              <div style={{fontWeight: 900, fontSize: 48, lineHeight: 1, color: '#c62828'}}>PAGÁ 2</div>
              <div style={{fontSize: 56}}>🍫🍫🍫</div>
            </div>
          </div>
        )}
      </div>
      {/* dedo */}
      {paso === 3 && [0, 1, 2].map((k) => {
        const toca = 4 + k * 7;
        return f >= toca - 3 && f < toca + 3 ? <div key={k} style={{position: 'absolute', left: 760, top: 470 + k * 96, fontSize: 80, zIndex: 6}}>👆</div> : null;
      })}
      <div style={{position: 'absolute', left: 40, top: 860, zIndex: 3}}><Julio gesto={paso === 3 && f > 26 ? 'feliz' : 'tranqui'} f={f} size={380} /></div>
      <div style={{position: 'absolute', left: 340, top: 760, zIndex: 3}}><Robot size={170} pose={paso === 3 && f > 26 ? 'festeja' : 'saluda'} emocion="feliz" /></div>
      {paso === 3 && <Explosion x={750} y={1000} alFrame={26} color={acento} cantidad={50} radio={500} semilla="kiosco" />}
    </AbsoluteFill>
  );
};
