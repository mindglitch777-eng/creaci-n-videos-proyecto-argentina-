import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import {LogoClaude} from './LogoClaude';

export type Pose = 'flota' | 'saluda' | 'senala' | 'festeja' | 'trabaja' | 'brazos-abiertos';
export type Emocion = 'normal' | 'feliz' | 'sorpresa' | 'enfocado' | 'triste';

// "Claudio": personaje robot propio que representa a Claude en los videos (diseño original de la marca, no es una mascota oficial).
// Cuerpo naranja, visor oscuro con ojos de luz, antena con chispa, propulsor que lo hace flotar.
export const Robot: React.FC<{
  size?: number;
  pose?: Pose;
  emocion?: Emocion;
  mirarX?: number; // -1 izquierda … 1 derecha
  color?: string;
  propulsor?: boolean;
  desfase?: number;
}> = ({size = 420, pose = 'flota', emocion = 'normal', mirarX = 0, color = theme.color.acento, propulsor = true, desfase = 0}) => {
  const f = useCurrentFrame() + desfase;
  const bob = Math.sin(f / 9) * 10;
  const parpadeo = f % 90 > 84;
  const ojoH = parpadeo ? 3 : emocion === 'sorpresa' ? 34 : emocion === 'enfocado' ? 12 : 26;
  const ojoW = emocion === 'sorpresa' ? 30 : 34;
  const mx = mirarX * 14;

  // ángulos de brazos según la pose (grados; 0 = colgando)
  const osc = Math.sin(f / 4) * 25;
  const tipeo = Math.sin(f / 2) * 10;
  const brazos: Record<Pose, [number, number]> = {
    flota: [12 + Math.sin(f / 9) * 5, -12 - Math.sin(f / 9) * 5],
    saluda: [12, -150 + osc],
    senala: [12, -95],
    festeja: [160 + osc * 0.4, -160 - osc * 0.4],
    trabaja: [-55 + tipeo, 55 - tipeo],
    'brazos-abiertos': [70, -70],
  };
  const [bi, bd] = brazos[pose];

  const ojo = (cx: number) =>
    emocion === 'feliz' ? (
      <path d={`M ${cx - 18 + mx} 118 Q ${cx + mx} 96 ${cx + 18 + mx} 118`} stroke={theme.color.acento2} strokeWidth={9} fill="none" strokeLinecap="round" />
    ) : emocion === 'triste' ? (
      <path d={`M ${cx - 18 + mx} 104 Q ${cx + mx} 124 ${cx + 18 + mx} 104`} stroke={theme.color.acento2} strokeWidth={9} fill="none" strokeLinecap="round" />
    ) : (
      <rect x={cx - ojoW / 2 + mx} y={112 - ojoH / 2} width={ojoW} height={ojoH} rx={Math.min(ojoW, ojoH) / 2} fill={theme.color.acento2} />
    );

  const brazo = (lado: 'i' | 'd', ang: number) => {
    const x = lado === 'i' ? 58 : 242;
    return (
      <g transform={`rotate(${ang} ${x} 205)`}>
        <rect x={x - 16} y={200} width={32} height={86} rx={16} fill={color} stroke="#7a2a08" strokeWidth={4} />
        <circle cx={x} cy={292} r={22} fill="#f3e9df" stroke="#7a2a08" strokeWidth={4} />
      </g>
    );
  };

  const llama = 0.8 + Math.abs(Math.sin(f / 2)) * 0.4;
  return (
    <div style={{width: size, height: size * 1.25, position: 'relative', transform: `translateY(${bob}px)`}}>
      <div style={{position: 'absolute', left: '50%', bottom: -size * 0.02, width: size * 0.6, height: size * 0.12, transform: 'translateX(-50%)', borderRadius: '50%', background: `radial-gradient(ellipse, ${color}88, transparent 70%)`, filter: 'blur(6px)'}} />
      <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {propulsor && (
          <g>
            <path d={`M 128 318 Q 150 ${318 + 60 * llama} 172 318 Z`} fill={theme.color.acento2} opacity={0.9} />
            <path d={`M 138 318 Q 150 ${318 + 34 * llama} 162 318 Z`} fill="white" />
          </g>
        )}
        {/* antena */}
        <line x1={150} y1={40} x2={150} y2={8} stroke="#7a2a08" strokeWidth={6} />
        {/* cuerpo */}
        {brazo('i', bi)}
        {brazo('d', bd)}
        <rect x={80} y={188} width={140} height={128} rx={46} fill={color} stroke="#7a2a08" strokeWidth={5} />
        <rect x={112} y={222} width={76} height={50} rx={14} fill="#1a1220" />
        <circle cx={150} cy={247} r={13 + Math.sin(f / 5) * 3} fill={theme.color.ok} opacity={0.9} />
        {/* cuello */}
        <rect x={130} y={176} width={40} height={20} rx={8} fill="#c45a24" />
        {/* cabeza */}
        <rect x={50} y={36} width={200} height={150} rx={60} fill={color} stroke="#7a2a08" strokeWidth={5} />
        <rect x={70} y={64} width={160} height={96} rx={42} fill="#130f1a" />
        <rect x={78} y={70} width={60} height={14} rx={7} fill="white" opacity={0.12} />
        {ojo(118)}
        {ojo(182)}
        {emocion === 'feliz' && <path d="M 132 140 Q 150 154 168 140" stroke={theme.color.acento2} strokeWidth={6} fill="none" strokeLinecap="round" />}
        {/* orejas */}
        <rect x={34} y={90} width={20} height={44} rx={10} fill="#c45a24" />
        <rect x={246} y={90} width={20} height={44} rx={10} fill="#c45a24" />
      </svg>
      <div style={{position: 'absolute', left: size / 2 - size * 0.065, top: -size * 0.075, width: size * 0.13, height: size * 0.13, transform: `rotate(${f * 2}deg) scale(${interpolate(Math.sin(f / 6), [-1, 1], [0.9, 1.15])})`, filter: `drop-shadow(0 0 ${size * 0.03}px ${theme.color.acento2})`}}>
        <LogoClaude size={size * 0.13} color="#FFD7B8" />
      </div>
    </div>
  );
};
