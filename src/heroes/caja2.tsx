import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "Otros cerrando la caja: / Yo con Claude:" (estructura @fruticadistribuidora) con historia que avanza en 7 pasos.
// Arriba: el novato a las 23:47 con registradora, tickets y alarma. Abajo: el pro a las 19:05 con mate y sus agentes.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const LINEA = '#1a1020';
const ANCHO = 1000;
const ALTO = 490;

// ---------- Registradora dibujada ----------
const Registradora: React.FC<{f: number; display: string; cajon: number; error?: boolean}> = ({f, display, cajon, error}) => (
  <svg viewBox="0 0 260 220" width={260} height={220} style={{overflow: 'visible'}}>
    {/* cajón */}
    <g transform={`translate(${cajon * 50} 0)`}>
      <rect x="20" y="168" width="220" height="40" rx="6" fill="#a8743f" stroke={LINEA} strokeWidth={5} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={36 + k * 50} y={176} width={40} height={24} rx="3" fill={k % 2 ? '#7ec07e' : '#e8c55a'} stroke={LINEA} strokeWidth={3} />)}
    </g>
    <path d="M 20 170 L 30 70 L 230 70 L 240 170 Z" fill="#c0392b" stroke={LINEA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 40 80 L 220 80" stroke="#e86b5b" strokeWidth={6} strokeLinecap="round" />
    {/* teclas */}
    {Array.from({length: 12}, (_, k) => (
      <rect key={k} x={52 + (k % 4) * 40} y={100 + Math.floor(k / 4) * 22} width={30} height={16} rx={4} fill={k % 4 === 3 ? '#FFC857' : '#f4efe2'} stroke={LINEA} strokeWidth={3} transform={`translate(0 ${(f + k * 7) % 23 < 2 ? 3 : 0})`} />
    ))}
    {/* visor */}
    <rect x="70" y="20" width="140" height="50" rx="8" fill="#2a2d3a" stroke={LINEA} strokeWidth={5} />
    <rect x="80" y="28" width="120" height="34" rx="4" fill={error ? '#ff4d4d' : '#9fe0a0'} />
    <text x="140" y="54" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize="22" fill="#1a2a1a">{display}</text>
    {/* rollo de papel */}
    <rect x="200" y="40" width="30" height="34" rx="6" fill="#f7f4ea" stroke={LINEA} strokeWidth={4} />
  </svg>
);

// ---------- Fondo del local (estantes con panes, ventana con la hora del día) ----------
const Local: React.FC<{noche: boolean; f: number; reloj: string}> = ({noche, f, reloj}) => (
  <svg width={ANCHO} height={ALTO} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id={`pared${noche}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={noche ? '#2a2630' : '#5a3a2a'} />
        <stop offset="1" stopColor={noche ? '#1c1920' : '#3a2418'} />
      </linearGradient>
      <linearGradient id={`vent${noche}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={noche ? '#0a0c1a' : '#ff9a5a'} />
        <stop offset="1" stopColor={noche ? '#1a1f3a' : '#FFC857'} />
      </linearGradient>
    </defs>
    <rect width={ANCHO} height={ALTO} fill={`url(#pared${noche})`} />
    {/* ventana */}
    <rect x="40" y="40" width="220" height="170" rx="8" fill={`url(#vent${noche})`} stroke={LINEA} strokeWidth={6} />
    {noche ? (
      <>
        <circle cx="200" cy="90" r={26} fill="#f4efe2" />
        <circle cx="212" cy="82" r={22} fill="#0a0c1a" />
        {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={60 + k * 38} cy={60 + (k % 2) * 30} r={2.5} fill="white" opacity={0.5 + Math.sin(f / 5 + k) * 0.5} />)}
      </>
    ) : (
      <circle cx="150" cy="190" r={40} fill="#fff1b0" />
    )}
    <line x1="150" y1="40" x2="150" y2="210" stroke={LINEA} strokeWidth={6} />
    {/* reloj */}
    <rect x="300" y="40" width="190" height="70" rx="12" fill="#15131b" stroke={LINEA} strokeWidth={5} />
    <text x="395" y="90" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize="44" fill={noche ? '#ff4d4d' : '#2ED47A'}>{reloj}</text>
    {/* estantes con panes */}
    {[0, 1].map((r) => (
      <g key={r}>
        <rect x="560" y={110 + r * 90} width="400" height="14" fill="#6b4320" stroke={LINEA} strokeWidth={4} />
        {Array.from({length: 6}, (_, k) => (
          <g key={k} transform={`translate(${590 + k * 62} ${100 + r * 90})`}>
            {r === 0 ? (
              <path d="M -24 8 Q 0 -30 24 8 Q 0 0 -24 8 Z" fill={noche ? '#8a6a4a' : '#e0a050'} stroke={LINEA} strokeWidth={3} />
            ) : (
              <ellipse cx="0" cy="-6" rx="26" ry="16" fill={noche ? '#7a5a3a' : '#c98a45'} stroke={LINEA} strokeWidth={3} />
            )}
          </g>
        ))}
      </g>
    ))}
    {/* mostrador */}
    <rect x="0" y="330" width={ANCHO} height="160" fill={noche ? '#4a3a2a' : '#8a5a2c'} stroke={LINEA} strokeWidth={6} />
    <rect x="0" y="330" width={ANCHO} height="22" fill={noche ? '#5a4a3a' : '#c58a52'} stroke={LINEA} strokeWidth={5} />
    {Array.from({length: 8}, (_, k) => <line key={k} x1={k * 130 + 40} y1="352" x2={k * 130 + 40} y2="490" stroke={LINEA} strokeWidth={3} opacity={0.4} />)}
  </svg>
);

const Ticket: React.FC<{k: number; f: number; tormenta: number}> = ({k, f, tormenta}) => {
  const a = f * (0.06 + random(`ta${k}`) * 0.05) + k;
  const r = (80 + random(`tr${k}`) * 320) * tormenta;
  return (
    <div style={{position: 'absolute', left: 520 + Math.cos(a) * r, top: 220 + Math.sin(a * 1.3) * r * 0.5, width: 54, height: 76, background: '#f7f4ea', border: `2px solid #b9b4a6`, borderRadius: 3, transform: `perspective(400px) rotateX(${f * 9 + k * 40}deg) rotateZ(${f * 6 + k * 30}deg)`, boxShadow: '0 4px 10px #0006', padding: 5, opacity: tormenta > 0 ? 1 : 0}}>
      {[0, 1, 2, 3].map((l) => <div key={l} style={{height: 4, background: '#bbb', marginTop: 8, width: `${55 + ((k + l) % 3) * 15}%`}} />)}
    </div>
  );
};

const Rotulo: React.FC<{texto: string; color: string; fondo: string; top: number}> = ({texto, color, fondo, top}) => (
  <div style={{position: 'absolute', left: 70, top, transform: 'rotate(-2deg)', background: fondo, color, fontWeight: 900, fontSize: 50, borderRadius: 14, padding: '4px 20px', border: `4px solid ${LINEA}`, zIndex: 5}}>{texto}</div>
);

// paso: 0 presentación · 1 entra Claude · 2 tickets · 3 no cierra · 4 qué hacer mañana · 5 lo más loco · 6 cierre
export const CajaHistoria: React.FC<Base & {paso: number; arriba?: string; abajo?: string; total?: string; consejo?: string; clientes?: number}> = ({paso, arriba = 'Otros cerrando la caja:', abajo = 'Yo con Claude:', total = '$184.300', consejo = 'Mañana: más medialunas de 9 a 11', clientes = 12, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // ---- arriba: el caos crece paso a paso ----
  const tormenta = paso >= 2 ? Math.min(1, 0.4 + (paso - 2) * 0.3 + entre(f, 0, 20) * 0.2) : 0;
  const alarma = paso >= 3 && paso < 6;
  const sacude = paso >= 3 && paso < 6 ? (random(`s${f}`) - 0.5) * (6 + paso * 3) : 0;
  const explota = paso === 5 ? Math.round(duracion * 0.45) : -1;
  const roja = alarma ? (f % 10 < 5 ? 0.25 : 0.06) : 0;
  const poseArriba = paso >= 3 ? 'desesperado' : paso >= 2 ? 'escribe' : 'quieto';
  const caraArriba = paso >= 3 ? 'asustado' : 'cansado';
  const display = paso >= 3 ? 'ERROR' : String(Math.floor(random(`d${Math.floor(f / 4)}`) * 900000)).padStart(6, '0');
  // ---- abajo: el equipo de Claude ----
  const claudio = paso >= 1 ? pop(f, fps, paso === 1 ? 4 : -20, 200) : 0;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* ===== ARRIBA ===== */}
      <div style={{position: 'absolute', left: 40, top: 230, width: ANCHO, height: ALTO, borderRadius: 32, overflow: 'hidden', border: `5px solid ${LINEA}`, transform: `translateX(${sacude}px)`}}>
        <Local noche f={f} reloj="23:47" />
        {alarma && (
          <svg width="400" height="400" viewBox="-200 -200 400 400" style={{position: 'absolute', left: 300, top: -120, overflow: 'visible'}}>
            <g transform={`rotate(${f * 20})`}><path d="M 0 0 L 700 -80 L 700 80 Z" fill="#ff3b3b" opacity={0.25} /><path d="M 0 0 L -700 -80 L -700 80 Z" fill="#ff3b3b" opacity={0.25} /></g>
            <path d="M -30 14 Q -30 -30 0 -32 Q 30 -30 30 14 Z" fill={f % 8 < 4 ? '#ff3b3b' : '#a01818'} stroke={LINEA} strokeWidth={4} />
          </svg>
        )}
        <div style={{position: 'absolute', left: 90, top: 20}}><Comerciante tipo="novato" pose={poseArriba} cara={caraArriba} size={390} objeto={paso === 2 ? 'libreta' : 'ninguno'} /></div>
        {(explota < 0 || f < explota) && <div style={{position: 'absolute', left: 540, top: 140, transform: 'scale(1.25)', transformOrigin: '0 0'}}><Registradora f={f} display={display} cajon={paso >= 3 ? 1 : 0.2} error={paso >= 3} /></div>}
        {Array.from({length: 18}, (_, k) => <Ticket key={k} k={k} f={f} tormenta={tormenta} />)}
        {paso >= 3 && paso < 5 && (
          <div style={{position: 'absolute', right: 30, top: 20, transform: `scale(${pop(f, fps, 4, 220)}) rotate(4deg)`, background: '#ff4d4d', color: 'white', fontWeight: 900, fontSize: 38, border: `4px solid ${LINEA}`, borderRadius: 14, padding: '4px 16px'}}>NO CIERRA: −$3.000</div>
        )}
        {paso >= 6 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.35}} />}
        <div style={{position: 'absolute', inset: 0, background: '#ff2020', opacity: roja}} />
      </div>
      {explota > 0 && <Explosion x={730} y={480} alFrame={explota} color="#ff8a3d" cantidad={90} radio={700} semilla="reg" />}
      {explota > 0 && f >= explota && f < explota + 40 && <div style={{position: 'absolute', left: 620, top: 380, fontSize: 160, transform: `scale(${pop(f, fps, explota, 260)})`}}>💥</div>}
      <Rotulo texto={arriba} color="#111" fondo="white" top={640} />

      {/* ===== ABAJO ===== */}
      <div style={{position: 'absolute', left: 40, top: 750, width: ANCHO, height: ALTO, borderRadius: 32, overflow: 'hidden', border: `5px solid ${acento}`, boxShadow: `0 0 40px ${acento}44`}}>
        <Local noche={false} f={f} reloj="19:05" />
        <div style={{position: 'absolute', left: 70, top: 10}}><Comerciante tipo="pro" pose={paso >= 5 ? 'festeja' : 'relax'} cara={paso >= 5 ? 'feliz' : 'canchero'} size={390} objeto="mate" /></div>
        {/* Claudio en el mostrador */}
        {paso >= 1 && (
          <div style={{position: 'absolute', left: 430, top: 110 + Math.sin(f / 8) * 6, transform: `scale(${claudio})`}}><Robot size={150} pose={paso >= 2 ? 'trabaja' : 'saluda'} emocion="feliz" mirarX={1} /></div>
        )}
        {/* tablet con el resumen */}
        {paso >= 2 && (
          <div style={{position: 'absolute', left: 600, top: 40, width: 370, transform: `perspective(900px) rotateY(-14deg) scale(${paso === 2 ? pop(f, fps, 6, 180) : 1})`, borderRadius: 22, background: '#15131b', border: `5px solid ${LINEA}`, boxShadow: `0 0 30px ${acento}66`, padding: '14px 18px'}}>
            <div style={{...mono, fontSize: 20, fontWeight: 800, color: acento}}>CIERRE DE CAJA · LISTO ✓</div>
            <div style={{fontWeight: 900, fontSize: 56, color: theme.color.ok}}>{paso === 2 ? `$${Math.round(entre(f, 6, 30) * 184300).toLocaleString('es-AR')}` : total}</div>
            {paso >= 4 && <div style={{fontSize: 26, fontWeight: 800, marginTop: 4, opacity: paso === 4 ? entre(f, 4, 10) : 1}}>🥐 {consejo}</div>}
          </div>
        )}
        {/* láser del agente leyendo tickets */}
        {paso === 2 && (
          <svg width={ANCHO} height={ALTO} style={{position: 'absolute', inset: 0}}>
            <line x1={500} y1={160} x2={620 + Math.sin(f / 3) * 60} y2={300} stroke={theme.color.ok} strokeWidth={6} opacity={0.6} />
          </svg>
        )}
        {/* lo más loco: 12 sobres a los clientes */}
        {paso >= 5 &&
          Array.from({length: clientes}, (_, k) => {
            const t = Math.min(1, Math.max(0, (f - 6 - k * 2) / 22));
            if (t <= 0) return null;
            return (
              <div key={k} style={{position: 'absolute', left: 520 + t * (200 + (k % 4) * 60), top: 260 - t * (180 + (k % 3) * 40), transform: `rotate(${t * 30}deg) scale(${1 - t * 0.3})`, opacity: paso === 5 ? 1 - t * 0.6 : 0.3}}>
                <Logo marca="whatsapp" size={44} />
              </div>
            );
          })}
        {paso >= 5 && (
          <div style={{position: 'absolute', left: 430, top: 330, transform: `scale(${paso === 5 ? pop(f, fps, 10, 200) : 1})`, background: 'white', color: '#111', fontWeight: 800, fontSize: 28, border: `4px solid ${LINEA}`, borderRadius: '20px 20px 20px 4px', padding: '8px 16px', maxWidth: 540}}>Ya les avisé a los {clientes} que preguntaron por pan dulce ✓</div>
        )}
      </div>
      <Rotulo texto={abajo} color="#140d08" fondo={acento} top={1160} />
    </AbsoluteFill>
  );
};
