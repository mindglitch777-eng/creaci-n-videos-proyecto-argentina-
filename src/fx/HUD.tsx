import React from 'react';
import {useCurrentFrame} from 'remotion';
import {theme} from '../theme';

// Marco de interfaz futurista: esquinas, línea de escaneo y etiquetas técnicas que se actualizan.
export const HUD: React.FC<{etiqueta?: string; color?: string}> = ({etiqueta = 'CLAUDE · MODO AGENTE', color = theme.color.acento}) => {
  const frame = useCurrentFrame();
  const esquina = (pos: React.CSSProperties, rot: number) => (
    <div style={{position: 'absolute', width: 90, height: 90, borderTop: `5px solid ${color}`, borderLeft: `5px solid ${color}`, transform: `rotate(${rot}deg)`, opacity: 0.8, ...pos}} />
  );
  const scan = (frame * 14) % 2100;
  const hex = (n: number) => ((n * 2654435761) >>> 0).toString(16).slice(0, 6).toUpperCase();
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: theme.fuenteMono}}>
      {esquina({top: 150, left: 40}, 0)}
      {esquina({top: 150, right: 40}, 90)}
      {esquina({bottom: 300, right: 40}, 180)}
      {esquina({bottom: 300, left: 40}, 270)}
      <div style={{position: 'absolute', left: 0, right: 0, top: scan - 100, height: 140, background: `linear-gradient(transparent, ${color}14, transparent)`}} />
      <div style={{position: 'absolute', top: 160, left: 150, fontSize: 26, color, letterSpacing: 3}}>
        <span style={{display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: frame % 20 < 10 ? theme.color.error : 'transparent', marginRight: 12}} />
        {etiqueta}
      </div>
      <div style={{position: 'absolute', top: 160, right: 150, fontSize: 24, color: theme.color.textoSuave}}>0x{hex(Math.floor(frame / 3))}</div>
    </div>
  );
};
