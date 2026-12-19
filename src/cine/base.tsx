import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';

// ESTILO "CINE": kit reutilizable para que los videos no se vean hechos por IA.
// Reglas (de motion designers, ver docs/animacion-pro.md):
// 1. Un objeto se TRANSFORMA en otro (morph) en vez de fundir una imagen en otra.
// 2. Cámara que viaja por un mundo continuo, con desenfoque de movimiento direccional.
// 3. Tipografía editorial: palo seco pesado (Archivo Black) + serif itálica (Instrument Serif).
// 4. Escalonar todo (stagger) y dejar un "fantasma" del estado inicial.
// 5. Cada golpe visual tiene su sonido (sfx sintetizados en public/sfx).
// 6. Prohibido: glow en todo, degradé violeta-azul, nebulosas, rebotes exagerados, personajes SVG.
// 7. Grano de película + viñeta: textura física, no "render limpio de IA".

loadFont({family: 'Archivo Black', url: staticFile('fuentes/ArchivoBlack-Regular.ttf'), weight: '400'});
loadFont({family: 'Instrument Serif', url: staticFile('fuentes/InstrumentSerif-Regular.ttf'), weight: '400'});
loadFont({family: 'Instrument Serif', url: staticFile('fuentes/InstrumentSerif-Italic.ttf'), weight: '400', style: 'italic'});
loadFont({family: 'Inter', url: staticFile('fuentes/Inter.woff2'), weight: '100 900'});

export const C = {
  fondo: '#0b0a09',
  superficie: '#171513',
  superficie2: '#211e1b',
  borde: 'rgba(255,255,255,0.09)',
  tinta: '#f4efe6',
  suave: 'rgba(244,239,230,0.55)',
  naranja: '#ff7a3d',
  rojo: '#ff4a3d',
  verde: '#3ddc84',
};
export const F = {
  pesada: "'Archivo Black', 'Inter', sans-serif",
  serif: "'Instrument Serif', Georgia, serif",
  ui: "'Inter', sans-serif",
};

export const outExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const t01 = (f: number, a: number, b: number, e: (x: number) => number = outExpo) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const resorte = (f: number, fps: number, desde: number, rigidez = 180, amort = 18) =>
  f < desde ? 0 : spring({frame: f - desde, fps, config: {stiffness: rigidez, damping: amort, mass: 0.9}});

// Grano de película animado (cambia cada 2 cuadros, "en dos" como animación hecha a mano) + viñeta.
export const Grano: React.FC<{fuerza?: number}> = ({fuerza = 0.11}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 50}}>
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: fuerza, mixBlendMode: 'overlay'}}>
        <filter id={`grano${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grano${seed})`} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, transparent 40%, rgba(0,0,0,0.65) 100%)'}} />
    </AbsoluteFill>
  );
};

// Desenfoque direccional (motion blur barato): SVG feGaussianBlur con desvío solo en un eje.
export const FiltroMovimiento: React.FC<{id: string; x?: number; y?: number}> = ({id, x = 0, y = 0}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={`${Math.max(0, x).toFixed(2)} ${Math.max(0, y).toFixed(2)}`} />
    </filter>
  </svg>
);

// Temblor de cámara que decae: se suma en cada golpe.
export const temblor = (f: number, golpes: number[], fuerza = 22) => {
  let x = 0, y = 0;
  for (const g of golpes) {
    const d = f - g;
    if (d < 0 || d > 12) continue;
    const k = (1 - d / 12) ** 2 * fuerza;
    x += (random(`tx${g}-${d}`) - 0.5) * 2 * k;
    y += (random(`ty${g}-${d}`) - 0.5) * 2 * k;
  }
  return {x, y};
};

export type Palabra = {text: string; startMs: number; endMs: number; tramo?: string};

// Subtítulos cinéticos: 1-3 palabras por golpe, cada palabra salta al entrar, la activa en naranja.
export const Subs: React.FC<{palabras: Palabra[]; ocultarHasta?: number; resaltar?: string[]; top?: number}> = ({palabras, ocultarHasta = 0, resaltar = [], top = 1300}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (f / fps) * 1000;
  // Agrupar en bloques cortos que cortan en puntuación
  const bloques: Palabra[][] = [];
  let cur: Palabra[] = [];
  palabras.forEach((p, i) => {
    cur.push(p);
    const corta = /[.…:,?!]$/.test(p.text) || cur.length >= 3 || (palabras[i + 1] && palabras[i + 1].tramo !== p.tramo);
    if (corta) { bloques.push(cur); cur = []; }
  });
  if (cur.length) bloques.push(cur);
  const b = bloques.find((bl, i) => ms >= bl[0].startMs && (i === bloques.length - 1 || ms < bloques[i + 1][0].startMs));
  if (!b || ms < ocultarHasta) return null;
  const limpio = (s: string) => s.replace(/[…]/g, '').replace(/[.,:]$/, '');
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', zIndex: 40}}>
      {b.map((p, i) => {
        const fi = (p.startMs / 1000) * fps;
        const s = resorte(f, fps, fi - 1, 320, 20);
        const activa = ms >= p.startMs && ms < p.endMs + 80;
        const marcada = resaltar.some((r) => limpio(p.text).toLowerCase() === r.toLowerCase());
        return (
          <span key={i} style={{fontFamily: F.pesada, fontSize: 80, lineHeight: 1.08, textTransform: 'uppercase', color: marcada ? C.naranja : C.tinta, opacity: ms >= p.startMs - 40 ? 1 : 0, transform: `translateY(${(1 - s) * 28}px) scale(${0.82 + 0.18 * s})`, display: 'inline-block', textShadow: '0 6px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.8)', WebkitTextStroke: activa && !marcada ? '0px' : undefined, filter: activa ? 'none' : 'brightness(0.92)'}}>
            {limpio(p.text)}
          </span>
        );
      })}
    </div>
  );
};

export type Sfx = {f: number; s: string; v?: number};
export const PistaSfx: React.FC<{lista: Sfx[]}> = ({lista}) => (
  <>
    {lista.map((x, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(x.f))} durationInFrames={90} layout="none">
        <Audio src={staticFile(`sfx/${x.s}.wav`)} volume={x.v ?? 0.5} />
      </Sequence>
    ))}
  </>
);

// Asigna a cada palabra el tramo en el que cae (por tiempo), por si el timeline no lo trae.
export const conTramos = <T extends {tramos: {id: string; inicioMs: number; finMs: number}[]; palabras: Palabra[]}>(t: T): T => ({
  ...t,
  palabras: t.palabras.map((p) => p.tramo ? p : {...p, tramo: (t.tramos.find((x) => p.startMs >= x.inicioMs - 60 && p.startMs < x.finMs + 120) ?? t.tramos[t.tramos.length - 1]).id}),
});
