import React from 'react';
import {LOGOS} from './logos';

// Logo de marca sobre su "ficha" redondeada, como ícono de app. color="marca" usa el color oficial.
export const Logo: React.FC<{marca: keyof typeof LOGOS | string; size?: number; ficha?: boolean; color?: string}> = ({marca, size = 100, ficha = true, color}) => {
  const l = LOGOS[marca];
  if (!l) return null;
  const fondoIG = 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)';
  if (!ficha) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d={l.path} fill={color ?? l.color} />
      </svg>
    );
  }
  const fondo = marca === 'instagram' ? fondoIG : marca === 'tiktok' ? '#000' : l.color;
  return (
    <div style={{width: size, height: size, borderRadius: size * 0.24, background: fondo, display: 'grid', placeItems: 'center', boxShadow: `0 ${size * 0.08}px ${size * 0.25}px rgba(0,0,0,0.45)`, border: marca === 'tiktok' ? '2px solid #333' : 'none', flexShrink: 0}}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
        {marca === 'tiktok' && <path d={l.path} fill="#25F4EE" transform="translate(-0.6,-0.4)" />}
        {marca === 'tiktok' && <path d={l.path} fill="#FE2C55" transform="translate(0.6,0.4)" />}
        <path d={l.path} fill={color ?? 'white'} />
      </svg>
    </div>
  );
};
