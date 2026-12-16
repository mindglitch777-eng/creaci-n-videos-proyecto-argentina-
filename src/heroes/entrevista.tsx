import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 8: "Le hice una entrevista de trabajo a Claude" (estudio contable de Marcela).
// Oficina con ventilador de techo y biblioratos, torres de papeles que se tambalean, Claudio de corbata con su CV,
// y cada respuesta se demuestra en vivo: respuestas que vuelan, calendario con campanitas, la lapicera que vuelve a Marcela.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROJO = '#d62839';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

export const Marcela: React.FC<{f: number; gesto?: 'seria' | 'sorpresa' | 'feliz'; mate?: boolean; size?: number}> = ({f, gesto = 'seria', mate = false, size = 280}) => (
  <svg viewBox="0 0 240 300" width={size} height={size * (300 / 240)} style={{overflow: 'visible'}}>
    <path d="M 30 300 Q 34 196 120 186 Q 206 196 210 300 Z" fill="#3a3f6b" stroke={LINEA} strokeWidth={6} />
    <path d="M 120 190 L 96 300 M 120 190 L 144 300" stroke={LINEA} strokeWidth={4} />
    <path d="M 100 192 L 120 230 L 140 192" fill="#fdfbf4" stroke={LINEA} strokeWidth={4} />
    {/* rodete */}
    <circle cx="120" cy="40" r="30" fill="#6b3a26" stroke={LINEA} strokeWidth={5} />
    <path d="M 64 130 Q 56 60 120 56 Q 184 60 176 130 Z" fill="#6b3a26" stroke={LINEA} strokeWidth={5} />
    <ellipse cx="120" cy="124" rx="50" ry="56" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
    <path d="M 72 100 Q 120 70 168 100 Q 120 86 72 108 Z" fill="#6b3a26" />
    {/* anteojos con cadenita, bajos sobre la nariz */}
    <rect x="84" y="122" width="32" height="22" rx="8" fill="#ffffff44" stroke={LINEA} strokeWidth={4} />
    <rect x="124" y="122" width="32" height="22" rx="8" fill="#ffffff44" stroke={LINEA} strokeWidth={4} />
    <path d="M 116 132 L 124 132" stroke={LINEA} strokeWidth={4} />
    <path d="M 84 134 Q 70 190 96 200 M 156 134 Q 170 190 144 200" stroke={ORO} strokeWidth={3} fill="none" />
    {gesto === 'feliz' ? (
      <path d="M 92 114 Q 100 106 108 114 M 132 114 Q 140 106 148 114" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <><circle cx="100" cy={gesto === 'sorpresa' ? 112 : 116} r={gesto === 'sorpresa' ? 7 : 5} fill={LINEA} /><circle cx="140" cy={gesto === 'sorpresa' ? 112 : 116} r={gesto === 'sorpresa' ? 7 : 5} fill={LINEA} /></>
    )}
    <path d={gesto === 'seria' ? 'M 88 100 L 110 106 M 152 100 L 130 106' : 'M 88 98 Q 100 92 112 98 M 128 98 Q 140 92 152 98'} stroke={LINEA} strokeWidth={4} strokeLinecap="round" />
    {gesto === 'feliz' ? <path d="M 104 160 Q 120 174 136 160" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" /> : gesto === 'sorpresa' ? <ellipse cx="120" cy="162" rx="9" ry="11" fill="#7a1e2c" stroke={LINEA} strokeWidth={3} /> : <path d="M 106 162 L 134 162" stroke={LINEA} strokeWidth={5} />}
    {mate && (
      <g transform={`translate(190 ${200 + Math.sin(f / 10) * 4})`}>
        <path d="M 0 0 Q -6 50 20 56 Q 46 50 40 0 Z" fill="#8b5a2b" stroke={LINEA} strokeWidth={4} />
        <path d="M 26 4 L 40 -40" stroke="#c0c0c0" strokeWidth={6} strokeLinecap="round" />
        <ellipse cx="20" cy="2" rx="20" ry="6" fill="#4a7a2a" stroke={LINEA} strokeWidth={3} />
      </g>
    )}
  </svg>
);

const Oficina: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: 'linear-gradient(180deg, #2f4a48, #1b2a2a 70%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* ventilador de techo */}
      <line x1="540" y1="0" x2="540" y2="120" stroke={LINEA} strokeWidth={8} />
      <g transform={`translate(540 130) scale(1 0.25) rotate(${f * 14})`}>
        {[0, 1, 2, 3].map((k) => <rect key={k} x={-14} y={0} width={28} height={220} rx={10} fill="#8b5a2b" stroke={LINEA} strokeWidth={6} transform={`rotate(${k * 90})`} />)}
      </g>
      <circle cx="540" cy="130" r="22" fill="#c0c0c0" stroke={LINEA} strokeWidth={5} />
      {/* estante con biblioratos */}
      <rect x="20" y="700" width="1040" height="16" fill="#6b3e1f" />
      {Array.from({length: 18}, (_, k) => <g key={k}><rect x={30 + k * 57} y={580} width={50} height={120} fill={['#d62839', '#3a6fd8', '#2a7a4a', '#e0b04a'][k % 4]} stroke={LINEA} strokeWidth={4} /><circle cx={55 + k * 57} cy={670} r={9} fill="white" stroke={LINEA} strokeWidth={3} /><rect x={40 + k * 57} y={596} width={30} height={40} fill="#fdfbf4" /></g>)}
      {/* escritorio */}
      <rect x="0" y="1060" width="1080" height="60" fill="#8b5a2b" stroke={LINEA} strokeWidth={8} />
      <rect x="0" y="1120" width="1080" height="800" fill="#5a3a1e" />
    </svg>
    {children}
  </AbsoluteFill>
);

// torres de papeles que se tambalean
const Pilas: React.FC<{f: number; altura: number; x: number}> = ({f, altura, x}) => (
  <div style={{position: 'absolute', left: x, top: 1060 - altura * 320, width: 240, height: altura * 320}}>
    {Array.from({length: Math.max(0, Math.round(altura * 16))}, (_, k) => (
      <div key={k} style={{position: 'absolute', left: (random(`p${k}`) - 0.5) * 30 + Math.sin(f / 8) * k * 0.6, bottom: k * 20, width: 200, height: 18, background: k % 3 ? '#fdfbf4' : '#f0e6c8', border: `3px solid ${LINEA}`, transform: `rotate(${(random(`r${k}`) - 0.5) * 6}deg)`}} />
    ))}
  </div>
);

const ClaudioCorbata: React.FC<{size?: number; pose?: 'flota' | 'saluda' | 'senala' | 'festeja' | 'trabaja' | 'brazos-abiertos'; emocion?: 'normal' | 'feliz' | 'sorpresa' | 'enfocado'; credencial?: boolean}> = ({size = 260, pose = 'flota', emocion = 'feliz', credencial}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: size, height: size * 1.25}}>
      <Robot size={size} pose={pose} emocion={emocion} propulsor={false} />
      <svg viewBox="0 0 300 375" width={size} height={size * 1.25} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateY(${Math.sin(f / 9) * 10}px)`}}>
        <path d="M 136 188 L 164 188 L 158 204 L 172 270 L 150 292 L 128 270 L 142 204 Z" fill={ROJO} stroke={LINEA} strokeWidth={4} />
        {credencial && <><path d="M 100 190 L 120 280 M 200 190 L 180 280" stroke="#5B8CFF" strokeWidth={6} /><rect x="104" y="272" width="92" height="60" rx="8" fill="white" stroke={LINEA} strokeWidth={4} /><text x="150" y="300" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={16} fill={LINEA}>ESTUDIO</text><text x="150" y="320" textAnchor="middle" fontFamily={theme.fuente} fontWeight={900} fontSize={16} fill={LINEA}>MARCELA</text></>}
      </svg>
    </div>
  );
};

const CV: React.FC<{f: number; contratado?: number}> = ({f, contratado = 0}) => (
  <div style={{position: 'relative', width: 340, background: '#fdfbf4', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 14, padding: 16, boxShadow: `8px 8px 0 ${LINEA}`, transform: `rotate(${-4 + Math.sin(f / 20)}deg)`}}>
    <div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
      <div style={{width: 80, height: 80, borderRadius: 12, background: '#FF7A3D', display: 'grid', placeItems: 'center', border: `4px solid ${LINEA}`}}><Logo marca="claude" size={50} /></div>
      <div><div style={{fontWeight: 900, fontSize: 34}}>CLAUDE</div><div style={{...mono, fontSize: 18}}>Currículum</div></div>
    </div>
    <div style={{fontSize: 20, fontWeight: 700, marginTop: 10}}>Puesto: asistente del estudio</div>
    {[70, 90, 60].map((w, k) => <div key={k} style={{height: 10, width: `${w}%`, background: '#c9c2b0', borderRadius: 5, marginTop: 8}} />)}
    {contratado > 0 && (
      <div style={{position: 'absolute', left: -10, top: 60, border: `8px solid #2a9a5a`, color: '#2a9a5a', fontWeight: 900, fontSize: 52, padding: '0 14px', borderRadius: 12, transform: `rotate(-14deg) scale(${3 - contratado * 2})`, opacity: contratado, background: '#fdfbf4cc'}}>CONTRATADO</div>
    )}
  </div>
);

// ---------- 1. GOLPE ----------
export const EntrevistaHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Oficina f={f}>
      <Pilas f={f} altura={1} x={40} />
      <div style={{position: 'absolute', left: 260, top: 640}}><Marcela f={f} gesto="seria" size={300} /></div>
      <div style={{position: 'absolute', left: 660, top: 700, transform: `scale(${pop(f, fps, 8, 200)})`}}><ClaudioCorbata size={280} pose="saluda" /></div>
      <div style={{position: 'absolute', left: 600, top: 470, transform: `scale(${pop(f, fps, 16, 200)})`}}><CV f={f} /></div>
      <div style={{...caja, position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 58, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Oficina>
  );
};

// ---------- 2. CADA PREGUNTA, demostrada en vivo ----------
type Demo = 'respuestas' | 'vencimientos' | 'firma';
export const PreguntaEntrevista: React.FC<Base & {n: number; pregunta: string; respuesta: string; demo: Demo}> = ({n, pregunta, respuesta, demo, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tR = Math.round(duracion * 0.42);
  const chR = Array.from(respuesta);
  const d = entre(f, tR, Math.round(duracion * 0.9));
  return (
    <Oficina f={f}>
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 30, color: ORO, background: LINEA, padding: '6px 16px', borderRadius: 12, border: `4px solid ${ORO}`}}>PREGUNTA {n}/3</div>
      <div style={{position: 'absolute', left: 40, top: 260, width: 620, background: 'white', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 26, padding: '14px 20px', fontWeight: 900, fontSize: 40, lineHeight: 1.1, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 2, 200)})`, transformOrigin: '0 100%'}}>{pregunta}</div>
      {f >= tR && (
        <div style={{position: 'absolute', right: 60, top: 470, width: 600, background: '#120c18', border: `6px solid ${acento}`, borderRadius: 26, padding: '14px 20px', fontWeight: 900, fontSize: 38, lineHeight: 1.12, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, tR, 200)})`, transformOrigin: '100% 0'}}>
          <span style={{color: acento}}>Claude: </span>{chR.slice(0, Math.floor(entre(f, tR + 2, Math.round(duracion * 0.8)) * chR.length)).join('')}
        </div>
      )}
      {/* la demo */}
      {demo === 'respuestas' && (
        <>
          <Pilas f={f} altura={1 - d * 0.85} x={60} />
          {Array.from({length: 10}, (_, k) => {
            const t = entre(f, tR + k * 8, tR + k * 8 + 24);
            if (t <= 0 || t >= 1) return null;
            return <div key={k} style={{position: 'absolute', left: interpolate(t, [0, 1], [140, 1100]), top: 860 - Math.sin(t * Math.PI) * 200 + (k % 3) * 30, transform: `rotate(${t * 30}deg)`}}><Logo marca="whatsapp" size={64} /></div>;
          })}
        </>
      )}
      {demo === 'vencimientos' && (
        <div style={{position: 'absolute', left: 40, top: 740, width: 420, background: '#fdfbf4', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 16, padding: 12, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, opacity: f >= tR ? 1 : 0.4}}>
          {Array.from({length: 21}, (_, k) => {
            const marca = [4, 11, 18].indexOf(k);
            const on = marca >= 0 && d > marca * 0.3;
            return <div key={k} style={{height: 46, borderRadius: 8, background: on ? ORO : '#e8e0cc', border: `3px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: on ? 28 : 18, transform: on ? `rotate(${Math.sin(f / 2 + k) * 10}deg)` : 'none'}}>{on ? '🔔' : k + 1}</div>;
          })}
        </div>
      )}
      {demo === 'firma' && (
        <div style={{position: 'absolute', left: 50, top: 760, width: 420, height: 280, background: '#fdfbf4', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 12, padding: 16, transform: `translateX(${d * 0}px) rotate(-3deg)`}}>
          <div style={{...mono, fontWeight: 900, fontSize: 22}}>DECLARACIÓN JURADA</div>
          {[80, 60, 90].map((w, k) => <div key={k} style={{height: 10, width: `${w}%`, background: '#c9c2b0', borderRadius: 5, marginTop: 12}} />)}
          <div style={{position: 'absolute', left: 16, bottom: 20, right: 16, borderTop: `3px dashed ${LINEA}`, paddingTop: 6, ...mono, fontWeight: 900, fontSize: 22}}>FIRMA: MARCELA</div>
          {/* la lapicera vuelve a Marcela */}
          <div style={{position: 'absolute', left: interpolate(d, [0, 1], [300, 60]), top: interpolate(d, [0, 1], [40, 180]), fontSize: 70, transform: 'rotate(-30deg)'}}>🖊️</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 470, top: 700}}><Marcela f={f} gesto={f >= tR + 20 ? 'sorpresa' : 'seria'} size={220} /></div>
      <div style={{position: 'absolute', left: 770, top: 760}}><ClaudioCorbata size={240} pose={f >= tR ? (demo === 'firma' ? 'brazos-abiertos' : 'trabaja') : 'flota'} emocion={f >= tR ? 'enfocado' : 'feliz'} /></div>
    </Oficina>
  );
};

// ---------- 3. CONTRATADO ----------
export const Contratado: React.FC<Base & {sello?: string}> = ({acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.2);
  const c = pop(f, fps, selloEn, 260);
  return (
    <Oficina f={f}>
      <Pilas f={f} altura={0.15} x={60} />
      <div style={{position: 'absolute', left: 300, top: 220, transform: 'scale(1.5)', transformOrigin: '50% 0'}}><CV f={f} contratado={f >= selloEn ? c : 0} /></div>
      <div style={{position: 'absolute', left: 120, top: 680}}><Marcela f={f} gesto="feliz" mate size={320} /></div>
      <div style={{position: 'absolute', left: 640, top: 680, transform: `translateY(${-Math.abs(Math.sin(f / 5)) * 20}px)`}}><ClaudioCorbata size={280} pose="festeja" credencial /></div>
      <Explosion x={540} y={420} alFrame={selloEn} color={acento} cantidad={50} radio={520} semilla="ct" />
    </Oficina>
  );
};
