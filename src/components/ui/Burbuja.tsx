import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {pop} from '../../lib/anim';
import {theme} from '../../theme';
import {Typewriter} from './Typewriter';

// Burbuja de chat. "claude" escribe con máquina de escribir; "usuario" aparece de golpe.
export const Burbuja: React.FC<{de: 'usuario' | 'claude' | 'cliente'; texto: string; alFrame: number}> = ({de, texto, alFrame}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < alFrame) return null;
  const s = pop(frame, fps, alFrame);
  const derecha = de === 'usuario';
  const escribiendo = de === 'claude' && frame < alFrame + 12;
  return (
    <div style={{display: 'flex', justifyContent: derecha ? 'flex-end' : 'flex-start', transform: `scale(${s})`, transformOrigin: derecha ? 'right bottom' : 'left bottom'}}>
      <div
        style={{
          maxWidth: '82%',
          padding: '26px 34px',
          borderRadius: 34,
          borderBottomRightRadius: derecha ? 8 : 34,
          borderBottomLeftRadius: derecha ? 34 : 8,
          background: derecha ? theme.color.acento : de === 'cliente' ? '#25D366' : theme.color.panel,
          border: derecha ? 'none' : `2px solid ${theme.color.panelBorde}`,
          color: derecha ? '#1a0d05' : theme.color.texto,
          fontFamily: theme.fuente,
          fontSize: 44,
          fontWeight: 600,
          lineHeight: 1.25,
        }}
      >
        {escribiendo ? <Puntos /> : de === 'claude' ? <Typewriter texto={texto} inicio={alFrame + 12} cps={45} cursor={false} /> : texto}
      </div>
    </div>
  );
};

const Puntos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <span style={{display: 'inline-flex', gap: 10}}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{width: 16, height: 16, borderRadius: 8, background: theme.color.textoSuave, opacity: 0.4 + 0.6 * Math.abs(Math.sin((frame + i * 5) / 5))}} />
      ))}
    </span>
  );
};
