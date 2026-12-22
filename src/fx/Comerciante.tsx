import React from 'react';
import {useCurrentFrame} from 'remotion';

// Comerciante en estilo cartoon: contorno grueso, sombreado por capas, articulaciones (cadera, rodilla, hombro, codo)
// y ciclos de animación reales (correr, tropezar, festejar, quieto). Dos vestuarios: "novato" y "pro".

export type Pose = 'corre' | 'quieto' | 'tropieza' | 'festeja' | 'escribe' | 'relax' | 'desesperado';
export type Cara = 'feliz' | 'cansado' | 'confundido' | 'canchero' | 'asustado';

const LINEA = '#1a1020';
const TRAZO = 4.5;

type Paleta = {piel: string; pielSombra: string; pelo: string; peloLuz: string; ropa: string; ropaSombra: string; ropaLuz: string; pantalon: string; pantalonSombra: string; zapato: string; detalle: string};

export const PALETAS: Record<'novato' | 'pro', Paleta> = {
  novato: {piel: '#e9c4a0', pielSombra: '#c99a74', pelo: '#5a5550', peloLuz: '#7a746c', ropa: '#8c8f98', ropaSombra: '#6a6d76', ropaLuz: '#a8abb3', pantalon: '#4a4d58', pantalonSombra: '#373942', zapato: '#2a2a30', detalle: '#b9b4a6'},
  pro: {piel: '#f1c79b', pielSombra: '#d29d6e', pelo: '#3b2414', peloLuz: '#6b4426', ropa: '#FF7A3D', ropaSombra: '#d2541c', ropaLuz: '#ffa070', pantalon: '#26283a', pantalonSombra: '#1a1b28', zapato: '#FFC857', detalle: '#FFC857'},
};

// Una extremidad de dos segmentos con sombreado: superior gira en la articulación, inferior en el codo/rodilla.
const Miembro: React.FC<{x: number; y: number; a1: number; a2: number; l1: number; l2: number; ancho: number; color: string; sombra: string; extremo: React.ReactNode}> = ({x, y, a1, a2, l1, l2, ancho, color, sombra, extremo}) => (
  <g transform={`rotate(${a1} ${x} ${y})`}>
    <rect x={x - ancho / 2} y={y - ancho / 2} width={ancho} height={l1 + ancho} rx={ancho / 2} fill={color} stroke={LINEA} strokeWidth={TRAZO} />
    <rect x={x - ancho / 2 + ancho * 0.55} y={y} width={ancho * 0.3} height={l1} rx={ancho * 0.15} fill={sombra} />
    <g transform={`rotate(${a2} ${x} ${y + l1})`}>
      <rect x={x - ancho * 0.45} y={y + l1 - ancho * 0.45} width={ancho * 0.9} height={l2 + ancho * 0.9} rx={ancho * 0.45} fill={color} stroke={LINEA} strokeWidth={TRAZO} />
      <rect x={x + ancho * 0.05} y={y + l1} width={ancho * 0.28} height={l2} rx={ancho * 0.14} fill={sombra} />
      <g transform={`translate(${x} ${y + l1 + l2})`}>{extremo}</g>
    </g>
  </g>
);

const Libreta: React.FC = () => (
  <g transform="rotate(-20)">
    <rect x="-6" y="-4" width="36" height="46" rx="4" fill="#f4efe2" stroke={LINEA} strokeWidth={3.5} />
    {[8, 16, 24, 32].map((y) => <line key={y} x1="0" x2="24" y1={y} y2={y} stroke="#7a9cc6" strokeWidth={2} />)}
    <rect x="-8" y="-4" width="6" height="46" rx="2" fill="#c0392b" stroke={LINEA} strokeWidth={2.5} />
  </g>
);
const Celular: React.FC<{brillo?: boolean}> = ({brillo}) => (
  <g transform="rotate(-15)">
    <rect x="-4" y="-6" width="26" height="44" rx="6" fill="#15131b" stroke={LINEA} strokeWidth={3.5} />
    <rect x="0" y="-1" width="18" height="32" rx="3" fill={brillo ? '#FFC857' : '#f4f4f4'} />
  </g>
);

const Mate: React.FC<{f: number}> = ({f}) => (
  <g transform="translate(-4 -30)">
    <line x1="14" y1="4" x2="30" y2="-30" stroke="#c9ccd6" strokeWidth={5} strokeLinecap="round" />
    <path d="M -6 4 Q -8 40 14 44 Q 36 40 34 4 Z" fill="#8a5a2c" stroke={LINEA} strokeWidth={3.5} />
    <path d="M -6 12 Q 14 18 34 12" stroke="#c9a06a" strokeWidth={4} fill="none" />
    <ellipse cx="14" cy="4" rx="20" ry="6" fill="#4e7a2a" stroke={LINEA} strokeWidth={3} />
    {[0, 1].map((k) => {
      const t = ((f + k * 20) % 40) / 40;
      return <path key={k} d={`M ${6 + k * 12} ${-4 - t * 34} q 5 -8 0 -14`} stroke="white" strokeWidth={3} fill="none" opacity={(1 - t) * 0.7} />;
    })}
  </g>
);

export const Comerciante: React.FC<{
  tipo: 'novato' | 'pro';
  pose?: Pose;
  cara?: Cara;
  velocidad?: number; // ciclos de carrera
  size?: number;
  objeto?: 'libreta' | 'celular' | 'mate' | 'ninguno';
  desfase?: number;
}> = ({tipo, pose = 'corre', cara = 'feliz', velocidad = 1, size = 300, objeto = 'ninguno', desfase = 0}) => {
  const f = useCurrentFrame() + desfase;
  const c = PALETAS[tipo];
  const p = f * 0.42 * velocidad;
  let cuerpoY = 0, inclina = 0;
  let pierna = [0, 0], rodilla = [0, 0], brazo = [0, 0], codo = [0, 0];
  if (pose === 'corre') {
    cuerpoY = -Math.abs(Math.sin(p)) * 14;
    inclina = 9;
    pierna = [-Math.sin(p) * 38, -Math.sin(p + Math.PI) * 38];
    rodilla = [12 + Math.max(0, Math.sin(p + 1.2)) * 75, 12 + Math.max(0, Math.sin(p + Math.PI + 1.2)) * 75];
    brazo = [Math.sin(p) * 45, Math.sin(p + Math.PI) * 45];
    codo = [-70, -70];
  } else if (pose === 'tropieza') {
    const w = Math.sin(f * 0.6);
    cuerpoY = Math.abs(w) * 6;
    inclina = 22 + w * 6;
    pierna = [-30 + w * 10, 25];
    rodilla = [40, 10];
    brazo = [-150 + w * 30, -120 - w * 30];
    codo = [-20, -30];
  } else if (pose === 'festeja') {
    const w = Math.sin(f * 0.35);
    cuerpoY = -Math.abs(w) * 26;
    pierna = [-12, 12];
    rodilla = [20 * Math.abs(w), 20 * Math.abs(w)];
    brazo = [-160 + w * 10, 160 - w * 10];
    codo = [-10, 10];
  } else if (pose === 'escribe') {
    cuerpoY = Math.sin(f / 10) * 2;
    inclina = 4;
    pierna = [4, -4];
    brazo = [-30, -50 + Math.sin(f * 0.8) * 6];
    codo = [-90, -80];
  } else if (pose === 'relax') {
    cuerpoY = Math.sin(f / 14) * 3;
    inclina = -4;
    pierna = [-10, 14];
    brazo = [-40 + Math.sin(f / 20) * 6, 20];
    codo = [-115, 20];
  } else if (pose === 'desesperado') {
    const w = Math.sin(f * 0.9);
    cuerpoY = Math.abs(w) * 4;
    inclina = w * 4;
    pierna = [6, -6];
    brazo = [-165 + w * 12, 165 - w * 12];
    codo = [-60, 60];
  } else {
    cuerpoY = Math.sin(f / 12) * 3;
    pierna = [4, -4];
    brazo = [12, -12];
    codo = [-10, 10];
  }
  const parpadeo = f % 80 > 76;
  const mano = (detras: boolean, item?: React.ReactNode) => (
    <g>
      <circle r={11} fill={detras ? c.pielSombra : c.piel} stroke={LINEA} strokeWidth={TRAZO} />
      {item}
    </g>
  );
  const zapato = (detras: boolean) => (
    <g>
      <path d="M -14 -6 Q -14 10 0 10 L 26 10 Q 30 2 22 -4 Q 8 -8 -14 -6 Z" fill={detras ? '#00000055' : c.zapato} stroke={LINEA} strokeWidth={TRAZO} />
      <path d="M -14 6 L 28 6" stroke={LINEA} strokeWidth={2.5} />
    </g>
  );
  const objetoMano = objeto === 'libreta' ? <Libreta /> : objeto === 'celular' ? <Celular brillo={tipo === 'pro'} /> : objeto === 'mate' ? <Mate f={f} /> : null;

  // cara
  const ojos = () => {
    if (parpadeo || cara === 'canchero') {
      return (
        <>
          <path d="M 76 62 Q 86 56 96 62" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 110 62 Q 120 56 130 62" stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      );
    }
    const grande = cara === 'asustado' ? 1.35 : 1;
    const mira = cara === 'confundido' ? Math.sin(f / 6) * 3 : 3;
    return (
      <>
        {[86, 120].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={62} rx={9 * grande} ry={11 * grande} fill="white" stroke={LINEA} strokeWidth={3} />
            <circle cx={x + mira} cy={63} r={5} fill={tipo === 'pro' ? '#3b2414' : '#3a3a3a'} />
            <circle cx={x + mira + 2} cy={60} r={1.8} fill="white" />
          </g>
        ))}
        {cara === 'cansado' && <path d="M 76 72 Q 86 78 96 72 M 110 72 Q 120 78 130 72" stroke="#8a6aa0" strokeWidth={3} fill="none" />}
      </>
    );
  };
  const cejas =
    cara === 'confundido' ? 'M 76 46 L 96 50 M 110 44 Q 120 38 130 46' :
    cara === 'cansado' ? 'M 76 50 L 96 46 M 110 46 L 130 50' :
    cara === 'asustado' ? 'M 76 42 Q 86 36 96 42 M 110 42 Q 120 36 130 42' :
    'M 76 46 Q 86 40 96 46 M 110 46 Q 120 40 130 46';
  const boca =
    cara === 'feliz' || cara === 'canchero' ? <path d="M 92 88 Q 106 102 120 88 Q 106 94 92 88 Z" fill="#7a2a2a" stroke={LINEA} strokeWidth={3} /> :
    cara === 'asustado' ? <ellipse cx={106} cy={92} rx={8} ry={10} fill="#7a2a2a" stroke={LINEA} strokeWidth={3} /> :
    cara === 'confundido' ? <path d="M 94 92 Q 100 86 106 92 Q 112 98 118 92" stroke={LINEA} strokeWidth={3.5} fill="none" /> :
    <path d="M 94 94 Q 106 88 118 94" stroke={LINEA} strokeWidth={3.5} fill="none" />;

  return (
    <svg viewBox="0 0 220 320" width={size * 0.733} height={size * 1.067} style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`piel-${tipo}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={c.piel} />
          <stop offset="1" stopColor={c.pielSombra} />
        </radialGradient>
        <linearGradient id={`ropa-${tipo}`} x1="0" x2="1">
          <stop offset="0" stopColor={c.ropaLuz} />
          <stop offset="0.55" stopColor={c.ropa} />
          <stop offset="1" stopColor={c.ropaSombra} />
        </linearGradient>
      </defs>
      {/* sombra en el piso */}
      <ellipse cx="105" cy="312" rx={52 + cuerpoY} ry={9} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${cuerpoY}) rotate(${inclina} 105 300)`}>
        {/* miembros de atrás */}
        <Miembro x={98} y={190} a1={pierna[1]} a2={rodilla[1]} l1={50} l2={48} ancho={26} color={c.pantalonSombra} sombra="#00000033" extremo={zapato(true)} />
        <Miembro x={98} y={120} a1={brazo[1]} a2={codo[1]} l1={40} l2={36} ancho={20} color={c.ropaSombra} sombra="#00000033" extremo={mano(true)} />
        {/* torso */}
        <path d="M 66 118 Q 66 104 82 102 L 126 102 Q 142 104 142 118 L 138 196 Q 104 206 70 196 Z" fill={`url(#ropa-${tipo})`} stroke={LINEA} strokeWidth={TRAZO} />
        {tipo === 'pro' ? (
          <>
            {/* campera con franja y cierre */}
            <path d="M 104 104 L 104 198" stroke={LINEA} strokeWidth={3} />
            <path d="M 70 150 L 138 150" stroke={c.detalle} strokeWidth={9} />
            <path d="M 70 150 L 138 150" stroke={LINEA} strokeWidth={2} strokeDasharray="0" opacity={0.3} />
            <path d="M 88 102 L 104 122 L 120 102" fill="#fff4e8" stroke={LINEA} strokeWidth={3} />
            {/* chapita con el logo naranja */}
            <circle cx="124" cy="128" r={8} fill={c.detalle} stroke={LINEA} strokeWidth={2.5} />
          </>
        ) : (
          <>
            {/* buzo gastado con manchas y bolsillo */}
            <path d="M 80 168 Q 104 176 128 168 L 126 190 Q 104 196 82 190 Z" fill={c.ropaSombra} stroke={LINEA} strokeWidth={3} />
            <ellipse cx="88" cy="132" rx={7} ry={5} fill="#6b5f4a" opacity={0.6} />
            <ellipse cx="122" cy="150" rx={5} ry={4} fill="#6b5f4a" opacity={0.5} />
            <path d="M 90 102 Q 104 114 118 102" fill="none" stroke={LINEA} strokeWidth={3} />
          </>
        )}
        <path d="M 70 192 Q 104 202 138 192 L 138 204 Q 104 214 70 204 Z" fill={c.pantalon} stroke={LINEA} strokeWidth={TRAZO} />
        {/* cabeza */}
        <g transform={`rotate(${pose === 'corre' ? -6 : 0} 104 100)`}>
          <rect x="94" y="88" width="20" height="20" fill={c.pielSombra} stroke={LINEA} strokeWidth={TRAZO} />
          <ellipse cx="62" cy="66" rx={9} ry={13} fill={c.pielSombra} stroke={LINEA} strokeWidth={TRAZO} />
          <ellipse cx="104" cy="62" rx={46} ry={48} fill={`url(#piel-${tipo})`} stroke={LINEA} strokeWidth={TRAZO} />
          {/* pelo */}
          {tipo === 'pro' ? (
            <path d="M 58 58 Q 52 10 104 12 Q 150 10 152 52 Q 142 30 118 34 Q 128 22 110 24 Q 96 40 70 36 Q 60 44 58 58 Z" fill={c.pelo} stroke={LINEA} strokeWidth={TRAZO} />
          ) : (
            <path d="M 58 60 Q 50 24 82 18 Q 104 6 128 18 Q 156 26 150 58 Q 146 40 134 40 Q 138 30 124 30 Q 118 42 104 36 Q 92 44 80 38 Q 70 46 58 60 Z" fill={c.pelo} stroke={LINEA} strokeWidth={TRAZO} />
          )}
          <path d="M 84 22 Q 100 16 114 20" stroke={c.peloLuz} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* nariz y cachetes */}
          <path d="M 104 66 Q 112 76 104 80" stroke={c.pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" />
          <ellipse cx="80" cy="80" rx={8} ry={5} fill="#ff8a7a" opacity={tipo === 'pro' ? 0.55 : 0.25} />
          <ellipse cx="130" cy="80" rx={8} ry={5} fill="#ff8a7a" opacity={tipo === 'pro' ? 0.55 : 0.25} />
          {ojos()}
          <path d={cejas} stroke={c.pelo} strokeWidth={5} fill="none" strokeLinecap="round" />
          {boca}
          {/* novato: gotas de sudor; pro: auricular */}
          {tipo === 'novato' && cara !== 'feliz' && [0, 1].map((k) => {
            const t = ((f + k * 15) % 30) / 30;
            return <path key={k} d={`M ${146 - k * 92} ${34 + t * 50} q 6 10 0 14 q -6 -4 0 -14 Z`} fill="#8fd0ff" stroke={LINEA} strokeWidth={2} opacity={1 - t * 0.5} />;
          })}
          {tipo === 'pro' && (
            <>
              <path d="M 60 50 Q 104 -10 150 50" stroke={LINEA} strokeWidth={5} fill="none" />
              <rect x="144" y="46" width="14" height="26" rx="6" fill={c.detalle} stroke={LINEA} strokeWidth={3} />
              <path d="M 150 72 Q 146 92 124 94" stroke={LINEA} strokeWidth={3} fill="none" />
            </>
          )}
        </g>
        {/* miembros de adelante */}
        <Miembro x={110} y={190} a1={pierna[0]} a2={rodilla[0]} l1={50} l2={48} ancho={26} color={c.pantalon} sombra={c.pantalonSombra} extremo={zapato(false)} />
        <Miembro x={110} y={120} a1={brazo[0]} a2={codo[0]} l1={40} l2={36} ancho={20} color={c.ropa} sombra={c.ropaSombra} extremo={mano(false, objetoMano)} />
      </g>
    </svg>
  );
};
