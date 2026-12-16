import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import {CajaKit} from './agenda';
import type {Base} from '../scenes/basicas';

// Formato meme "Otros cerrando la caja / Yo con Claude": pantalla dividida, 12 s en loop, solo texto y música.
// Los agentes de Claude son personajes que trabajan como un equipo.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

// ---------- El dueño (dos estados: desesperado / tranqui con mate) ----------
const Duenio: React.FC<{modo: 'sudando' | 'mate'; f: number; size?: number}> = ({modo, f, size = 300}) => {
  const sud = modo === 'sudando';
  const temb = sud ? Math.sin(f * 2.3) * 3 : 0;
  const resp = Math.sin(f / 14) * 2;
  return (
    <svg viewBox="0 0 200 240" width={size} height={size * 1.2} style={{overflow: 'visible'}}>
      <g transform={`translate(${temb} ${resp})`}>
        {/* cuerpo con delantal */}
        <path d="M 30 240 Q 32 150 100 142 Q 168 150 170 240 Z" fill={sud ? '#3a6ea5' : '#3a6ea5'} />
        <path d="M 66 240 L 70 160 L 130 160 L 134 240 Z" fill="#f4f1e8" />
        <rect x="88" y="182" width="24" height="18" rx="4" fill="#d9d2bf" />
        {/* cabeza */}
        <circle cx="100" cy="88" r="52" fill="#f1c79b" stroke="#b5865a" strokeWidth={3} />
        <path d="M 50 78 Q 56 30 100 32 Q 146 30 150 78 Q 138 54 100 52 Q 64 54 50 78 Z" fill="#3b2b1d" />
        <ellipse cx="48" cy="92" rx="8" ry="12" fill="#f1c79b" stroke="#b5865a" strokeWidth={3} />
        <ellipse cx="152" cy="92" rx="8" ry="12" fill="#f1c79b" stroke="#b5865a" strokeWidth={3} />
        {/* bigote */}
        <path d="M 74 112 Q 100 100 126 112 Q 112 120 100 112 Q 88 120 74 112 Z" fill="#3b2b1d" />
        {sud ? (
          <>
            {/* ojos desorbitados con ojeras */}
            <circle cx="80" cy="86" r="13" fill="white" stroke="#333" strokeWidth={2} />
            <circle cx="120" cy="86" r="13" fill="white" stroke="#333" strokeWidth={2} />
            <circle cx={80 + Math.sin(f) * 4} cy="86" r="4" fill="#111" />
            <circle cx={120 + Math.sin(f) * 4} cy="86" r="4" fill="#111" />
            <path d="M 68 102 Q 80 108 92 102 M 108 102 Q 120 108 132 102" stroke="#8a5aa0" strokeWidth={3} fill="none" />
            <path d="M 66 70 L 92 76 M 134 70 L 108 76" stroke="#3b2b1d" strokeWidth={5} />
            <path d={`M 84 128 Q 92 ${122 + Math.sin(f * 1.5) * 4} 100 128 Q 108 ${134 - Math.sin(f * 1.5) * 4} 116 128`} stroke="#5a2a1a" strokeWidth={4} fill="none" />
            {/* gotas de sudor que caen */}
            {[0, 1, 2, 3].map((k) => {
              const t = ((f * 2 + k * 9) % 36) / 36;
              const x = [52, 148, 60, 140][k];
              return <path key={k} d={`M ${x} ${60 + t * 90} q 6 10 0 14 q -6 -4 0 -14 Z`} fill="#7fc8ff" opacity={1 - t * 0.6} />;
            })}
          </>
        ) : (
          <>
            {/* ojos cerrados felices */}
            <path d="M 68 88 Q 80 78 92 88 M 108 88 Q 120 78 132 88" stroke="#111" strokeWidth={5} fill="none" strokeLinecap="round" />
            <ellipse cx="66" cy="104" rx="9" ry="5" fill="#ff9a8a" opacity={0.6} />
            <ellipse cx="134" cy="104" rx="9" ry="5" fill="#ff9a8a" opacity={0.6} />
            <path d="M 86 124 Q 100 134 114 124" stroke="#5a2a1a" strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* mate con bombilla */}
            <g transform={`rotate(${-8 + Math.sin(f / 18) * 3} 160 190)`}>
              <path d="M 138 170 Q 136 214 160 218 Q 184 214 182 170 Z" fill="#7a4a2a" stroke="#3d2312" strokeWidth={3} />
              <ellipse cx="160" cy="170" rx="22" ry="7" fill="#4e7a2a" stroke="#3d2312" strokeWidth={3} />
              <line x1="166" y1="170" x2="184" y2="128" stroke="#c9ccd6" strokeWidth={5} strokeLinecap="round" />
              {[0, 1].map((k) => {
                const t = ((f + k * 20) % 40) / 40;
                return <path key={k} d={`M ${152 + k * 10} ${160 - t * 40} q 5 -8 0 -14`} stroke="white" strokeWidth={3} fill="none" opacity={(1 - t) * 0.6} />;
              })}
            </g>
            <circle cx="148" cy="196" r="14" fill="#f1c79b" stroke="#b5865a" strokeWidth={3} />
          </>
        )}
      </g>
    </svg>
  );
};

// Calculadora 3D que gira, tiembla y al final explota.
const Calculadora: React.FC<{f: number; explota: number}> = ({f, explota}) => {
  if (f >= explota) return null;
  const ry = Math.sin(f / 6) * 35;
  const rx = 15 + Math.cos(f / 8) * 10;
  const calor = interpolate(f, [explota - 40, explota], [0, 1], clamp);
  return (
    <div style={{width: 190, height: 260, transform: `perspective(700px) rotateY(${ry}deg) rotateX(${rx}deg) translateX(${(random(`c${f}`) - 0.5) * 12 * (0.3 + calor)}px)`, borderRadius: 22, background: `linear-gradient(160deg, #3a3d48, #1d1f27)`, border: `5px solid ${calor > 0.5 ? theme.color.error : '#0c0d12'}`, padding: 14, boxShadow: `0 20px 40px #000a, 0 0 ${calor * 50}px ${theme.color.error}`}}>
      <div style={{height: 58, borderRadius: 10, background: '#a9c79a', ...mono, fontSize: 30, fontWeight: 800, color: '#1f2b18', textAlign: 'right', padding: '10px 10px', overflow: 'hidden'}}>{calor > 0.6 ? 'ERROR' : String(Math.floor(random(`n${Math.floor(f / 3)}`) * 9e6)).slice(0, 7)}</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7, marginTop: 12}}>
        {Array.from({length: 16}, (_, k) => <div key={k} style={{height: 30, borderRadius: 7, background: k % 4 === 3 ? '#FF7A3D' : '#4a4e5c'}} />)}
      </div>
    </div>
  );
};

// Tickets volando en remolino.
const Tickets: React.FC<{f: number; cx: number; cy: number}> = ({f, cx, cy}) => (
  <>
    {Array.from({length: 14}, (_, k) => {
      const a = f * (0.05 + random(`ta${k}`) * 0.05) + k;
      const r = 120 + random(`tr${k}`) * 260;
      return (
        <div key={k} style={{position: 'absolute', left: cx + Math.cos(a) * r, top: cy + Math.sin(a * 1.3) * r * 0.45, width: 60, height: 84, background: '#f7f4ea', borderRadius: 4, transform: `perspective(400px) rotateX(${f * 8 + k * 40}deg) rotateZ(${f * 5 + k * 30}deg)`, boxShadow: '0 6px 12px #0006', padding: 6}}>
          {[0, 1, 2, 3, 4].map((l) => <div key={l} style={{height: 4, background: '#bbb', marginTop: 8, width: `${60 + ((k + l) % 3) * 15}%`}} />)}
        </div>
      );
    })}
  </>
);

// Baliza de alarma con haces que giran.
const Alarma: React.FC<{f: number}> = ({f}) => (
  <svg width="220" height="220" viewBox="-110 -110 220 220" style={{overflow: 'visible'}}>
    <g transform={`rotate(${f * 18})`}>
      <path d="M 0 0 L 400 -60 L 400 60 Z" fill="#ff3b3b" opacity={0.25} />
      <path d="M 0 0 L -400 -60 L -400 60 Z" fill="#ff3b3b" opacity={0.25} />
    </g>
    <path d="M -36 10 Q -36 -40 0 -42 Q 36 -40 36 10 Z" fill={f % 8 < 4 ? '#ff3b3b' : '#a01818'} stroke="#3a0a0a" strokeWidth={4} />
    <rect x="-46" y="8" width="92" height="20" rx="6" fill="#2a2d3a" />
  </svg>
);

// Agente de Claude con oficio: un robot de color con casco, cartel y lo que carga.
const Agente: React.FC<{f: number; color: string; nombre: string; carga: React.ReactNode; desfase: number; size?: number}> = ({f, color, nombre, carga, desfase, size = 155}) => {
  const paso = Math.sin((f + desfase) / 5);
  return (
    <div style={{position: 'relative', width: size, transform: `translateX(${paso * 18}px) rotate(${paso * 4}deg)`}}>
      <div style={{position: 'absolute', left: '50%', top: -size * 0.42, transform: `translateX(-50%) translateY(${Math.abs(paso) * -8}px)`}}>{carga}</div>
      <Robot size={size} color={color} pose="trabaja" emocion="enfocado" desfase={desfase} propulsor={false} />
      <div style={{position: 'absolute', left: '50%', bottom: -6, transform: 'translateX(-50%)', ...mono, fontSize: 20, fontWeight: 800, background: color, color: '#140d08', borderRadius: 8, padding: '2px 8px', whiteSpace: 'nowrap'}}>{nombre}</div>
    </div>
  );
};

const Monedas: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'relative', width: 70, height: 60}}>
    {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 10, bottom: k * 9, width: 50, height: 16, borderRadius: '50%', background: '#FFC857', border: '3px solid #a37410'}} />)}
    <div style={{position: 'absolute', left: 18, bottom: 40 + ((f * 3) % 30), width: 34, height: 34, borderRadius: '50%', background: '#FFD86b', border: '3px solid #a37410', ...mono, fontSize: 20, fontWeight: 900, textAlign: 'center', lineHeight: '28px', color: '#6b4a05'}}>$</div>
  </div>
);
const Bandeja: React.FC = () => (
  <svg width="110" height="60" viewBox="0 0 110 60">
    <rect x="4" y="40" width="102" height="10" rx="4" fill="#9aa3ad" />
    {[16, 42, 68, 92].map((x) => <path key={x} d={`M ${x - 14} 38 Q ${x} 14 ${x + 14} 38 Q ${x} 30 ${x - 14} 38 Z`} fill="#e0a050" stroke="#8a5420" strokeWidth={2} />)}
  </svg>
);

// ---------- La escena completa ----------
export const CajaSplit: React.FC<Base & {arriba: string; abajo: string; panel: string[]; remate: string; clientes: number; palabra: string}> = ({arriba, abajo, panel, remate, clientes, palabra, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const caos = 50; // arranca el lío
  const explota = 200; // explota la calculadora
  const remateEn = 185;
  const cta = 268;
  const vuelve = duracion - 22;
  const ctaO = interpolate(frame, [cta, cta + 8, vuelve, duracion - 4], [0, 1, 1, 0], clamp);
  const sacude = frame > caos && frame < explota + 10 && frame < cta ? (random(`sh${frame}`) - 0.5) * 10 : 0;
  const rojo = frame > caos && frame < explota && frame < cta ? (frame % 10 < 5 ? 0.22 : 0.06) : 0;
  const labelS = (_d: number) => 1; // fijas desde el cuadro 0 para que el loop empalme
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* ===== ARRIBA: otros ===== */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 230, height: 640, borderRadius: 40, overflow: 'hidden', background: 'linear-gradient(180deg, #2a1418, #170b0e)', border: '4px solid #4a1d22', transform: `translateX(${sacude}px) perspective(1400px) rotateX(4deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: '#ff2020', opacity: rojo}} />
        {/* mostrador en perspectiva */}
        <div style={{position: 'absolute', left: -40, right: -40, bottom: 0, height: 170, background: 'linear-gradient(180deg, #6b4320, #3a2410)', transform: 'perspective(600px) rotateX(35deg)', transformOrigin: '50% 100%'}} />
        <div style={{position: 'absolute', right: 40, top: 120, opacity: frame > caos && frame < cta ? 1 : 0.3}}><Alarma f={frame > caos && frame < cta ? frame : 0} /></div>
        <div style={{position: 'absolute', left: 50, top: 170}}><Duenio modo="sudando" f={frame > caos && frame < cta ? frame : 0} size={300} /></div>
        <div style={{position: 'absolute', left: 560, top: 300}}><Calculadora f={frame >= cta ? 0 : frame} explota={explota} /></div>
        {frame > caos && frame < cta && <Tickets f={frame - caos} cx={480} cy={360} />}
        <div style={{position: 'absolute', right: 40, top: 40, ...mono, fontSize: 34, fontWeight: 800, color: theme.color.error}}>🕛 23:47</div>
      </div>
      <Explosion x={650} y={640} alFrame={explota} color="#ff8a3d" cantidad={90} radio={700} semilla="calc" />
      <Onda x={650} y={640} alFrame={explota} color={theme.color.error} max={700} />
      {frame >= explota && frame < explota + 40 && (
        <div style={{position: 'absolute', left: 560, top: 540, fontSize: 150, transform: `scale(${pop(frame, fps, explota, 260)})`}}>💥</div>
      )}
      <div style={{position: 'absolute', left: 70, top: 250, transform: `scale(${labelS(0)}) rotate(-2deg)`, transformOrigin: '0 0', background: 'white', color: '#111', fontWeight: 900, fontSize: 52, borderRadius: 14, padding: '6px 20px'}}>{arriba}</div>

      {/* ===== ABAJO: yo con Claude ===== */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 900, height: 600, borderRadius: 40, overflow: 'hidden', background: 'linear-gradient(180deg, #14202a, #0c1218)', border: `4px solid ${acento}66`}}>
        <div style={{position: 'absolute', left: -40, right: -40, bottom: 0, height: 140, background: 'linear-gradient(180deg, #2a3240, #151a22)', transform: 'perspective(600px) rotateX(35deg)', transformOrigin: '50% 100%'}} />
        <div style={{position: 'absolute', left: 20, top: 150}}><Duenio modo="mate" f={frame} size={270} /></div>
        {/* panel holográfico 3D */}
        <div style={{position: 'absolute', left: 340, top: 110, width: 600, transform: `perspective(1200px) rotateY(-14deg) translateY(${Math.sin(frame / 15) * 6}px) scale(${frame >= remateEn && frame < cta ? 0.9 : 1})`, opacity: frame >= remateEn && frame < cta ? 0.35 : 1, borderRadius: 24, background: `${acento}18`, border: `3px solid ${acento}`, boxShadow: `0 0 40px ${acento}55`, padding: '18px 24px'}}>
          <div style={{...mono, fontSize: 22, color: acento, fontWeight: 800, marginBottom: 6}}>CIERRE DE CAJA · LISTO</div>
          {panel.map((l, i) => {
            const d = caos + 6 + i * 16;
            return <div key={i} style={{fontSize: i === 0 ? 50 : 32, fontWeight: 900, lineHeight: 1.2, opacity: frame >= cta + 8 ? 0 : entre(frame, d, d + 6), transform: `translateX(${(1 - entre(frame, d, d + 8)) * 60}px)`, color: i === 0 ? theme.color.ok : 'white'}}>{l}</div>;
          })}
        </div>
        {/* el equipo de agentes */}
        <div style={{position: 'absolute', left: 360, top: 390, display: 'flex', gap: 60}}>
          <Agente f={frame} color={theme.color.acento2} nombre="CAJA" desfase={0} carga={<Monedas f={frame} />} />
          <Agente f={frame} color={theme.color.info} nombre="STOCK" desfase={20} carga={<Bandeja />} />
          <Agente f={frame} color={theme.color.ok} nombre="CLIENTES" desfase={40} carga={<Logo marca="whatsapp" size={56} />} />
        </div>
        {/* remate */}
        {frame >= remateEn && frame < cta + 8 && (
          <div style={{position: 'absolute', left: 330, right: 30, top: 70, transform: `scale(${pop(frame, fps, remateEn, 200)})`, transformOrigin: '0% 100%', background: 'white', color: '#111', borderRadius: '28px 28px 28px 6px', padding: '18px 24px', fontSize: 34, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 16px 40px #000a'}}>{remate}</div>
        )}
        {frame >= remateEn + 14 && frame < cta + 8 &&
          Array.from({length: clientes}, (_, k) => {
            const t = Math.min(1, (frame - remateEn - 14 - k * 2) / 20);
            if (t <= 0) return null;
            return <div key={k} style={{position: 'absolute', left: 700 + t * (120 + (k % 4) * 60), top: 400 - t * (200 + (k % 3) * 70), fontSize: 40, opacity: 1 - t * 0.7, transform: `rotate(${t * 40}deg)`}}>✉️</div>;
          })}
      </div>
      <div style={{position: 'absolute', left: 70, top: 920, transform: `scale(${labelS(6)}) rotate(-2deg)`, transformOrigin: '0 0', background: acento, color: '#140d08', fontWeight: 900, fontSize: 52, borderRadius: 14, padding: '6px 20px'}}>{abajo}</div>

      {/* ===== CTA ===== */}
      {ctaO > 0 && (
        <AbsoluteFill style={{background: `rgba(10,10,15,${0.88 * ctaO})`, opacity: ctaO}}>
          <div style={{position: 'absolute', left: 280, top: 380}}><CajaKit abre={1} size={520} acento={acento} f={frame} /></div>
          <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', fontWeight: 900, fontSize: 100}}>Comentá <span style={{color: acento}}>{palabra}</span></div>
          <div style={{position: 'absolute', top: 1010, width: '100%', textAlign: 'center', fontWeight: 700, fontSize: 52, color: theme.color.textoSuave}}>y te muestro cómo</div>
          <div style={{position: 'absolute', left: 80, top: 1120}}><Robot size={170} pose="saluda" emocion="feliz" mirarX={1} /></div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
