import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import {EMPLEADOS, Accesorio} from './equipo';
import type {Base} from '../scenes/basicas';

// "Tengo 5 empleados robot y me escriben por WhatsApp cuando tienen una duda" (estructura @elfrancesautomatiza).
// Arriba: el robot trabajando en la heladería. Abajo: el grupo de WhatsApp del equipo, pregunta → respuesta del dueño → el robot ejecuta.

const LINEA = '#1a1020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

const Empleado: React.FC<{i: number; f: number; size?: number; festeja?: boolean}> = ({i, f, size = 300, festeja}) => {
  const e = EMPLEADOS[i];
  return (
    <div style={{position: 'relative', width: 150, height: 180, transform: `scale(${size / 150})`, transformOrigin: '0 0'}}>
      <Robot size={150} color={e.color} pose={festeja ? 'festeja' : 'trabaja'} emocion={festeja ? 'feliz' : 'enfocado'} desfase={i * 17} />
      <Accesorio tipo={e.accesorio} color={e.color} />
      {e.accesorio === 'megafono' && <div style={{position: 'absolute', left: 120, top: 70, fontSize: 46, transform: `rotate(${-20 + Math.sin(f / 4) * 8}deg)`}}>📣</div>}
    </div>
  );
};

// ---------- Heladería ----------
const SABORES = ['#f6e7c1', '#7b4a2a', '#ff8fb1', '#9be15d', '#ffd36b', '#c0a0ff'];
const Heladeria: React.FC<{f: number}> = ({f}) => (
  <svg viewBox="0 0 1080 700" width={1080} height={700} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="pared" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffd9e6" /><stop offset="1" stopColor="#f5b8cf" /></linearGradient>
    </defs>
    <rect width="1080" height="700" fill="url(#pared)" />
    {Array.from({length: 12}, (_, k) => <rect key={k} x={k * 90} y="0" width="45" height="700" fill="white" opacity={0.18} />)}
    <rect x="560" y="150" width="480" height="96" rx="18" fill="#2a1d38" stroke={LINEA} strokeWidth={6} />
    <text x="800" y="214" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="56" fill="#FFC857">HELADERÍA POLO</text>
    {/* mostrador con baldes */}
    <rect x="40" y="500" width="1000" height="200" fill="#5B8CFF" stroke={LINEA} strokeWidth={6} />
    <rect x="40" y="470" width="1000" height="40" rx="8" fill="#d0e8ff" stroke={LINEA} strokeWidth={6} opacity={0.9} />
    {SABORES.map((c, k) => (
      <g key={k}>
        <rect x={90 + k * 160} y={440} width={130} height={40} rx={8} fill="#c9d3e0" stroke={LINEA} strokeWidth={4} />
        <path d={`M ${96 + k * 160} 446 Q ${125 + k * 160} ${410 + Math.sin(f / 9 + k) * 4} ${155 + k * 160} 430 Q ${185 + k * 160} ${412} ${214 + k * 160} 446 Z`} fill={c} stroke={LINEA} strokeWidth={4} />
      </g>
    ))}
    <rect x="0" y="640" width="1080" height="60" fill="#3a2a46" />
  </svg>
);

// Prop del puesto de cada robot (lo que hace mientras pregunta)
const PropTrabajo: React.FC<{i: number; f: number; hecho: number}> = ({i, f, hecho}) => {
  const base: React.CSSProperties = {position: 'absolute', left: 560, top: 300, width: 400, height: 250, borderRadius: 22, background: '#15111c', border: `5px solid ${LINEA}`, boxShadow: `8px 8px 0 ${EMPLEADOS[i].color}`, overflow: 'hidden', fontFamily: theme.fuente, color: 'white'};
  const sello = hecho > 0 && <div style={{position: 'absolute', right: 12, bottom: 12, transform: `rotate(-12deg) scale(${hecho})`, border: `5px solid ${theme.color.ok}`, color: theme.color.ok, background: '#0a0a0fdd', borderRadius: 10, padding: '0 12px', fontWeight: 900, fontSize: 36}}>HECHO</div>;
  if (i === 2)
    return (
      <div style={base}>
        <div style={{display: 'flex', gap: 8, padding: 14}}>
          {[0, 1, 2].map((k) => <div key={k} style={{flex: 1, height: 150, borderRadius: 12, background: `linear-gradient(160deg, #9be15d, #4c9a2a)`, border: k === 1 ? '5px solid #FFC857' : `3px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontSize: 64, transform: k === 1 ? `scale(${1 + hecho * 0.12})` : 'none'}}>🍦</div>)}
        </div>
        <div style={{textAlign: 'center', fontWeight: 800, fontSize: 26}}>pistacho · 3 fotos</div>
        {sello}
      </div>
    );
  if (i === 1)
    return (
      <div style={{...base, padding: 18}}>
        <div style={{fontSize: 70, textAlign: 'center'}}>🎂🍨</div>
        <div style={{fontWeight: 800, fontSize: 28, textAlign: 'center'}}>Torta helada para 20</div>
        <div style={{...mono, fontSize: 22, textAlign: 'center', color: '#FFC857'}}>pedido por WhatsApp</div>
        {sello}
      </div>
    );
  if (i === 3)
    return (
      <div style={{...base, padding: 18}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{fontSize: 80}}>☀️</div><div style={{fontWeight: 900, fontSize: 64, color: '#FFC857'}}>32°</div></div>
        <div style={{fontWeight: 900, fontSize: 40, color: '#2ED47A'}}>PROMO 2x1</div>
        <div style={{...mono, fontSize: 22}}>mañana · a toda la lista</div>
        {sello}
      </div>
    );
  if (i === 0)
    return (
      <div style={{...base, padding: 18}}>
        <div style={{...mono, fontSize: 22, color: '#5B8CFF'}}>VENTAS POR SABOR · SÁBADOS</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 150, marginTop: 10}}>
          {[0.45, 0.6, 1, 0.4, 0.55].map((h, k) => <div key={k} style={{flex: 1, height: `${h * entre(f, 0, 14) * 100}%`, background: k === 2 ? '#ff8fb1' : '#5B8CFF', border: `3px solid ${LINEA}`, borderRadius: 6}} />)}
        </div>
        <div style={{fontWeight: 800, fontSize: 24}}>frutilla vuela 🍓</div>
        {sello}
      </div>
    );
  return (
    <div style={{...base, padding: 18}}>
      <div style={{background: '#f7f4ea', color: LINEA, borderRadius: 10, padding: 12, fontWeight: 800, fontSize: 26, transform: `rotate(${Math.sin(f / 7) * 2}deg)`}}>🧾 Factura proveedor<br /><span style={{...mono, fontSize: 20}}>leche · crema · conos</span></div>
      <div style={{...mono, fontSize: 22, marginTop: 14, color: '#FF7A3D'}}>→ planilla de gastos</div>
      {sello}
    </div>
  );
};

// ---------- Chat de WhatsApp ----------
const Chat: React.FC<{mensajes: {de: 'robot' | 'yo'; i?: number; texto: string; en: number}[]; f: number; fps: number; top?: number; alto?: number}> = ({mensajes, f, fps, top = 740, alto = 520}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top, height: alto, borderRadius: 34, overflow: 'hidden', border: `6px solid ${LINEA}`, boxShadow: `10px 10px 0 ${LINEA}`, background: '#0b141a', fontFamily: theme.fuente}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 20px', background: '#1f2c34'}}>
      <Logo marca="whatsapp" size={46} />
      <div>
        <div style={{fontWeight: 800, fontSize: 30, color: 'white'}}>Equipo Heladería 🍦</div>
        <div style={{fontSize: 20, color: '#8fa3ad'}}>5 robots, vos</div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 18, right: 18, bottom: 16, display: 'flex', flexDirection: 'column', gap: 10}}>
      {mensajes.filter((m) => f >= m.en).map((m, k) => {
        const s = pop(f, fps, m.en, 260);
        const e = m.i !== undefined ? EMPLEADOS[m.i] : null;
        return (
          <div key={k} style={{display: 'flex', justifyContent: m.de === 'yo' ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8, transform: `scale(${s})`, transformOrigin: m.de === 'yo' ? 'right bottom' : 'left bottom'}}>
            {e && <div style={{width: 54, height: 54, borderRadius: 27, background: e.color, border: `3px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontSize: 28}}>{e.icono}</div>}
            <div style={{maxWidth: 720, background: m.de === 'yo' ? '#005c4b' : '#1f2c34', color: 'white', borderRadius: 18, padding: '10px 16px', fontSize: 31, fontWeight: 600, lineHeight: 1.2}}>
              {e && <div style={{fontSize: 22, fontWeight: 900, color: e.color}}>{e.rol}</div>}
              {m.texto}
              {m.de === 'yo' && <span style={{color: '#53bdeb', fontSize: 22, marginLeft: 8}}>✓✓</span>}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

// ---------- 1. GOLPE: el dueño en la plaza, el celu explota de mensajes de robots ----------
export const DuenoPlaza: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect width="1080" height="1920" fill="#6fc3ff" />
        <circle cx="900" cy="520" r="90" fill="#FFC857" stroke={LINEA} strokeWidth={6} />
        {[0, 1, 2].map((k) => <ellipse key={k} cx={(k * 400 + f * 1.5) % 1300 - 100} cy={420 + k * 60} rx={110} ry={40} fill="white" stroke={LINEA} strokeWidth={5} />)}
        <rect y="1000" width="1080" height="920" fill="#6cc04a" />
        {[150, 930].map((x) => <g key={x}><rect x={x - 18} y={760} width={36} height={260} fill="#7a4a2a" stroke={LINEA} strokeWidth={5} /><circle cx={x} cy={720} r={130} fill="#3f9a3a" stroke={LINEA} strokeWidth={6} /></g>)}
        <rect x="0" y="1000" width="1080" height="10" fill={LINEA} opacity={0.4} />
        {/* reposera */}
        <path d="M 330 1240 L 420 1000 L 700 1040 L 640 1260 Z" fill="#FF7A3D" stroke={LINEA} strokeWidth={7} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${350 + k * 70} ${1190 - k * 4} L ${430 + k * 70} ${1010 + k * 8}`} stroke="#FFC857" strokeWidth={12} />)}
      </svg>
      <div style={{position: 'absolute', left: 380, top: 880}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="mate" size={330} /></div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 470, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 3}}>
        {EMPLEADOS.map((e, i) => {
          const s = pop(f, fps, 8 + i * 4, 260);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, background: '#1f2c34f2', border: `4px solid ${LINEA}`, borderRadius: 18, padding: '8px 14px', transform: `translateY(${(1 - s) * -200}px) scale(${s})`, opacity: s, boxShadow: `6px 6px 0 ${LINEA}`}}>
              <Logo marca="whatsapp" size={36} />
              <div style={{width: 42, height: 42, borderRadius: 21, background: e.color, display: 'grid', placeItems: 'center', fontSize: 22, border: `3px solid ${LINEA}`}}>{e.icono}</div>
              <div style={{fontWeight: 800, fontSize: 28, color: 'white'}}>{e.rol}: <span style={{fontWeight: 600, color: '#cfd8dc'}}>tengo una duda…</span></div>
            </div>
          );
        })}
      </div>
      <Onda x={560} y={1040} alFrame={8} color="#25D366" max={700} />
      <div style={{position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', fontWeight: 900, fontSize: 62, lineHeight: 1.05, background: '#120c18f2', border: `6px solid ${acento}`, borderRadius: 28, padding: '14px 10px', boxShadow: `10px 10px 0 ${LINEA}`, transform: `scale(${pop(f, fps, 0, 200)})`, zIndex: 5}}>
        {titulo.split(' ').map((w, i) => <span key={i} style={{color: resaltar.includes(w) ? acento : 'white'}}>{w} </span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. CADA DUDA: arriba el robot en la heladería, abajo el chat ----------
export const DudaRobot: React.FC<Base & {i: number; pregunta: string; respuesta: string}> = ({i, pregunta, respuesta, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enPreg = 4;
  const enResp = Math.round(duracion * 0.5);
  const enHecho = enResp + 10;
  const hecho = f >= enHecho ? pop(f, fps, enHecho, 240) : 0;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto, background: '#0b0712'}}>
      <div style={{position: 'absolute', left: 0, top: 130, width: 1080, height: 600, overflow: 'hidden'}}>
        <div style={{position: 'absolute', top: -100}}><Heladeria f={f} /></div>
        <div style={{position: 'absolute', left: 120, top: 140 - (f >= enHecho ? Math.abs(Math.sin((f - enHecho) / 4)) * 30 : 0)}}><Empleado i={i} f={f} size={300} festeja={f >= enHecho} /></div>
        <PropTrabajo i={i} f={f} hecho={hecho} />
        {/* signo de duda sobre el robot */}
        {f < enResp && <div style={{position: 'absolute', left: 330, top: 90, fontSize: 90, fontWeight: 900, color: '#FFC857', WebkitTextStroke: `4px ${LINEA}`, transform: `rotate(${Math.sin(f / 4) * 12}deg) scale(${pop(f, fps, 0, 260)})`}}>?</div>}
        <Explosion x={760} y={420} alFrame={enHecho} color={theme.color.ok} cantidad={30} radio={300} semilla={`h${i}`} />
      </div>
      <div style={{position: 'absolute', left: 50, top: 150, ...mono, fontWeight: 900, fontSize: 26, color: '#140d08', background: EMPLEADOS[i].color, border: `4px solid ${LINEA}`, borderRadius: 12, padding: '2px 14px', zIndex: 4}}>EMPLEADO {i + 1}/5 · {EMPLEADOS[i].rol}</div>
      <Chat f={f} fps={fps} mensajes={[{de: 'robot', i, texto: pregunta, en: enPreg}, {de: 'yo', texto: respuesta, en: enResp}]} top={760} alto={480} />
    </AbsoluteFill>
  );
};

// ---------- 3. LO MÁS LOCO: los 5 esperando el OK, el dueño sigue con el mate ----------
export const NingunoSinPreguntar: React.FC<Base & {sello: string}> = ({sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const selloEn = Math.round(duracion * 0.45);
  const s = pop(f, fps, selloEn, 260);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 0, top: 130, width: 1080, height: 700, overflow: 'hidden'}}><Heladeria f={f} /></div>
      {EMPLEADOS.map((_, i) => {
        const p = pop(f, fps, 2 + i * 3, 220);
        return (
          <div key={i} style={{position: 'absolute', left: 30 + i * 200, top: 420 + (i % 2) * 30 - Math.abs(Math.sin((f + i * 6) / 5)) * 18 * (f >= selloEn ? 1 : 0), transform: `scale(${p})`}}>
            <Empleado i={i} f={f} size={180} festeja={f >= selloEn} />
            <div style={{position: 'absolute', left: 30, top: -60, background: 'white', color: LINEA, border: `3px solid ${LINEA}`, borderRadius: 14, padding: '2px 10px', fontWeight: 900, fontSize: 26}}>{f >= selloEn ? '✓' : '¿OK?'}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 390, top: 700}}><Comerciante tipo="pro" pose={f >= selloEn ? 'festeja' : 'relax'} cara="canchero" objeto="mate" size={300} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: f >= selloEn - 1 ? 1 : 0, zIndex: 6}}>
        <div style={{transform: `scale(${3 - s * 2}) rotate(-6deg)`, border: `10px solid ${acento}`, color: acento, background: '#0a0a0fe6', borderRadius: 22, padding: '6px 26px', fontWeight: 900, fontSize: 70, whiteSpace: 'nowrap'}}>{sello}</div>
      </div>
      <Explosion x={540} y={1170} alFrame={selloEn} color={acento} cantidad={60} radio={600} semilla="ok5" />
    </AbsoluteFill>
  );
};
