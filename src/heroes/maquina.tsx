import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda, Warp} from '../fx/Particulas';
import {Vidriera} from './vidriera';
import type {Base} from '../scenes/basicas';

// La Máquina del Kit: una fábrica con 5 compuertas, una por área del Kit Negocio en Marcha.
// Pieza reutilizable para toda la serie. Lienzo SVG de 800x720.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;

export const COMPUERTAS = [
  {nombre: 'Diagnóstico', icono: '🔍', color: '#5B8CFF'},
  {nombre: 'Oferta', icono: '🏷️', color: '#FFC857'},
  {nombre: 'Contenido', icono: '📸', color: '#C86BFA'},
  {nombre: 'Campaña', icono: '📣', color: '#2ED47A'},
  {nombre: 'Ventas', icono: '📊', color: '#FF7A3D'},
];
const GX = (i: number) => 140 + i * 130; // centro de cada compuerta

const engranaje = (cx: number, cy: number, r: number, dientes: number) => {
  const pts: string[] = [];
  for (let k = 0; k < dientes * 2; k++) {
    const a = (k / (dientes * 2)) * Math.PI * 2;
    const rr = k % 2 ? r : r * 1.22;
    const a2 = a + Math.PI / (dientes * 2);
    pts.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`, `${cx + Math.cos(a2) * rr},${cy + Math.sin(a2) * rr}`);
  }
  return pts.join(' ');
};

export const Maquina: React.FC<{
  ancho?: number;
  encendidas?: number; // cuántas compuertas con luz
  abierta?: number; // índice de la compuerta abierta (-1 ninguna)
  apertura?: number; // 0..1
  palanca?: number; // 0 arriba, 1 abajo
  tiembla?: number; // 0..1
  marcha?: boolean; // engranajes y cinta en movimiento
}> = ({ancho = 800, encendidas = 0, abierta = -1, apertura = 0, palanca = 0, tiembla = 0, marcha = true}) => {
  const f = useCurrentFrame();
  const v = marcha ? f : 0;
  const tx = tiembla ? (random(`mq${f}`) - 0.5) * 16 * tiembla : 0;
  const ty = tiembla ? (random(`mqy${f}`) - 0.5) * 10 * tiembla : 0;
  return (
    <svg viewBox="0 0 800 720" width={ancho} height={(ancho * 720) / 800} style={{display: 'block', overflow: 'visible', transform: `translate(${tx}px, ${ty}px)`}}>
      <defs>
        <linearGradient id="mqCuerpo" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a3f52" />
          <stop offset="1" stopColor="#1e2130" />
        </linearGradient>
        <linearGradient id="mqTolva" x1="0" x2="1">
          <stop offset="0" stopColor="#4b5168" />
          <stop offset="0.5" stopColor="#6b7290" />
          <stop offset="1" stopColor="#3b4054" />
        </linearGradient>
        <radialGradient id="mqLuz">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* chimenea con vapor */}
      <rect x="610" y="40" width="44" height="90" fill="#2a2e3d" stroke="#151823" strokeWidth={4} />
      {marcha && Array.from({length: 4}, (_, k) => {
        const t = ((v * 1.5 + k * 22) % 88) / 88;
        return <circle key={k} cx={632 + Math.sin(t * 6 + k) * 14} cy={36 - t * 120} r={12 + t * 26} fill="#c9cbe0" opacity={(1 - t) * 0.45} />;
      })}
      {/* tolva (boca) */}
      <path d="M 270 20 L 530 20 L 470 125 L 330 125 Z" fill="url(#mqTolva)" stroke="#151823" strokeWidth={5} />
      <rect x="262" y="10" width="276" height="22" rx="6" fill="#FF7A3D" stroke="#151823" strokeWidth={4} />
      <path d="M 300 32 L 500 32 L 462 70 L 338 70 Z" fill="#0b0c12" />
      {/* cuerpo */}
      <rect x="70" y="120" width="660" height="410" rx="34" fill="url(#mqCuerpo)" stroke="#151823" strokeWidth={6} />
      <rect x="70" y="120" width="660" height="22" rx="11" fill="#FF7A3D" opacity={0.9} />
      {[95, 705].map((x) => [170, 300, 430, 505].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#8a90a8" />))}
      {/* placa */}
      <rect x="230" y="150" width="340" height="44" rx="10" fill="#0d0e15" stroke="#FF7A3D" strokeWidth={3} />
      <text x="400" y="181" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="24" fill="#FFC857" letterSpacing="3">KIT NEGOCIO EN MARCHA</text>
      {/* compuertas */}
      {COMPUERTAS.map((c, i) => {
        const on = i < encendidas;
        const ab = i === abierta ? apertura : 0;
        const x = GX(i);
        const grande = i === 4 && ab > 0 ? 1 + ab * 0.12 : 1;
        return (
          <g key={c.nombre} transform={`translate(${x} 0) scale(${grande}) translate(${-x} 0)`}>
            {/* foco */}
            <circle cx={x} cy={222} r={14} fill={on ? c.color : '#2a2d3c'} stroke="#151823" strokeWidth={3} />
            {on && <circle cx={x} cy={222} r={40 + Math.sin(f / 4 + i) * 4} fill={c.color} opacity={0.22} />}
            {/* marco */}
            <rect x={x - 54} y={250} width={108} height={170} rx={14} fill="#0b0c12" stroke={on ? c.color : '#4a4f66'} strokeWidth={5} />
            {/* interior que brilla al abrir */}
            <rect x={x - 46} y={258} width={92} height={154} rx={8} fill={c.color} opacity={0.15 + ab * 0.75} />
            {/* puerta que sube */}
            <g transform={`translate(0 ${-ab * 150})`}>
              <rect x={x - 46} y={258} width={92} height={154} rx={8} fill="#2d3142" stroke="#151823" strokeWidth={3} />
              {[0, 1, 2, 3].map((k) => <line key={k} x1={x - 40} x2={x + 40} y1={280 + k * 34} y2={280 + k * 34} stroke="#1c1f2b" strokeWidth={4} />)}
              <circle cx={x} cy={318} r={30} fill={on ? `${c.color}` : '#3a3e52'} opacity={on ? 0.95 : 1} />
              <text x={x} y={330} textAnchor="middle" fontSize="32">{c.icono}</text>
            </g>
            <text x={x} y={446} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize="17" fill={on ? 'white' : '#7a7f96'}>{c.nombre.toUpperCase()}</text>
          </g>
        );
      })}
      {/* engranajes */}
      <g transform={`rotate(${v * 4} 150 490)`}><polygon points={engranaje(150, 490, 34, 10)} fill="#6b7290" stroke="#151823" strokeWidth={3} /><circle cx="150" cy="490" r={12} fill="#151823" /></g>
      <g transform={`rotate(${-v * 5.5} 210 505)`}><polygon points={engranaje(210, 505, 22, 8)} fill="#8a90a8" stroke="#151823" strokeWidth={3} /><circle cx="210" cy="505" r={8} fill="#151823" /></g>
      {/* manómetro */}
      <circle cx="620" cy="490" r={28} fill="#f4f1e8" stroke="#151823" strokeWidth={4} />
      <line x1="620" y1="490" x2={620 + Math.cos(-Math.PI / 2 + Math.sin(v / 6) * 1.2 + encendidas * 0.25) * 22} y2={490 + Math.sin(-Math.PI / 2 + Math.sin(v / 6) * 1.2 + encendidas * 0.25) * 22} stroke="#e53935" strokeWidth={4} />
      {/* luces de estado */}
      {Array.from({length: 6}, (_, k) => <circle key={k} cx={300 + k * 40} cy={495} r={9} fill={marcha && (Math.floor(v / 4) + k) % 3 === 0 ? '#2ED47A' : '#1b3326'} />)}
      {/* palanca */}
      <g transform={`rotate(${-35 + palanca * 70} 742 300)`}>
        <rect x="736" y="200" width="12" height="100" rx="6" fill="#8a90a8" stroke="#151823" strokeWidth={3} />
        <circle cx="742" cy="196" r={20} fill="#e53935" stroke="#151823" strokeWidth={4} />
      </g>
      <rect x="726" y="288" width="34" height="34" rx="8" fill="#2a2e3d" stroke="#151823" strokeWidth={3} />
      {/* patas */}
      <rect x="110" y="528" width="40" height="40" fill="#151823" />
      <rect x="650" y="528" width="40" height="40" fill="#151823" />
      {/* cinta transportadora */}
      <rect x="10" y="568" width="790" height="50" rx="25" fill="#1a1c26" stroke="#0b0c12" strokeWidth={5} />
      <line x1="30" x2="780" y1="580" y2="580" stroke="#3a3e52" strokeWidth={10} strokeDasharray="30 22" strokeDashoffset={-v * 6} />
      {Array.from({length: 8}, (_, k) => (
        <g key={k} transform={`rotate(${v * 12} ${50 + k * 100} 600)`}>
          <circle cx={50 + k * 100} cy={600} r={14} fill="#4a4f66" />
          <line x1={50 + k * 100 - 10} x2={50 + k * 100 + 10} y1={600} y2={600} stroke="#151823" strokeWidth={3} />
        </g>
      ))}
    </svg>
  );
};

// Polaroid con la foto del local.
const Polaroid: React.FC<{ancho?: number; rubro?: 'panaderia' | 'verduleria'}> = ({ancho = 320, rubro = 'panaderia'}) => (
  <div style={{width: ancho, padding: ancho * 0.05, paddingBottom: ancho * 0.16, background: '#f4f1e8', borderRadius: 8, boxShadow: '0 20px 40px #000a'}}>
    <Vidriera ancho={ancho * 0.9} rubro={rubro} f={0} />
  </div>
);

// ---------- 1. GOLPE: la foto cae en la tolva y por la cinta ya sale algo brillante ----------
export const FotoEntra: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cae = 12;
  const y = interpolate(frame, [0, cae], [-500, 360], {...clamp, easing: (t) => t * t});
  const esc = interpolate(frame, [cae - 4, cae + 2], [1, 0.2], clamp);
  const sale = cae + 10;
  const px = interpolate(frame, [sale, duracion], [330, 820], clamp);
  return (
    <Lienzo>
      <Warp intensidad={interpolate(frame, [cae, cae + 15], [1.3, 0.15], clamp)} color={acento} />
      <div style={{position: 'absolute', top: 230, left: 50, right: 50, display: 'flex', justifyContent: 'center'}}>
        <KineticText texto={titulo} estilo="golpe" resaltar={resaltar} acento={acento} tamano={64} ritmo={2} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 430}}>
        <Maquina ancho={900} tiembla={frame >= cae && frame < cae + 10 ? 1 : 0} encendidas={frame >= cae ? 5 : 0} />
      </div>
      {frame < cae + 2 && (
        <div style={{position: 'absolute', left: 540 - 160, top: y, transform: `scale(${esc}) rotate(${(1 - esc) * 30 - 8}deg)`}}><Polaroid /></div>
      )}
      <Onda x={540} y={470} alFrame={cae} color={acento} max={800} />
      {frame >= sale && (
        <div style={{position: 'absolute', left: px, top: 1050, transform: `scale(${pop(frame, fps, sale)})`}}>
          <div style={{width: 130, height: 90, borderRadius: 14, background: `linear-gradient(135deg, ${theme.color.acento2}, ${acento})`, boxShadow: `0 0 50px 10px ${theme.color.acento2}aa`, display: 'grid', placeItems: 'center', fontSize: 50}}>✨</div>
        </div>
      )}
    </Lienzo>
  );
};

// ---------- 2. PALANCA: Claudio sube, tira la palanca y se prenden las 5 compuertas ----------
export const Palanca: React.FC<Base> = ({acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tira = 14;
  const palanca = entre(frame, tira, tira + 6);
  const encendidas = Math.max(0, Math.min(5, Math.floor((frame - tira - 4) / 5) + 1));
  const sube = interpolate(frame, [0, tira], [500, 0], {...clamp, easing: (t) => 1 - (1 - t) * (1 - t)});
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 90, top: 520}}><Maquina ancho={900} palanca={palanca} encendidas={encendidas} tiembla={frame >= tira && frame < tira + 5 ? 0.6 : 0} /></div>
      <div style={{position: 'absolute', left: 760, top: 330 + sube}}><Robot size={220} pose={frame >= tira ? 'festeja' : 'senala'} emocion={frame >= tira ? 'feliz' : 'enfocado'} mirarX={-0.5} /></div>
      <div style={{position: 'absolute', left: 80, top: 300, ...mono, fontSize: 38, fontWeight: 800}}>
        <div style={{color: theme.color.textoSuave, fontSize: 28}}>ENTRADA</div>
        <div>1 foto · Panadería Marta</div>
        <div style={{color: acento, marginTop: 8, opacity: encendidas > 0 ? 1 : 0}}>SALIDAS: {encendidas}/5</div>
      </div>
      <Onda x={760} y={640} alFrame={tira} color={theme.color.acento2} max={600} />
    </Lienzo>
  );
};

// ---------- 3. MAPA: 5 compuertas, 5 trabajos ----------
export const MapaCompuertas: React.FC<Base> = ({acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 190, top: 230}}><Maquina ancho={700} encendidas={5} /></div>
      {COMPUERTAS.map((c, i) => {
        const d = escalonar(i, 5, duracion * 0.9, 2, 0);
        const s = pop(frame, fps, d, 220);
        return (
          <div key={c.nombre} style={{position: 'absolute', left: 120 + (i % 2) * 40, top: 880 + i * 72, transform: `translateX(${(1 - s) * -900}px)`, display: 'flex', alignItems: 'center', gap: 18}}>
            <span style={{...mono, fontWeight: 800, fontSize: 44, color: c.color, width: 50}}>{i + 1}</span>
            <span style={{fontSize: 40}}>{c.icono}</span>
            <span style={{fontWeight: 900, fontSize: 44}}>{c.nombre}</span>
          </div>
        );
      })}
    </Lienzo>
  );
};

// ---------- 4. COMPUERTA: se abre una compuerta y su resultado sale de la cinta en grande ----------
type Salida =
  | {tipo: 'grafico'; nota: string}
  | {tipo: 'oferta'; oferta: string; horario: string}
  | {tipo: 'calendario'; cantidad: number}
  | {tipo: 'campania'; mensaje: string; destinatarios: number}
  | {tipo: 'planilla'; filas: {producto: string; valor: string; malo?: boolean}[]; sello: string};

export const Grafico: React.FC<{nota: string; t: number; f: number}> = ({nota, t, f}) => {
  const horas = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const ventas = [70, 95, 88, 72, 60, 55, 40, 22, 14, 10, 9, 12, 16, 8];
  return (
    <div style={{background: '#15131b', border: '3px solid #5B8CFF', borderRadius: 30, padding: '24px 28px', width: 900}}>
      <div style={{display: 'flex', justifyContent: 'space-between', ...mono, fontSize: 26, color: '#5B8CFF', fontWeight: 800}}><span>VENTAS POR HORA</span><span>INFORME · DIAGNÓSTICO</span></div>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 210, marginTop: 16}}>
        {ventas.map((v, i) => {
          const malo = horas[i] >= 14;
          const h = v * 2 * Math.min(1, Math.max(0, t * 14 - i * 0.6));
          return (
            <div key={i} style={{flex: 1, textAlign: 'center'}}>
              <div style={{height: h, borderRadius: 8, background: malo ? theme.color.error : '#5B8CFF', boxShadow: malo && t > 0.8 ? `0 0 ${12 + Math.sin(f / 3) * 6}px ${theme.color.error}` : 'none'}} />
              <div style={{...mono, fontSize: 18, color: theme.color.textoSuave, marginTop: 6}}>{horas[i]}</div>
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 14, fontSize: 36, fontWeight: 900, color: theme.color.error, opacity: t > 0.7 ? 1 : 0}}>⚠ {nota}</div>
    </div>
  );
};

const Oferta: React.FC<{oferta: string; horario: string; f: number; desde: number; fps: number}> = ({oferta, horario, f, desde, fps}) => {
  const s = pop(f, fps, desde + 10, 260);
  return (
    <div style={{position: 'relative', width: 560}}>
      <div style={{borderRadius: 20, overflow: 'hidden', border: '4px solid #2a2833'}}><Vidriera ancho={560} rubro="panaderia" /></div>
      <div style={{position: 'absolute', left: 70, top: 190, transform: `scale(${2.4 - s * 1.4}) rotate(${-8 + (1 - s) * 40}deg)`, opacity: Math.min(1, s * 3), background: theme.color.acento2, color: '#2a1600', borderRadius: 18, padding: '12px 22px', fontWeight: 900, textAlign: 'center', boxShadow: '0 12px 30px #000a', border: '4px dashed #2a1600'}}>
        <div style={{fontSize: 44, lineHeight: 1}}>{oferta}</div>
        <div style={{fontSize: 28, marginTop: 4}}>{horario}</div>
      </div>
    </div>
  );
};

export const CalendarioMes: React.FC<{cantidad: number; f: number; dur: number}> = ({cantidad, f, dur}) => {
  const colores = ['#FF7A3D', '#FFC857', '#C86BFA', '#5B8CFF', '#2ED47A', '#F5A3C7'];
  return (
    <div style={{background: '#15131b', border: '3px solid #C86BFA', borderRadius: 30, padding: 22, width: 860}}>
      <div style={{...mono, fontSize: 26, color: '#C86BFA', fontWeight: 800, marginBottom: 12}}>CALENDARIO · {cantidad} PUBLICACIONES</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10}}>
        {Array.from({length: cantidad}, (_, i) => {
          const d = 4 + (i / cantidad) * dur * 0.6;
          const t = Math.min(1, Math.max(0, (f - d) / 8));
          return (
            <div key={i} style={{height: 54, borderRadius: 10, background: `linear-gradient(135deg, ${colores[i % 6]}, ${colores[(i + 2) % 6]})`, transform: `translateY(${(1 - t) * -500}px) rotate(${(1 - t) * 50}deg)`, opacity: t > 0 ? 1 : 0, display: 'grid', placeItems: 'center', ...mono, fontSize: 18, fontWeight: 800, color: '#140d08'}}>{i + 1}</div>
          );
        })}
      </div>
    </div>
  );
};

export const Campania: React.FC<{mensaje: string; destinatarios: number; f: number; fps: number}> = ({mensaje, destinatarios, f, fps}) => {
  const vuela = Math.min(1, f / 26);
  const x = interpolate(vuela, [0, 1], [-420, 0]);
  const y = Math.sin(vuela * Math.PI * 2) * -120;
  const burbuja = pop(f, fps, 26, 200);
  const enviados = Math.round(entre(f, 32, 60, 0, destinatarios));
  return (
    <div style={{position: 'relative', width: 860, height: 380}}>
      {f < 28 && (
        <svg width="160" height="120" viewBox="0 0 80 60" style={{position: 'absolute', left: 350 + x, top: 120 + y, transform: `rotate(${-15 + Math.cos(vuela * Math.PI * 2) * 20}deg)`}}>
          <path d="M 2 30 L 78 4 L 56 56 L 40 36 Z" fill="white" stroke="#9aa" strokeWidth={2} />
          <path d="M 40 36 L 78 4 L 34 40 L 36 54 Z" fill="#dde" />
        </svg>
      )}
      <div style={{position: 'absolute', left: 60, top: 40, transform: `scale(${burbuja})`, transformOrigin: '0% 100%', display: 'flex', gap: 20, alignItems: 'flex-end'}}>
        <Logo marca="whatsapp" size={100} />
        <div style={{background: '#1f3a2c', border: '3px solid #25D366', borderRadius: '30px 30px 30px 6px', padding: '22px 28px', fontSize: 36, fontWeight: 700, maxWidth: 620, lineHeight: 1.25}}>{mensaje}</div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 290, ...mono, fontSize: 36, fontWeight: 800, color: theme.color.ok, opacity: f > 30 ? 1 : 0}}>✓✓ enviado a {enviados} clientes</div>
    </div>
  );
};

export const Planilla: React.FC<{filas: {producto: string; valor: string; malo?: boolean}[]; sello: string; f: number; fps: number; dur: number}> = ({filas, sello, f, fps, dur}) => {
  const selloEn = Math.round(dur * 0.55);
  const s = pop(f, fps, selloEn, 260);
  return (
    <div style={{position: 'relative', width: 900}}>
      <div style={{background: '#f4f6f2', color: '#1b1b1b', borderRadius: 20, overflow: 'hidden', border: '4px solid #FF7A3D'}}>
        <div style={{display: 'flex', background: '#1e7e45', color: 'white', fontWeight: 800, fontSize: 28, padding: '10px 20px'}}><span style={{flex: 1}}>PRODUCTO</span><span>GANANCIA / SEMANA</span></div>
        {filas.map((r, i) => {
          const d = 6 + i * 5;
          const t = Math.min(1, Math.max(0, (f - d) / 6));
          return (
            <div key={i} style={{display: 'flex', padding: '12px 20px', fontSize: 32, fontWeight: 700, borderTop: '2px solid #d6dbd2', opacity: t, background: r.malo && f > selloEn - 6 ? '#ffd6d6' : 'transparent', ...mono}}>
              <span style={{flex: 1}}>{r.producto}</span>
              <span style={{color: r.malo ? '#c62828' : '#1e7e45'}}>{r.valor}</span>
            </div>
          );
        })}
      </div>
      {f >= selloEn - 1 && (
        <div style={{position: 'absolute', left: 40, right: 40, top: 70, transform: `scale(${3 - s * 2}) rotate(-8deg)`, opacity: Math.min(1, s * 2), border: `8px solid ${theme.color.error}`, color: theme.color.error, background: '#ffffffee', borderRadius: 16, padding: '14px 10px', textAlign: 'center', fontWeight: 900, fontSize: 46, lineHeight: 1.1}}>{sello}</div>
      )}
    </div>
  );
};

export const Compuerta: React.FC<Base & {numero: number; salida: Salida; loco?: boolean}> = ({numero, salida, loco = false, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const i = numero - 1;
  const c = COMPUERTAS[i];
  const abreEn = loco ? 18 : 4;
  const apertura = entre(frame, abreEn, abreEn + 8);
  const sale = abreEn + 6;
  const tVuelo = entre(frame, sale, sale + 12);
  // la tarjeta sale de la compuerta, baja por la cinta y crece al centro
  const mqLeft = 220, mqTop = 230, mqAncho = 640, k = mqAncho / 800;
  const gx = mqLeft + 140 * k + i * 130 * k;
  const gy = mqTop + 335 * k;
  const cardT = Math.max(0, frame - sale);
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: mqLeft, top: mqTop}}>
        <Maquina ancho={mqAncho} encendidas={5} abierta={i} apertura={apertura} tiembla={loco && frame < abreEn ? 1 : 0} palanca={1} />
      </div>
      {loco && <Explosion x={gx} y={gy} alFrame={abreEn} color={c.color} cantidad={90} radio={900} semilla="loco" />}
      <Onda x={gx} y={gy} alFrame={abreEn} color={c.color} max={loco ? 1100 : 500} />
      {loco && <AbsoluteFill style={{background: c.color, opacity: interpolate(frame, [abreEn, abreEn + 1, abreEn + 6], [0, 0.5, 0], clamp)}} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `translate(${(1 - tVuelo) * (gx - 540)}px, ${(1 - tVuelo) * (gy - 1000)}px) scale(${0.15 + tVuelo * 0.85})`, opacity: frame >= sale ? 1 : 0, transformOrigin: '50% 30%'}}>
          {salida.tipo === 'grafico' && <Grafico nota={salida.nota} t={entre(frame, sale + 10, sale + 40)} f={frame} />}
          {salida.tipo === 'oferta' && <Oferta oferta={salida.oferta} horario={salida.horario} f={frame} desde={sale} fps={fps} />}
          {salida.tipo === 'calendario' && <CalendarioMes cantidad={salida.cantidad} f={cardT} dur={duracion} />}
          {salida.tipo === 'campania' && <Campania mensaje={salida.mensaje} destinatarios={salida.destinatarios} f={cardT} fps={fps} />}
          {salida.tipo === 'planilla' && <Planilla filas={salida.filas} sello={salida.sello} f={cardT} fps={fps} dur={duracion - sale} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 240, ...mono, fontWeight: 800, fontSize: 30, color: c.color}}>{numero}/5</div>
      {loco && (
        <div style={{position: 'absolute', left: 30, top: 560, transform: `rotate(-10deg) scale(${pop(frame, fps, 2)})`}}><Robot size={170} pose="festeja" emocion="sorpresa" /></div>
      )}
    </Lienzo>
  );
};

// ---------- 5. PRUEBA: zoom out, la máquina entera con todo lo que salió y el OK de Marta ----------
export const MaquinaFinal: React.FC<Base & {aprobado: string}> = ({aprobado, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = interpolate(frame, [0, 20], [1.5, 1], {...clamp, easing: (t) => 1 - (1 - t) * (1 - t)});
  const tilde = pop(frame, fps, Math.round(duracion * 0.5), 220);
  return (
    <Lienzo>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 40%'}}>
        <div style={{position: 'absolute', left: 240, top: 380}}><Maquina ancho={760} encendidas={5} palanca={1} /></div>
        <div style={{position: 'absolute', left: 50, top: 260, transform: 'rotate(-7deg)'}}><Polaroid ancho={300} /></div>
        {/* resultados sobre la cinta */}
        {COMPUERTAS.map((c, i) => (
          <div key={c.nombre} style={{position: 'absolute', left: 90 + i * 185, top: 840 + Math.sin(frame / 6 + i) * 6, width: 160, height: 110, borderRadius: 18, background: '#15131b', border: `3px solid ${c.color}`, boxShadow: `0 0 26px ${c.color}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(frame, fps, 4 + i * 3, 220)})`}}>
            <span style={{fontSize: 44}}>{c.icono}</span>
            <span style={{fontWeight: 800, fontSize: 20}}>{c.nombre}</span>
          </div>
        ))}
        <div style={{position: 'absolute', left: 90, top: 1000, transform: `scale(${tilde}) rotate(-4deg)`, display: 'flex', alignItems: 'center', gap: 16, background: theme.color.ok, color: '#062b14', borderRadius: 24, padding: '14px 30px', fontWeight: 900, fontSize: 44, boxShadow: `0 0 60px ${theme.color.ok}88`}}>✓ {aprobado}</div>
        <div style={{position: 'absolute', left: 840, top: 980}}><Robot size={160} pose="saluda" emocion="feliz" mirarX={-1} /></div>
      </div>
    </Lienzo>
  );
};
