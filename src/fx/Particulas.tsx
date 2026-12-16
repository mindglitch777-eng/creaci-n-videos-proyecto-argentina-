import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {clamp} from '../lib/anim';

// Explosión de partículas desde un punto. Determinística (misma semilla = mismo resultado en cada render).
export const Explosion: React.FC<{x?: number; y?: number; alFrame?: number; cantidad?: number; color?: string; radio?: number; semilla?: string; duracion?: number}> = ({
  x = 540, y = 960, alFrame = 0, cantidad = 60, color = '#FF7A3D', radio = 700, semilla = 'exp', duracion = 30,
}) => {
  const frame = useCurrentFrame();
  const t = frame - alFrame;
  if (t < 0 || t > duracion) return null;
  const p = interpolate(t, [0, duracion], [0, 1], clamp);
  const e = 1 - Math.pow(1 - p, 3);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: cantidad}, (_, i) => {
        const ang = random(`${semilla}a${i}`) * Math.PI * 2;
        const dist = (0.3 + random(`${semilla}d${i}`) * 0.7) * radio * e;
        const tam = 4 + random(`${semilla}s${i}`) * 14;
        const largo = 1 + (1 - p) * 4;
        return (
          <div key={i} style={{position: 'absolute', left: x + Math.cos(ang) * dist, top: y + Math.sin(ang) * dist, width: tam * largo, height: tam / 2, borderRadius: tam, background: i % 4 === 0 ? 'white' : color, opacity: 1 - p, transform: `rotate(${ang}rad)`, boxShadow: `0 0 ${tam}px ${color}`}} />
        );
      })}
    </div>
  );
};

// Onda expansiva circular (shockwave).
export const Onda: React.FC<{x?: number; y?: number; alFrame?: number; color?: string; max?: number; duracion?: number}> = ({x = 540, y = 960, alFrame = 0, color = '#FF7A3D', max = 900, duracion = 20}) => {
  const frame = useCurrentFrame();
  const t = frame - alFrame;
  if (t < 0 || t > duracion) return null;
  const p = t / duracion;
  const r = max * (1 - Math.pow(1 - p, 2));
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${Math.max(1, 26 * (1 - p))}px solid ${color}`, opacity: 1 - p, boxShadow: `0 0 60px ${color}, inset 0 0 60px ${color}`, pointerEvents: 'none'}} />;
};

// Rayos de velocidad (warp) que salen del centro: sensación de viaje/futuro.
export const Warp: React.FC<{intensidad?: number; color?: string; semilla?: string}> = ({intensidad = 1, color = 'white', semilla = 'warp'}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
      {Array.from({length: 70}, (_, i) => {
        const ang = random(`${semilla}${i}`) * Math.PI * 2;
        const vel = 0.6 + random(`${semilla}v${i}`) * 1.4;
        const d = ((frame * 22 * vel + random(`${semilla}o${i}`) * 1400) % 1400);
        const largo = 40 + d * 0.35 * intensidad;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(ang) * d, top: 960 + Math.sin(ang) * d, width: largo, height: 3, background: `linear-gradient(90deg, transparent, ${color})`, opacity: Math.min(1, d / 400) * 0.6 * intensidad, transform: `rotate(${ang}rad)`, transformOrigin: 'left center'}} />;
      })}
    </div>
  );
};
