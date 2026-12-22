import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PistaSfx, type Sfx} from '../cine/base';
import type {TL} from '../cine/kit2';
import {Subs, type Titulo} from './capa';

// Capa de letras del estilo Cine 3D (marca/ESTILO.md): Archivo Black derecho y sin borde, viñeteado, grano y cortes secos.
const sale = (t: number, a: number, d: number) => 1 - (1 - Math.min(1, Math.max(0, (t - a) / d))) ** 4;
const RUIDO = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="300" height="300" filter="url(#n)"/></svg>')}")`;

export const Cine3D: React.FC<{tl: TL; video: string; cortes: number[]; titulos: Titulo[]; sfx: Sfx[]; clave: string[]}> = ({tl, video, cortes, titulos, sfx, clave}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill style={{background: '#07060B'}}>
      <OffthreadVideo src={staticFile(video)} muted style={{width: 1080, height: 1920}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(4,3,8,.6) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: RUIDO, backgroundPosition: `${(f * 97) % 300}px ${(f * 61) % 300}px`, opacity: 0.07, mixBlendMode: 'overlay'}} />
      {titulos.map((q) => { if (t < q.t0 || t >= q.t1) return null; const linea = (txt: string, a: number, size: number, color: string) => { const k = q.t0 === 0 ? 1 : sale(t, a, 0.4); return <div style={{overflow: 'hidden', padding: '0.16em 0 0.04em'}}><div style={{fontSize: size, color, transform: `translateY(${(1 - k) * 110}%)`}}>{txt}</div></div>; }; return (
        <div key={q.t0} style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', fontFamily: 'Archivo Black', lineHeight: 1, letterSpacing: -3, whiteSpace: 'nowrap', transform: `scale(${1 + (t - q.t0) * 0.012})`}}>
          {linea(q.a, q.t0, q.sa ?? 110, '#FFF4E6')}{q.b && linea(q.b, q.b0 ?? q.t0 + 0.08, q.sb ?? 130, '#FF7A3D')}
        </div>); })}
      <AbsoluteFill style={{background: '#FFE9D2', opacity: Math.max(0, 0.4 - f * 0.08)}} />
      <Subs palabras={tl.palabras} clave={clave} t={t} />
      <PistaSfx lista={[{f: 0, s: 'sub', v: 0.8}, {f: 0, s: 'golpe', v: 0.5}, ...cortes.slice(1).map((c) => ({f: c * fps - 3, s: 'whoosh', v: 0.22})), ...sfx]} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};
