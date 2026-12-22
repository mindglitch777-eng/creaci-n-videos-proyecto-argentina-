import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {entre, pop} from '../../lib/anim';
import {theme} from '../../theme';

const PATH = 'M 14 34 L 28 48 L 54 18';

// Tilde que se dibuja sola dentro de un círculo.
export const Check: React.FC<{alFrame: number; size?: number; color?: string}> = ({alFrame, size = 72, color = theme.color.ok}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = pop(frame, fps, alFrame);
  const trazo = entre(frame, alFrame + 3, alFrame + 14);
  const {strokeDasharray, strokeDashoffset} = evolvePath(trazo, PATH);
  return (
    <svg width={size} height={size} viewBox="0 0 68 68" style={{transform: `scale(${s})`, flexShrink: 0}}>
      <circle cx="34" cy="34" r="32" fill={color} />
      <path d={PATH} fill="none" stroke="white" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
    </svg>
  );
};
