import React from 'react';
import {C, F, outExpo, t01, type Sfx} from './base';
import {Abs, Comentario, Tipo, pop} from './kit2';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Chip, type Z} from './zcomun';

// Serie V (21/12): recreaciones de virales probados. Molde: premio en el seg 0, un ejemplo VISIBLE por ítem,
// lista completa quieta para la captura y CTA "Comentá X y te paso Y".

// Círculo rojo dibujado a mano que se traza alrededor de algo
export const Circulo: React.FC<{t: number; t0: number; w: number; h: number; color?: string}> = ({t, t0, w, h, color = C.rojo}) => {
  const k = t < t0 ? 0 : outExpo(Math.min(1, (t - t0) / 0.45));
  return (
    <svg width={w} height={h} viewBox="0 0 400 160" preserveAspectRatio="none" style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%) rotate(-3deg)', overflow: 'visible', pointerEvents: 'none'}}>
      <path d="M60 40 C 140 2, 330 4, 382 62 C 420 120, 250 160, 130 150 C 20 142, -20 90, 40 46 C 90 12, 220 4, 330 22" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} opacity={k > 0 ? 1 : 0} />
    </svg>
  );
};

// Cápsula de código: /palabra
export const Codigo: React.FC<{texto: string; size?: number; color?: string; lleno?: boolean}> = ({texto, size = 90, color = C.naranja, lleno = true}) => (
  <div style={{display: 'inline-block', padding: `${size * 0.24}px ${size * 0.5}px`, borderRadius: size * 0.42, background: lleno ? color : '#14110f', border: `5px solid ${color}`, fontFamily: F.pesada, fontSize: size, lineHeight: 1.05, color: lleno ? '#14110f' : color, whiteSpace: 'nowrap', letterSpacing: -1, boxShadow: '0 20px 44px rgba(0,0,0,0.45)'}}>{texto}</div>
);

// Ventana de programa
export const Ventana: React.FC<{titulo: string; w: number; h: number; color?: string; children?: React.ReactNode}> = ({titulo, w, h, color = C.naranja, children}) => (
  <div style={{width: w, height: h, borderRadius: 30, background: '#14110f', border: '3px solid #3a342e', boxShadow: '0 40px 90px rgba(0,0,0,0.6)', overflow: 'hidden', position: 'relative', boxSizing: 'border-box'}}>
    <div style={{height: 78, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', background: '#211d19', borderBottom: '3px solid #3a342e'}}>
      {['#ff4a3d', '#ffc83d', '#3ddc84'].map((c) => <div key={c} style={{width: 22, height: 22, borderRadius: 11, background: c}} />)}
      <span style={{marginLeft: 14, fontFamily: F.ui, fontWeight: 800, fontSize: 34, color}}>{titulo}</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 78, bottom: 0}}>{children}</div>
  </div>
);

// Tarjeta clara de chat (respuesta)
export const Papel: React.FC<{w: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({w, children, style}) => (
  <div style={{width: w, borderRadius: 34, background: '#f4efe6', color: '#1a1714', padding: 40, boxSizing: 'border-box', fontFamily: F.ui, fontWeight: 700, fontSize: 44, lineHeight: 1.3, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', ...style}}>{children}</div>
);

// Cierre: COMENTÁ + palabra tipeada + el regalo que llega por mensaje
export const CtaV: React.FC<{z: Z; palabra: string; regalo: string; tRegalo: number; color?: string; children?: React.ReactNode}> = ({z, palabra, regalo, tRegalo, color = C.naranja, children}) => {
  const {t, W} = z;
  const p = W(palabra, 'cta'), c = W('Comentá', 'cta');
  return (
    <>
      <Abs x={540} y={210}><Tipo t={t} t0={c - 0.1} texto="COMENTÁ" size={110} color={C.tinta} /></Abs>
      <Abs x={540} y={370}><Tipo t={t} t0={p - 0.05} texto={palabra} size={palabra === 'RESUMEN' ? 160 : palabra.length > 7 ? 150 : 180} color={color} /></Abs>
      <Abs x={540} y={580}><Comentario t={t} t0={p} palabra={palabra} enviar={p + palabra.length * 0.08 + 0.12} /></Abs>
      <Abs x={540} y={1020} style={{transform: `translate(-50%,-50%) scale(${pop(t, tRegalo, 0.3)})`}}>{children}</Abs>
      <Abs x={540} y={1410}><Chip t={t} t0={tRegalo + 0.25} texto={regalo} color={C.verde} size={48} /></Abs>
    </>
  );
};
export const ctaVSfx = (z: Z, palabra: string, tRegalo: number): Sfx[] => {
  const p = z.W(palabra, 'cta');
  return [
    ...Array.from({length: palabra.length}, (_, i) => ({f: (p + i * 0.08) * z.fps, s: 'tecla', v: 0.4})),
    {f: (p + palabra.length * 0.08 + 0.12) * z.fps, s: 'pop', v: 0.5}, {f: tRegalo * z.fps, s: 'ding', v: 0.45},
  ];
};
export {Logo, Robot, t01};
