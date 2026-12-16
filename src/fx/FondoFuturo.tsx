import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

// Fondo futurista: piso de grilla en perspectiva que avanza, estrellas y bruma de color.
export const FondoFuturo: React.FC<{acento?: string}> = ({acento = theme.color.acento}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #1a1024 0%, #07060b 60%)', overflow: 'hidden'}}>
      {Array.from({length: 90}, (_, i) => {
        const x = random(`sx${i}`) * 1080;
        const y = random(`sy${i}`) * 1300;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / (8 + (i % 7)) + i));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 3, height: 3, borderRadius: 2, background: 'white', opacity: tw * 0.6}} />;
      })}
      <div style={{position: 'absolute', left: -600, right: -600, bottom: -200, height: 1100, transform: 'perspective(700px) rotateX(68deg)', transformOrigin: 'center bottom'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${acento}66 3px, transparent 3px), linear-gradient(90deg, ${acento}66 3px, transparent 3px)`,
            backgroundSize: '120px 120px',
            backgroundPosition: `0 ${(frame * 6) % 120}px`,
            maskImage: 'linear-gradient(transparent 0%, black 40%)',
          }}
        />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1050, height: 300, background: `radial-gradient(ellipse at center, ${acento}55, transparent 70%)`, filter: 'blur(20px)'}} />
    </AbsoluteFill>
  );
};
