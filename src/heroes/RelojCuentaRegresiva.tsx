import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Circle} from '@remotion/shapes';
import {clamp, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import type {Base} from '../scenes/basicas';

// EJEMPLO de escena héroe: reloj de 24 h que corre hacia atrás con un anillo que se vacía.
// Una escena héroe es código libre: copiá este archivo, hacé lo que quieras y registralo en heroes/index.ts.
export const RelojCuentaRegresiva: React.FC<Base & {titulo?: string; horas?: number}> = ({titulo = '24 HORAS', horas = 24, duracion, acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = interpolate(frame, [0, duracion], [0, 1], clamp);
  const restante = horas * 3600 * (1 - t * 0.15); // en pantalla corre rápido
  const hh = String(Math.floor(restante / 3600)).padStart(2, '0');
  const mm = String(Math.floor((restante % 3600) / 60)).padStart(2, '0');
  const ss = String(Math.floor(restante % 60)).padStart(2, '0');
  const s = pop(frame, fps, 0);
  const r = 300;
  const largo = 2 * Math.PI * r;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50, transform: `scale(${s})`}}>
      <div style={{position: 'relative', width: r * 2 + 40, height: r * 2 + 40, display: 'grid', placeItems: 'center'}}>
        <svg width={r * 2 + 40} height={r * 2 + 40} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
          <circle cx={r + 20} cy={r + 20} r={r} stroke="#2a2833" strokeWidth={26} fill="none" />
          <circle cx={r + 20} cy={r + 20} r={r} stroke={acento} strokeWidth={26} fill="none" strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * t * 0.9} style={{filter: `drop-shadow(0 0 20px ${acento})`}} />
        </svg>
        <div style={{position: 'absolute', top: 70}}>
          <Circle radius={14} fill={frame % 30 < 15 ? theme.color.error : 'transparent'} />
        </div>
        <div style={{fontFamily: theme.fuenteMono, fontWeight: 700, fontSize: 124, color: theme.color.texto, fontVariantNumeric: 'tabular-nums'}}>
          {hh}:{mm}:{ss}
        </div>
      </div>
      <KineticText texto={titulo} estilo="golpe" resaltar={[titulo.split(' ')[0]]} acento={acento} tamano={96} inicio={6} />
    </div>
  );
};
