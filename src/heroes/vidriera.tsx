import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda, Warp} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Video "La foto de la vidriera": una verdulería dibujada a mano en SVG que Claude escanea y hace estallar en piezas.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;
const Titulo: React.FC<{children: React.ReactNode; color: string; top?: number}> = ({children, color, top = 270}) => (
  <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', ...mono, fontSize: 40, color, letterSpacing: 5}}>{children}</div>
);

// ---------- El dibujo: la verdulería ----------
// Coordenadas en un lienzo de 900x700. OBJETOS sirve para que el escáner sepa dónde está cada cosa.
export const OBJETOS = [
  {id: 'tomate', label: 'TOMATE', x: 70, y: 470, w: 190, h: 110, conf: 98},
  {id: 'palta', label: 'PALTA', x: 270, y: 470, w: 180, h: 110, conf: 96},
  {id: 'mandarina', label: 'MANDARINA', x: 460, y: 470, w: 180, h: 110, conf: 97},
  {id: 'banana', label: 'BANANA', x: 650, y: 460, w: 190, h: 120, conf: 99},
  {id: 'cartel', label: 'CARTEL A MANO', x: 600, y: 210, w: 200, h: 170, conf: 91},
  {id: 'nombre', label: 'NOMBRE DEL LOCAL', x: 150, y: 20, w: 600, h: 100, conf: 99},
];

const Frutas: React.FC<{x: number; y: number; color: string; sombra: string; semilla: string; forma?: 'redonda' | 'palta' | 'banana'; f: number}> = ({x, y, color, sombra, semilla, forma = 'redonda', f}) => {
  const items = [] as React.ReactNode[];
  for (let fila = 0; fila < 3; fila++) {
    const n = 5 - fila;
    for (let i = 0; i < n; i++) {
      const cx = x + 22 + i * 34 + fila * 17 + (random(`${semilla}${fila}${i}`) - 0.5) * 6;
      const cy = y + 80 - fila * 24;
      const k = `${fila}-${i}`;
      if (forma === 'palta') {
        items.push(<g key={k}><ellipse cx={cx} cy={cy} rx={15} ry={19} fill={color} stroke={sombra} strokeWidth={3} /><ellipse cx={cx - 5} cy={cy - 6} rx={4} ry={6} fill="#ffffff33" /></g>);
      } else if (forma === 'banana') {
        if (fila > 1) continue;
        items.push(<path key={k} d={`M ${cx - 26} ${cy - 10} Q ${cx} ${cy + 26} ${cx + 30} ${cy - 14} Q ${cx} ${cy + 8} ${cx - 26} ${cy - 10} Z`} fill={color} stroke={sombra} strokeWidth={3} strokeLinejoin="round" />);
      } else {
        items.push(<g key={k}><circle cx={cx} cy={cy} r={17} fill={color} stroke={sombra} strokeWidth={3} /><circle cx={cx - 6} cy={cy - 6} r={5} fill="#ffffff55" /><path d={`M ${cx} ${cy - 17} l 3 -6`} stroke="#2f7a2f" strokeWidth={3} /></g>);
      }
    }
  }
  // brillo que respira
  return <g opacity={0.96 + Math.sin(f / 10) * 0.04}>{items}</g>;
};

const Cajon: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <rect x={x} y={y + 90} width={190} height={70} rx={6} fill="#b5793f" stroke="#6b4320" strokeWidth={4} />
    {[0, 1, 2].map((k) => <line key={k} x1={x + 4} x2={x + 186} y1={y + 110 + k * 18} y2={y + 110 + k * 18} stroke="#8a5a2c" strokeWidth={3} />)}
    <rect x={x + 70} y={y + 126} width={50} height={22} rx={4} fill="#f3e6c8" stroke="#6b4320" strokeWidth={2} />
  </g>
);

export const Vidriera: React.FC<{ancho?: number; triste?: boolean; f?: number; rubro?: 'verduleria' | 'panaderia'}> = ({ancho = 900, triste = false, f: fProp, rubro = 'verduleria'}) => {
  const frame = useCurrentFrame();
  const pan = rubro === 'panaderia';
  const f = fProp ?? frame;
  const ondaToldo = (i: number) => Math.sin(f / 8 + i) * 3;
  return (
    <svg viewBox="0 0 900 700" width={ancho} height={(ancho * 700) / 900} style={{display: 'block', filter: triste ? 'saturate(0.45) brightness(0.8)' : 'none'}}>
      <defs>
        <pattern id="ladrillos" width="60" height="30" patternUnits="userSpaceOnUse">
          <rect width="60" height="30" fill="#8c4a3a" />
          <path d="M0 15 H60 M30 0 V15 M0 15 V30 M60 15 V30" stroke="#6e362a" strokeWidth={3} />
        </pattern>
        <linearGradient id="vidrio" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#2b4a5e" />
          <stop offset="1" stopColor="#14232e" />
        </linearGradient>
      </defs>
      {/* pared */}
      <rect width="900" height="700" fill="url(#ladrillos)" />
      {/* cartel del local */}
      <rect x="150" y="20" width="600" height="100" rx="14" fill="#f6efe0" stroke="#3b2b1d" strokeWidth={6} />
      <text x="450" y="88" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="56" fill={pan ? '#8a4b1c' : '#2f7a2f'} letterSpacing="2">{pan ? 'PANADERÍA MARTA' : 'VERDULERÍA MARTA'}</text>
      {/* toldo a rayas con borde festoneado */}
      {Array.from({length: 10}, (_, i) => (
        <path key={i} d={`M ${60 + i * 78} 140 L ${60 + (i + 1) * 78} 140 L ${60 + (i + 1) * 78} 200 Q ${60 + i * 78 + 39} ${226 + ondaToldo(i)} ${60 + i * 78} 200 Z`} fill={i % 2 ? '#f6efe0' : pan ? '#c0392b' : '#2f9a46'} stroke="#1f5a2c" strokeWidth={3} />
      ))}
      {/* vidriera */}
      <rect x="80" y="230" width="480" height="210" rx="6" fill="url(#vidrio)" stroke="#2a2a2a" strokeWidth={8} />
      <path d="M 110 250 L 200 250 L 130 420 L 100 420 Z" fill="#ffffff14" />
      <path d="M 230 250 L 260 250 L 190 420 L 170 420 Z" fill="#ffffff10" />
      {/* lámpara y estante adentro */}
      <line x1="320" y1="230" x2="320" y2="270" stroke="#111" strokeWidth={3} />
      <path d="M 300 270 L 340 270 L 330 285 L 310 285 Z" fill="#ffd36b" />
      <circle cx="320" cy="300" r={60} fill={triste ? '#ffd36b05' : '#ffd36b18'} />
      <rect x="120" y="370" width="400" height="12" fill="#5a3a22" />
      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={140 + k * 62} y={330} width={40} height={40} rx={6} fill={['#d94a3a', '#f0a030', '#7cb342', '#ffd54f', '#8d6e63', '#e57373'][k]} opacity={0.75} />)}
      {/* puerta */}
      <rect x="580" y="230" width="0" height="0" />
      {/* pizarrón escrito a mano */}
      <g transform={`rotate(${-3 + Math.sin(f / 20) * 0.6} 700 290)`}>
        <rect x="610" y="215" width="180" height="160" rx="8" fill="#22302a" stroke="#7a5532" strokeWidth={8} />
        <text x="700" y="258" textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize="26" fill="#f4f1e8" fontStyle="italic">hoy</text>
        <text x="700" y="298" textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize="28" fill="#f4f1e8" fontStyle="italic">{pan ? 'Medialunas $??' : 'Tomate $??'}</text>
        <text x="700" y="338" textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize="28" fill="#ffd54f" fontStyle="italic">{pan ? 'Pan ¡RECIÉN!' : 'Palta ¡OFERTA!'}</text>
      </g>
      {/* vereda */}
      <rect x="0" y="600" width="900" height="100" fill="#5b5b63" />
      {Array.from({length: 8}, (_, i) => <line key={i} x1={i * 120} y1="600" x2={i * 120 - 30} y2="700" stroke="#4a4a52" strokeWidth={3} />)}
      {/* cajones con frutas */}
      <Cajon x={70} y={440} />
      <Cajon x={270} y={440} />
      <Cajon x={460} y={440} />
      <Cajon x={650} y={440} />
      {pan ? (
        <>
          <Frutas x={70} y={440} color="#e0a050" sombra="#8a5420" semilla="t" forma="banana" f={f} />
          <Frutas x={270} y={440} color="#c98a45" sombra="#6e4318" semilla="p" forma="palta" f={f} />
          <Frutas x={460} y={440} color="#7a4a2a" sombra="#3d2312" semilla="m" f={f} />
          <Frutas x={650} y={440} color="#f0c070" sombra="#9a6a20" semilla="b" forma="palta" f={f} />
        </>
      ) : (
        <>
          <Frutas x={70} y={440} color="#e53935" sombra="#8e1c1a" semilla="t" f={f} />
          <Frutas x={270} y={440} color="#4e6b2a" sombra="#26361a" semilla="p" forma="palta" f={f} />
          <Frutas x={460} y={440} color="#fb8c00" sombra="#a24e00" semilla="m" f={f} />
          <Frutas x={650} y={440} color="#fdd835" sombra="#a68b00" semilla="b" forma="banana" f={f} />
        </>
      )}
    </svg>
  );
};

// Visor de cámara del celular sobre la vidriera.
const Visor: React.FC<{children: React.ReactNode; enfoque: number}> = ({children, enfoque}) => (
  <div style={{position: 'relative', width: 900, height: 700, borderRadius: 24, overflow: 'hidden'}}>
    {children}
    {[1, 2].map((k) => (
      <React.Fragment key={k}>
        <div style={{position: 'absolute', left: (900 / 3) * k, top: 0, bottom: 0, width: 2, background: '#ffffff40'}} />
        <div style={{position: 'absolute', top: (700 / 3) * k, left: 0, right: 0, height: 2, background: '#ffffff40'}} />
      </React.Fragment>
    ))}
    <div style={{position: 'absolute', left: 450 - 90 * enfoque, top: 330 - 90 * enfoque, width: 180 * enfoque, height: 180 * enfoque, border: '4px solid #FFC857', borderRadius: 12}} />
  </div>
);

// ---------- HOOK: el disparo ----------
export const Disparo: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const disparo = 14;
  const flash = interpolate(frame, [disparo, disparo + 2, disparo + 10], [0, 1, 0], clamp);
  const enfoque = interpolate(frame, [0, disparo - 2], [2.2, 1], clamp);
  const tiembla = frame >= disparo && frame < disparo + 6 ? (random(`d${frame}`) - 0.5) * 24 : 0;
  const reloj = Math.max(0, (frame - disparo) / fps);
  const sReloj = pop(frame, fps, disparo + 2, 200);
  return (
    <Lienzo>
      <Warp intensidad={interpolate(frame, [disparo, disparo + 12], [1.4, 0.15], clamp)} color={acento} />
      <div style={{position: 'absolute', left: 60, top: 240, width: 960, padding: 30, borderRadius: 60, transformOrigin: '50% 0%', background: '#0d0c12', border: '6px solid #2a2833', transform: `translateX(${tiembla}px) rotate(${-2 + entre(frame, disparo, disparo + 20) * 2}deg) scale(0.8)`}}>
        <Visor enfoque={enfoque}><Vidriera /></Visor>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 18}}>
          <div style={{width: 90, height: 90, borderRadius: 45, border: '6px solid white', display: 'grid', placeItems: 'center'}}>
            <div style={{width: 68 - (flash > 0 ? 12 : 0), height: 68 - (flash > 0 ? 12 : 0), borderRadius: 34, background: 'white'}} />
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 870, right: 90, transform: `scale(${sReloj})`, ...mono, fontWeight: 800, fontSize: 56, color: theme.color.ok, background: '#000c', border: `3px solid ${theme.color.ok}`, borderRadius: 20, padding: '4px 22px'}}>
        ⏱ 00:{String(Math.floor(reloj)).padStart(2, '0')}
      </div>
      <div style={{position: 'absolute', left: 0, top: 960, transform: `translateX(${(1 - pop(frame, fps, disparo + 4)) * -300}px)`}}><Robot size={220} pose="saluda" emocion="sorpresa" mirarX={1} /></div>
      <div style={{position: 'absolute', top: 975, left: 230, right: 50}}>
        <KineticText texto={titulo} estilo="golpe" resaltar={resaltar} acento={acento} tamano={66} inicio={disparo + 2} ritmo={2} align="left" />
      </div>
      <AbsoluteFill style={{background: 'white', opacity: flash}} />
    </Lienzo>
  );
};

// ---------- La verdulería sin nada: carteles de lo que falta + una mosca ----------
export const VidrieraTriste: React.FC<Base & {faltas: string[]; duenia: string}> = ({faltas, duenia, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const mx = 540 + Math.sin(frame / 6) * 300 + Math.sin(frame / 2.3) * 40;
  const my = 520 + Math.cos(frame / 4) * 120 + Math.sin(frame / 1.7) * 30;
  const zoom = interpolate(frame, [0, duracion], [1, 1.08]);
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 90, top: 270, transform: `scale(${zoom})`, transformOrigin: '50% 30%', borderRadius: 24, overflow: 'hidden', border: '4px solid #2a2833'}}>
        <Vidriera triste />
      </div>
      <div style={{position: 'absolute', left: 90, top: 270, width: 900, textAlign: 'center', marginTop: -10}}>
        <span style={{...mono, fontSize: 30, background: '#000b', padding: '6px 18px', borderRadius: 12, position: 'relative', top: 610}}>{duenia}</span>
      </div>
      {faltas.map((t, i) => {
        const d = escalonar(i, faltas.length, duracion * 0.8, 6, 0);
        const s = pop(frame, fps, d, 220);
        return (
          <div key={t} style={{position: 'absolute', left: [110, 560, 330][i % 3], top: [960, 960, 1090][i % 3], transform: `scale(${s}) rotate(${[-5, 4, -2][i % 3]}deg)`, display: 'flex', alignItems: 'center', gap: 14, background: theme.color.error, color: 'white', fontWeight: 900, fontSize: 40, borderRadius: 18, padding: '10px 24px', boxShadow: `0 10px 40px ${theme.color.error}66`}}>
            ✕ {t}
          </div>
        );
      })}
      {/* mosca */}
      <svg width="60" height="40" style={{position: 'absolute', left: mx, top: my}} viewBox="0 0 60 40">
        <ellipse cx="22" cy="10" rx="14" ry="8" fill="#ffffff88" transform={`rotate(${frame % 2 ? -20 : 20} 30 20)`} />
        <ellipse cx="38" cy="10" rx="14" ry="8" fill="#ffffff88" transform={`rotate(${frame % 2 ? 20 : -20} 30 20)`} />
        <ellipse cx="30" cy="24" rx="12" ry="9" fill="#111" />
        <circle cx="40" cy="22" r="4" fill="#a11" />
      </svg>
    </Lienzo>
  );
};

// ---------- ESCANEO: Claudio dispara láser con los ojos y reconoce cada objeto ----------
export const EscaneoVision: React.FC<Base & {titulo?: string}> = ({titulo = 'CLAUDE · VISIÓN', acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ox = 90;
  const oy = 520;
  const escala = 900 / 900;
  const barrido = interpolate(frame, [6, duracion * 0.8], [0, 700], clamp);
  const rx = 540 - 100;
  const ry = 250;
  const ojos = [rx + (118 / 300) * 200, rx + (182 / 300) * 200].map((x) => [x, ry + (112 / 300) * 200 + Math.sin(frame / 9) * 7]);
  const laserX = ox + 450 + Math.sin(frame / 5) * 380;
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: ox, top: oy, borderRadius: 24, overflow: 'hidden', border: `4px solid ${acento}`}}>
        <Vidriera />
        <div style={{position: 'absolute', left: 0, right: 0, top: barrido, height: 6, background: theme.color.ok, boxShadow: `0 0 30px 10px ${theme.color.ok}99`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: barrido, background: `${theme.color.ok}10`}} />
        {OBJETOS.map((o) => {
          const visto = barrido > o.y + o.h * 0.5;
          const d = visto ? entre(frame, 0, 1) : 0;
          if (!visto) return null;
          return (
            <div key={o.id} style={{position: 'absolute', left: o.x * escala, top: o.y * escala, width: o.w * escala, height: o.h * escala, border: `4px solid ${theme.color.ok}`, borderRadius: 10, opacity: d || 1, boxShadow: `inset 0 0 30px ${theme.color.ok}44`}}>
              <div style={{position: 'absolute', top: -38, left: -4, ...mono, fontWeight: 800, fontSize: 19, background: theme.color.ok, color: '#062b14', padding: '2px 10px', borderRadius: 6, whiteSpace: 'nowrap'}}>{o.label} {o.conf}%</div>
            </div>
          );
        })}
      </div>
      {/* rayos láser desde los ojos */}
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        {ojos.map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={y} x2={laserX + (i ? 20 : -20)} y2={oy + barrido} stroke={theme.color.ok} strokeWidth={10} opacity={0.35} />
            <line x1={x} y1={y} x2={laserX + (i ? 20 : -20)} y2={oy + barrido} stroke="white" strokeWidth={3} />
          </g>
        ))}
        <circle cx={laserX} cy={oy + barrido} r={18 + Math.sin(frame) * 4} fill="white" opacity={0.9} />
      </svg>
      <div style={{position: 'absolute', left: rx, top: ry}}><Robot size={200} pose="trabaja" emocion="enfocado" propulsor /></div>
      <div style={{position: 'absolute', left: 90, top: 1090, ...mono, fontSize: 28, color: theme.color.ok}}>
        {'> objetos detectados: ' + OBJETOS.filter((o) => barrido > o.y + o.h * 0.5).length + '/' + OBJETOS.length}
      </div>
    </Lienzo>
  );
};

// ---------- ESTALLIDO: la foto se rompe en triángulos que salen volando ----------
export const Estallido: React.FC<Base & {texto: string; resaltar?: string[]}> = ({texto, resaltar = [], acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rompe = 12;
  const t = interpolate(frame, [rompe, duracion], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 2)});
  const grietas = interpolate(frame, [4, rompe], [0, 1], clamp);
  const cols = 4;
  const filas = 3;
  const tri: {pts: [number, number][]; c: [number, number]; k: string}[] = [];
  for (let r = 0; r < filas; r++)
    for (let c = 0; c < cols; c++) {
      const x0 = (c / cols) * 100, x1 = ((c + 1) / cols) * 100, y0 = (r / filas) * 100, y1 = ((r + 1) / filas) * 100;
      const a: [number, number][] = [[x0, y0], [x1, y0], [x0, y1]];
      const b: [number, number][] = [[x1, y0], [x1, y1], [x0, y1]];
      [a, b].forEach((pts, j) => tri.push({pts, c: [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3], k: `${r}${c}${j}`}));
    }
  const temblor = frame < rompe ? (random(`e${frame}`) - 0.5) * 14 * grietas : 0;
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 90, top: 330, width: 900, height: 700, transform: `translateX(${temblor}px)`}}>
        {tri.map((p) => {
          const dx = (p.c[0] - 50) / 50;
          const dy = (p.c[1] - 50) / 50;
          const vel = 0.7 + random(p.k) * 0.8;
          const tx = dx * 900 * t * vel;
          const ty = dy * 900 * t * vel + t * t * 400;
          const rot = (random(`r${p.k}`) - 0.5) * 540 * t;
          return (
            <div key={p.k} style={{position: 'absolute', inset: 0, clipPath: `polygon(${p.pts.map(([x, y]) => `${x}% ${y}%`).join(',')})`, transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${1 - t * 0.4})`, transformOrigin: `${p.c[0]}% ${p.c[1]}%`, opacity: 1 - t * 0.6}}>
              <Vidriera f={rompe} />
            </div>
          );
        })}
        <svg width="900" height="700" style={{position: 'absolute', inset: 0, opacity: frame < rompe ? grietas : 0}}>
          {tri.map((p) => <polygon key={p.k} points={p.pts.map(([x, y]) => `${x * 9},${y * 7}`).join(' ')} fill="none" stroke="white" strokeWidth={4} />)}
        </svg>
      </div>
      <Explosion x={540} y={680} alFrame={rompe} color={theme.color.acento2} cantidad={90} radio={900} semilla="vid" />
      <Onda x={540} y={680} alFrame={rompe} color={acento} max={1100} />
      <div style={{position: 'absolute', top: 820, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: entre(frame, rompe + 4, rompe + 8)}}>
        <KineticText texto={texto} estilo="golpe" resaltar={resaltar} acento={acento} tamano={96} inicio={rompe + 4} ritmo={3} />
      </div>
    </Lienzo>
  );
};

// ---------- PIEZAS AL CELULAR: tarjetas que vuelan a un celular mientras corre el reloj ----------
type Pieza = {marca: string; titulo: string; texto: string};
export const PiezasCelular: React.FC<Base & {piezas: Pieza[]; segundos?: number}> = ({piezas, segundos = 14, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reloj = Math.min(segundos, Math.round(interpolate(frame, [0, duracion * 0.9], [3, segundos], clamp)));
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', ...mono, fontWeight: 800, fontSize: 70, color: reloj >= segundos ? theme.color.ok : 'white'}}>⏱ 00:{String(reloj).padStart(2, '0')}</div>
      <div style={{position: 'absolute', left: 140, top: 350, width: 800, height: 880, borderRadius: 60, background: '#0d0c12', border: '8px solid #2a2833', boxShadow: `0 0 90px ${acento}33`}} />
      {piezas.map((p, i) => {
        const d = escalonar(i, piezas.length, duracion * 0.85, 2, 0);
        const s = pop(frame, fps, d, 160);
        const desdeX = (i % 2 ? 1 : -1) * 900;
        const desdeR = (i % 2 ? 1 : -1) * 40;
        return (
          <div key={i} style={{position: 'absolute', left: 180, width: 720, top: 390 + i * 165, transform: `translate(${(1 - s) * desdeX}px, ${(1 - s) * -300}px) rotate(${(1 - s) * desdeR}deg)`, display: 'flex', gap: 22, alignItems: 'center', background: '#1c1a24', border: `2px solid ${acento}66`, borderRadius: 28, padding: '18px 22px', boxShadow: `0 10px 30px #0008`}}>
            <Logo marca={p.marca} size={84} />
            <div style={{flex: 1, minWidth: 0}}>
              <div style={{...mono, fontSize: 24, color: acento, fontWeight: 700}}>{p.titulo}</div>
              <div style={{fontSize: 31, fontWeight: 700, lineHeight: 1.2}}>{p.texto}</div>
            </div>
          </div>
        );
      })}
    </Lienzo>
  );
};

// ---------- LA PALTA: comparación absurda. Elegir una palta tarda más que todo lo que hizo Claude ----------
export const Palta: React.FC<Base & {nosotros: string; claude: string}> = ({nosotros, claude, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const apriete = Math.abs(Math.sin(frame / 4));
  const sx = 1 + apriete * 0.18;
  const sy = 1 - apriete * 0.14;
  const fin = Math.round(duracion * 0.45);
  const sello = pop(frame, fps, fin, 220);
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 250, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <KineticText texto="ELEGIR UNA PALTA vs CLAUDE" estilo="golpe" tamano={70} resaltar={['PALTA', 'CLAUDE']} acento={acento} />
      </div>
      {/* palta con cara, apretada una y otra vez */}
      <div style={{position: 'absolute', left: 70, top: 420, width: 440, textAlign: 'center'}}>
        <svg width="360" height="420" viewBox="0 0 180 210" style={{transform: `scale(${sx}, ${sy})`, transformOrigin: '50% 100%', display: 'block', margin: '0 auto'}}>
          <path d="M 90 10 C 140 10 165 90 165 135 C 165 180 130 205 90 205 C 50 205 15 180 15 135 C 15 90 40 10 90 10 Z" fill="#3f5a22" stroke="#22330f" strokeWidth={6} />
          <path d="M 90 30 C 128 30 148 100 148 138 C 148 172 122 190 90 190 C 58 190 32 172 32 138 C 32 100 52 30 90 30 Z" fill="#c8e07a" />
          <circle cx="90" cy="140" r="34" fill="#8a5a2c" />
          <ellipse cx="66" cy="88" rx="8" ry={apriete > 0.7 ? 3 : 10} fill="#22330f" />
          <ellipse cx="114" cy="88" rx="8" ry={apriete > 0.7 ? 3 : 10} fill="#22330f" />
          <path d={`M 76 110 Q 90 ${100 + apriete * 18} 104 110`} stroke="#22330f" strokeWidth={4} fill="none" />
          <path d={`M 150 60 q 6 10 0 16`} stroke="#5B8CFF" strokeWidth={5} fill="none" opacity={apriete} />
        </svg>
        {/* mano: dos dedos que aprietan */}
        <div style={{position: 'absolute', left: 30 - apriete * 20, top: 220, width: 70, height: 150, borderRadius: 35, background: '#f1c79b', border: '4px solid #b5865a'}} />
        <div style={{position: 'absolute', right: 30 - apriete * 20, top: 220, width: 70, height: 150, borderRadius: 35, background: '#f1c79b', border: '4px solid #b5865a'}} />
        <div style={{...mono, fontSize: 60, fontWeight: 800, color: theme.color.error, marginTop: 10}}>{nosotros}</div>
        <div style={{fontSize: 34, color: theme.color.textoSuave}}>¿estará madura?</div>
      </div>
      <div style={{position: 'absolute', right: 70, top: 440, width: 420, textAlign: 'center'}}>
        <Robot size={280} pose={frame > fin ? 'festeja' : 'trabaja'} emocion="feliz" />
        <div style={{...mono, fontSize: 60, fontWeight: 800, color: theme.color.ok}}>{claude}</div>
        <div style={{fontSize: 34, color: theme.color.textoSuave}}>el negocio entero</div>
      </div>
      <div style={{position: 'absolute', right: 60, top: 400, transform: `scale(${sello}) rotate(10deg)`, background: theme.color.ok, color: '#062b14', fontWeight: 900, fontSize: 50, borderRadius: 18, padding: '6px 22px'}}>¡GANÓ!</div>
      <Explosion x={780} y={600} alFrame={fin} color={theme.color.ok} cantidad={50} radio={500} semilla="palta" />
    </Lienzo>
  );
};

// ---------- PEDIDOS: los chats de WhatsApp se apilan y el contador sube ----------
export const Pedidos: React.FC<Base & {pedidos: {nombre: string; texto: string}[]; total: number}> = ({pedidos, total, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = Math.round(entre(frame, 4, duracion * 0.8, 0, total));
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 240, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24}}>
        <Logo marca="whatsapp" size={110} />
        <span style={{fontWeight: 900, fontSize: 120, color: theme.color.ok, textShadow: `0 0 40px ${theme.color.ok}88`}}>{n}</span>
        <span style={{fontWeight: 800, fontSize: 54}}>pedidos</span>
      </div>
      {pedidos.map((p, i) => {
        const d = escalonar(i, pedidos.length, duracion * 0.8, 4, 0);
        const s = pop(frame, fps, d, 200);
        return (
          <div key={i} style={{position: 'absolute', left: 80, right: 80, top: 430 + i * 132, transform: `translateX(${(1 - s) * 1100}px)`, display: 'flex', alignItems: 'center', gap: 22, background: '#16211c', borderRadius: 26, padding: '18px 24px', border: '2px solid #25D36655'}}>
            <div style={{width: 80, height: 80, borderRadius: 40, background: `hsl(${(i * 67) % 360} 60% 55%)`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 38}}>{p.nombre[0]}</div>
            <div style={{flex: 1}}>
              <div style={{fontWeight: 800, fontSize: 32}}>{p.nombre}</div>
              <div style={{fontSize: 30, color: theme.color.textoSuave}}>{p.texto}</div>
            </div>
            <div style={{width: 46, height: 46, borderRadius: 23, background: '#25D366', color: '#062b14', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 26}}>1</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', right: 60, top: 1070, transform: `rotate(-8deg)`}}><Robot size={145} pose="festeja" emocion="feliz" /></div>
    </Lienzo>
  );
};
