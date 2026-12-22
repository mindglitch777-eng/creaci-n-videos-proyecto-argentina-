import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Comerciante} from '../fx/Comerciante';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Este video no lo hice yo. Lo hizo Claude." (estructura @jeffcisneros + @lx.rx.vx): meta-prueba.
// Efecto Droste (el video dentro del video), 4 agentes armando ESTE video (guion, voz, dibujo, edición) y el código que genera la escena.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

// ---------- 1. GOLPE: el video dentro del video, infinito ----------
export const Droste: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const z = (f / 40) % 1;
  const capas = 7;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#0b0910', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 540, top: 820, transform: `scale(${1 + z * 0.6})`}}>
        {Array.from({length: capas}, (_, k) => {
          const s = Math.pow(0.6, k);
          return (
            <div key={k} style={{position: 'absolute', left: -380 * s, top: -560 * s, width: 760 * s, height: 1120 * s, border: `${Math.max(2, 14 * s)}px solid ${k % 2 ? acento : 'white'}`, borderRadius: 40 * s, background: k === capas - 1 ? '#2a1d38' : 'transparent', boxShadow: `0 0 ${40 * s}px ${acento}66`}}>
              <div style={{position: 'absolute', left: 20 * s, top: 14 * s, ...mono, fontSize: Math.max(8, 26 * s), color: '#ff4d4d', fontWeight: 900}}>● REC</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: -60, top: -80, transform: `scale(${Math.pow(0.6, 4)})`, transformOrigin: '60px 80px'}}><Robot size={120} pose="saluda" emocion="feliz" /></div>
      </div>
      <div style={{position: 'absolute', left: 620, top: 900}}><Robot size={300} pose="saluda" emocion="feliz" mirarX={-1} /></div>
      <div style={{position: 'absolute', top: 210, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 64, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

const ROLES = [
  {rol: 'GUIONISTA', color: '#5B8CFF', icono: '✍️'},
  {rol: 'LOCUTOR', color: '#C86BFA', icono: '🎙️'},
  {rol: 'DIBUJANTE', color: '#2ED47A', icono: '🎨'},
  {rol: 'EDITOR', color: '#FFC857', icono: '🎬'},
];

// ---------- 2. CADA AGENTE haciendo su parte de ESTE video ----------
export const AgenteVideo: React.FC<Base & {n: number}> = ({n, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const r = ROLES[n];
  let obra: React.ReactNode = null;
  if (n === 0) {
    const lineas = ['{', '  "id": "este-video",', '  "hook": "Este video no', '     lo hice yo.",', '  "palabraClave": "VIDEO"', '}'];
    const total = lineas.join('\n').length;
    const hasta = Math.floor(entre(f, 2, duracion - 6) * total);
    let usados = 0;
    obra = (
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, height: 520, background: '#15111c', border: `6px solid ${r.color}`, borderRadius: 24, padding: 24, ...mono, fontSize: 38, lineHeight: 1.4}}>
        {lineas.map((l, k) => {
          const vis = Math.max(0, Math.min(l.length, hasta - usados));
          usados += l.length + 1;
          return <div key={k} style={{color: l.includes('"') ? '#FFC857' : 'white', whiteSpace: 'pre'}}>{l.slice(0, vis)}{vis > 0 && vis < l.length && f % 10 < 5 ? '▌' : ''}</div>;
        })}
      </div>
    );
  }
  if (n === 1)
    obra = (
      <div style={{position: 'absolute', left: 80, right: 80, top: 540, height: 480, background: '#15111c', border: `6px solid ${r.color}`, borderRadius: 24, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 40, top: 60, fontSize: 160}}>🎙️</div>
        <div style={{position: 'absolute', left: 260, right: 30, top: 140, height: 200, display: 'flex', alignItems: 'center', gap: 6}}>
          {Array.from({length: 40}, (_, k) => {
            const h = 20 + Math.abs(Math.sin(f / 2 + k * 0.7) * Math.cos(k * 0.3 + f / 7)) * 180;
            return <div key={k} style={{flex: 1, height: k / 40 < entre(f, 0, duracion) ? h : 6, background: r.color, borderRadius: 4}} />;
          })}
        </div>
        <div style={{position: 'absolute', left: 40, bottom: 30, ...mono, fontWeight: 900, fontSize: 30, color: r.color}}>voz.wav · ● grabando</div>
      </div>
    );
  if (n === 2) {
    const t = entre(f, 2, duracion - 4);
    obra = (
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, height: 520, background: '#fdfbf4', border: `6px solid ${r.color}`, borderRadius: 24, overflow: 'hidden'}}>
        {/* Claudio dibujándose a sí mismo trazo a trazo */}
        <svg viewBox="0 0 300 300" width={520} height={520} style={{position: 'absolute', left: 200, top: 0}}>
          {[
            'M 90 60 Q 150 30 210 60 L 220 140 Q 150 170 80 140 Z',
            'M 110 90 L 140 95 M 160 95 L 190 90',
            'M 120 120 Q 150 140 180 120',
            'M 100 160 L 200 160 L 210 260 L 90 260 Z',
            'M 150 30 L 150 10',
          ].map((d, k) => {
            const p = Math.min(1, Math.max(0, t * 5 - k));
            return <path key={k} d={d} fill={p >= 1 && (k === 0 || k === 3) ? acento : 'none'} stroke={LINEA} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 120 + Math.sin(f / 3) * 120 + t * 300, top: 120 + Math.cos(f / 4) * 100, fontSize: 90, transform: 'rotate(-30deg)'}}>✏️</div>
      </div>
    );
  }
  if (n === 3)
    obra = (
      <div style={{position: 'absolute', left: 60, right: 60, top: 540, height: 480, background: '#15111c', border: `6px solid ${r.color}`, borderRadius: 24, padding: 20}}>
        {['VIDEO', 'VOZ', 'SFX', 'SUBS'].map((pista, k) => (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 12, height: 90, marginBottom: 12}}>
            <div style={{width: 100, ...mono, fontWeight: 900, fontSize: 24, color: '#aaa'}}>{pista}</div>
            <div style={{flex: 1, position: 'relative', height: 70, background: '#2b2733', borderRadius: 10}}>
              {Array.from({length: 5}, (_, j) => {
                const p = pop(f, fps, 2 + j * 3 + k * 2, 240);
                return <div key={j} style={{position: 'absolute', left: `${j * 20 + (1 - p) * 60}%`, top: 6, width: '18%', height: 58, borderRadius: 8, background: [r.color, '#C86BFA', '#5B8CFF', '#2ED47A'][k], border: `3px solid ${LINEA}`, opacity: p}} />;
              })}
            </div>
          </div>
        ))}
        <div style={{position: 'absolute', left: 120 + entre(f, 0, duracion) * 760, top: 10, bottom: 10, width: 5, background: '#ff4d4d'}} />
      </div>
    );
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 40%, #241d33, #0b0910 75%)'}}>
      <div style={{position: 'absolute', left: 60, top: 230, display: 'flex', gap: 10}}>
        {ROLES.map((x, k) => <div key={k} style={{width: 60, height: 14, borderRadius: 7, background: k <= n ? x.color : '#333'}} />)}
      </div>
      <div style={{position: 'absolute', left: 60, top: 270, display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${pop(f, fps, 0, 220)})`, transformOrigin: 'left center'}}>
        <div style={{fontSize: 90}}>{r.icono}</div>
        <div>
          <div style={{...mono, fontWeight: 900, fontSize: 28, color: r.color}}>AGENTE {n + 1}/4</div>
          <div style={{fontWeight: 900, fontSize: 70}}>{r.rol}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 760, top: 250}}><Robot size={230} color={r.color} pose="trabaja" emocion="enfocado" desfase={n * 11} /></div>
      {obra}
    </AbsoluteFill>
  );
};

// ---------- 3. EL CÓDIGO QUE GENERA LA ESCENA (lo que estás viendo) ----------
export const CodigoEscena: React.FC<Base> = ({acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lineas = [{c: '<Robot pose="festeja" />', en: 4}, {c: '<Cartel texto="LO HIZO CLAUDE" />', en: 16}, {c: '<Confeti cantidad={80} />', en: 28}];
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#0b0910'}}>
      <div style={{position: 'absolute', left: 50, right: 50, top: 220, height: 330, background: '#15111c', border: `6px solid #5B8CFF`, borderRadius: 24, padding: 24, ...mono, fontSize: 36, lineHeight: 1.6}}>
        <div style={{color: '#777'}}>// escena.tsx</div>
        {lineas.map((l, k) => {
          const vis = Math.floor(entre(f, l.en, l.en + 10) * l.c.length);
          return <div key={k} style={{color: '#7fe7ff'}}>{l.c.slice(0, vis)}{vis > 0 && vis < l.c.length ? '▌' : ''}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 580, height: 640, borderRadius: 24, border: `6px solid ${acento}`, background: 'radial-gradient(ellipse at 50% 50%, #3a2a50, #120c18)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 8, top: 6, ...mono, fontSize: 22, color: '#aaa'}}>vista previa</div>
        {f >= lineas[0].en + 10 && <div style={{position: 'absolute', left: 340, top: 230, transform: `scale(${pop(f, fps, lineas[0].en + 10, 220)})`}}><Robot size={300} pose="festeja" emocion="feliz" /></div>}
        {f >= lineas[1].en + 10 && <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', transform: `scale(${pop(f, fps, lineas[1].en + 10, 240)}) rotate(-3deg)`}}><span style={{background: acento, color: '#140d08', border: `5px solid ${LINEA}`, borderRadius: 16, padding: '6px 22px', fontWeight: 900, fontSize: 64}}>LO HIZO CLAUDE</span></div>}
      </div>
      <Explosion x={540} y={900} alFrame={lineas[2].en + 10} color={acento} cantidad={80} radio={600} semilla="conf" />
      <Explosion x={540} y={900} alFrame={lineas[2].en + 12} color="#5B8CFF" cantidad={50} radio={500} semilla="conf2" />
    </AbsoluteFill>
  );
};

// ---------- 4. YO SOLO APRUEBO ----------
export const BotonAprobar: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const toca = Math.round(duracion * 0.45);
  const apretado = f >= toca && f < toca + 6;
  const s = pop(f, fps, toca + 2, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'radial-gradient(ellipse at 50% 55%, #1e3a2a, #0b0910 75%)'}}>
      {ROLES.map((r, k) => <div key={k} style={{position: 'absolute', left: 40 + k * 260, top: 260 - Math.abs(Math.sin((f + k * 5) / 5)) * (f >= toca ? 30 : 0)}}><Robot size={200} color={r.color} pose={f >= toca ? 'festeja' : 'flota'} emocion="feliz" desfase={k * 9} /></div>)}
      {/* botón gigante */}
      <div style={{position: 'absolute', left: 290, top: 620, width: 500, height: 240}}>
        <div style={{position: 'absolute', left: 0, top: 80, width: 500, height: 160, borderRadius: '50%', background: '#555', border: `8px solid ${LINEA}`}} />
        <div style={{position: 'absolute', left: 40, top: apretado ? 70 : 10, width: 420, height: 150, borderRadius: '50%', background: '#2ED47A', border: `8px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 54, color: LINEA, boxShadow: apretado ? 'none' : `0 30px 0 #1a8a4a`}}>APROBAR</div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 760}}><Comerciante tipo="pro" pose={f >= toca ? 'festeja' : 'quieto'} cara="canchero" size={300} /></div>
      {f >= toca - 8 && f < toca + 4 && <div style={{position: 'absolute', left: 500, top: 540 + entre(f, toca - 8, toca) * 80, fontSize: 110}}>👇</div>}
      <Onda x={540} y={720} alFrame={toca} color="#2ED47A" max={800} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', opacity: f >= toca + 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 60, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </AbsoluteFill>
  );
};
