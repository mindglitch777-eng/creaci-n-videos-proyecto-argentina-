import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {PistaSfx, type Palabra, type Sfx} from '../cine/base';
import type {TL} from '../cine/kit2';

// Capa de letras del estilo Historieta (marca/ESTILO.md): títulos Bangers, onomatopeyas, subtítulos y cambios de viñeta.
loadFont({family: 'Bangers', url: staticFile('fuentes/Bangers.woff2'), weight: '400'});
const TINTA = '#120d1a';
const pop = (t: number, a: number, d = 0.2) => { const k = Math.min(1, Math.max(0, (t - a) / d)); return k <= 0 ? 0 : 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2; };
const borde = (w: number): React.CSSProperties => ({paintOrder: 'stroke', WebkitTextStroke: `${w}px ${TINTA}`});

export type Titulo = {t0: number; t1: number; a: string; b?: string; color?: string; sa?: number; sb?: number; b0?: number; y?: number; giro?: number; f?: string};
export type Ono = {t: number; txt: string; x: number; y: number; giro?: number; size?: number; color?: string};

export const Subs: React.FC<{palabras: Palabra[]; clave: string[]; t: number}> = ({palabras, clave, t}) => {
  const L: Palabra[][] = []; let q: Palabra[] = [];
  palabras.forEach((p) => { q.push(p); if (/[.,:?!]$/.test(p.text) || q.length >= 3 || q.map((x) => x.text).join(' ').length > 15) { L.push(q); q = []; } }); if (q.length) L.push(q);
  const i = L.findIndex((b, j) => t * 1000 >= b[0].startMs - 40 && (j === L.length - 1 || t * 1000 < L[j + 1][0].startMs - 40)); if (i < 0) return null;
  const b = L[i], limpio = (s: string) => s.replace(/[.,:]$/, '');
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 1640, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: 'Archivo Black', fontSize: Math.min(80, 1500 / b.map((p) => limpio(p.text)).join(' ').length), lineHeight: 1, letterSpacing: -1, transform: `scale(${0.85 + 0.15 * pop(t, b[0].startMs / 1000 - 0.04, 0.14)})`, ...borde(20)}}>
      {b.map((p, j) => <span key={j} style={{color: clave.some((c) => c.toLowerCase() === limpio(p.text).toLowerCase()) ? '#FF8A4A' : '#fff'}}>{limpio(p.text)}{j < b.length - 1 ? ' ' : ''}</span>)}
    </div>
  );
};

export const Historieta: React.FC<{tl: TL; video: string; cortes: number[]; colores: string[]; titulos: Titulo[]; onos: Ono[]; sfx: Sfx[]; clave: string[]}> = ({tl, video, cortes, colores, titulos, onos, sfx, clave}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill style={{background: TINTA}}>
      <OffthreadVideo src={staticFile(video)} muted style={{width: 1080, height: 1920}} />
      {onos.map((o) => { const u = t - o.t; if (u < 0 || u > 0.75) return null; const k = pop(t, o.t, 0.12); return <div key={o.t} style={{position: 'absolute', left: o.x, top: o.y, transform: `translate(-50%,-50%) rotate(${(o.giro ?? -12) + Math.sin(u * 60) * 3 * Math.exp(-u * 7)}deg) scale(${k * (1 + u * 0.12)})`, opacity: u > 0.65 ? 0 : 1, fontFamily: 'Bangers', fontSize: o.size ?? 190, lineHeight: 1, whiteSpace: 'nowrap', color: o.color ?? '#FFE14A', ...borde(30)}}>{o.txt}</div>; })}
      {titulos.map((q) => { if (t < q.t0 || t >= q.t1) return null; const k = q.t0 === 0 ? 1 + 0.06 * Math.exp(-t * 12) : pop(t, q.t0, 0.2), kb = q.b0 ? pop(t, q.b0, 0.16) : 1; return (
        <div key={q.t0} style={{position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center', fontFamily: 'Bangers', lineHeight: 0.98, whiteSpace: 'nowrap', transform: `rotate(-4deg) scale(${k})`, ...borde(28)}}>
          <div style={{fontSize: q.sa ?? 170, color: '#fff'}}>{q.a}</div>{q.b && <div style={{fontSize: q.sb ?? 170, color: q.color ?? '#FFC83D', transform: `scale(${kb})`}}>{q.b}</div>}
        </div>); })}
      {/* cambio de viñeta: una franja de tinta y color cruza tapando el corte */}
      {cortes.slice(1).map((c, i) => { const u = (t - c) * fps; if (u < -4 || u > 4.9) return null; const x = (i % 2 ? -1 : 1) * (0 - u / 4) * 1750; return <div key={c} style={{position: 'absolute', left: -340, width: 1760, top: -200, height: 2320, transform: `translateX(${x}px) skewX(-14deg)`, background: colores[(i + 1) % colores.length], borderLeft: `34px solid ${TINTA}`, borderRight: `34px solid ${TINTA}`, boxSizing: 'border-box'}} />; })}
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 0.45 - f * 0.12)}} />
      <Subs palabras={tl.palabras} clave={clave} t={t} />
      <PistaSfx lista={[{f: 0, s: 'flash', v: 0.55}, {f: 0, s: 'sub', v: 0.8}, ...cortes.slice(1).map((c) => ({f: c * fps - 4, s: 'whoosh', v: 0.4})), ...onos.map((o) => ({f: o.t * fps, s: 'golpe', v: 0.6})), ...sfx]} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};
