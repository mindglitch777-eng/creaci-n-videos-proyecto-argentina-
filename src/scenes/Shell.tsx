import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, pop} from '../lib/anim';
import {theme} from '../theme';
import {Telefono} from '../components/ui/Telefono';

export type Entrada = 'zoom' | 'deslizar' | 'blur' | 'latigazo' | 'ninguna' | 'fija'; // fija: sin cámara ni salida (videos en loop)

// Envoltorio de cada escena: entrada, leve "respiración" de cámara y salida rápida. Cambio visual garantizado en cada tramo.
export const Shell: React.FC<{children: React.ReactNode; entrada?: Entrada; enTelefono?: boolean; duracion: number}> = ({children, entrada = 'zoom', enTelefono, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = entrada === 'ninguna' || entrada === 'fija' ? 1 : pop(frame, fps, 0, 160);
  const salida = entrada === 'fija' ? 0 : interpolate(frame, [duracion - 5, duracion], [0, 1], clamp);
  const camara = entrada === 'fija' ? 1 : 1 + Math.min(frame * 0.0006, 0.06); // zoom lento continuo, con tope

  let t = '';
  let filtro = '';
  if (entrada === 'zoom') t = `scale(${interpolate(p, [0, 1], [0.82, 1])})`;
  if (entrada === 'deslizar') t = `translateX(${interpolate(p, [0, 1], [700, 0])}px)`;
  if (entrada === 'latigazo') {
    t = `translateY(${interpolate(p, [0, 1], [-500, 0])}px)`;
    filtro = `blur(${interpolate(frame, [0, 6], [18, 0], clamp)}px)`;
  }
  if (entrada === 'blur') filtro = `blur(${interpolate(frame, [0, 10], [30, 0], clamp)}px)`;

  const contenido = enTelefono ? <Telefono escala={0.8}>{children}</Telefono> : children;
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: `${theme.seguro.arriba}px ${theme.seguro.lados}px ${theme.seguro.abajo}px`,
        transform: `${t} scale(${camara * (1 - salida * 0.08)})`,
        filter: filtro || undefined,
        opacity: Math.min(entrada === 'ninguna' || entrada === 'fija' ? 1 : Math.min(1, p * 2), 1 - salida),
      }}
    >
      {contenido}
    </AbsoluteFill>
  );
};
