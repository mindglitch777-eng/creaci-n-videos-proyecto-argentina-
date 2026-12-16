import React from 'react';
import {useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import {LogoClaude} from './LogoClaude';

// "Núcleo Claude": la IA representada como un reactor de energía. Es el personaje que aparece en todos los videos.
export const Nucleo: React.FC<{size?: number; color?: string; intensidad?: number; etiqueta?: string | null; logo?: boolean}> = ({size = 420, color = theme.color.acento, intensidad = 1, etiqueta = 'CLAUDE', logo = true}) => {
  const frame = useCurrentFrame();
  const pulso = 1 + Math.sin(frame / 6) * 0.04 * intensidad;
  const r = size / 2;
  const anillo = (rr: number, ancho: number, dash: string, vel: number, op: number) => (
    <circle cx={r} cy={r} r={rr} fill="none" stroke={color} strokeWidth={ancho} strokeDasharray={dash} opacity={op} style={{transformOrigin: `${r}px ${r}px`, transform: `rotate(${frame * vel}deg)`}} />
  );
  return (
    <div style={{position: 'relative', width: size, height: size, transform: `scale(${pulso})`}}>
      <div style={{position: 'absolute', inset: -size * 0.35, borderRadius: '50%', background: `radial-gradient(circle, ${color}${Math.round(0x55 * intensidad).toString(16).padStart(2, '0')} 0%, transparent 65%)`}} />
      <svg width={size} height={size} style={{position: 'absolute', overflow: 'visible'}}>
        {anillo(r * 0.98, 3, '4 18', 0.8, 0.6)}
        {anillo(r * 0.86, 10, `${r * 0.9} ${r * 0.4}`, -1.6, 0.9)}
        {anillo(r * 0.72, 4, '60 20 10 20', 2.4, 0.7)}
        {anillo(r * 0.6, 2, '2 8', -3, 0.8)}
        {Array.from({length: 6}, (_, i) => {
          const a = (frame * 2.2 + i * 60) * (Math.PI / 180);
          return <circle key={i} cx={r + Math.cos(a) * r * 0.86} cy={r + Math.sin(a) * r * 0.86} r={size * 0.018} fill="white" />;
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: r - r * 0.42,
          top: r - r * 0.42,
          width: r * 0.84,
          height: r * 0.84,
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 35%, white 0%, ${theme.color.acento2} 22%, ${color} 55%, #7a2a08 100%)`,
          boxShadow: `0 0 ${60 * intensidad}px ${color}, 0 0 ${140 * intensidad}px ${color}99`,
        }}
      />
      {logo && (
        <div style={{position: 'absolute', left: r - r * 0.38, top: r - r * 0.38, width: r * 0.76, height: r * 0.76, transform: `rotate(${frame * 0.8}deg)`, filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.8))'}}>
          <LogoClaude size={r * 0.76} color="white" />
        </div>
      )}
      {etiqueta && (
        <div style={{position: 'absolute', top: size + 20, left: '50%', transform: 'translateX(-50%)', fontFamily: theme.fuenteMono, fontWeight: 700, fontSize: size * 0.09, color: 'white', letterSpacing: size * 0.025, textShadow: `0 0 20px ${color}`}}>{etiqueta}</div>
      )}
    </div>
  );
};
