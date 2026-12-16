import React from 'react';
import {theme} from '../../theme';

// Marco de celular para mostrar una escena "dentro de la app".
export const Telefono: React.FC<{children: React.ReactNode; escala?: number}> = ({children, escala = 1}) => (
  <div
    style={{
      width: 820 * escala,
      height: 1500 * escala,
      borderRadius: 110 * escala,
      background: '#000',
      padding: 22 * escala,
      boxShadow: '0 60px 120px rgba(0,0,0,0.6), 0 0 0 3px #2a2833',
      position: 'relative',
    }}
  >
    <div style={{width: '100%', height: '100%', borderRadius: 90 * escala, overflow: 'hidden', background: theme.color.fondo2, position: 'relative'}}>
      <div style={{position: 'absolute', top: 22 * escala, left: '50%', transform: 'translateX(-50%)', width: 220 * escala, height: 60 * escala, borderRadius: 40, background: '#000', zIndex: 5}} />
      <div style={{position: 'absolute', inset: 0, paddingTop: 110 * escala, display: 'flex', flexDirection: 'column'}}>{children}</div>
    </div>
  </div>
);
