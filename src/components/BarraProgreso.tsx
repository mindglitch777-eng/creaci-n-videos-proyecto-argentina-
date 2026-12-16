import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

// Barra fina arriba que avanza: retiene porque muestra que "ya falta poco".
export const BarraProgreso: React.FC<{acento: string}> = ({acento}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: `${(frame / durationInFrames) * 100}%`, background: acento}} />;
};
