import React from 'react';
import {interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop} from '../../lib/anim';
import {theme} from '../../theme';

// Interruptor estilo iOS que se prende en el frame `alFrame`.
export const Toggle: React.FC<{alFrame: number; escala?: number; color?: string}> = ({alFrame, escala = 1, color = theme.color.ok}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = pop(frame, fps, alFrame, 220);
  const w = 132 * escala;
  const h = 76 * escala;
  const knob = h - 12 * escala;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: h,
        background: interpolateColors(p, [0, 1], ['#3a3744', color]),
        position: 'relative',
        boxShadow: p > 0.5 ? `0 0 ${30 * p}px ${color}66` : 'none',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 6 * escala,
          left: interpolate(p, [0, 1], [6 * escala, w - knob - 6 * escala]),
          width: knob,
          height: knob,
          borderRadius: knob,
          background: 'white',
          boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
        }}
      />
    </div>
  );
};
