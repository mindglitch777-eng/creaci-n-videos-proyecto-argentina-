import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Nuevo 6: "Lo que piensa tu cliente cuando no le contestás" (monólogo interior con reloj + rebobinado).
// Vero quedó afuera de su casa de noche, con lluvia. Adentro de su cabeza, un hámster corre cada vez más rápido.
// Rubén, el cerrajero, está debajo de otra puerta sin ver el celular. Rebobinado VHS: con Claude contesta al toque.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ORO = '#FFC857';
const ROJO = '#d62839';
const caja: React.CSSProperties = {background: '#120c18f2', borderRadius: 28, boxShadow: `10px 10px 0 ${LINEA}`, zIndex: 5};

// ---------- Vero: 0 tranquila, 1 duda, 2 nerviosa, 3 desesperada, 4 aliviada ----------
export const Vero: React.FC<{f: number; nivel: number; size?: number}> = ({f, nivel, size = 360}) => {
  const tiembla = nivel >= 2 && nivel < 4 ? Math.sin(f * 2.2) * (nivel - 1) * 2 : 0;
  return (
    <svg viewBox="0 0 260 360" width={size} height={size * (360 / 260)} style={{overflow: 'visible'}}>
      <g transform={`translate(${tiembla} 0)`}>
        {/* campera con capucha mojada */}
        <path d="M 30 360 Q 30 230 130 214 Q 230 230 230 360 Z" fill="#ff7a3d" stroke={LINEA} strokeWidth={6} />
        <path d="M 130 220 L 130 360" stroke={LINEA} strokeWidth={4} />
        {/* brazo con celular */}
        <path d="M 190 260 L 210 190" stroke="#ff7a3d" strokeWidth={30} strokeLinecap="round" />
        <rect x="186" y="128" width="46" height="74" rx="9" fill="#222" stroke={LINEA} strokeWidth={4} />
        <rect x="192" y="136" width="34" height="56" rx="4" fill={nivel === 4 ? '#2ED47A' : '#3a4a5a'} />
        <path d="M 66 130 Q 54 40 130 34 Q 206 40 194 130 L 194 170 L 66 170 Z" fill="#2b1a10" stroke={LINEA} strokeWidth={5} />
        <ellipse cx="130" cy="130" rx="56" ry="62" fill="#f1c8a2" stroke={LINEA} strokeWidth={6} />
        <path d="M 76 110 Q 110 70 186 104 Q 140 84 76 118 Z" fill="#2b1a10" />
        {/* ojos según el nivel */}
        {nivel === 4 ? (
          <path d="M 100 130 Q 108 120 116 130 M 144 130 Q 152 120 160 130" stroke={LINEA} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="108" cy="128" r={6 + nivel * 2} fill="white" stroke={LINEA} strokeWidth={3} />
            <circle cx="152" cy="128" r={6 + nivel * 2} fill="white" stroke={LINEA} strokeWidth={3} />
            <circle cx={110 + Math.sin(f / 6) * (nivel > 1 ? 3 : 0)} cy="128" r={4} fill={LINEA} />
            <circle cx={154 + Math.sin(f / 6) * (nivel > 1 ? 3 : 0)} cy="128" r={4} fill={LINEA} />
          </>
        )}
        <path d={nivel >= 2 && nivel < 4 ? 'M 94 108 L 120 116 M 166 108 L 140 116' : 'M 96 110 Q 108 104 120 110 M 140 110 Q 152 104 164 110'} stroke={LINEA} strokeWidth={4} fill="none" strokeLinecap="round" />
        {nivel === 4 ? <path d="M 112 156 Q 130 172 148 156" stroke={LINEA} strokeWidth={5} fill="#7a1e2c" /> : nivel >= 3 ? <ellipse cx="130" cy="162" rx="14" ry="12" fill="#7a1e2c" stroke={LINEA} strokeWidth={4} /> : <path d={`M 116 160 Q 130 ${160 - nivel * 4} 144 160`} stroke={LINEA} strokeWidth={5} fill="none" />}
        {/* gota de sudor */}
        {nivel >= 2 && nivel < 4 && <path d={`M 190 ${96 + (f % 20)} q -8 14 0 18 q 8 -4 0 -18 Z`} fill="#a8d0ff" stroke={LINEA} strokeWidth={2} />}
      </g>
    </svg>
  );
};

// cabeza por dentro: el hámster en la rueda
const Hamster: React.FC<{f: number; velocidad: number; size?: number}> = ({f, velocidad, size = 300}) => {
  const giro = f * velocidad * 6;
  const paso = Math.sin(f * velocidad * 0.6) * 10;
  return (
    <svg viewBox="0 0 300 300" width={size} height={size} style={{overflow: 'visible'}}>
      <circle cx="150" cy="150" r="120" fill="#fff3c4" stroke={LINEA} strokeWidth={8} />
      <g transform={`rotate(${giro} 150 150)`}>{Array.from({length: 12}, (_, k) => <line key={k} x1={150} y1={150} x2={150 + Math.cos(k * 0.52) * 116} y2={150 + Math.sin(k * 0.52) * 116} stroke="#c9b27a" strokeWidth={5} />)}</g>
      <circle cx="150" cy="150" r="14" fill={LINEA} />
      {/* hámster corriendo abajo de la rueda */}
      <g transform={`translate(150 ${226 + Math.abs(paso) * -0.5})`}>
        <ellipse cx="0" cy="0" rx="46" ry="30" fill="#e0a060" stroke={LINEA} strokeWidth={5} />
        <circle cx="38" cy="-12" r="20" fill="#e0a060" stroke={LINEA} strokeWidth={5} />
        <circle cx="46" cy="-16" r="4" fill={LINEA} />
        <circle cx="30" cy="-30" r="8" fill="#ff9ec7" stroke={LINEA} strokeWidth={3} />
        <path d={`M -20 26 l ${paso} 14 M 20 26 l ${-paso} 14`} stroke={LINEA} strokeWidth={6} strokeLinecap="round" />
      </g>
      {velocidad > 2 && Array.from({length: 4}, (_, k) => <line key={k} x1={20} y1={120 + k * 30} x2={60 + Math.sin(f + k) * 10} y2={120 + k * 30} stroke={LINEA} strokeWidth={4} opacity={0.5} />)}
    </svg>
  );
};

// Rubén, el cerrajero, ocupado debajo de otra puerta
const Ruben: React.FC<{f: number; size?: number}> = ({f, size = 260}) => (
  <svg viewBox="0 0 260 200" width={size} height={size * (200 / 260)} style={{overflow: 'visible'}}>
    <rect x="150" y="0" width="90" height="190" fill="#8b5a2b" stroke={LINEA} strokeWidth={6} />
    <circle cx="170" cy="100" r="8" fill={ORO} stroke={LINEA} strokeWidth={3} />
    <path d="M 20 190 Q 20 120 80 110 Q 130 116 132 190 Z" fill="#3a6fd8" stroke={LINEA} strokeWidth={5} />
    <circle cx="80" cy="80" r="32" fill="#c98e62" stroke={LINEA} strokeWidth={5} />
    <path d="M 48 70 Q 80 30 112 70 Z" fill={ORO} stroke={LINEA} strokeWidth={4} />
    <path d="M 66 84 L 78 84 M 88 84 L 100 84" stroke={LINEA} strokeWidth={4} />
    {/* taladro vibrando */}
    <g transform={`translate(${118 + Math.sin(f * 3) * 3} 120)`}>
      <rect x="0" y="-12" width="40" height="24" rx="6" fill={ROJO} stroke={LINEA} strokeWidth={4} />
      <rect x="8" y="10" width="14" height="26" fill={ROJO} stroke={LINEA} strokeWidth={4} />
      <line x1="40" y1="0" x2="62" y2="0" stroke="#9aa0a6" strokeWidth={6} />
    </g>
    {/* celular sonando en el piso, sin ver */}
    <g transform={`translate(10 ${176}) rotate(${Math.sin(f * 2) * 8})`}>
      <rect x="0" y="-16" width="40" height="22" rx="4" fill="#222" stroke={LINEA} strokeWidth={3} />
    </g>
  </svg>
);

const Noche: React.FC<{f: number; children?: React.ReactNode; tinte?: string}> = ({f, children, tinte}) => (
  <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: tinte || 'linear-gradient(180deg, #0e1630, #1b2142 60%, #0b0f1e)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {/* puerta de la casa cerrada */}
      <rect x="640" y="520" width="340" height="660" fill="#5a2e1e" stroke={LINEA} strokeWidth={10} />
      <rect x="670" y="560" width="280" height="250" fill="#6b3a26" stroke={LINEA} strokeWidth={6} />
      <rect x="670" y="850" width="280" height="290" fill="#6b3a26" stroke={LINEA} strokeWidth={6} />
      <circle cx="690" cy="840" r="16" fill={ORO} stroke={LINEA} strokeWidth={4} />
      <rect x="684" y="860" width="12" height="24" fill={LINEA} />
      <rect x="600" y="1180" width="420" height="40" fill="#3a3a48" stroke={LINEA} strokeWidth={6} />
      <circle cx="810" cy="470" r="30" fill={ORO} opacity={0.9} style={{filter: `drop-shadow(0 0 30px ${ORO})`}} />
      {Array.from({length: 40}, (_, k) => {
        const y = ((f * 26 + random(`r${k}`) * 1400) % 1400) + 300;
        const x = random(`x${k}`) * 1080;
        return <line key={k} x1={x} y1={y} x2={x - 10} y2={y + 36} stroke="#7aa8ff" strokeWidth={3} opacity={0.5} />;
      })}
    </svg>
    {children}
  </AbsoluteFill>
);

const Chat: React.FC<{f: number; fps: number; mensajes: {yo?: boolean; texto: string; desde: number}[]; visto?: 'gris' | 'azul'; escribiendo?: boolean}> = ({f, fps, mensajes, visto = 'gris', escribiendo = false}) => (
  <div style={{width: 560, background: '#0b141a', border: `6px solid ${LINEA}`, borderRadius: 26, padding: 16, boxShadow: `10px 10px 0 ${LINEA}`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10}}><Logo marca="whatsapp" size={38} /><div style={{fontWeight: 800, fontSize: 28}}>Cerrajería Rubén</div></div>
    {mensajes.map((m, k) => f >= m.desde && (
      <div key={k} style={{background: m.yo ? '#005c4b' : '#202c33', borderRadius: 16, padding: '10px 14px', fontSize: 30, fontWeight: 700, color: 'white', margin: m.yo ? '8px 0 0 12%' : '8px 12% 0 0', transform: `scale(${pop(f, fps, m.desde, 200)})`, transformOrigin: m.yo ? '100% 50%' : '0 50%'}}>
        {m.texto}{m.yo && <span style={{fontSize: 22, marginLeft: 8, color: visto === 'azul' ? '#53bdeb' : '#8fa3ad'}}>✓✓</span>}
      </div>
    ))}
    {escribiendo && <div style={{color: '#2ED47A', fontSize: 24, fontWeight: 700, marginTop: 8, ...mono}}>escribiendo{'.'.repeat(1 + (Math.floor(f / 6) % 3))}</div>}
  </div>
);

// ---------- 1. GOLPE ----------
export const ClienteHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Noche f={f}>
      <div style={{position: 'absolute', left: 60, top: 720}}><Vero f={f} nivel={1} size={400} /></div>
      <div style={{position: 'absolute', left: 40, top: 450, transform: `scale(${pop(f, fps, 8, 200)})`, transformOrigin: '0 100%'}}>
        <Chat f={f} fps={fps} mensajes={[{yo: true, texto: 'Hola! me quedé afuera de casa, ¿pueden venir?', desde: 4}]} />
      </div>
      <div style={{position: 'absolute', left: 740, top: 360, transform: `scale(${pop(f, fps, 18, 200)})`}}><Robot size={200} pose="senala" emocion="enfocado" mirarX={-0.5} /></div>
      <div style={{...caja, position: 'absolute', top: 190, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 56, lineHeight: 1.05, border: `6px solid ${acento}`, padding: '14px 10px', transform: `scale(${pop(f, fps, 0, 200)})`}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </Noche>
  );
};

// ---------- 2. EL MONÓLOGO: reloj + nube + hámster ----------
export const PiensaCliente: React.FC<Base & {nivel: number; tiempo: string; pensamiento: string}> = ({nivel, tiempo, pensamiento, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ch = Array.from(pensamiento);
  const llamaOtro = nivel === 3;
  const pierde = Math.round(duracion * 0.55);
  return (
    <Noche f={f} tinte={nivel === 3 ? 'linear-gradient(180deg, #3a0e18, #1b0c1e 60%, #0b0f1e)' : undefined}>
      <div style={{position: 'absolute', left: 40, top: 190, ...mono, fontWeight: 900, fontSize: 64, color: nivel === 3 ? ROJO : ORO, background: LINEA, padding: '6px 20px', borderRadius: 16, border: `5px solid ${nivel === 3 ? ROJO : ORO}`, transform: `scale(${pop(f, fps, 0, 260)})`}}>⏱ {tiempo}</div>
      {/* nube de pensamiento con el hámster */}
      <div style={{position: 'absolute', left: 40, top: 320, width: 620, background: 'white', color: LINEA, border: `7px solid ${LINEA}`, borderRadius: 120, padding: '30px 40px 30px 230px', minHeight: 200, boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 4, 200)})`, transformOrigin: '20% 100%'}}>
        <div style={{position: 'absolute', left: 14, top: 10}}><Hamster f={f} velocidad={1 + nivel * 1.2} size={200} /></div>
        <div style={{fontWeight: 900, fontSize: 44, lineHeight: 1.1}}>{ch.slice(0, Math.floor(entre(f, 4, Math.round(duracion * 0.3)) * ch.length)).join('')}</div>
      </div>
      {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 200 - k * 40, top: 580 + k * 60, width: 50 - k * 20, height: 50 - k * 20, borderRadius: '50%', background: 'white', border: `5px solid ${LINEA}`}} />)}
      <div style={{position: 'absolute', left: 60, top: 720}}><Vero f={f} nivel={nivel} size={380} /></div>
      {/* mientras tanto, Rubén */}
      <div style={{position: 'absolute', left: 660, top: 880, background: '#000c', border: `5px solid #8fa3ad`, borderRadius: 20, padding: 10, width: 360}}>
        <div style={{...mono, fontSize: 22, color: '#8fa3ad', fontWeight: 900}}>MIENTRAS TANTO, RUBÉN:</div>
        <Ruben f={f} size={320} />
      </div>
      {llamaOtro && f >= pierde && (
        <div style={{position: 'absolute', left: 660, top: 660, width: 360, background: '#0b141a', border: `6px solid ${ROJO}`, borderRadius: 22, padding: 14, transform: `scale(${pop(f, fps, pierde, 220)})`}}>
          <div style={{fontSize: 26, color: '#8fa3ad', fontWeight: 800}}>📞 Llamando a...</div>
          <div style={{fontSize: 34, fontWeight: 900}}>Cerrajería 24 hs (otra)</div>
        </div>
      )}
      {llamaOtro && <Explosion x={840} y={760} alFrame={pierde} color={ROJO} cantidad={30} radio={380} semilla="po" />}
    </Noche>
  );
};

// ---------- 3. REBOBINADO VHS: con Claude ----------
export const RebobinaCliente: React.FC<Base & {respuesta: string; agenda: string; sello: string}> = ({respuesta, agenda, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rew = f < 18;
  const responde = 30;
  const agendaEn = Math.round(duracion * 0.6);
  const selloEn = Math.round(duracion * 0.8);
  const s = pop(f, fps, selloEn, 260);
  return (
    <Noche f={f}>
      {rew && (
        <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #ffffff10 0 4px, transparent 4px 12px)', zIndex: 8}}>
          <div style={{position: 'absolute', left: 60, top: 200, ...mono, fontSize: 80, fontWeight: 900, color: 'white', textShadow: '4px 0 #ff00aa, -4px 0 #00e5ff'}}>◀◀ REBOBINAR</div>
          {Array.from({length: 4}, (_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: ((f * 120 + k * 480) % 1920), height: 30, background: '#ffffff30'}} />)}
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', left: 60, top: 190, ...mono, fontWeight: 900, fontSize: 46, color: acento, background: LINEA, padding: '6px 20px', borderRadius: 16, border: `5px solid ${acento}`, opacity: rew ? 0 : 1}}>CON CLAUDE ▶</div>
      <div style={{position: 'absolute', left: 40, top: 300, transform: `translateX(${rew ? Math.sin(f * 3) * 20 : 0}px)`}}>
        <Chat f={f} fps={fps} visto="azul" escribiendo={f > 18 && f < responde} mensajes={[{yo: true, texto: 'Hola! me quedé afuera de casa, ¿pueden venir?', desde: 0}, {texto: respuesta, desde: responde}]} />
      </div>
      <div style={{position: 'absolute', left: 640, top: 300}}><Robot size={220} pose={f >= responde ? 'festeja' : 'trabaja'} emocion="feliz" /></div>
      <div style={{position: 'absolute', left: 60, top: 760}}><Vero f={f} nivel={f >= responde + 10 ? 4 : 1} size={340} /></div>
      {f >= agendaEn && (
        <div style={{position: 'absolute', left: 470, top: 840, width: 500, background: '#fdfbf4', color: LINEA, border: `6px solid ${LINEA}`, borderRadius: 18, padding: 16, boxShadow: `8px 8px 0 ${LINEA}`, transform: `scale(${pop(f, fps, agendaEn, 200)}) rotate(2deg)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Logo marca="googlecalendar" size={40} /><div style={{...mono, fontWeight: 900, fontSize: 24}}>AGENDA DE RUBÉN</div></div>
          <div style={{fontWeight: 900, fontSize: 34, marginTop: 8}}>{agenda}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-5deg)`, border: `10px solid #2ED47A`, color: '#2ED47A', background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 56, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
    </Noche>
  );
};
