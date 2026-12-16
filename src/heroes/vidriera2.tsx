import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 2: "Claude armó la vidriera de Navidad de una juguetería" (resultado primero + 3 agentes vidrieristas).
// Juguetería de Beto. Telón que se abre, tren que da vueltas, cartel que se escribe solo, buzón de cartas a Papá Noel
// y la vereda que se frena a sacar fotos.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ROJO = '#d62839';
const VERDE = '#1f8a4c';
const ORO = '#FFC857';
const CALLE = 'radial-gradient(ellipse at 50% 35%, #2a1a40, #0c0814 75%)';

const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

// ---------- Beto, el juguetero ----------
export const Beto: React.FC<{f: number; gesto?: 'aburrido' | 'feliz'; size?: number}> = ({f, gesto = 'feliz', size = 240}) => (
  <svg viewBox="0 0 220 300" width={size} height={size * 1.36} style={{overflow: 'visible'}}>
    <g transform={`translate(0 ${Math.sin(f / 14) * 2})`}>
      <path d="M 24 300 Q 28 196 110 186 Q 192 196 196 300 Z" fill="#3a6fd8" stroke={LINEA} strokeWidth={6} />
      <path d="M 110 190 L 92 300 M 110 190 L 128 300" stroke={LINEA} strokeWidth={4} />
      <rect x="132" y="232" width="34" height="26" rx="4" fill="#fdfbf4" stroke={LINEA} strokeWidth={3} />
      <path d="M 138 240 L 160 240 M 138 248 L 154 248" stroke={ROJO} strokeWidth={3} />
      <ellipse cx="110" cy="122" rx="56" ry="62" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
      {/* pelado con costados canosos */}
      <path d="M 54 112 Q 50 80 66 72 L 70 112 Z M 166 112 Q 170 80 154 72 L 150 112 Z" fill="#d9d9d9" stroke={LINEA} strokeWidth={4} />
      <ellipse cx="96" cy="74" rx="16" ry="6" fill="#fff" opacity={0.5} />
      {/* lentes redondos */}
      <circle cx="88" cy="118" r="17" fill="#ffffff55" stroke={LINEA} strokeWidth={5} />
      <circle cx="132" cy="118" r="17" fill="#ffffff55" stroke={LINEA} strokeWidth={5} />
      <path d="M 105 118 L 115 118" stroke={LINEA} strokeWidth={5} />
      {gesto === 'feliz' ? (
        <path d="M 80 120 Q 88 112 96 120 M 124 120 Q 132 112 140 120" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M 80 122 L 96 122 M 124 122 L 140 122" stroke={LINEA} strokeWidth={5} strokeLinecap="round" />
      )}
      {/* bigotazo */}
      <path d="M 110 146 Q 86 136 66 156 Q 90 158 110 152 Q 130 158 154 156 Q 134 136 110 146 Z" fill="#cfcfcf" stroke={LINEA} strokeWidth={4} />
      {gesto === 'feliz' ? <path d="M 94 162 Q 110 178 126 162" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" /> : <path d="M 98 168 L 122 166" stroke={LINEA} strokeWidth={5} />}
    </g>
  </svg>
);

// ---------- peatón cartoon: camina o frena con el celular ----------
const ROPAS = ['#5B8CFF', '#2ED47A', '#FF7A3D', '#b45cff', '#ff5c8a', '#FFC857'];
const PELOS = ['#3b2314', '#111', '#c0392b', '#e0b04a', '#5a3a22', '#222'];
export const Peaton: React.FC<{f: number; k: number; para?: boolean; nene?: boolean; mira?: boolean}> = ({f, k, para = false, nene = false, mira = false}) => {
  const s = nene ? 0.72 : 1;
  const paso = para ? 0 : Math.sin(f / 3.2 + k) * 24;
  const flash = para && (f + k * 7) % 26 < 3;
  return (
    <svg viewBox="0 0 140 300" width={140 * s} height={300 * s} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${para ? 0 : Math.abs(Math.sin(f / 3.2 + k)) * -6})`}>
        <path d={`M 58 190 L ${58 - paso} 290 M 82 190 L ${82 + paso} 290`} stroke="#2a2a3a" strokeWidth={16} strokeLinecap="round" />
        <rect x="38" y="100" width="64" height="100" rx="22" fill={ROPAS[k % 6]} stroke={LINEA} strokeWidth={5} />
        {para ? (
          <>
            <path d="M 96 120 L 118 70" stroke={ROPAS[k % 6]} strokeWidth={16} strokeLinecap="round" />
            <rect x="104" y="36" width="30" height="46" rx="6" fill="#222" stroke={LINEA} strokeWidth={4} />
            {flash && <circle cx="119" cy="44" r="30" fill="white" opacity={0.85} />}
            <path d="M 44 120 L 30 170" stroke={ROPAS[k % 6]} strokeWidth={16} strokeLinecap="round" />
          </>
        ) : (
          <path d={`M 44 120 L ${34 + paso / 2} 180 M 96 120 L ${106 - paso / 2} 180`} stroke={ROPAS[k % 6]} strokeWidth={16} strokeLinecap="round" />
        )}
        <circle cx="70" cy="62" r="38" fill={['#f1c8a2', '#c98e62', '#8d5a3b', '#f6d2b4'][k % 4]} stroke={LINEA} strokeWidth={5} />
        <path d={k % 2 ? 'M 32 58 Q 36 18 70 20 Q 106 18 108 58 Q 92 36 70 38 Q 48 36 32 58 Z' : 'M 34 50 Q 40 16 76 22 Q 104 28 106 52 L 96 44 L 84 50 L 72 40 L 58 50 L 44 42 Z'} fill={PELOS[k % 6]} stroke={LINEA} strokeWidth={4} />
        {/* cara: si mira la vidriera, ojos hacia arriba y boca "o" */}
        <circle cx={mira || para ? 60 : 82} cy={mira || para ? 58 : 64} r={5} fill={LINEA} />
        <circle cx={mira || para ? 80 : 98} cy={mira || para ? 58 : 64} r={5} fill={LINEA} />
        {mira || para ? <ellipse cx="70" cy="80" rx="7" ry="9" fill="#7a1e2c" stroke={LINEA} strokeWidth={3} /> : <path d="M 78 82 L 94 80" stroke={LINEA} strokeWidth={4} />}
      </g>
    </svg>
  );
};

// ---------- la vidriera: antes (polvo) o armándose por partes ----------
type Partes = {luces?: number; tren?: number; cartel?: number; buzon?: number; antes?: boolean};
export const Vidriera: React.FC<{f: number} & Partes> = ({f, luces = 0, tren = 0, cartel = 0, buzon = 0, antes = false}) => {
  const texto = '¿Ya mandaste tu carta a Papá Noel?';
  const letras = Math.floor(cartel * texto.length);
  return (
    <svg viewBox="0 0 900 760" width={900} height={760} style={{overflow: 'visible'}}>
      {/* pared de ladrillo */}
      <rect x="0" y="40" width="900" height="720" fill="#7a3b2e" stroke={LINEA} strokeWidth={8} />
      {Array.from({length: 18}, (_, r) => Array.from({length: 10}, (_, c) => <rect key={`${r}-${c}`} x={c * 96 - (r % 2) * 48 + 4} y={44 + r * 40} width={88} height={34} fill="#8f4a3a" opacity={0.7} />))}
      {/* toldo a rayas */}
      <path d="M -20 40 L 920 40 L 900 140 L 0 140 Z" fill={ROJO} stroke={LINEA} strokeWidth={7} />
      {Array.from({length: 10}, (_, k) => <path key={k} d={`M ${k * 94} 40 L ${k * 94 + 47} 40 L ${k * 92 + 47} 140 L ${k * 92} 140 Z`} fill="#fdfbf4" />)}
      {Array.from({length: 10}, (_, k) => <path key={k} d={`M ${k * 92} 140 Q ${k * 92 + 46} 176 ${k * 92 + 92} 140`} fill={k % 2 ? '#fdfbf4' : ROJO} stroke={LINEA} strokeWidth={5} />)}
      <rect x="250" y="-30" width="400" height="74" rx="14" fill={LINEA} stroke={ORO} strokeWidth={5} />
      <text x="450" y="18" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={42} fill={ORO}>JUGUETERÍA BETO</text>
      {/* vidrio */}
      <rect x="50" y="190" width="800" height="520" rx="10" fill={antes ? '#4a4650' : '#1d1430'} stroke={LINEA} strokeWidth={10} />
      {!antes && <rect x="50" y="190" width="800" height="520" fill={`rgba(255,200,87,${0.08 + luces * 0.12})`} />}
      {/* estante */}
      <rect x="60" y="640" width="780" height="60" fill={antes ? '#5d5560' : '#6b3e1f'} stroke={LINEA} strokeWidth={6} />
      {antes ? (
        <g>
          {/* lo de siempre: cajas apiladas, cartel viejo, telaraña */}
          {[[110, 520], [230, 560], [600, 540], [700, 500]].map(([x, y], k) => <rect key={k} x={x} y={y} width={110} height={640 - y} fill="#8b8590" stroke={LINEA} strokeWidth={5} />)}
          <rect x="330" y="300" width="240" height="90" rx="8" fill="#b8b0a0" stroke={LINEA} strokeWidth={5} transform="rotate(-4 450 345)" />
          <text x="450" y="360" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={40} fill="#6b6460" transform="rotate(-4 450 345)">OFERTAS</text>
          <path d="M 50 190 L 170 190 M 50 190 L 50 310 M 50 190 L 150 290 M 50 250 Q 90 230 110 190 M 50 290 Q 130 270 150 190" stroke="#ddd" strokeWidth={2} fill="none" opacity={0.7} />
          {Array.from({length: 30}, (_, k) => <circle key={k} cx={60 + random(`p${k}`) * 780} cy={200 + random(`q${k}`) * 500} r={3} fill="#bbb" opacity={0.4} />)}
        </g>
      ) : (
        <g>
          {/* árbol que se enciende */}
          <path d="M 740 260 L 830 470 L 790 470 L 840 610 L 640 610 L 690 470 L 650 470 Z" fill={VERDE} stroke={LINEA} strokeWidth={6} />
          <rect x="725" y="610" width="30" height="30" fill="#6b3e1f" stroke={LINEA} strokeWidth={4} />
          <path d="M 740 236 l 8 18 l 20 2 l -15 13 l 5 20 l -18 -11 l -18 11 l 5 -20 l -15 -13 l 20 -2 Z" fill={ORO} stroke={LINEA} strokeWidth={3} />
          {Array.from({length: 12}, (_, k) => <circle key={k} cx={690 + random(`a${k}`) * 110} cy={320 + (k / 12) * 280} r={9} fill={['#ff5c8a', ORO, '#5B8CFF', '#2ED47A'][k % 4]} opacity={luces * (0.5 + 0.5 * Math.sin(f / 3 + k))} />)}
          {/* oso de peluche */}
          <g transform="translate(110 470)">
            <circle cx="20" cy="10" r="20" fill="#b5793f" stroke={LINEA} strokeWidth={5} />
            <circle cx="100" cy="10" r="20" fill="#b5793f" stroke={LINEA} strokeWidth={5} />
            <ellipse cx="60" cy="120" rx="58" ry="56" fill="#c98a4b" stroke={LINEA} strokeWidth={6} />
            <circle cx="60" cy="40" r="46" fill="#c98a4b" stroke={LINEA} strokeWidth={6} />
            <ellipse cx="60" cy="56" rx="20" ry="14" fill="#f1d3a8" stroke={LINEA} strokeWidth={4} />
            <circle cx="44" cy="32" r="6" fill={LINEA} /><circle cx="76" cy="32" r="6" fill={LINEA} />
            <path d="M 30 86 L 60 100 L 90 86 L 60 114 Z" fill={ROJO} stroke={LINEA} strokeWidth={4} />
          </g>
          {/* guirnalda */}
          <path d="M 60 210 Q 250 290 450 210 Q 650 290 840 210" stroke={VERDE} strokeWidth={14} fill="none" />
          {Array.from({length: 14}, (_, k) => {
            const t = k / 13;
            const x = 60 + t * 780;
            const y = 210 + Math.sin((t * 2) * Math.PI) ** 2 * 60;
            return <circle key={k} cx={x} cy={y + 12} r={10} fill={['#ff5c8a', ORO, '#5B8CFF', '#2ED47A'][k % 4]} stroke={LINEA} strokeWidth={3} opacity={0.3 + luces * 0.7 * (0.6 + 0.4 * Math.sin(f / 2.5 + k * 1.3))} />;
          })}
        </g>
      )}
      {/* tren que da vueltas */}
      {tren > 0 && (
        <g opacity={tren}>
          <ellipse cx="430" cy="610" rx="250" ry="40" fill="none" stroke="#999" strokeWidth={8} strokeDasharray="14 8" />
          {[0, 1, 2, 3].map((k) => {
            const a = f / 14 - k * 0.42;
            const x = 430 + Math.cos(a) * 250;
            const y = 610 + Math.sin(a) * 40;
            const esc = 0.8 + Math.sin(a) * 0.2;
            return (
              <g key={k} transform={`translate(${x} ${y - 40 * esc}) scale(${esc})`}>
                <rect x="-38" y="-10" width="76" height="50" rx="8" fill={k === 0 ? ROJO : ['#5B8CFF', ORO, '#2ED47A'][k - 1]} stroke={LINEA} strokeWidth={5} />
                {k === 0 && <rect x="-20" y="-40" width="22" height="32" fill={LINEA} />}
                {k === 0 && <circle cx={-10 - Math.sin(f / 2) * 4} cy={-56 - (f % 12)} r={10 + (f % 12)} fill="#fff" opacity={0.6 - (f % 12) / 24} />}
                <circle cx="-20" cy="42" r="11" fill={LINEA} /><circle cx="20" cy="42" r="11" fill={LINEA} />
              </g>
            );
          })}
        </g>
      )}
      {/* cartel que se escribe solo */}
      {cartel > 0 && (
        <g>
          <path d="M 300 190 L 330 250 M 600 190 L 570 250" stroke={LINEA} strokeWidth={4} />
          <rect x="230" y="250" width="440" height="130" rx="18" fill="#fdfbf4" stroke={LINEA} strokeWidth={7} />
          <foreignObject x="246" y="258" width="408" height="118">
            <div style={{fontFamily: theme.fuente, fontWeight: 900, fontSize: 40, lineHeight: 1.1, color: ROJO, textAlign: 'center'}}>{texto.slice(0, letras)}</div>
          </foreignObject>
        </g>
      )}
      {/* buzón de cartas a Papá Noel */}
      {buzon > 0 && (
        <g transform={`translate(330 ${400 + (1 - buzon) * -300})`}>
          <rect x="0" y="40" width="130" height="200" rx="18" fill={ROJO} stroke={LINEA} strokeWidth={7} />
          <path d="M 0 60 Q 65 -10 130 60" fill={ROJO} stroke={LINEA} strokeWidth={7} />
          <rect x="25" y="80" width="80" height="14" rx="7" fill={LINEA} />
          <text x="65" y="140" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={22} fill="white">CARTAS</text>
          <text x="65" y="166" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={18} fill={ORO}>PAPÁ NOEL</text>
        </g>
      )}
      {/* reflejo del vidrio */}
      <path d="M 120 200 L 200 200 L 90 700 L 60 700 Z M 230 200 L 260 200 L 150 700 L 130 700 Z" fill="white" opacity={0.08} />
    </svg>
  );
};

const Titulo: React.FC<{titulo: string; resaltar?: string[]; acento: string; f: number; fps: number}> = ({titulo, resaltar = [], acento, f, fps}) => (
  <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
    {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
  </div>
);

// ---------- 1. GOLPE: el telón se abre y la vereda se pega al vidrio ----------
export const VidrieraHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar, acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const abre = entre(f, 8, 26);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: CALLE}}>
      <div style={{position: 'absolute', left: 90, top: 400}}>
        <Vidriera f={f} luces={abre} tren={abre} cartel={1} buzon={1} />
        {/* telón de terciopelo */}
        {[0, 1].map((k) => (
          <div key={k} style={{position: 'absolute', top: 190, height: 520, width: 400, left: k ? 450 + abre * 380 : 50 - abre * 380, background: `repeating-linear-gradient(90deg, #8b0f1f, #b3182c 30px, #8b0f1f 60px)`, border: `6px solid ${LINEA}`, opacity: 1 - Math.max(0, abre - 0.85) * 6}} />
        ))}
      </div>
      <Explosion x={540} y={760} alFrame={24} color={ORO} cantidad={50} radio={520} semilla="vh" />
      {/* chicos pegados al vidrio */}
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{position: 'absolute', left: 120 + k * 220, top: 1010 - Math.abs(Math.sin((f + k * 5) / 5)) * 16 * abre}}>
          <Peaton f={f} k={k + 1} nene mira para={k === 1 || k === 3} />
        </div>
      ))}
      <div style={{position: 'absolute', right: 20, top: 360, transform: `scale(${pop(f, fps, 14, 200)})`}}><Robot size={170} pose="saluda" emocion="feliz" /></div>
      <Titulo titulo={titulo} resaltar={resaltar} acento={acento} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ---------- 2. ANTES: la vidriera de todo el año, la gente pasa de largo ----------
export const AntesVidriera: React.FC<Base & {titulo: string; sello: string}> = ({titulo, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.55);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 35%, #2b2830, #0c0b0f 75%)'}}>
      <div style={{position: 'absolute', left: 90, top: 400, filter: 'saturate(0.35)'}}><Vidriera f={f} antes /></div>
      <div style={{position: 'absolute', left: 70, top: 900}}><Beto f={f} gesto="aburrido" size={200} /></div>
      {/* gente que pasa sin mirar */}
      {[0, 1, 2].map((k) => {
        const x = ((f * (7 + k * 2) + k * 420) % 1500) - 250;
        return <div key={k} style={{position: 'absolute', left: x, top: 960 + k * 14}}><Peaton f={f} k={k + 2} /></div>;
      })}
      <div style={{...caja, position: 'absolute', top: 210, left: 60, border: `6px solid #8b8590`, padding: '10px 28px', fontWeight: 900, fontSize: 56}}>{titulo}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 660, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-6deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 64, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3. LOS 3 AGENTES VIDRIERISTAS ----------
const AGENTES = [
  {nombre: 'AGENTE 1 · IDEA', color: '#FF7A3D', obj: '📐'},
  {nombre: 'AGENTE 2 · CARTEL', color: '#5B8CFF', obj: '🖌️'},
  {nombre: 'AGENTE 3 · BUZÓN', color: '#2ED47A', obj: '📮'},
];
export const AgenteVidriera: React.FC<Base & {paso: number; titulo: string}> = ({paso, titulo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = entre(f, 8, Math.round(duracion * 0.7));
  const a = AGENTES[paso];
  const cartas = paso === 2 ? Math.max(0, f - Math.round(duracion * 0.3)) : 0;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: CALLE}}>
      <div style={{position: 'absolute', left: 90, top: 480}}>
        <Vidriera f={f} luces={paso === 0 ? t : 1} tren={paso === 0 ? t : 1} cartel={paso === 1 ? t : paso > 1 ? 1 : 0} buzon={paso === 2 ? entre(f, 6, 18) : 0} />
      </div>
      {/* cartas que vuelan al buzón */}
      {Array.from({length: 8}, (_, k) => {
        const tt = Math.min(1, Math.max(0, (cartas - k * 8) / 22));
        const yb = 940;
        if (tt <= 0 || tt >= 1) return null;
        const x0 = k % 2 ? -80 : 1100;
        return <div key={k} style={{position: 'absolute', left: interpolate(tt, [0, 1], [x0, 470]), top: interpolate(tt, [0, 1], [1200 - k * 30, yb]) - Math.sin(tt * Math.PI) * 220, fontSize: 64, transform: `rotate(${tt * 360}deg)`}}>✉️</div>;
      })}
      {/* el agente trabajando, colgado de su propulsor */}
      <div style={{position: 'absolute', left: paso === 1 ? 760 : 30, top: 860 + Math.sin(f / 6) * 12}}>
        <Robot size={200} pose="trabaja" emocion="enfocado" color={a.color} desfase={paso} />
        <div style={{position: 'absolute', left: paso === 1 ? -20 : 150, top: 110, fontSize: 70, transform: `rotate(${Math.sin(f / 3) * 20}deg)`}}>{a.obj}</div>
      </div>
      <div style={{...mono, position: 'absolute', left: 60, top: 200, fontWeight: 900, fontSize: 30, color: a.color, background: '#000b', border: `4px solid ${a.color}`, borderRadius: 14, padding: '6px 16px'}}>{a.nombre}</div>
      <div style={{...caja, position: 'absolute', top: 270, left: 60, right: 60, border: `6px solid ${acento}`, padding: '10px 20px', fontWeight: 900, fontSize: 50, lineHeight: 1.05, transform: `scale(${pop(f, fps, 2, 200)})`}}>{titulo}</div>
    </AbsoluteFill>
  );
};

// ---------- 4. RESULTADO: la vereda frena ----------
export const GenteFrena: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.5);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: CALLE}}>
      <div style={{position: 'absolute', left: 90, top: 380, transform: 'scale(0.92)', transformOrigin: '50% 0'}}><Vidriera f={f} luces={1} tren={1} cartel={1} buzon={1} /></div>
      {Array.from({length: 6}, (_, k) => {
        const destino = 20 + k * 170;
        const llega = 6 + k * 5;
        const x = interpolate(f, [0, llega + 14], [k % 2 ? 1200 : -200, destino], {extrapolateRight: 'clamp'});
        const parado = f > llega + 14;
        return <div key={k} style={{position: 'absolute', left: x, top: 930 + (k % 2) * 30}}><Peaton f={f} k={k} para={parado} nene={k === 2 || k === 4} mira /></div>;
      })}
      <div style={{position: 'absolute', left: 820, top: 160}}><Beto f={f} gesto="feliz" size={200} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, paddingRight: 260, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${ORO}`, color: ORO, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 58, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={600} alFrame={selloEn} color={acento} cantidad={40} radio={500} semilla="gf" />
    </AbsoluteFill>
  );
};
