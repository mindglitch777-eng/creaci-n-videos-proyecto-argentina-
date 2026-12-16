import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {clamp, pop} from '../../lib/anim';
import {theme} from '../../theme';

export type EstiloKinetic = 'pop' | 'golpe' | 'subir' | 'maquina' | 'estirar';

const limpiar = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Tipografía cinética. Palabras en `resaltar` van con el color de acento.
export const KineticText: React.FC<{
  texto: string;
  estilo?: EstiloKinetic;
  resaltar?: string[];
  tamano?: number;
  inicio?: number;
  ritmo?: number; // frames entre palabra y palabra
  color?: string;
  acento?: string;
  align?: 'center' | 'left';
}> = ({texto, estilo = 'pop', resaltar = [], tamano, inicio = 0, ritmo = 4, color = theme.color.texto, acento = theme.color.acento, align = 'center'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const palabras = texto.split(/\s+/).filter(Boolean);
  const set = new Set(resaltar.map(limpiar));
  const maxLinea = palabras.reduce((a, w) => (w.length > a.length ? w : a), '');
  const size = tamano ?? Math.min(150, fitText({text: maxLinea + '  ', withinWidth: 900, fontFamily: theme.fuente, fontWeight: 900}).fontSize);

  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `${size * 0.05}px ${size * 0.25}px`, fontFamily: theme.fuente, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.03, textTransform: 'uppercase', textAlign: align, maxWidth: 940}}>
      {palabras.map((w, i) => {
        const d = inicio + i * ritmo;
        const destacada = set.has(limpiar(w));
        const c = destacada ? acento : color;
        let style: React.CSSProperties = {display: 'inline-block', color: c};
        if (estilo === 'pop') {
          const s = pop(frame, fps, d);
          style = {...style, transform: `scale(${s})`, opacity: s > 0.01 ? 1 : 0};
        } else if (estilo === 'golpe') {
          const s = interpolate(frame, [d, d + 5], [2.6, 1], clamp);
          const o = interpolate(frame, [d, d + 2], [0, 1], clamp);
          style = {...style, transform: `scale(${s})`, opacity: o};
        } else if (estilo === 'subir') {
          const p = pop(frame, fps, d, 120);
          style = {...style, transform: `translateY(${(1 - p) * size * 0.8}px)`, opacity: p, clipPath: 'inset(-20% -10% -20% -10%)'};
        } else if (estilo === 'estirar') {
          const p = pop(frame, fps, d, 140);
          style = {...style, transform: `scaleY(${interpolate(p, [0, 1], [0.1, 1])}) scaleX(${interpolate(p, [0, 1], [1.6, 1])})`, opacity: p};
        } else if (estilo === 'maquina') {
          style = {...style, opacity: frame >= d ? 1 : 0};
        }
        if (destacada) {
          style.textShadow = `0 0 40px ${acento}88`;
        }
        return (
          <span key={i} style={style}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
