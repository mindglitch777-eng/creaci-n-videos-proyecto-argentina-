import React from 'react';
import {theme} from '../../theme';

export const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      background: `linear-gradient(180deg, ${theme.color.panel}, #15131c)`,
      border: `2px solid ${theme.color.panelBorde}`,
      borderRadius: theme.radio,
      boxShadow: '0 40px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
      padding: 48,
      color: theme.color.texto,
      fontFamily: theme.fuente,
      ...style,
    }}
  >
    {children}
  </div>
);
