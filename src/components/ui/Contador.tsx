import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {clamp} from '../../lib/anim';
import {theme} from '../../theme';

const fmt = (n: number, dec: number) => n.toLocaleString('es-AR', {minimumFractionDigits: dec, maximumFractionDigits: dec});

// Número que sube de `desde` a `hasta`. estilo "tragamonedas" gira cada dígito como un rodillo.
export const Contador: React.FC<{
  desde?: number;
  hasta: number;
  inicio?: number;
  duracion?: number;
  decimales?: number;
  prefijo?: string;
  sufijo?: string;
  estilo?: 'suave' | 'tragamonedas';
  tamano?: number;
  color?: string;
}> = ({desde = 0, hasta, inicio = 0, duracion = 45, decimales = 0, prefijo = '', sufijo = '', estilo = 'suave', tamano = 220, color = theme.color.texto}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [inicio, inicio + duracion], [0, 1], {...clamp, easing: Easing.out(Easing.exp)});
  const valor = desde + (hasta - desde) * t;
  const base: React.CSSProperties = {fontFamily: theme.fuente, fontWeight: 900, fontSize: tamano, color, fontVariantNumeric: 'tabular-nums', letterSpacing: -tamano * 0.04, lineHeight: 1};

  if (estilo === 'suave') {
    return <div style={base}>{prefijo}{fmt(valor, decimales)}{sufijo}</div>;
  }
  const final = fmt(hasta, decimales);
  return (
    <div style={{...base, display: 'flex', alignItems: 'center'}}>
      {prefijo}
      {final.split('').map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
        // cada rodillo frena un poco después que el anterior
        const fin = inicio + duracion * (0.55 + (0.45 * (i + 1)) / final.length);
        const giro = interpolate(frame, [inicio, fin], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.2))});
        const vueltas = 2 + i;
        const pos = (Number(ch) + 10 * vueltas) * giro;
        return (
          <span key={i} style={{display: 'inline-block', height: tamano, overflow: 'hidden', position: 'relative', width: tamano * 0.62}}>
            <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-pos * tamano}px)`, filter: giro < 0.95 ? `blur(${(1 - giro) * 6}px)` : 'none'}}>
              {Array.from({length: 10 * (vueltas + 1)}, (_, k) => (
                <div key={k} style={{height: tamano}}>{k % 10}</div>
              ))}
            </span>
          </span>
        );
      })}
      {sufijo}
    </div>
  );
};
