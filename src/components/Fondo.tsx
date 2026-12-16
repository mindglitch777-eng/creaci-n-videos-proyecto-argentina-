import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {theme} from '../theme';

// Fondo vivo: degradé que respira + grilla técnica + partículas. Nunca queda quieto.
export const Fondo: React.FC<{acento?: string; grilla?: boolean}> = ({acento = theme.color.acento, grilla = true}) => {
  const frame = useCurrentFrame();
  const x = 50 + noise2D('fx', frame / 200, 0) * 30;
  const y = 35 + noise2D('fy', 0, frame / 200) * 20;
  return (
    <AbsoluteFill style={{background: theme.color.fondo}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${acento}33 0%, transparent 55%), radial-gradient(circle at ${100 - x}% ${100 - y}%, ${theme.color.info}22 0%, transparent 50%)`}} />
      {grilla && (
        <AbsoluteFill
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.04) 2px, transparent 2px)',
            backgroundSize: '90px 90px',
            backgroundPosition: `0 ${(frame * 0.6) % 90}px`,
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      )}
      {Array.from({length: 24}, (_, i) => {
        const px = (noise2D('px' + i, i, frame / 300) * 0.5 + 0.5) * 1080;
        const py = ((i * 97 + frame * (0.6 + (i % 5) * 0.2)) % 2100) - 90;
        return <div key={i} style={{position: 'absolute', left: px, top: 1920 - py, width: 6, height: 6, borderRadius: 3, background: i % 3 === 0 ? acento : 'white', opacity: 0.15 + (i % 4) * 0.08}} />;
      })}
    </AbsoluteFill>
  );
};
