import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import {Vidriera} from './vidriera';
import {CalendarioMes, Grafico, Planilla} from './maquina';
import type {Base} from '../scenes/basicas';

// Video diálogo "Claude, ¿por qué tengo 40 pedidos?": Marta pregunta, Claudio responde y cada respuesta trae su prueba.
// Los flujos del Kit se muestran como agentes de Claude trabajando como personas, exagerados y en 3D.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;

// ---------- Marta, la panadera ----------
type Gesto = 'sorpresa' | 'duda' | 'feliz';
export const Marta: React.FC<{gesto?: Gesto; habla?: boolean; f: number; size?: number}> = ({gesto = 'duda', habla = false, f, size = 220}) => {
  const boca = habla ? 4 + Math.abs(Math.sin(f / 2.2)) * 10 : 3;
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${Math.sin(f / 12) * 2})`}>
        <path d="M 34 220 Q 36 150 100 144 Q 164 150 166 220 Z" fill="#e86b6b" />
        <path d="M 68 220 L 72 158 L 128 158 L 132 220 Z" fill="#f4f1e8" />
        {/* pelo atrás */}
        <path d="M 46 96 Q 40 150 64 156 L 136 156 Q 160 150 154 96 Z" fill="#6b3a1f" />
        <circle cx="100" cy="92" r="50" fill="#f6cfa6" stroke="#b5865a" strokeWidth={3} />
        {/* gorro de panadera */}
        <path d="M 52 66 Q 40 22 74 26 Q 84 0 112 12 Q 140 2 148 30 Q 168 36 150 66 Z" fill="white" stroke="#c9c2b0" strokeWidth={3} />
        <rect x="52" y="58" width="96" height="16" rx="6" fill="#f4f1e8" stroke="#c9c2b0" strokeWidth={3} />
        {/* flequillo */}
        <path d="M 54 80 Q 70 66 92 76 Q 110 64 146 80 L 146 72 L 54 72 Z" fill="#6b3a1f" />
        {gesto === 'sorpresa' ? (
          <>
            <circle cx="80" cy="96" r="11" fill="white" stroke="#333" strokeWidth={2} />
            <circle cx="120" cy="96" r="11" fill="white" stroke="#333" strokeWidth={2} />
            <circle cx="80" cy="96" r="4" fill="#111" />
            <circle cx="120" cy="96" r="4" fill="#111" />
            <path d="M 68 80 Q 80 72 92 80 M 108 80 Q 120 72 132 80" stroke="#6b3a1f" strokeWidth={4} fill="none" />
          </>
        ) : gesto === 'feliz' ? (
          <path d="M 70 98 Q 80 88 90 98 M 110 98 Q 120 88 130 98" stroke="#111" strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="80" cy="98" r="6" fill="#111" />
            <circle cx="120" cy="98" r="6" fill="#111" />
            <path d="M 68 84 L 92 88 M 108 82 Q 120 76 132 84" stroke="#6b3a1f" strokeWidth={4} fill="none" />
          </>
        )}
        <ellipse cx="66" cy="114" rx="9" ry="5" fill="#ff8a8a" opacity={0.5} />
        <ellipse cx="134" cy="114" rx="9" ry="5" fill="#ff8a8a" opacity={0.5} />
        <ellipse cx="100" cy="124" rx={gesto === 'sorpresa' ? 9 : 12} ry={gesto === 'sorpresa' ? boca + 4 : boca} fill="#7a2a2a" />
        {/* harina en la mejilla */}
        <circle cx="128" cy="120" r="5" fill="white" opacity={0.7} />
      </g>
    </svg>
  );
};

// ---------- Tira de diálogo: quién habla en cada momento (por peso de texto) ----------
type Turno = [quien: 'marta' | 'claudio', peso: number];
const quienHabla = (turnos: Turno[], frame: number, dur: number) => {
  const total = turnos.reduce((a, t) => a + t[1], 0);
  let acc = 0;
  for (const t of turnos) {
    acc += t[1];
    if (frame / dur <= acc / total) return t[0];
  }
  return turnos[turnos.length - 1][0];
};

const Charla: React.FC<{turnos: Turno[]; gesto?: Gesto; dur: number}> = ({turnos, gesto, dur}) => {
  const frame = useCurrentFrame();
  const habla = quienHabla(turnos, frame, dur);
  const m = habla === 'marta';
  return (
    <>
      <div style={{position: 'absolute', left: 30, top: 1010, transform: `scale(${m ? 1 : 0.8})`, transformOrigin: '0% 100%', opacity: m ? 1 : 0.55, filter: m ? `drop-shadow(0 0 20px #e86b6b)` : 'none'}}>
        <Marta gesto={gesto} habla={m} f={frame} size={210} />
        <div style={{...mono, fontSize: 24, fontWeight: 800, textAlign: 'center', marginTop: -6, color: '#ffb0b0'}}>MARTA</div>
      </div>
      <div style={{position: 'absolute', right: 30, top: 990, transform: `scale(${!m ? 1 : 0.8})`, transformOrigin: '100% 100%', opacity: !m ? 1 : 0.55, filter: !m ? `drop-shadow(0 0 20px ${theme.color.acento})` : 'none'}}>
        <Robot size={190} pose={!m ? 'senala' : 'flota'} emocion={!m ? 'feliz' : 'normal'} mirarX={-1} />
        <div style={{...mono, fontSize: 24, fontWeight: 800, textAlign: 'center', marginTop: -10, color: theme.color.acento}}>CLAUDIO</div>
      </div>
    </>
  );
};

const Etiqueta: React.FC<{texto: string; color: string}> = ({texto, color}) => (
  <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center'}}>
    <span style={{...mono, fontWeight: 800, fontSize: 30, color: '#140d08', background: color, borderRadius: 12, padding: '6px 18px'}}>{texto}</span>
  </div>
);

// ---------- 1. GOLPE: el celular explota de pedidos ----------
export const Avalancha: React.FC<Base & {turnos: Turno[]; total: number; hora: string}> = ({turnos, total, hora, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = Math.round(interpolate(frame, [4, duracion * 0.75], [0, total], {...clamp, easing: (t) => t * t}));
  const vibra = (random(`v${frame}`) - 0.5) * (6 + n * 0.5);
  return (
    <Lienzo>
      {/* cascada 3D de mensajes saliendo del celu */}
      <div style={{position: 'absolute', inset: 0, perspective: 900}}>
        {Array.from({length: 26}, (_, k) => {
          const t = ((frame - k * 3) % 40) / 40;
          if (frame < k * 3 || n < 3) return null;
          const lado = random(`l${k}`) - 0.5;
          return (
            <div key={k} style={{position: 'absolute', left: 470 + lado * 700 * t, top: 560 - t * 260 + t * t * 700, transform: `translateZ(${t * 500}px) rotate(${lado * 60 * t}deg)`, opacity: 1 - t, display: 'flex', alignItems: 'center', gap: 8, background: '#1f3a2c', border: '2px solid #25D366', borderRadius: 16, padding: '6px 12px', fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap'}}>
              <Logo marca="whatsapp" size={30} /> {['¿Tenés medialunas?', '¿Hay 2x1 hoy?', 'Quiero 2 docenas', '¿Abren 7:30?', '¿Me guardás?'][k % 5]}
            </div>
          );
        })}
      </div>
      {/* celular */}
      <div style={{position: 'absolute', left: 340, top: 300, width: 400, height: 660, borderRadius: 54, background: '#0d0c12', border: '8px solid #2a2833', transform: `translateX(${vibra}px) rotate(${vibra * 0.3}deg)`, boxShadow: `0 0 ${n * 3}px ${theme.color.ok}88`}}>
        <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontWeight: 800, fontSize: 92}}>{hora}</div>
        <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', fontSize: 28, color: theme.color.textoSuave}}>miércoles</div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 280, display: 'flex', alignItems: 'center', gap: 16, background: '#ffffff18', borderRadius: 24, padding: 16}}>
          <Logo marca="whatsapp" size={64} />
          <div style={{fontSize: 26, fontWeight: 700}}>{n} mensajes nuevos</div>
        </div>
        {/* globo contador */}
        <div style={{position: 'absolute', right: -40, top: -40, width: 150, height: 150, borderRadius: 75, background: theme.color.error, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 70, transform: `scale(${1 + n / 60 + Math.sin(frame) * 0.04})`, boxShadow: `0 0 40px ${theme.color.error}`}}>{n}</div>
      </div>
      {n >= total && <Onda x={540} y={630} alFrame={Math.round(duracion * 0.75)} color={theme.color.ok} max={900} />}
      <Charla turnos={turnos} gesto="sorpresa" dur={duracion} />
    </Lienzo>
  );
};

// ---------- 2. CAMPAÑA: el agente cartero recorre una ruta 3D y prende 86 casas ----------
export const Cartero: React.FC<Base & {turnos: Turno[]; promo: string; contactos: number}> = ({turnos, promo, contactos, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const avance = entre(frame, 8, duracion * 0.85, 0, 1);
  const prendidas = Math.round(avance * contactos);
  const casas = 24;
  return (
    <Lienzo>
      <Etiqueta texto="KIT · CAMPAÑAS" color={theme.color.ok} />
      {/* ruta en perspectiva */}
      <div style={{position: 'absolute', left: -200, right: -200, top: 330, height: 640, perspective: 700}}>
        <div style={{position: 'absolute', inset: 0, transform: 'rotateX(62deg)', transformOrigin: '50% 100%', background: 'linear-gradient(180deg, #1a1c26, #2a2e3d)', borderRadius: 20}}>
          <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 14, marginLeft: -7, backgroundImage: 'repeating-linear-gradient(180deg, #FFC857 0 40px, transparent 40px 80px)', backgroundPositionY: frame * 12}} />
          {Array.from({length: casas}, (_, k) => {
            const lado = k % 2 ? 1 : -1;
            const fila = Math.floor(k / 2);
            const on = k < (prendidas / contactos) * casas;
            return (
              <div key={k} style={{position: 'absolute', left: `calc(50% + ${lado * (180 + (fila % 2) * 60)}px - 50px)`, top: 40 + fila * 52, width: 100, height: 60, transform: 'rotateX(-62deg)', transformOrigin: '50% 100%'}}>
                <svg width="100" height="60" viewBox="0 0 50 30">
                  <path d="M 5 14 L 25 2 L 45 14 Z" fill={on ? '#e86b6b' : '#3a3e52'} />
                  <rect x="9" y="14" width="32" height="16" fill={on ? '#f4f1e8' : '#2a2d3a'} />
                  <rect x="22" y="18" width="7" height="8" fill={on ? '#FFC857' : '#151823'} />
                </svg>
                {on && <div style={{position: 'absolute', left: 30, top: -40, fontSize: 30}}>💬</div>}
              </div>
            );
          })}
        </div>
      </div>
      {/* agente cartero corriendo */}
      <div style={{position: 'absolute', left: 440, top: 640 + Math.abs(Math.sin(frame / 3)) * -20}}>
        <div style={{position: 'absolute', left: 120, top: 10, fontSize: 60, transform: `rotate(${Math.sin(frame / 3) * 20}deg)`}}>✉️</div>
        <Robot size={190} color={theme.color.ok} pose="trabaja" emocion="enfocado" />
      </div>
      {/* tarjeta del Kit */}
      <div style={{position: 'absolute', left: 120, right: 120, top: 330, transform: `scale(${pop(frame, fps, 2)})`, background: '#15131bee', border: `3px solid ${theme.color.ok}`, borderRadius: 24, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 900, fontSize: 40, color: theme.color.acento2}}>{promo}</div>
          <div style={{...mono, fontSize: 28, color: theme.color.ok}}>enviada a {prendidas}/{contactos} contactos</div>
        </div>
        <Logo marca="whatsapp" size={70} />
      </div>
      <Charla turnos={turnos} gesto="duda" dur={duracion} />
    </Lienzo>
  );
};

// ---------- 3. DIAGNÓSTICO: agente detective con lupa gigante sobre el pozo de la tarde ----------
export const Detective: React.FC<Base & {turnos: Turno[]; nota: string}> = ({turnos, nota, acento, duracion}) => {
  const frame = useCurrentFrame();
  const t = entre(frame, 4, duracion * 0.5);
  const lx = interpolate(frame, [0, duracion * 0.6], [200, 640], clamp);
  return (
    <Lienzo>
      <Etiqueta texto="KIT · DIAGNÓSTICO" color="#5B8CFF" />
      <div style={{position: 'absolute', left: 90, top: 340, transform: 'perspective(1200px) rotateX(10deg)'}}><Grafico nota={nota} t={t} f={frame} /></div>
      {/* lupa gigante */}
      <div style={{position: 'absolute', left: lx, top: 400 + Math.sin(frame / 8) * 15}}>
        <div style={{width: 230, height: 230, borderRadius: '50%', border: '16px solid #8a5a2c', background: 'radial-gradient(circle at 35% 35%, #ffffff40, #ffffff10)', boxShadow: '0 0 40px #ffffff30', backdropFilter: 'blur(0px)'}} />
        <div style={{position: 'absolute', left: 190, top: 190, width: 34, height: 130, borderRadius: 14, background: '#5a3a1a', transform: 'rotate(-45deg)', transformOrigin: '50% 0'}} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 780}}><Robot size={180} color="#5B8CFF" pose="senala" emocion="enfocado" mirarX={1} /></div>
      <Charla turnos={turnos} gesto="duda" dur={duracion} />
    </Lienzo>
  );
};

// ---------- 4. CONTENIDO: agente fotógrafo dispara flashes a la vidriera y cae el mes entero ----------
export const Fotografo: React.FC<Base & {turnos: Turno[]; cantidad: number}> = ({turnos, cantidad, acento, duracion}) => {
  const frame = useCurrentFrame();
  const flash = frame % 14 < 2 && frame < duracion * 0.4;
  const cal = Math.max(0, frame - Math.round(duracion * 0.35));
  return (
    <Lienzo>
      <Etiqueta texto="KIT · CONTENIDO" color="#C86BFA" />
      <div style={{position: 'absolute', left: 90, top: 330, transform: `perspective(1200px) rotateY(${interpolate(frame, [0, duracion * 0.35], [0, -50], clamp)}deg) scale(${interpolate(frame, [duracion * 0.3, duracion * 0.4], [0.62, 0.0], clamp)})`, transformOrigin: '0% 0%', borderRadius: 18, overflow: 'hidden'}}>
        <Vidriera ancho={900} rubro="panaderia" />
      </div>
      {frame < duracion * 0.4 && (
        <div style={{position: 'absolute', left: 720, top: 520}}>
          <Robot size={190} color="#C86BFA" pose="trabaja" emocion="enfocado" mirarX={-1} />
          <div style={{position: 'absolute', left: -40, top: 60, fontSize: 70}}>📷</div>
        </div>
      )}
      {flash && <AbsoluteFill style={{background: 'white', opacity: 0.55}} />}
      {frame >= duracion * 0.35 && <div style={{position: 'absolute', left: 110, top: 400}}><CalendarioMes cantidad={cantidad} f={cal} dur={duracion * 0.7} /></div>}
      <Charla turnos={turnos} gesto="duda" dur={duracion} />
    </Lienzo>
  );
};

// ---------- 5. LO MÁS LOCO: una montaña de 200 medialunas, el pedido y el sello de Marta ----------
const Medialuna: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 100 60">
    <path d="M 6 50 Q 50 -14 94 50 Q 76 34 50 32 Q 24 34 6 50 Z" fill="#e0a050" stroke="#8a5420" strokeWidth={4} />
    <path d="M 30 26 L 36 38 M 50 18 L 50 32 M 70 26 L 64 38" stroke="#8a5420" strokeWidth={3} />
  </svg>
);
export const Montania: React.FC<Base & {turnos: Turno[]; cantidad: number; pedido: string; precio: string; sello: string}> = ({turnos, cantidad, pedido, precio, sello, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = Math.round(entre(frame, 2, duracion * 0.45, 0, cantidad));
  const selloEn = Math.round(duracion * 0.7);
  const s = pop(frame, fps, selloEn, 260);
  return (
    <Lienzo>
      <Etiqueta texto="KIT · VENTAS" color={acento} />
      {/* montaña */}
      {Array.from({length: Math.min(n, 120)}, (_, k) => {
        const fila = Math.floor(Math.sqrt(k * 2));
        const x = 540 + (random(`mx${k}`) - 0.5) * (520 - fila * 30);
        const y = 980 - fila * 34 - random(`my${k}`) * 20;
        return <div key={k} style={{position: 'absolute', left: x - 45, top: y, transform: `rotate(${(random(`mr${k}`) - 0.5) * 60}deg)`}}><Medialuna size={90} /></div>;
      })}
      <div style={{position: 'absolute', left: 60, top: 320, ...mono, fontWeight: 900, fontSize: 110, color: theme.color.acento2, textShadow: '0 0 30px #FFC85788'}}>{n}</div>
      <div style={{position: 'absolute', left: 70, top: 450, fontWeight: 800, fontSize: 34, color: theme.color.textoSuave}}>medialunas</div>
      {/* pedido */}
      <div style={{position: 'absolute', left: 430, top: 320, width: 590, transform: `scale(${pop(frame, fps, 8, 200)})`, transformOrigin: '100% 0%', display: 'flex', gap: 14, alignItems: 'flex-start'}}>
        <Logo marca="whatsapp" size={70} />
        <div style={{background: '#1f3a2c', border: '3px solid #25D366', borderRadius: '24px 24px 24px 6px', padding: '14px 20px'}}>
          <div style={{fontSize: 30, fontWeight: 700}}>{pedido}</div>
          <div style={{...mono, fontSize: 30, fontWeight: 800, color: theme.color.ok, marginTop: 8, opacity: frame > duracion * 0.4 ? 1 : 0}}>→ {precio}</div>
        </div>
      </div>
      {frame >= selloEn - 1 && (
        <div style={{position: 'absolute', left: 150, right: 150, top: 620, transform: `scale(${3 - s * 2}) rotate(-10deg)`, opacity: Math.min(1, s * 2), border: `8px solid ${theme.color.ok}`, color: theme.color.ok, background: '#0a0a0fdd', borderRadius: 18, padding: '12px 10px', textAlign: 'center', fontWeight: 900, fontSize: 56}}>✓ {sello}</div>
      )}
      <Explosion x={540} y={700} alFrame={selloEn} color={theme.color.ok} cantidad={60} radio={600} semilla="sello" />
      <Charla turnos={turnos} gesto="sorpresa" dur={duracion} />
    </Lienzo>
  );
};

// ---------- 6. REMATE: la planilla y la barra roja del hojaldre ----------
export const Remate: React.FC<Base & {turnos: Turno[]; filas: {producto: string; valor: string; malo?: boolean}[]; sello: string}> = ({turnos, filas, sello, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Lienzo>
      <Etiqueta texto="KIT · VENTAS" color={acento} />
      <div style={{position: 'absolute', left: 90, top: 420, transform: 'perspective(1200px) rotateX(8deg)'}}><Planilla filas={filas} sello={sello} f={frame} fps={fps} dur={duracion} /></div>
      <Charla turnos={turnos} gesto="feliz" dur={duracion} />
    </Lienzo>
  );
};
