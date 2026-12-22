import React from 'react';
import {useCurrentFrame} from 'remotion';
import {theme} from '../../theme';

// Texto que se escribe solo, con cursor titilando.
export const Typewriter: React.FC<{texto: string; inicio?: number; cps?: number; style?: React.CSSProperties; cursor?: boolean}> = ({texto, inicio = 0, cps = 28, style, cursor = true}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor(((frame - inicio) / 30) * cps));
  const visible = texto.slice(0, n);
  const terminado = n >= texto.length;
  const mostrarCursor = cursor && (!terminado || Math.floor(frame / 15) % 2 === 0);
  return (
    <span style={{whiteSpace: 'pre-wrap', ...style}}>
      {visible}
      {mostrarCursor && <span style={{display: 'inline-block', width: '0.08em', height: '1em', background: theme.color.acento, marginLeft: 4, verticalAlign: 'text-bottom'}} />}
    </span>
  );
};

export const framesParaEscribir = (texto: string, cps = 28) => Math.ceil((texto.length / cps) * 30);
