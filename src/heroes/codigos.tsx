import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Grano} from './pro';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';

// "10 CÓDIGOS": formato del outlier ~343x (mikeartificial). Estudio cálido, número gigante con brillo,
// barra de chat de vidrio con el código escrito y, abajo, el resultado literal de ese código.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const ORO = '#ffb347';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const rebote = Easing.out(Easing.back(2));

const Estudio: React.FC<{f: number; expresion: 'neutral' | 'feliz' | 'sorpresa' | 'concentrado'; brillo?: number}> = ({f, expresion, brillo = 0}) => (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #4a2a14 0%, #1a0f08 55%, #070403 100%)'}} />
    {/* planta a la izquierda, estante con luz cálida a la derecha */}
    <div style={{position: 'absolute', left: -60, top: 520, width: 380, height: 700, filter: 'blur(3px)', opacity: 0.8}}>
      {Array.from({length: 9}, (_, k) => <div key={k} style={{position: 'absolute', left: 60 + random(`pl${k}`) * 200, top: random(`pt${k}`) * 520, width: 150, height: 70, borderRadius: '100% 0', background: k % 2 ? '#c8a23a' : '#6f7a2a', transform: `rotate(${random(`pr${k}`) * 180 + Math.sin(f / 30 + k) * 3}deg)`}} />)}
    </div>
    <div style={{position: 'absolute', right: 30, top: 560, width: 200, height: 640, filter: 'blur(4px)', opacity: 0.7}}>
      {[0, 1, 2].map((k) => <div key={k} style={{height: 12, background: '#6b4a2e', marginTop: 190, boxShadow: `0 -30px 60px ${ORO}55`}} />)}
    </div>
    <div style={{position: 'absolute', left: 540 - 450, top: 760}}>
      <Persona f={f} size={900} expresion={expresion} luz={ORO} habla ropa="#efe6d8" peinado="corto" pelo="#1a120c" piel="#c98a64" id="cod" />
    </div>
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 18%, ${NARANJA}${Math.round(20 + brillo * 50).toString(16)}, transparent 45%)`}} />
  </>
);

const Barra: React.FC<{texto: string; n: number; t: number}> = ({texto, n, t}) => (
  <div style={{position: 'absolute', left: 120, right: 120, top: 330, height: 100, borderRadius: 50, background: 'linear-gradient(180deg, #ffffff3a, #ffffff14)', border: '2px solid #ffffff55', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', transform: `scale(${0.9 + t * 0.1})`, opacity: t, boxShadow: '0 20px 50px #000a', zIndex: 4}}>
    <div style={{width: 60, height: 60, borderRadius: 30, background: '#ffffff22', display: 'grid', placeItems: 'center', fontSize: 40}}>+</div>
    <div style={{flex: 1, fontSize: 50, fontWeight: 700}}>{texto.slice(0, n)}<span style={{opacity: n < texto.length ? 1 : 0}}>|</span></div>
    <div style={{width: 64, height: 64, borderRadius: 32, background: 'white', color: '#111', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 900}}>↑</div>
  </div>
);

// Gancho: título enorme + ícono de vidrio con el logo de Claude y la persona señalando a cámara.
export const CodGancho: React.FC<Base & {titulo: string}> = ({titulo}) => {
  const f = useCurrentFrame();
  const palabras = titulo.split(' ');
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <Estudio f={f} expresion="feliz" brillo={1} />
      <div style={{position: 'absolute', left: 540 - 130, top: 120 + (1 - t01(f, 0, 10, rebote)) * -200, width: 260, height: 260, borderRadius: 60, background: 'linear-gradient(160deg, #ffffff40, #ffffff10)', border: '3px solid #ffffffaa', boxShadow: `0 0 60px ${NARANJA}88`, display: 'grid', placeItems: 'center', backdropFilter: 'blur(10px)'}}>
        <Logo marca="claude" size={160} />
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 420, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 24, fontWeight: 900, fontSize: 92, lineHeight: 1.02, textAlign: 'center', textShadow: '0 8px 30px #000'}}>
        {palabras.map((p, k) => {
          const s = t01(f, 2 + k * 2, 8 + k * 2, rebote);
          const destacada = /^\d+$/.test(p) || p.toUpperCase() === 'CLAUDE';
          return <span key={k} style={{transform: `scale(${s})`, display: 'inline-block', color: destacada ? NARANJA : 'white'}}>{p}</span>;
        })}
      </div>
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// Cada código: número gigante, barra con el código tipeado y una tarjeta con el resultado (literal).
export const CodItem: React.FC<Base & {n: number; codigo: string; resultado: string[]; icono: string; titulo: string}> = ({n, codigo, resultado, icono, titulo, duracion}) => {
  const f = useCurrentFrame();
  const num = t01(f, 0, 8, rebote);
  const escribe = Math.floor(interpolate(f, [6, 6 + codigo.length * 1.6], [0, codigo.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const enviado = 8 + codigo.length * 1.6;
  const tarjeta = t01(f, enviado + 2, enviado + 12, rebote);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <Estudio f={f} expresion={n % 3 === 0 ? 'sorpresa' : 'neutral'} brillo={num} />
      {/* número enorme con brillo naranja detrás de la barra */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontWeight: 900, fontSize: 300, lineHeight: 1, color: NARANJA, transform: `scale(${0.6 + num * 0.4})`, opacity: num, textShadow: `0 0 40px ${NARANJA}, 0 0 120px ${NARANJA}`, zIndex: 2}}>{n}</div>
      <Barra texto={codigo} n={escribe} t={t01(f, 2, 10)} />
      {/* tarjeta resultado */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 470, padding: '24px 30px', borderRadius: 30, background: 'linear-gradient(160deg, #1d1530ee, #0d0a16ee)', border: `2px solid ${VIOLETA}88`, boxShadow: `0 30px 70px #000, 0 0 40px ${VIOLETA}44`, transform: `translateY(${(1 - tarjeta) * 60}px) scale(${0.8 + tarjeta * 0.2})`, opacity: tarjeta, zIndex: 5}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14}}>
          <div style={{fontSize: 54}}>{icono}</div>
          <div style={{fontWeight: 900, fontSize: 40, color: ORO}}>{titulo}</div>
        </div>
        {resultado.map((l, k) => {
          const s = t01(f, enviado + 10 + k * 6, enviado + 18 + k * 6);
          return <div key={k} style={{...mono, fontSize: 30, lineHeight: 1.35, opacity: s, transform: `translateX(${(1 - s) * 30}px)`, color: k === resultado.length - 1 ? '#9effc0' : '#e8e2ff'}}>{l}</div>;
        })}
      </div>
      {/* contador 1/10 abajo de la tarjeta */}
      <div style={{position: 'absolute', right: 60, top: 40, ...mono, fontSize: 30, padding: '8px 18px', borderRadius: 20, background: '#0008'}}>{n}/10</div>
      {f > duracion - 6 && <AbsoluteFill style={{background: NARANJA, opacity: (f - (duracion - 6)) / 12, mixBlendMode: 'overlay'}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};
