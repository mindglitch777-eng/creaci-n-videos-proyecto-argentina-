import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {FondoPro, Grano, vidrio} from './pro';
import {CapaEstilo, type Estilo} from './pro2';
import {Persona, type Expresion, type Peinado} from '../fx/Persona';

// RESULTADO EN EL TIEMPO: línea de tiempo Día 1 → Mes 3 con plata (como cuenta), mensajes, agenda y horas.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const ROSA = '#ff3d7f';
const VERDE = '#5aff8a';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const pesos = (n: number, m = '$') => m + (Math.round(n / (n >= 1e6 ? 10000 : n >= 1e4 ? 100 : 10)) * (n >= 1e6 ? 10000 : n >= 1e4 ? 100 : 10)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type Etapa = {t: string; plata: number; chats: number; agenda: number; horas: number; nota: string; expresion?: Expresion; salida?: string};
type Look = {piel?: string; pelo?: string; peinado?: Peinado; ropa?: string; anteojos?: boolean; barba?: boolean};

export const ProTiempo: React.FC<Base & Look & {etapas: Etapa[]; cuenta: string; estilo?: Estilo; titulo?: string; moneda?: string; etiquetaPlata?: string}> = ({etapas, cuenta, moneda = '$', etiquetaPlata = 'PLATA EXTRA ACUMULADA (LA CUENTA)', estilo = 'vidrio', titulo = 'LO QUE PASA EN 3 MESES', acento, duracion, ...look}) => {
  const f = useCurrentFrame();
  const n = etapas.length;
  const paso = (duracion - 24) / n;
  const pos = Math.max(0, Math.min(n - 1, (f - 10) / paso));
  const i = Math.floor(pos);
  const fr = t01(pos - i, 0, 0.35);
  const a = etapas[i];
  const b = etapas[Math.min(n - 1, i + 1)];
  const mix = (k: keyof Etapa) => (a[k] as number) + ((b[k] as number) - (a[k] as number)) * (i + 1 < n ? t01(pos - i, 0.6, 1) : 0);
  const plata = mix('plata');
  const chats = Math.round(mix('chats'));
  const agenda = mix('agenda');
  const horas = mix('horas');
  const cambio = f > 10 && Math.abs((f - 10) % paso) < 3;
  const maxPlata = etapas[n - 1].plata || 1;
  const fin = t01(f, duracion - 26, duracion - 14);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <FondoPro f={f} tono={acento} piso={false} />
      <CapaEstilo estilo={estilo} f={f} />
      {/* encabezado + línea de tiempo */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', ...mono, fontSize: 26, letterSpacing: 6, color: acento}}>{titulo}</div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 170, height: 120}}>
        <div style={{position: 'absolute', left: 30, right: 30, top: 30, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.15)'}} />
        <div style={{position: 'absolute', left: 30, top: 30, height: 6, borderRadius: 3, width: `calc(${(pos / (n - 1)) * 100}% - ${(pos / (n - 1)) * 60}px)`, background: `linear-gradient(90deg, ${CIAN}, ${acento})`, boxShadow: `0 0 20px ${acento}`}} />
        {etapas.map((e, k) => {
          const on = k <= pos + 0.01;
          return (
            <div key={k} style={{position: 'absolute', left: `calc(${(k / (n - 1)) * 100}% - ${(k / (n - 1)) * 60}px)`, top: 12, width: 60, textAlign: 'center'}}>
              <div style={{width: 42, height: 42, margin: '0 auto', borderRadius: '50%', background: on ? `radial-gradient(circle at 35% 30%, #fff, ${acento})` : 'rgba(255,255,255,0.12)', boxShadow: on ? `0 0 24px ${acento}` : undefined, transform: `scale(${k === i ? 1.2 : 1})`}} />
              <div style={{...mono, fontSize: 20, marginTop: 8, whiteSpace: 'nowrap', marginLeft: -40, marginRight: -40, color: on ? 'white' : '#ffffff55'}}>{e.t}</div>
            </div>
          );
        })}
      </div>
      {/* etapa actual gigante */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 320, textAlign: 'center', fontWeight: 900, fontSize: 110, letterSpacing: -3, lineHeight: 1, transform: `scale(${0.85 + fr * 0.15})`, opacity: 0.4 + fr * 0.6, backgroundImage: `linear-gradient(180deg, #fff, ${acento})`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 30px ${acento}66)`}}>{a.t}</div>
      {/* tarjeta plata */}
      <div style={{position: 'absolute', left: 70, top: 470, width: 560, ...vidrio(VERDE), padding: '22px 28px', borderColor: `${VERDE}88`}}>
        <div style={{...mono, fontSize: 20, letterSpacing: 3, color: VERDE}}>{etiquetaPlata}</div>
        <div style={{fontWeight: 900, fontSize: pesos(etapas[n - 1].plata, moneda).length > 10 ? 60 : 74, lineHeight: 1.05, whiteSpace: 'nowrap', backgroundImage: `linear-gradient(180deg, #fff, ${VERDE})`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 20px ${VERDE}66)`}}>+{pesos(plata, moneda)}</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 8, height: 120, marginTop: 10}}>
          {etapas.map((e, k) => (
            <div key={k} style={{flex: 1, borderRadius: 10, height: `${Math.max(0.05, (k <= i ? (k === i ? plata : e.plata) : 0) / maxPlata) * 100}%`, background: `linear-gradient(180deg, ${VERDE}, #1a6a3a)`, boxShadow: k === i ? `0 0 24px ${VERDE}` : undefined, minHeight: 6, opacity: k <= i ? 1 : 0.15}} />
          ))}
        </div>
      </div>
      {/* tarjeta mensajes */}
      <div style={{position: 'absolute', left: 660, top: 470, width: 350, ...vidrio(chats > 5 ? ROSA : CIAN), padding: '20px 24px', textAlign: 'center'}}>
        <div style={{...mono, fontSize: 18, letterSpacing: 2, color: chats > 5 ? ROSA : CIAN}}>SIN RESPONDER</div>
        <div style={{position: 'relative', display: 'inline-block', marginTop: 6}}>
          <div style={{fontSize: 80}}>💬</div>
          <div style={{position: 'absolute', right: -24, top: -6, minWidth: 64, height: 64, borderRadius: 32, background: chats > 0 ? ROSA : VERDE, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 34, boxShadow: `0 0 20px ${chats > 0 ? ROSA : VERDE}`, padding: '0 10px'}}>{chats > 0 ? chats : '✓'}</div>
        </div>
      </div>
      {/* tarjeta horas */}
      <div style={{position: 'absolute', left: 660, top: 680, width: 350, ...vidrio(VIOLETA), padding: '18px 24px', textAlign: 'center'}}>
        <div style={{...mono, fontSize: 18, letterSpacing: 2, color: VIOLETA}}>HORAS LIBRES / SEMANA</div>
        <div style={{fontWeight: 900, fontSize: 64, lineHeight: 1.1}}>+{Math.round(horas)} h</div>
        <div style={{height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.12)', marginTop: 6}}><div style={{width: `${Math.min(100, (horas / Math.max(1, etapas[n - 1].horas)) * 100)}%`, height: 10, borderRadius: 5, background: VIOLETA, boxShadow: `0 0 14px ${VIOLETA}`}} /></div>
      </div>
      {/* agenda que se llena */}
      <div style={{position: 'absolute', left: 70, top: 790, width: 560, ...vidrio(CIAN), padding: '16px 22px'}}>
        <div style={{...mono, fontSize: 18, letterSpacing: 2, color: CIAN, marginBottom: 8}}>AGENDA DE LA SEMANA</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6}}>
          {Array.from({length: 21}, (_, k) => {
            const lleno = random(`ag${k}`) < agenda;
            return <div key={k} style={{height: 26, borderRadius: 6, background: lleno ? `linear-gradient(180deg, ${CIAN}, ${VIOLETA})` : 'rgba(255,255,255,0.08)', boxShadow: lleno ? `0 0 10px ${CIAN}66` : undefined}} />;
          })}
        </div>
      </div>
      {/* nota de la etapa */}
      <div key={i} style={{position: 'absolute', left: 70, right: 70, top: 920, ...vidrio(acento), padding: '16px 26px', fontSize: 38, fontWeight: 800, lineHeight: 1.15, opacity: fr, transform: `translateY(${(1 - fr) * 20}px)`}}>{a.nota}</div>
      {/* cuenta final */}
      <div style={{position: 'absolute', left: 70, right: 420, top: 1070, ...mono, fontSize: 24, color: '#ffffffcc', opacity: fin, lineHeight: 1.3}}>{cuenta}</div>
      {/* reloj del dueño */}
      {a.salida && <div style={{position: 'absolute', left: 70, top: 1180, ...mono, fontSize: 28, color: '#ffd9c4', opacity: fr}}>🕕 Se va a casa a las {a.salida}</div>}
      <div style={{position: 'absolute', left: 1080 - 400, top: 1420}}><Persona f={f} size={380} expresion={a.expresion ?? 'neutral'} luz={acento} id="tie" {...look} /></div>
      {cambio && <AbsoluteFill style={{background: acento, opacity: 0.12, mixBlendMode: 'screen'}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};
