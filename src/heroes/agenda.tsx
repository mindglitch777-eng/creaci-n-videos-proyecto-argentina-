import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda, Warp} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Video "Claude acaba de matar a la agenda vacía": resultado primero, el Kit como coprotagonista.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;

const DIAS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const HORAS = ['10', '11', '12', '15', '16', '17'];
const NOMBRES = ['Caro', 'Juli', 'Meli', 'Sol', 'Flor', 'Agus', 'Lu', 'Vicky', 'Ro', 'Pau', 'Male', 'Cami', 'Belu', 'Ana', 'Lara', 'Mica', 'Tati', 'Euge', 'Nati', 'Sofi', 'Dani', 'Gabi', 'Rocío', 'Ceci', 'Majo', 'Jime', 'Pili', 'Vale', 'Mora', 'Abi', 'Luz', 'Emi', 'Nadia', 'Lola', 'Bianca', 'Ine'];

// orden en que se llenan las celdas (pseudoaleatorio pero fijo)
const ORDEN = Array.from({length: 36}, (_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`));

// Grilla de agenda semanal. llenas: cuántas celdas ocupadas; las primeras `base` son las que ya estaban.
const Grilla: React.FC<{llenas: number; base?: number; ancho?: number; acento: string; muerta?: number}> = ({llenas, base = 0, ancho = 920, acento, muerta = 0}) => {
  const celda = (ancho - 90) / 6;
  return (
    <div style={{width: ancho, ...mono}}>
      <div style={{display: 'flex', marginLeft: 90}}>
        {DIAS.map((d) => <div key={d} style={{width: celda, textAlign: 'center', fontSize: 26, fontWeight: 700, color: theme.color.textoSuave}}>{d}</div>)}
      </div>
      {HORAS.map((h, r) => (
        <div key={h} style={{display: 'flex', alignItems: 'center', marginTop: 8}}>
          <div style={{width: 90, fontSize: 26, color: theme.color.textoSuave}}>{h}:00</div>
          {DIAS.map((_, c) => {
            const idx = r * 6 + c;
            const pos = ORDEN.indexOf(idx);
            const llena = pos < llenas;
            const vieja = pos < base;
            const color = vieja ? '#5B8CFF' : acento;
            return (
              <div key={c} style={{width: celda - 8, marginRight: 8, height: 78, borderRadius: 12, background: llena ? `${color}` : '#1a1820', border: llena ? 'none' : '2px dashed #34313f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: theme.fuente, fontWeight: 800, fontSize: 24, color: '#140d08', boxShadow: llena ? `0 0 18px ${color}66` : 'none', transform: `scale(${llena ? 1 : 1 - muerta * 0.1}) rotate(${muerta * (random(`g${idx}`) - 0.5) * 20}deg)`, opacity: 1 - muerta * 0.3}}>
                {llena ? NOMBRES[pos % NOMBRES.length] : ''}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// La caja del Kit: tapa que se abre, rayos de luz y las 5 áreas que salen volando.
export const CajaKit: React.FC<{abre: number; size?: number; acento: string; f: number}> = ({abre, size = 520, acento, f}) => {
  const tapa = interpolate(abre, [0, 1], [0, -112], clamp);
  return (
    <div style={{position: 'relative', width: size, height: size * 0.8}}>
      {/* rayos */}
      <svg width={size * 2} height={size * 1.6} style={{position: 'absolute', left: -size / 2, top: -size * 0.9, opacity: abre}} viewBox="0 0 200 160">
        {Array.from({length: 9}, (_, k) => {
          const a = -Math.PI / 2 + (k - 4) * 0.22 + Math.sin(f / 15 + k) * 0.03;
          return <path key={k} d={`M 100 120 L ${100 + Math.cos(a - 0.05) * 160} ${120 + Math.sin(a - 0.05) * 160} L ${100 + Math.cos(a + 0.05) * 160} ${120 + Math.sin(a + 0.05) * 160} Z`} fill={theme.color.acento2} opacity={0.18 + (k % 2) * 0.1} />;
        })}
      </svg>
      {/* cuerpo */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: size * 0.55, borderRadius: 26, background: `linear-gradient(160deg, ${acento}, #8a3410)`, boxShadow: `0 30px 80px ${acento}55, inset 0 3px 0 #ffffff44`, display: 'grid', placeItems: 'center', textAlign: 'center'}}>
        <div>
          <div style={{...mono, fontSize: size * 0.045, letterSpacing: 4, color: '#ffe3cf'}}>CLAUDE EN ACCIÓN</div>
          <div style={{fontWeight: 900, fontSize: size * 0.11, lineHeight: 1, color: 'white'}}>KIT NEGOCIO<br />EN MARCHA</div>
        </div>
      </div>
      {/* tapa con bisagra atrás */}
      <div style={{position: 'absolute', left: -10, right: -10, bottom: size * 0.55 - 6, height: size * 0.12, borderRadius: 18, background: `linear-gradient(180deg, #ffb07a, ${acento})`, transformOrigin: '50% 100%', transform: `perspective(900px) rotateX(${tapa}deg)`, boxShadow: '0 -6px 20px #0006'}} />
    </div>
  );
};

// ---------- HOOK: Claudio fulmina la agenda vacía y la agenda vuelve llena ----------
export const MataAgenda: React.FC<Base & {titulo: string; resaltar?: string[]; muerto?: string}> = ({titulo, resaltar = [], muerto = 'FALTA DE CLIENTES', acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tiro = 10;
  const impacto = 16;
  const rayo = frame >= tiro && frame < impacto + 4;
  const muerta = interpolate(frame, [impacto, impacto + 6], [0, 1], clamp) * interpolate(frame, [impacto + 8, impacto + 14], [1, 0], clamp);
  const llenas = Math.round(interpolate(frame, [impacto + 10, duracion * 0.9], [0, 36], clamp));
  const sacude = frame >= impacto && frame < impacto + 8 ? (random(`s${frame}`) - 0.5) * 30 : 0;
  const tachado = interpolate(frame, [impacto, impacto + 5], [0, 1], clamp);
  return (
    <Lienzo>
      <Warp intensidad={interpolate(frame, [impacto, impacto + 15], [1.6, 0.15], clamp)} color={acento} />
      <div style={{position: 'absolute', top: 210, width: '100%', display: 'flex', justifyContent: 'center', paddingLeft: 0}}>
        <div style={{position: 'relative', left: -320}}><Robot size={190} pose="senala" emocion="enfocado" mirarX={1} /></div>
      </div>
      <div style={{position: 'absolute', top: 280, left: 450, right: 40, ...mono, fontSize: 40, fontWeight: 800, color: theme.color.error}}>
        <span style={{position: 'relative'}}>{muerto}
          <span style={{position: 'absolute', left: 0, top: '50%', height: 8, width: `${tachado * 100}%`, background: theme.color.error, borderRadius: 4}} />
        </span>
      </div>
      {rayo && (
        <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
          <path d={`M 350 330 L 520 450 L 490 470 L 560 640`} stroke={theme.color.acento2} strokeWidth={14} fill="none" opacity={0.5} />
          <path d={`M 350 330 L 520 450 L 490 470 L 560 640`} stroke="white" strokeWidth={5} fill="none" />
        </svg>
      )}
      <div style={{position: 'absolute', left: 80, top: 480, transform: `translateX(${sacude}px)`}}>
        <Grilla llenas={llenas} acento={acento} muerta={muerta} />
      </div>
      <Explosion x={540} y={700} alFrame={impacto} color={theme.color.error} cantidad={70} radio={700} semilla="mata" />
      <Onda x={540} y={700} alFrame={impacto} color={acento} max={1000} />
      <div style={{position: 'absolute', top: 1040, left: 50, right: 50, display: 'flex', justifyContent: 'center'}}>
        <KineticText texto={titulo} estilo="golpe" resaltar={resaltar} acento={acento} tamano={70} inicio={2} ritmo={2} />
      </div>
      <AbsoluteFill style={{background: 'white', opacity: interpolate(frame, [impacto, impacto + 1, impacto + 6], [0, 0.8, 0], clamp)}} />
    </Lienzo>
  );
};

// ---------- RESULTADO PRIMERO: de 6 a 31 turnos, con la dueña y los mensajes ----------
export const ResultadoAgenda: React.FC<Base & {negocio: string; antes: number; despues: number; mensajes: string[]}> = ({negocio, antes, despues, mensajes, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = Math.round(interpolate(frame, [10, duracion * 0.7], [antes, despues], clamp));
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 505, width: '100%', textAlign: 'center', ...mono, fontSize: 32, color: theme.color.textoSuave}}>{negocio}</div>
      <div style={{position: 'absolute', top: 280, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}>
        <span style={{fontWeight: 900, fontSize: 90, color: '#5B8CFF'}}>{antes}</span>
        <span style={{fontSize: 60, color: theme.color.textoSuave}}>→</span>
        <span style={{fontWeight: 900, fontSize: 150, color: acento, textShadow: `0 0 50px ${acento}88`}}>{n}</span>
        <span style={{fontWeight: 800, fontSize: 44}}>turnos<br />por semana</span>
      </div>
      <div style={{position: 'absolute', left: 80, top: 565}}><Grilla llenas={n} base={antes} acento={acento} /></div>
      {mensajes.map((m, i) => {
        const d = escalonar(i, mensajes.length, duracion, 14, 0);
        const s = pop(frame, fps, d, 200);
        const izq = i % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', [izq ? 'left' : 'right']: 40, top: 560 + i * 170, transform: `scale(${s}) rotate(${izq ? -3 : 3}deg)`, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(22,33,28,0.97)', border: '2px solid #25D36688', borderRadius: 28, padding: '16px 22px', maxWidth: 620, boxShadow: '0 16px 40px #000a'}}>
            <Logo marca={i % 3 === 1 ? 'instagram' : 'whatsapp'} size={64} />
            <span style={{fontSize: 32, fontWeight: 700}}>{m}</span>
          </div>
        );
      })}
    </Lienzo>
  );
};

// ---------- EL KIT: se abre la caja, salen las 5 áreas y Claudio se enchufa ----------
export const KitAbre: React.FC<Base & {areas?: string[]}> = ({areas = ['Clientes', 'Ventas', 'Contenido', 'Ideas', 'Sistema'], acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const abre = entre(frame, 10, 22);
  const entra = pop(frame, fps, 0, 160);
  const cable = entre(frame, duracion * 0.55, duracion * 0.75);
  const colores = [acento, theme.color.info, theme.color.ok, '#C86BFA', theme.color.acento2];
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 280, top: 640, transform: `scale(${entra}) translateY(${(1 - entra) * 400}px) rotate(${Math.sin(frame / 12) * 1.5}deg)`}}>
        <CajaKit abre={abre} acento={acento} f={frame} />
      </div>
      {areas.map((a, i) => {
        const d = 16 + i * 4;
        const s = pop(frame, fps, d, 120);
        const ang = -Math.PI / 2 + (i - 2) * 0.5;
        const r = 360 * s;
        const x = 540 + Math.cos(ang) * r * 1.25;
        const y = 760 + Math.sin(ang) * r;
        return (
          <div key={a} style={{position: 'absolute', left: x - 115, top: y - 40, width: 230, textAlign: 'center', transform: `scale(${s}) rotate(${(i - 2) * 6}deg)`, opacity: frame >= d ? 1 : 0, background: colores[i], color: '#140d08', fontWeight: 900, fontSize: 36, borderRadius: 22, padding: '14px 0', boxShadow: `0 0 30px ${colores[i]}88`}}>{a}</div>
        );
      })}
      {/* Claudio entra y se enchufa al Kit */}
      <div style={{position: 'absolute', left: 40, top: 900 + Math.sin(frame / 10) * 6}}><Robot size={190} pose={cable >= 1 ? 'festeja' : 'senala'} emocion="feliz" mirarX={1} /></div>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <path d="M 210 1080 C 260 1180, 300 1100, 300 1050" stroke={theme.color.acento2} strokeWidth={8} fill="none" strokeDasharray="400" strokeDashoffset={400 * (1 - cable)} strokeLinecap="round" />
      </svg>
      {cable >= 1 && <div style={{position: 'absolute', left: 140, top: 1130, ...mono, fontSize: 30, color: theme.color.ok, transform: `scale(${pop(frame, fps, Math.round(duracion * 0.75))})`}}>CLAUDE + KIT · CONECTADOS</div>}
      <Onda x={540} y={800} alFrame={14} color={theme.color.acento2} max={900} />
    </Lienzo>
  );
};

// ---------- TARJETA DE MÓDULO: interfaz del Kit con el resultado en grande ----------
export const TarjetaModulo: React.FC<Base & {modulo: string; numero: string; etiqueta: string; items: {marca: string; texto: string}[]; color?: string}> = ({modulo, numero, etiqueta, items, color, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = color ?? acento;
  const s = pop(frame, fps, 0, 150);
  const num = parseInt(numero.replace(/\D/g, ''), 10);
  const mostrado = isNaN(num) ? numero : numero.replace(String(num), String(Math.round(entre(frame, 4, duracion * 0.5) * num)));
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 80, right: 80, top: 260, transform: `perspective(1600px) rotateY(${(1 - s) * 60}deg) scale(${0.8 + s * 0.2})`, borderRadius: 40, background: '#15131b', border: `3px solid ${c}`, boxShadow: `0 0 80px ${c}44`, overflow: 'hidden'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 30px', background: `linear-gradient(90deg, ${c}, ${c}aa)`, color: '#140d08'}}>
          <span style={{fontWeight: 900, fontSize: 34}}>KIT NEGOCIO EN MARCHA</span>
          <span style={{...mono, fontWeight: 800, fontSize: 28, background: '#00000022', borderRadius: 12, padding: '4px 14px'}}>{modulo}</span>
        </div>
        <div style={{padding: '30px 34px'}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
            <span style={{fontWeight: 900, fontSize: 150, color: c, lineHeight: 1, textShadow: `0 0 40px ${c}66`}}>{mostrado}</span>
            <span style={{fontWeight: 800, fontSize: 42, lineHeight: 1.1}}>{etiqueta}</span>
          </div>
          <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
            {items.map((it, i) => {
              const d = escalonar(i, items.length, duracion * 0.8, 8, 0);
              const si = pop(frame, fps, d, 200);
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, background: '#211e2a', borderRadius: 20, padding: '14px 18px', transform: `translateX(${(1 - si) * 700}px)`, opacity: si}}>
                  <Logo marca={it.marca} size={58} />
                  <span style={{flex: 1, fontSize: 31, fontWeight: 700}}>{it.texto}</span>
                  <span style={{color: theme.color.ok, fontSize: 36}}>✓</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 30, top: 1010}}><Robot size={160} pose="saluda" emocion="feliz" mirarX={-1} /></div>
    </Lienzo>
  );
};

// ---------- FUSIÓN: tres empleados (recepcionista, community manager, vendedor) se funden en Claude + Kit ----------
const Persona: React.FC<{color: string; rol: string; icono: string}> = ({color, rol, icono}) => (
  <div style={{width: 250, textAlign: 'center'}}>
    <svg width="200" height="240" viewBox="0 0 100 120" style={{display: 'block', margin: '0 auto'}}>
      <circle cx="50" cy="32" r="22" fill="#f1c79b" />
      <path d="M 28 28 Q 50 2 72 28 Q 70 14 50 10 Q 30 14 28 28 Z" fill="#3b2b1d" />
      <circle cx="42" cy="34" r="3" fill="#222" />
      <circle cx="58" cy="34" r="3" fill="#222" />
      <path d="M 43 43 Q 50 48 57 43" stroke="#222" strokeWidth={2.5} fill="none" />
      <path d="M 12 120 Q 14 66 50 62 Q 86 66 88 120 Z" fill={color} />
      <text x="50" y="100" textAnchor="middle" fontSize="22">{icono}</text>
    </svg>
    <div style={{fontWeight: 800, fontSize: 30, marginTop: 6}}>{rol}</div>
  </div>
);

export const Fusion: React.FC<Base & {roles?: {rol: string; icono: string; color: string}[]; resultado: string}> = ({roles = [{rol: 'Recepcionista', icono: '📞', color: '#5B8CFF'}, {rol: 'Community manager', icono: '📱', color: '#C86BFA'}, {rol: 'Vendedor', icono: '💬', color: '#2ED47A'}], resultado, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const junta = entre(frame, duracion * 0.3, duracion * 0.55);
  const boom = Math.round(duracion * 0.55);
  const aparece = pop(frame, fps, boom, 160);
  const giro = frame * 6 * junta;
  return (
    <Lienzo>
      {roles.map((r, i) => {
        const x0 = [70, 415, 760][i];
        const x = x0 + (415 - x0) * junta;
        const y = 330 + junta * 200;
        return (
          <div key={r.rol} style={{position: 'absolute', left: x, top: y, transform: `scale(${1 - junta * 0.7}) rotate(${giro + i * 120}deg)`, opacity: frame < boom ? 1 : 0}}>
            <Persona {...r} />
          </div>
        );
      })}
      {frame < boom && junta > 0.1 && <div style={{position: 'absolute', left: 540 - 200 * junta, top: 680 - 200 * junta, width: 400 * junta, height: 400 * junta, borderRadius: '50%', background: `radial-gradient(circle, white, ${acento}00 70%)`, opacity: junta}} />}
      <Explosion x={540} y={680} alFrame={boom} color={theme.color.acento2} cantidad={90} radio={900} semilla="fus" />
      <Onda x={540} y={680} alFrame={boom} color={acento} max={1000} />
      {frame >= boom && (
        <>
          <div style={{position: 'absolute', left: 150, top: 380, transform: `scale(${aparece})`}}><Robot size={300} pose="brazos-abiertos" emocion="feliz" /></div>
          <div style={{position: 'absolute', left: 480, top: 470, transform: `scale(${aparece * 0.85}) rotate(6deg)`, transformOrigin: '0 0'}}><CajaKit abre={1} size={480} acento={acento} f={frame} /></div>
          <div style={{position: 'absolute', top: 920, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
            <KineticText texto={resultado} estilo="golpe" resaltar={['CLAUDE', 'KIT']} acento={acento} tamano={70} inicio={boom + 4} ritmo={2} />
          </div>
        </>
      )}
      <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', ...mono, fontSize: 36, letterSpacing: 4, color: theme.color.textoSuave, opacity: frame < boom ? 1 : 0}}>3 SUELDOS…</div>
    </Lienzo>
  );
};
