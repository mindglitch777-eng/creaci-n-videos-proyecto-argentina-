import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../lib/anim';

// Flash blanco + aberración cromática en los primeros frames de una escena: el "golpe" de corte.
export const Destello: React.FC<{color?: string; frames?: number}> = ({color = 'white', frames = 6}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, frames], [frames < 5 ? 0.3 : 0.85, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

// Envuelve contenido con un glitch RGB que dura `frames` desde `desde`.
export const Glitch: React.FC<{children: React.ReactNode; desde?: number; frames?: number; fuerza?: number}> = ({children, desde = 0, frames = 8, fuerza = 18}) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  const activo = t >= 0 && t < frames;
  const k = activo ? (1 - t / frames) * fuerza : 0;
  const j = activo ? Math.sin(frame * 12.9898) * k : 0;
  if (!activo) return <>{children}</>;
  return (
    <div style={{position: 'relative'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${-k + j}px, 0)`, filter: 'url(#rojo)', opacity: 0.7, mixBlendMode: 'screen'}}>{children}</div>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${k}px, ${j * 0.3}px)`, filter: 'url(#cian)', opacity: 0.7, mixBlendMode: 'screen'}}>{children}</div>
      <div style={{transform: `translateX(${j}px)`, clipPath: `inset(${(Math.abs(j) * 7) % 60}% 0 ${(Math.abs(j) * 3) % 30}% 0)`}}>{children}</div>
      <div style={{opacity: 0.6}}>{children}</div>
      <FiltrosRGB />
    </div>
  );
};

const FiltrosRGB: React.FC = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <filter id="rojo"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
    <filter id="cian"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
  </svg>
);
