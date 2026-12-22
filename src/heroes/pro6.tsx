import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {vidrio, Cinetica} from './pro';
import {Escena, type Estilo} from './pro2';
import {Persona, type Expresion, type Peinado} from '../fx/Persona';

// GANCHO EXAGERADO: el resultado/el problema se VE en el cuadro 1, movimiento desde el frame 0, frase gigante a los 0,2 s.
const ROSA = '#ff3d7f';
const VERDE = '#5aff8a';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const ease = (x: number) => curva(Math.max(0, Math.min(1, x)));
const t01 = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type Modo = 'explota' | 'robo' | 'agenda' | 'boveda' | 'grafico' | 'sueldos';
type Look = {piel?: string; pelo?: string; peinado?: Peinado; ropa?: string; anteojos?: boolean; barba?: boolean};
type Props = Base & Look & {
  modo: Modo; frase: string; resaltar?: string[]; estilo?: Estilo;
  hasta?: number; // explota: mensajes; agenda: turnos vacíos
  monto?: string; // robo: monto de la comisión
  valor?: number; // agenda: plata por turno
  rival?: string; mensajes?: string[]; sello?: string; celda?: string; vacio?: string; unidad?: string;
  codigos?: string[]; puestos?: [string, number][]; precio?: string;
};

const Telefono: React.FC<{children: React.ReactNode; w?: number; h?: number; style?: React.CSSProperties}> = ({children, w = 440, h = 860, style}) => (
  <div style={{position: 'absolute', width: w, height: h, borderRadius: 64, padding: 16, background: 'linear-gradient(145deg, #e9e9f2, #6b6b7a 40%, #2a2a34)', boxShadow: '0 60px 120px #000c, inset 0 0 0 2px #ffffff55', ...style}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 50, overflow: 'hidden', background: '#0b0f14'}}>
      {children}
      <div style={{position: 'absolute', left: '50%', top: 14, width: 120, height: 30, marginLeft: -60, borderRadius: 15, background: '#000'}} />
    </div>
  </div>
);

const MSJ_DEF = ['¿Precio?', '¿Sigue disponible?', 'Hola, info', '¿Hacen financiación?', '¿Puedo ir hoy?', '¿Toman usado?', 'Hola!!', '¿Me pasás fotos?'];
const NOMBRES = ['Martín', 'Sofi', 'Javier', 'Caro', 'Lucas', 'Vale', 'Diego', 'Flor', 'Nico', 'Ana'];

const Grieta: React.FC<{t: number}> = ({t}) => (
  <svg width={408} height={828} viewBox="0 0 408 828" style={{position: 'absolute', left: 0, top: 0, opacity: t}}>
    {[[200, 380, 60, 120], [200, 380, 360, 200], [200, 380, 90, 700], [200, 380, 330, 760], [200, 380, 400, 420], [200, 380, 0, 330]].map(([x1, y1, x2, y2], k) => (
      <polyline key={k} points={`${x1},${y1} ${(x1 + x2) / 2 + (k % 2 ? 30 : -30)},${(y1 + y2) / 2} ${x1 + (x2 - x1) * t},${y1 + (y2 - y1) * t}`} fill="none" stroke="white" strokeWidth={4} style={{filter: 'drop-shadow(0 0 6px #fff)'}} />
    ))}
  </svg>
);

export const ProGancho: React.FC<Props> = ({modo, frase, resaltar = [], estilo = 'vidrio', hasta = 47, monto = 'USD 3.000', valor = 60000, rival = 'LA COMPETENCIA', mensajes = MSJ_DEF, sello, celda, vacio = 'VACÍO', unidad = 'TURNOS', codigos = [], puestos = [], precio = 'USD 20', acento, duracion, ...look}) => {
  const f = useCurrentFrame();
  const punch = 1 + Math.max(0, 1 - f / 6) * 0.05; // frase entra grande y se asienta
  const golpe = modo === 'boveda' ? 16 : modo === 'grafico' ? Math.round(duracion * 0.45) : modo === 'sueldos' ? Math.min(66, Math.round(duracion * 0.6)) : modo === 'explota' ? Math.round(duracion * 0.55) : modo === 'robo' ? Math.round(duracion * 0.5) : Math.round(duracion * 0.7);
  const sac = (f < 8 ? 26 : 6) + (f >= golpe && f < golpe + 14 ? (1 - (f - golpe) / 14) * 50 : 0);
  const flash = Math.max(0, 1 - Math.abs(f - golpe) / 4);
  const zoom = interpolate(f, [0, duracion], [1.12, 1.0]);
  let exp: Expresion = 'sorpresa';
  if (modo === 'robo' && f > golpe) exp = 'enojado';
  if (modo === 'agenda') exp = f < golpe ? 'cansado' : 'sorpresa';
  const conPersona = modo !== 'sueldos';
  return (
    <Escena estilo={estilo} acento={acento} sacudon={sac} piso={false}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {modo === 'explota' && (() => {
          const n = Math.min(hasta, Math.floor(interpolate(f, [0, golpe], [3, hasta], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)})));
          const vib = (random(`v${f}`) - 0.5) * (6 + n / 3);
          return (
            <>
              <Telefono style={{left: 540 - 220 + vib, top: 400, transform: `rotate(${vib / 4}deg) scale(${f >= golpe ? 1.06 : 1})`}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 54, padding: '0 22px', ...mono, fontSize: 24, color: '#9aa', display: 'flex', justifyContent: 'space-between'}}><span>Chats</span><span style={{color: ROSA}}>sin responder</span></div>
                {Array.from({length: 9}, (_, k) => {
                  const idx = n - 1 - k;
                  if (idx < 0) return null;
                  return (
                    <div key={idx} style={{position: 'absolute', left: 14, right: 14, top: 100 + k * 80, height: 70, borderRadius: 16, background: k === 0 ? '#1f2d24' : '#141a20', display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px'}}>
                      <div style={{width: 46, height: 46, borderRadius: '50%', background: `hsl(${(idx * 47) % 360} 60% 55%)`}} />
                      <div style={{flex: 1, overflow: 'hidden'}}><div style={{fontSize: 22, fontWeight: 800}}>{NOMBRES[idx % NOMBRES.length]}</div><div style={{fontSize: 20, color: '#aab', whiteSpace: 'nowrap'}}>{mensajes[idx % mensajes.length]}</div></div>
                      <div style={{minWidth: 34, height: 34, borderRadius: 17, background: VERDE, color: '#000', fontSize: 18, fontWeight: 900, display: 'grid', placeItems: 'center'}}>{1 + (idx % 3)}</div>
                    </div>
                  );
                })}
                <Grieta t={t01(f, golpe, golpe + 6)} />
              </Telefono>
              {/* badge gigante */}
              <div style={{position: 'absolute', left: 540 + 150, top: 360, minWidth: 190, height: 190, padding: '0 20px', borderRadius: 95, background: `radial-gradient(circle at 35% 30%, #ff8fb0, ${ROSA})`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 104, boxShadow: `0 0 80px ${ROSA}`, transform: `scale(${1 + (f % 6 < 3 ? 0.08 : 0)})`}}>{n}</div>
              {/* burbujas que escapan del teléfono */}
              {f >= golpe && Array.from({length: 16}, (_, k) => {
                const t = f - golpe;
                const a = random(`ba${k}`) * Math.PI * 2;
                const v = 14 + random(`bv${k}`) * 22;
                return <div key={k} style={{position: 'absolute', left: 540 + Math.cos(a) * v * t - 120, top: 760 + Math.sin(a) * v * t, padding: '14px 22px', borderRadius: 26, background: '#1f6b46', fontSize: 30 + t, fontWeight: 700, whiteSpace: 'nowrap', opacity: Math.max(0, 1 - t / 40), boxShadow: '0 10px 30px #000a'}}>{mensajes[k % mensajes.length]}</div>;
              })}
            </>
          );
        })()}
        {modo === 'robo' && (() => {
          const tira = t01(f, golpe, golpe + 10, Easing.in(Easing.cubic));
          return (
            <>
              <div style={{position: 'absolute', left: 540 - 330 + tira * 700, top: 440 - tira * 60, width: 660, height: 340, ...vidrio(VERDE), borderRadius: 40, transform: `rotate(${-4 + tira * 30}deg) scale(${1 - tira * 0.5})`, filter: tira > 0 ? `blur(${tira * 8}px)` : undefined, opacity: 1 - tira * 0.6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{...mono, fontSize: 28, letterSpacing: 6, color: VERDE}}>TU COMISIÓN</div>
                <div style={{fontWeight: 900, fontSize: 130, color: VERDE, textShadow: `0 0 40px ${VERDE}`}}>{monto}</div>
              </div>
              {/* chat: visto hace 4 h */}
              <div style={{position: 'absolute', left: 120, top: 820, padding: '18px 28px', borderRadius: 26, background: '#2a1018', border: `3px solid ${ROSA}`, fontSize: 38, fontWeight: 800, color: ROSA, opacity: t01(f, 6, 12), transform: `scale(${1 + (f % 10 < 5 ? 0.04 : 0)})`}}>Respondiste 4 h tarde ⏱</div>
              {/* teléfono rival */}
              <Telefono w={300} h={560} style={{left: 760, top: 560 - (1 - t01(f, golpe - 8, golpe)) * 900, transform: 'rotate(8deg)'}}>
                <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', padding: 20}}><div><div style={{...mono, fontSize: 22, color: '#aab'}}>{rival}</div><div style={{fontWeight: 900, fontSize: 44, color: VERDE, marginTop: 20, opacity: t01(f, golpe + 6, golpe + 12)}}>+ {monto}</div></div></div>
              </Telefono>
              {sello && f >= golpe + 6 && <div style={{position: 'absolute', left: 540 - 330, top: 600, width: 660, textAlign: 'center', border: `12px solid ${ROSA}`, borderRadius: 24, color: ROSA, fontWeight: 900, fontSize: 96, letterSpacing: 4, padding: '16px 0', transform: `rotate(-10deg) scale(${interpolate(t01(f, golpe + 6, golpe + 11), [0, 1], [3, 1])})`, textShadow: `0 0 30px ${ROSA}`, boxShadow: `0 0 60px ${ROSA}88`}}>{sello}</div>}
            </>
          );
        })()}
        {modo === 'agenda' && (() => {
          const celdas = 12;
          const vac = Math.min(hasta, Math.floor(interpolate(f, [4, golpe], [0, hasta], {extrapolateRight: 'clamp'})));
          return (
            <>
              <div style={{position: 'absolute', left: 140, top: 420, width: 800, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, transform: 'perspective(1400px) rotateX(18deg)'}}>
                {Array.from({length: celdas}, (_, k) => {
                  const orden = [3, 7, 0, 10, 5, 1, 9, 2, 11, 6, 4, 8].indexOf(k);
                  const v = orden < vac;
                  return <div key={k} style={{height: 120, borderRadius: 18, ...vidrio(v ? ROSA : acento), display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: v ? 34 : 26, color: v ? ROSA : '#ffffffaa', transform: `scale(${v && orden === vac - 1 ? 1.15 : 1})`}}>{v ? vacio : celda ?? `${9 + k}:00`}</div>;
                })}
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 930, textAlign: 'center'}}>
                <div style={{...mono, fontSize: 26, letterSpacing: 5, color: '#ffffffaa'}}>{vac} {unidad} × ${miles(valor)}</div>
                <div style={{fontWeight: 900, fontSize: valor * hasta >= 1e7 ? 104 : 120, color: ROSA, textShadow: `0 0 40px ${ROSA}`, transform: `scale(${f >= golpe ? 1 + 0.3 * (1 - t01(f, golpe, golpe + 8)) : 1})`}}>-${miles(vac * valor)}</div>
              </div>
            </>
          );
        })()}
        {modo === 'boveda' && (() => {
          const vuela = t01(f, golpe, golpe + 14, Easing.in(Easing.quad));
          return (
            <>
              {/* rayos de luz desde la bóveda abierta */}
              <div style={{position: 'absolute', left: 540 - 700, top: 760 - 700, width: 1400, height: 1400, borderRadius: '50%', background: `repeating-conic-gradient(from ${f * 2}deg, ${acento}55 0deg 6deg, transparent 6deg 18deg)`, opacity: t01(f, golpe - 2, golpe + 6), maskImage: 'radial-gradient(circle, #000 10%, transparent 65%)', WebkitMaskImage: 'radial-gradient(circle, #000 10%, transparent 65%)'}} />
              <div style={{position: 'absolute', left: 540 - 200, top: 760 - 200, width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, #fff, ${acento} 40%, transparent 70%)`, opacity: t01(f, golpe - 2, golpe + 4), filter: 'blur(10px)'}} />
              {/* cuerpo de la caja fuerte */}
              <div style={{position: 'absolute', left: 540 - 360, top: 760 - 360, width: 720, height: 720, borderRadius: 60, background: 'linear-gradient(145deg, #5a5a68, #1c1c24 60%)', boxShadow: `0 60px 120px #000c, inset 0 0 0 6px #7a7a8a, 0 0 ${f >= golpe ? 120 : 0}px ${acento}`}}>
                <div style={{position: 'absolute', inset: 40, borderRadius: '50%', background: f >= golpe ? `radial-gradient(circle, #fff, ${acento} 35%, #2a0d00 75%)` : '#0b0b10', boxShadow: 'inset 0 0 60px #000'}} />
                {[[30, 30], [650, 30], [30, 650], [650, 650]].map(([x, y]) => <div key={`${x}${y}`} style={{position: 'absolute', left: x, top: y, width: 40, height: 40, borderRadius: 20, background: 'radial-gradient(circle at 35% 30%, #fff, #777)'}} />)}
              </div>
              {/* puerta de la bóveda */}
              <svg width={620} height={620} viewBox="0 0 620 620" style={{position: 'absolute', left: 540 - 310 + vuela * 500, top: 760 - 310 - vuela * 300, transform: `rotate(${f * (f < golpe ? 9 : 2) + vuela * 140}deg) scale(${1 - vuela * 0.4})`, opacity: 1 - vuela * 0.8, filter: 'drop-shadow(0 40px 60px #000)'}}>
                <defs><radialGradient id="bv" cx="40%" cy="35%"><stop offset="0" stopColor="#f4f4fa" /><stop offset="0.5" stopColor="#8a8a9a" /><stop offset="1" stopColor="#2a2a34" /></radialGradient></defs>
                <circle cx={310} cy={310} r={300} fill="url(#bv)" />
                <circle cx={310} cy={310} r={250} fill="none" stroke="#3a3a46" strokeWidth={14} />
                {Array.from({length: 12}, (_, k) => <rect key={k} x={302} y={70} width={16} height={60} rx={6} fill="#4a4a58" transform={`rotate(${k * 30} 310 310)`} />)}
                <circle cx={310} cy={310} r={110} fill="#1c1c24" stroke={acento} strokeWidth={6} />
                {[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a} 310 310)`}><rect x={298} y={120} width={24} height={190} rx={12} fill="#d8d8e2" /><circle cx={310} cy={118} r={26} fill="#f4f4fa" stroke="#555" strokeWidth={4} /></g>)}
                {Array.from({length: 8}, (_, k) => <circle key={`b${k}`} cx={310 + Math.cos((k / 8) * Math.PI * 2) * 275} cy={310 + Math.sin((k / 8) * Math.PI * 2) * 275} r={12} fill="#3a3a46" />)}
                <circle cx={310} cy={310} r={34} fill={acento} />
              </svg>
              {/* códigos que salen volando */}
              {f >= golpe && codigos.map((c, k) => {
                const t = f - golpe - k * 1.5;
                if (t < 0) return null;
                const a = (k / codigos.length) * Math.PI * 2 + 0.4;
                const r = Math.min(1, t / 18);
                const x = 540 + Math.cos(a) * 380 * ease(r);
                const y = 780 + Math.sin(a) * 330 * ease(r);
                return <div key={k} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.3 + ease(r) * 0.7}) rotate(${(k % 2 ? 1 : -1) * 6}deg)`, ...vidrio(k % 3 === 0 ? acento : k % 3 === 1 ? '#7b5cff' : '#3de0ff'), borderRadius: 18, padding: '12px 20px', ...mono, fontSize: 26, whiteSpace: 'nowrap', boxShadow: `0 0 30px ${acento}66`}}>{c}</div>;
              })}
            </>
          );
        })()}
        {modo === 'grafico' && (() => {
          const sube = t01(f, 0, golpe, Easing.in(Easing.quad));
          const cae = t01(f, golpe + 4, golpe + 20);
          const pts = Array.from({length: 24}, (_, k) => {
            const x = 80 + k * 40;
            const base = 1180 - Math.pow(k / 23, 2.4) * 640 * sube - (random(`gr${k}`) - 0.5) * 50;
            const y = base + (k > 14 ? (k - 14) * 70 * cae : 0);
            return `${x},${y}`;
          }).join(' ');
          return (
            <>
              <svg width={1080} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
                {Array.from({length: 7}, (_, k) => <line key={k} x1={60} x2={1020} y1={500 + k * 110} y2={500 + k * 110} stroke="#ffffff14" strokeWidth={2} />)}
                <polyline points={pts} fill="none" stroke={cae > 0 ? ROSA : VERDE} strokeWidth={12} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 18px ${cae > 0 ? ROSA : VERDE})`}} />
              </svg>
              {Array.from({length: 18}, (_, k) => {
                const y = ((f * (10 + random(`dy${k}`) * 10) + random(`do${k}`) * 1200) % 1300) + 300;
                return <div key={k} style={{position: 'absolute', left: random(`dx${k}`) * 980, top: 1500 - y, fontSize: 44 + random(`ds${k}`) * 30, opacity: (1 - cae) * 0.8, transform: `rotate(${f * 4 + k * 30}deg)`}}>💵</div>;
              })}
              <div style={{position: 'absolute', left: 540 - 200, top: 520, width: 400, textAlign: 'center', fontWeight: 900, fontSize: 520, lineHeight: 1, color: ROSA, textShadow: `0 0 60px ${ROSA}, 0 20px 0 #6a0a2a`, transform: `scale(${f >= golpe ? interpolate(t01(f, golpe, golpe + 6), [0, 1], [4, 1]) : 0}) rotate(${Math.sin(f / 3) * 4}deg)`}}>?</div>
            </>
          );
        })()}
        {modo === 'sueldos' && (() => {
          const LOOKS: Look[] = [{peinado: 'largo', pelo: '#3a2416', piel: '#e3b08e', ropa: '#2b2f45'}, {peinado: 'corto', pelo: '#1a1a1a', piel: '#c98a64', ropa: '#3a1f4a', barba: true}, {peinado: 'rulos', pelo: '#2a1a12', piel: '#8d5a3c', ropa: '#1f4a5a'}, {peinado: 'rodete', pelo: '#6a3a1a', piel: '#f0c8a8', ropa: '#4a2a1a', anteojos: true}, {peinado: 'pelado', piel: '#b07a56', ropa: '#1f2a4a'}];
          const sum = Math.round(puestos.reduce((acc, [, v], k) => acc + v * t01(f, 2 + k * 3, 8 + k * 3), 0) / 10000) * 10000;
          return (
            <>
              {puestos.map(([nom, v], k) => {
                const e = t01(f, -4 + k * 3, 3 + k * 3);
                const tachado = f >= golpe;
                return (
                  <div key={k} style={{position: 'absolute', left: 40 + k * 202, top: 470 + (k % 2) * 40, width: 196, textAlign: 'center', opacity: e, transform: `translateY(${(1 - e) * 80}px) scale(${tachado ? 0.92 : 1})`, filter: tachado ? 'grayscale(0.7) brightness(0.7)' : undefined}}>
                    <div style={{height: 270, overflow: 'hidden'}}><Persona f={f} size={200} expresion={tachado ? 'sorpresa' : 'neutral'} luz={acento} desfase={k * 17} id={`ps${k}`} {...LOOKS[k % 5]} /></div>
                    <div style={{...vidrio(acento), borderRadius: 14, padding: '8px 4px', marginTop: -10}}>
                      <div style={{fontSize: 18, fontWeight: 800, lineHeight: 1.1}}>{nom}</div>
                      <div style={{...mono, fontSize: 22, color: ROSA, marginTop: 4}}>${miles(v)}</div>
                    </div>
                  </div>
                );
              })}
              <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center'}}>
                <div style={{...mono, fontSize: 26, letterSpacing: 5, color: '#ffffffaa'}}>SUELDOS POR MES</div>
                <div style={{fontWeight: 900, fontSize: 110, color: ROSA, textShadow: `0 0 40px ${ROSA}`, textDecoration: f >= golpe ? 'line-through' : 'none'}}>${miles(sum)}</div>
              </div>
              {f >= golpe && <div style={{position: 'absolute', left: 540 - 260, top: 1075, width: 520, textAlign: 'center', ...vidrio(VERDE), borderRadius: 30, padding: '14px 0', fontWeight: 900, fontSize: 96, color: VERDE, textShadow: `0 0 40px ${VERDE}`, transform: `scale(${interpolate(t01(f, golpe, golpe + 6), [0, 1], [3.5, 1])}) rotate(-4deg)`}}>{precio}</div>}
            </>
          );
        })()}
        {/* persona reaccionando */}
        {conPersona && modo !== 'boveda' && modo !== 'grafico' && <div style={{position: 'absolute', left: modo === 'robo' ? -40 : 10, top: modo === 'agenda' ? 1030 : 930, transform: `scale(${modo === 'agenda' ? 0.42 : 0.5})`, transformOrigin: '0 0'}}>
          <Persona f={f} size={600} expresion={exp} luz={acento} pantalla={modo === 'explota' ? VERDE : null} {...look} id="pg" />
        </div>}
        {/* frase gigante desde el cuadro 1 */}
        <div style={{position: 'absolute', left: 30, right: 30, top: 110, display: 'flex', justifyContent: 'center', transform: `scale(${punch})`, transformOrigin: '50% 30%'}}>
          <Cinetica texto={frase} f={f + 40} desde={0} tam={frase.length > 40 ? 74 : 88} resaltar={resaltar} acento={acento} ancho={900} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'white', opacity: flash * 0.5, mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 55%, ${ROSA}${f % 8 < 4 ? '44' : '22'})`, opacity: f < golpe + 20 ? 1 : 0.4}} />
    </Escena>
  );
};

// LISTA DE CÓDIGOS: tarjeta gigante con el código tipeado + para qué sirve, contador N / total.
type Codigo = {codigo: string; para: string};
export const ProCodigos: React.FC<Base & {items: Codigo[]; desde: number; total?: number; estilo?: Estilo; etiqueta?: string; reloj?: number; ritmo?: number}> = ({items, desde, total = 10, estilo = 'vidrio', etiqueta = 'CÓDIGO', reloj, ritmo = 1, acento, duracion}) => {
  const f = useCurrentFrame();
  const paso = duracion / items.length;
  const i = Math.min(items.length - 1, Math.floor(f / paso));
  const lf = f - i * paso;
  const it = items[i];
  const n = desde + i;
  const entra = t01(lf, 0, 8);
  const tipeo = Math.floor(interpolate(lf, [4, 4 + it.codigo.length * 0.7], [0, it.codigo.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const para = t01(lf, 6 + it.codigo.length * 0.7, 14 + it.codigo.length * 0.7);
  const col = [acento, '#7b5cff', '#3de0ff'][n % 3];
  return (
    <Escena estilo={estilo} acento={col} sacudon={lf < 5 ? 14 : 0} piso={false}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}>
        <div style={{...mono, fontSize: 30, letterSpacing: 8, color: col}}>{etiqueta}</div>
        <div style={{fontWeight: 900, fontSize: 220, lineHeight: 1, backgroundImage: `linear-gradient(180deg, #fff, ${col})`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 40px ${col}88)`, transform: `scale(${1 + (1 - entra) * 0.6})`}}>{String(n).padStart(2, '0')}<span style={{fontSize: 80, opacity: 0.5}}>/{total}</span></div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 520, ...vidrio(col), borderRadius: 34, padding: '40px 44px', transform: `perspective(1200px) rotateX(${(1 - entra) * 30}deg) translateY(${(1 - entra) * 120}px)`, opacity: entra}}>
        <div style={{display: 'flex', gap: 10, marginBottom: 24}}>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}<div style={{...mono, fontSize: 20, color: '#ffffff88', marginLeft: 12}}>Claude · pegá esto</div></div>
        <div style={{...mono, fontSize: it.codigo.length > 40 ? 44 : 52, lineHeight: 1.25, color: 'white'}}>“{it.codigo.slice(0, tipeo)}<span style={{opacity: lf % 16 < 8 ? 1 : 0, color: col}}>▌</span>{tipeo >= it.codigo.length ? '”' : ''}</div>
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 960, display: 'flex', alignItems: 'center', gap: 22, opacity: para, transform: `translateX(${(1 - para) * -80}px)`}}>
        <div style={{fontSize: 70, color: VERDE, filter: `drop-shadow(0 0 20px ${VERDE})`}}>➜</div>
        <div style={{fontWeight: 800, fontSize: 48, lineHeight: 1.1}}>{it.para}</div>
      </div>
      {reloj !== undefined && (() => {
        const q = Math.max(0, reloj - (f / 30) * ritmo);
        return <div style={{position: 'absolute', left: 40, top: 60, ...mono, fontWeight: 900, fontSize: 64, color: ROSA, padding: '6px 22px', borderRadius: 18, border: `4px solid ${ROSA}`, background: '#2a0a16cc', boxShadow: `0 0 ${q < 5 && f % 10 < 5 ? 50 : 20}px ${ROSA}`}}>⏱ {q.toFixed(1)}</div>;
      })()}
      <div style={{position: 'absolute', right: 34, top: 520, display: 'flex', flexDirection: 'column', gap: 14}}>
        {Array.from({length: total}, (_, k) => <div key={k} style={{width: 14, height: 30, borderRadius: 7, background: k + 1 <= n ? col : 'rgba(255,255,255,0.15)', boxShadow: k + 1 === n ? `0 0 16px ${col}` : undefined}} />)}
      </div>
    </Escena>
  );
};
