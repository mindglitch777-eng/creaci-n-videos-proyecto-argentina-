import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Grano} from './pro';
import {Logo} from '../fx/Logo';

// "No uses Claude sin estos 5 proyectos" (formato "no lo uses sin esto", 1,25M en español).
// Cada proyecto es un cartucho que entra en una consola-celular; la pantalla muestra el resultado literal.
const NARANJA = '#ff7a3d';
const ROJO = '#ff3b4e';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const rebote = Easing.out(Easing.back(2));
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const CARTUCHOS = [
  {nombre: 'CLIENTES', color: '#34d6ff', icono: '💬', lineas: ['Cliente: "¿precio del corte?"', 'Respuesta lista con tu tono', '+ turno ofrecido ✓']},
  {nombre: 'VENTAS', color: '#29d17a', icono: '💲', lineas: ['Presupuesto en 10 s', 'Seguimiento a los 2 días', 'Cierre: "¿te lo reservo?" ✓']},
  {nombre: 'CONTENIDO', color: '#ff3d8b', icono: '🎬', lineas: ['30 ideas de reels', 'Guion toma por toma', 'Texto + hashtags ✓']},
  {nombre: 'NÚMEROS', color: '#ffb347', icono: '📊', lineas: ['Ventas de la semana', 'Margen por producto', 'Qué subir y qué cortar ✓']},
  {nombre: 'EQUIPO', color: '#7b5cff', icono: '👥', lineas: ['Manual del empleado', 'Tareas del día', 'Mensaje al equipo ✓']},
];

const Fondo: React.FC<{f: number; tono: string}> = ({f, tono}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, ${tono}40 0%, #0b0812 55%, #040307 100%)`}} />
    <AbsoluteFill style={{background: `repeating-linear-gradient(0deg, transparent 0 3px, #ffffff06 3px 4px)`, transform: `translateY(${f % 4}px)`}} />
  </>
);

const Cartucho: React.FC<{c: (typeof CARTUCHOS)[number]; w?: number}> = ({c, w = 300}) => (
  <div style={{width: w, height: w * 1.1, borderRadius: `${w * 0.06}px ${w * 0.06}px ${w * 0.02}px ${w * 0.02}px`, background: `linear-gradient(160deg, #3a3a44, #1c1c22)`, border: `4px solid ${c.color}`, boxShadow: `0 20px 50px #000, 0 0 40px ${c.color}55`, position: 'relative'}}>
    <div style={{position: 'absolute', left: w * 0.08, right: w * 0.08, top: w * 0.08, height: w * 0.62, borderRadius: w * 0.04, background: `linear-gradient(160deg, ${c.color}, ${c.color}88)`, display: 'grid', placeItems: 'center', textAlign: 'center'}}>
      <div style={{fontSize: w * 0.24}}>{c.icono}</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.76, textAlign: 'center', fontSize: w * 0.12, fontWeight: 900, color: 'white'}}>{c.nombre}</div>
    <div style={{position: 'absolute', left: w * 0.15, right: w * 0.15, bottom: -w * 0.04, height: w * 0.06, display: 'flex', gap: 4}}>{Array.from({length: 10}, (_, k) => <div key={k} style={{flex: 1, background: '#d4af37'}} />)}</div>
  </div>
);

// Consola-celular con ranura arriba.
const Consola: React.FC<{children?: React.ReactNode; brillo: string}> = ({children, brillo}) => (
  <div style={{position: 'absolute', left: 540 - 330, top: 1100, width: 660, height: 760, borderRadius: 70, background: 'linear-gradient(140deg, #6b6f7a, #1d1f26 40%, #4a4d57 70%, #15161b)', boxShadow: `0 40px 90px #000, 0 0 80px ${brillo}55`, padding: 26}}>
    <div style={{position: 'absolute', left: 150, right: 150, top: -16, height: 30, borderRadius: 10, background: '#000'}} />
    <div style={{width: '100%', height: '100%', borderRadius: 50, background: '#06050a', overflow: 'hidden', position: 'relative'}}>{children}</div>
  </div>
);

export const CartuchoGancho: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const tacha = t01(f, 8, 16, rebote);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <Fondo f={f} tono={ROJO} />
      <div style={{position: 'absolute', left: 540 - 200, top: 340, width: 400, height: 400}}>
        <div style={{position: 'absolute', left: 60, top: 60}}><Logo marca="claude" size={280} /></div>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `40px solid ${ROJO}`, transform: `scale(${tacha})`, boxShadow: `0 0 60px ${ROJO}`}} />
        <div style={{position: 'absolute', left: 170, top: -20, width: 40, height: 440, background: ROJO, transform: `rotate(45deg) scaleY(${tacha})`}} />
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 80, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.02, textShadow: '0 8px 30px #000'}}>
        NO USES <span style={{color: NARANJA}}>CLAUDE</span> SIN ESTOS <span style={{color: NARANJA}}>5</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1140, display: 'flex', justifyContent: 'center', gap: 12}}>
        {CARTUCHOS.map((c, k) => (
          <div key={k} style={{transform: `translateY(${(1 - t01(f, 20 + k * 4, 34 + k * 4, rebote)) * 900}px) rotate(${(k - 2) * 6}deg)`}}><Cartucho c={c} w={172} /></div>
        ))}
      </div>
      {f > duracion - 5 && <AbsoluteFill style={{background: 'white', opacity: (f - (duracion - 5)) / 10}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// Un cartucho entra a la consola y la pantalla muestra lo que hace.
export const CartuchoItem: React.FC<Base & {n: number}> = ({n, duracion}) => {
  const f = useCurrentFrame();
  const c = CARTUCHOS[n - 1];
  const entra = t01(f, 0, 16, Easing.in(Easing.quad));
  const click = f >= 16;
  const temblor = click ? Math.max(0, 1 - (f - 16) / 8) * 10 : 0;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <Fondo f={f} tono={c.color} />
      <div style={{position: 'absolute', left: 50, top: 60, fontSize: 190, fontWeight: 900, lineHeight: 1, color: c.color, textShadow: `0 0 40px ${c.color}`}}>{n}</div>
      <div style={{position: 'absolute', left: 230, top: 90, fontSize: 40, opacity: 0.8, fontWeight: 700}}>PROYECTO</div>
      <div style={{position: 'absolute', left: 230, top: 136, fontSize: 84, fontWeight: 900, color: c.color}}>{c.nombre}</div>
      {/* resultado literal arriba (lo que muestra la pantalla, ampliado) */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, padding: 30, borderRadius: 34, background: '#120e1cf2', border: `3px solid ${c.color}`, boxShadow: `0 0 50px ${c.color}44`, opacity: t01(f, 20, 30), transform: `scale(${0.8 + t01(f, 20, 30, rebote) * 0.2})`}}>
        {c.lineas.map((l, k) => {
          const s = t01(f, 30 + k * 12, 40 + k * 12);
          return <div key={k} style={{...mono, fontSize: 38, padding: '12px 0', borderBottom: k < 2 ? '2px solid #ffffff14' : 'none', opacity: s, transform: `translateX(${(1 - s) * 50}px)`, color: k === 2 ? '#9effc0' : 'white'}}>{l}</div>;
        })}
      </div>
      <div style={{transform: `translate(${temblor * Math.sin(f * 3)}px, ${temblor}px)`}}>
        <Consola brillo={c.color}>
          <AbsoluteFill style={{background: click ? `radial-gradient(circle, ${c.color}55, #000 70%)` : '#000', display: 'grid', placeItems: 'center'}}>
            {click && <div style={{fontSize: 150, transform: `scale(${t01(f, 16, 26, rebote)})`}}>{c.icono}</div>}
          </AbsoluteFill>
        </Consola>
        <div style={{position: 'absolute', left: 540 - 130, top: 1100 - 290 + entra * 160, clipPath: `inset(0 0 ${entra * 55}% 0)`}}><Cartucho c={c} w={260} /></div>
      </div>
      {f > duracion - 5 && <AbsoluteFill style={{background: 'white', opacity: (f - (duracion - 5)) / 10}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};
