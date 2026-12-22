import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda} from '../fx/Particulas';
import {CajaKit} from './agenda';
import type {Base} from '../scenes/basicas';

// "Comerciante novato vs pro": carrera en pantalla dividida con fondos en capas (parallax).
// Arriba el novato en un mundo gris con nube de lluvia; abajo el pro en neón naranja con Claudio volando al lado.

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const LINEA = '#1a1020';
const W = 1000; // ancho de cada carril
const H = 490; // alto de cada carril

type Par = 'largada' | 'diagnostico' | 'oferta' | 'contenido' | 'whatsapp' | 'meta';
const ORDEN: Par[] = ['largada', 'diagnostico', 'oferta', 'contenido', 'whatsapp', 'meta'];

// ---------- Fondos ----------
const Ciudad: React.FC<{pro: boolean; desplaza: number}> = ({pro, desplaza}) => {
  const edificios = Array.from({length: 14}, (_, k) => ({x: k * 110, w: 80 + random(`w${k}`) * 50, h: 120 + random(`h${k}`) * 160}));
  const ancho = 14 * 110;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`cielo${pro}`} x1="0" x2="0" y1="0" y2="1">
          {pro ? (
            <>
              <stop offset="0" stopColor="#2a0f2e" />
              <stop offset="0.6" stopColor="#8a2f1c" />
              <stop offset="1" stopColor="#FF7A3D" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#3a3d45" />
              <stop offset="1" stopColor="#62656e" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#cielo${pro})`} />
      {pro && <circle cx={760} cy={250} r={90} fill="#FFC857" opacity={0.9} />}
      {/* edificios lejanos (parallax lento) */}
      {[0, 1].map((rep) =>
        edificios.map((e, k) => {
          const x = ((e.x - desplaza * 0.25 + rep * ancho) % (ancho * 2)) - 60;
          return (
            <g key={`${rep}${k}`}>
              <rect x={x} y={330 - e.h} width={e.w} height={e.h + 10} fill={pro ? '#2a1424' : '#4a4d56'} />
              {Array.from({length: Math.floor(e.h / 30)}, (_, r) =>
                [0, 1, 2].map((cIdx) => (
                  <rect key={`${r}${cIdx}`} x={x + 12 + cIdx * (e.w / 3.4)} y={340 - e.h + r * 30} width={12} height={14} fill={pro ? (random(`v${k}${r}${cIdx}`) > 0.35 ? '#FFC857' : '#3a1a2a') : random(`v${k}${r}${cIdx}`) > 0.8 ? '#8a8d92' : '#3a3d44'} opacity={pro ? 0.9 : 1} />
                )),
              )}
            </g>
          );
        }),
      )}
      {/* vereda y pista (parallax rápido) */}
      <rect y={330} width={W} height={H - 330} fill={pro ? '#24202e' : '#55585f'} />
      <rect y={330} width={W} height={10} fill={pro ? '#FF7A3D' : '#7a7d84'} />
      {Array.from({length: 12}, (_, k) => {
        const x = ((k * 120 - desplaza) % 1440 + 1440) % 1440 - 120;
        return <rect key={k} x={x} y={410} width={70} height={10} rx={5} fill={pro ? '#FFC857' : '#8d9097'} opacity={0.8} />;
      })}
      {pro &&
        Array.from({length: 10}, (_, k) => {
          const x = ((W - ((desplaza * 2.2 + k * 170) % (W + 300))) + W) % (W + 300) - 150;
          return <rect key={`s${k}`} x={x} y={60 + random(`sl${k}`) * 380} width={120} height={4} rx={2} fill="white" opacity={0.35} />;
        })}
    </svg>
  );
};

const NubeLluvia: React.FC<{f: number; x: number}> = ({f, x}) => (
  <svg width="260" height="300" style={{position: 'absolute', left: x, top: 20, overflow: 'visible'}}>
    {Array.from({length: 16}, (_, k) => {
      const y = ((f * 14 + k * 37) % 220) + 80;
      return <line key={k} x1={40 + (k * 13) % 180} x2={34 + (k * 13) % 180} y1={y} y2={y + 26} stroke="#9fc4e8" strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
    })}
    <path d="M 30 90 Q 10 90 14 66 Q 18 42 46 48 Q 56 14 96 22 Q 130 0 160 30 Q 200 22 208 56 Q 236 62 226 88 Q 222 100 200 98 L 40 98 Q 30 98 30 90 Z" fill="#5b5f6a" stroke={LINEA} strokeWidth={5} />
    <path d="M 50 60 Q 70 50 90 56" stroke="#7a7e8a" strokeWidth={6} fill="none" strokeLinecap="round" />
    {f % 50 < 3 && <path d="M 120 98 L 104 140 L 122 140 L 106 186" stroke="#FFE066" strokeWidth={7} fill="none" />}
  </svg>
);

// bola con cadena atada al pie del novato
const Grillete: React.FC<{f: number}> = ({f}) => (
  <svg width="260" height="120" style={{position: 'absolute', left: 30, top: 380, overflow: 'visible'}}>
    <path d={`M 190 40 Q 140 ${70 + Math.sin(f / 4) * 8} 80 60`} stroke="#9aa0a8" strokeWidth={8} fill="none" strokeDasharray="14 6" />
    <circle cx="56" cy="62" r={34} fill="#2a2a30" stroke={LINEA} strokeWidth={5} />
    <path d="M 40 48 Q 50 38 62 42" stroke="#5a5a62" strokeWidth={6} fill="none" strokeLinecap="round" />
    <text x="56" y="70" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="15" fill="#d9d4c6">LIBRETA</text>
  </svg>
);

const Llama: React.FC<{f: number; on: number}> = ({f, on}) =>
  on > 0 ? (
    <svg width="160" height="80" style={{position: 'absolute', left: 120, top: 400, overflow: 'visible', opacity: on}}>
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M 150 ${30 + k * 6} Q ${70 - Math.sin(f + k) * 20} ${10 + k * 10} ${0 - k * 20 - Math.abs(Math.sin(f * 1.3 + k)) * 30} ${34 + k * 4} Q ${70} ${56 - k * 4} 150 ${44 + k * 2} Z`} fill={['#FFC857', '#FF7A3D', '#e53935'][k]} opacity={0.9 - k * 0.2} />
      ))}
    </svg>
  ) : null;

// ---------- Objetos de cada par ----------
const Pregunta: React.FC<{f: number; k: number}> = ({f, k}) => {
  const t = ((f + k * 11) % 40) / 40;
  return (
    <div style={{position: 'absolute', left: 900 - t * 640, top: 120 + Math.sin(t * Math.PI) * -80 + k * 40, fontFamily: theme.fuente, fontWeight: 900, fontSize: 90 - k * 10, color: '#e8e4d8', WebkitTextStroke: `4px ${LINEA}`, transform: `rotate(${t * 360}deg)`}}>?</div>
  );
};

const TarjetaKit: React.FC<{titulo: string; texto: string; color: string; s: number}> = ({titulo, texto, color, s}) => (
  <div style={{width: 380, transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`, borderRadius: 24, background: '#15131b', border: `4px solid ${color}`, boxShadow: `0 0 40px ${color}88`, overflow: 'hidden'}}>
    <div style={{background: color, color: '#140d08', ...mono, fontWeight: 800, fontSize: 22, padding: '8px 16px'}}>KIT · {titulo}</div>
    <div style={{padding: '12px 16px', fontWeight: 800, fontSize: 30, lineHeight: 1.15, color: 'white'}}>{texto}</div>
  </div>
);

const Cartel: React.FC<{cae: number}> = ({cae}) => (
  <div style={{width: 230, height: 150, background: '#e8d6a8', border: `5px solid ${LINEA}`, borderRadius: 6, transform: `rotate(${-8 + cae * 30}deg)`, display: 'grid', placeItems: 'center', boxShadow: '6px 6px 0 #00000055'}}>
    <span style={{fontFamily: 'Inter', fontWeight: 900, fontStyle: 'italic', fontSize: 50, color: '#c0392b', transform: 'rotate(-6deg)'}}>OFERTA!!</span>
  </div>
);

const Burbuja: React.FC<{texto?: string; ancho?: number}> = ({texto = '', ancho = 150}) => (
  <div style={{width: ancho, minHeight: 46, background: '#1f3a2c', border: `3px solid #25D366`, borderRadius: '18px 18px 18px 4px', padding: '6px 10px', fontSize: 18, fontWeight: 700, color: 'white'}}>{texto}</div>
);

// ---------- Carril ----------
const Carril: React.FC<{pro: boolean; par: Par; f: number; dur: number; fps: number; top: number; detalle: Record<string, string>}> = ({pro, par, f, dur, fps, top, detalle}) => {
  const vel = pro ? (par === 'largada' && f < 20 ? 0 : 1.25) : par === 'largada' && f < 20 ? 0 : par === 'whatsapp' || par === 'meta' ? 0.15 : 0.55;
  const desplaza = f * 14 * vel + (pro ? 900 : 300);
  const corredorX = pro ? (par === 'meta' ? interpolate(f, [0, dur * 0.4], [240, 520], clamp) : 240) : 200;
  let pose: 'corre' | 'tropieza' | 'festeja' | 'escribe' | 'quieto' = vel > 0 ? 'corre' : 'quieto';
  let cara: 'feliz' | 'cansado' | 'confundido' | 'canchero' | 'asustado' = pro ? 'canchero' : 'cansado';
  if (!pro && par === 'diagnostico') { pose = 'tropieza'; cara = 'confundido'; }
  if (!pro && par === 'oferta' && f > dur * 0.35) { pose = 'tropieza'; cara = 'asustado'; }
  if (!pro && (par === 'whatsapp' || par === 'meta')) { pose = 'escribe'; cara = par === 'meta' ? 'cansado' : 'asustado'; }
  if (!pro && par === 'contenido') cara = 'confundido';
  if (pro && par === 'meta' && f > dur * 0.4) { pose = 'festeja'; cara = 'feliz'; }
  const boost = pro && par === 'diagnostico' ? entre(f, dur * 0.35, dur * 0.45) : pro && par !== 'largada' && par !== 'meta' ? 0.5 : 0;
  const s1 = pop(f, fps, 6, 180);
  return (
    <div style={{position: 'absolute', left: 40, top, width: W, height: H, borderRadius: 34, overflow: 'hidden', border: `5px solid ${pro ? '#FF7A3D' : '#6a6d76'}`, boxShadow: pro ? '0 0 40px #FF7A3D55' : 'none'}}>
      <Ciudad pro={pro} desplaza={desplaza} />
      {!pro && <NubeLluvia f={f} x={corredorX - 30} />}
      {!pro && <Grillete f={f} />}
      {pro && par !== 'meta' && (
        <div style={{position: 'absolute', left: corredorX + 215, top: 40 + Math.sin(f / 7) * 14}}><Robot size={125} pose="senala" emocion="feliz" mirarX={1} /></div>
      )}
      {pro && <Llama f={f} on={boost} />}

      {/* ===== objetos por par ===== */}
      {par === 'largada' && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 8}, (_, k) => <rect key={k} x={380 - (f >= 20 ? (f - 20) * 14 * vel : 0)} y={340 + k * 19} width={18} height={19} fill={k % 2 ? 'white' : LINEA} />)}
        </svg>
      )}
      {par === 'diagnostico' && !pro && [0, 1, 2, 3].map((k) => <Pregunta key={k} f={f} k={k} />)}
      {par === 'diagnostico' && pro && <div style={{position: 'absolute', left: 560, top: 60}}><TarjetaKit titulo="DIAGNÓSTICO" texto={detalle.diagnostico} color="#5B8CFF" s={s1} /></div>}
      {par === 'oferta' && !pro && (
        <div style={{position: 'absolute', left: corredorX + 20, top: interpolate(f, [0, dur * 0.35], [-200, 150], {...clamp, easing: (t) => t * t})}}><Cartel cae={entre(f, dur * 0.35, dur * 0.5)} /></div>
      )}
      {par === 'oferta' && !pro && f > dur * 0.35 && (
        <div style={{position: 'absolute', left: corredorX + 60, top: 60, fontSize: 50}}>{['💫', '⭐', '💫'][Math.floor(f / 5) % 3]}</div>
      )}
      {par === 'oferta' && pro && (
        <div style={{position: 'absolute', left: 560, top: 70, transform: `scale(${s1}) rotate(${-6 + Math.sin(f / 8) * 3}deg)`, background: 'linear-gradient(135deg, #FFC857, #FF7A3D)', border: `5px solid ${LINEA}`, borderRadius: 24, padding: '16px 24px', boxShadow: `0 0 ${30 + Math.sin(f / 4) * 15}px #FFC857`, color: '#2a1000'}}>
          <div style={{fontWeight: 900, fontSize: 46, lineHeight: 1}}>{detalle.oferta}</div>
          <div style={{fontWeight: 800, fontSize: 28, marginTop: 6}}>{detalle.ofertaHora}</div>
        </div>
      )}
      {par === 'contenido' && !pro && (
        <div style={{position: 'absolute', left: 560, top: 60, transform: `scale(${s1})`, display: 'flex', alignItems: 'center', gap: 20}}>
          <div style={{width: 130, height: 220, borderRadius: 22, background: '#15131b', border: `5px solid ${LINEA}`, padding: 10}}><div style={{width: '100%', height: '100%', borderRadius: 12, background: '#f4f4f4'}} /></div>
          <div style={{background: 'white', color: '#222', border: `4px solid ${LINEA}`, borderRadius: 30, padding: '12px 18px', fontWeight: 800, fontSize: 30}}>¿qué publico? 🤔</div>
        </div>
      )}
      {par === 'contenido' && pro && (
        <div style={{position: 'absolute', left: 540, top: 50, display: 'grid', gridTemplateColumns: 'repeat(6, 64px)', gap: 8}}>
          {Array.from({length: 30}, (_, k) => {
            const t = Math.min(1, Math.max(0, (f - 4 - k * 1.2) / 8));
            const col = ['#FF7A3D', '#FFC857', '#C86BFA', '#5B8CFF', '#2ED47A'][k % 5];
            return <div key={k} style={{height: 48, borderRadius: 8, background: `linear-gradient(135deg, ${col}, ${col}99)`, border: `2px solid ${LINEA}`, transform: `translate(${(1 - t) * -600}px, ${(1 - t) * 200}px) rotate(${(1 - t) * -90}deg)`, opacity: t > 0 ? 1 : 0}} />;
          })}
          <div style={{gridColumn: '1 / 7', ...mono, fontWeight: 800, fontSize: 26, color: '#FFC857', textAlign: 'center'}}>EL MES LISTO · 30 POSTS</div>
        </div>
      )}
      {par === 'whatsapp' && !pro && (
        <>
          {Array.from({length: Math.min(26, Math.floor(f / 2))}, (_, k) => (
            <div key={k} style={{position: 'absolute', left: 80 + random(`bx${k}`) * 380, top: 300 - Math.floor(k / 5) * 40 - random(`by${k}`) * 20, transform: `rotate(${(random(`br${k}`) - 0.5) * 50}deg)`}}><Burbuja texto={['¿precio?', '¿abren?', 'hola', '???', '¿hay?'][k % 5]} ancho={130} /></div>
          ))}
          <div style={{position: 'absolute', right: 40, top: 40, ...mono, fontWeight: 800, fontSize: 32, color: '#ff8a8a', background: '#000a', padding: '6px 14px', borderRadius: 12}}>23:58 · {Math.min(99, Math.floor(f / 2) + 12)} sin leer</div>
        </>
      )}
      {par === 'whatsapp' && pro && (
        <div style={{position: 'absolute', left: 520, top: 50, display: 'flex', flexDirection: 'column', gap: 10}}>
          {Array.from({length: 5}, (_, k) => {
            const s = pop(f, fps, 4 + k * 5, 200);
            return (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 10, transform: `translateX(${(1 - s) * 500}px)`}}>
                <Logo marca="whatsapp" size={40} />
                <Burbuja texto={['Respuesta lista ✓', 'Turno agendado ✓', 'Precio enviado ✓', 'Campaña enviada ✓', 'Pedido confirmado ✓'][k]} ancho={300} />
              </div>
            );
          })}
        </div>
      )}
      {par === 'meta' && pro && (
        <>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <rect x={700} y={60} width={14} height={300} fill="#ddd" stroke={LINEA} strokeWidth={4} />
            <rect x={960} y={60} width={14} height={300} fill="#ddd" stroke={LINEA} strokeWidth={4} />
            {Array.from({length: 2}, (_, r) => Array.from({length: 13}, (_, k) => <rect key={`${r}${k}`} x={714 + k * 19} y={60 + r * 19} width={19} height={19} fill={(k + r) % 2 ? 'white' : LINEA} />))}
          </svg>
          {f > dur * 0.4 && (
            <div style={{position: 'absolute', left: corredorX + 70, top: 20 + Math.sin(f / 5) * 8, transform: `scale(${pop(f, fps, Math.round(dur * 0.4), 200) * 0.36}) rotate(-6deg)`, transformOrigin: '0 0'}}><CajaKit abre={1} size={520} acento="#FF7A3D" f={f} /></div>
          )}
          {f > dur * 0.4 &&
            Array.from({length: 40}, (_, k) => {
              const t = ((f - dur * 0.4) * 0.02 + random(`cf${k}`)) % 1;
              return <div key={k} style={{position: 'absolute', left: random(`cx${k}`) * W, top: -20 + t * (H + 40), width: 14, height: 22, background: ['#FF7A3D', '#FFC857', '#2ED47A', '#5B8CFF', 'white'][k % 5], transform: `rotate(${f * 12 + k * 40}deg)`}} />;
            })}
        </>
      )}

      {/* corredor */}
      <div style={{position: 'absolute', left: corredorX, top: 90}}>
        <Comerciante tipo={pro ? 'pro' : 'novato'} pose={pose} cara={cara} velocidad={pro ? 1.3 : 0.7} size={330} objeto={pro ? 'celular' : 'libreta'} desfase={pro ? 7 : 0} />
      </div>
      {!pro && par === 'whatsapp' && (
        // pila de burbujas que lo tapa por delante
        <div style={{position: 'absolute', left: 110, top: 380 - Math.min(170, f * 3), width: 440, height: 420}}>
          {Array.from({length: 30}, (_, k) => (
            <div key={k} style={{position: 'absolute', left: (k % 3) * 140 + (Math.floor(k / 3) % 2) * 40 - 20, top: Math.floor(k / 3) * 38, transform: `rotate(${(random(`pb${k}`) - 0.5) * 24}deg)`}}>
              <Burbuja texto={['¿precio?', '¿abren?', 'hola??', '¿hay?', 'che', '¿envían?'][k % 6]} ancho={150} />
            </div>
          ))}
        </div>
      )}

      {/* rótulo del carril */}
      <div style={{position: 'absolute', left: 20, top: 18, ...mono, fontWeight: 900, fontSize: 34, color: pro ? '#140d08' : '#e8e4d8', background: pro ? '#FFC857' : '#3a3d45', border: `4px solid ${LINEA}`, borderRadius: 14, padding: '2px 16px'}}>{pro ? 'PRO + CLAUDE' : 'NOVATO'}</div>
    </div>
  );
};

export const Carrera: React.FC<Base & {par: Par; detalle?: Record<string, string>}> = ({par, detalle = {}, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const idx = ORDEN.indexOf(par);
  const vsS = par === 'largada' ? pop(frame, fps, 14, 260) : 1;
  const proPos = interpolate(frame, [0, duracion], [idx / 5, Math.min(1, (idx + 1) / 5)], clamp);
  const novPos = interpolate(frame, [0, duracion], [idx * 0.06, idx * 0.06 + 0.05], clamp);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Carril pro={false} par={par} f={frame} dur={duracion} fps={fps} top={230} detalle={detalle} />
      <Carril pro par={par} f={frame} dur={duracion} fps={fps} top={760} detalle={detalle} />
      {/* minimapa de la carrera */}
      <div style={{position: 'absolute', left: 200, right: 200, top: 736, height: 10, borderRadius: 5, background: '#2a2833'}}>
        <div style={{position: 'absolute', left: `${novPos * 100}%`, top: -9, width: 28, height: 28, borderRadius: 14, background: '#8c8f98', border: `4px solid ${LINEA}`}} />
        <div style={{position: 'absolute', left: `${proPos * 100}%`, top: -9, width: 28, height: 28, borderRadius: 14, background: '#FF7A3D', border: `4px solid ${LINEA}`, boxShadow: '0 0 16px #FF7A3D'}} />
        <div style={{position: 'absolute', right: -50, top: -14, fontSize: 30}}>🏁</div>
      </div>
      {/* VS */}
      <div style={{position: 'absolute', left: 540 - 70, top: 670, width: 140, height: 140, transform: `scale(${vsS * (par === 'largada' ? 1 : 0.6)}) rotate(-8deg)`, borderRadius: 70, background: 'linear-gradient(135deg, #FFC857, #FF7A3D)', border: `6px solid ${LINEA}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 64, color: '#140d08', boxShadow: '0 0 40px #FF7A3D'}}>VS</div>
      {par === 'largada' && (
        <>
          <Onda x={540} y={740} alFrame={14} color="#FFC857" max={900} />
          <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontWeight: 900, fontSize: 160, color: 'white', WebkitTextStroke: `8px ${LINEA}`, opacity: frame < 20 ? 1 : 0}}>{frame < 7 ? '3' : frame < 14 ? '2' : '1'}</div>
        </>
      )}
      {par === 'meta' && <Explosion x={760} y={900} alFrame={Math.round(duracion * 0.4)} color="#FFC857" cantidad={90} radio={900} semilla="meta" />}
    </AbsoluteFill>
  );
};

// ---------- CTA: compartir por WhatsApp + comentar PRO ----------
export const Compartir: React.FC<Base & {contacto: string; mensaje: string; palabra: string}> = ({contacto, mensaje, palabra, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const envio = 16;
  const escribe = Math.round(duracion * 0.45);
  const letras = Math.max(0, Math.min(palabra.length, Math.floor((frame - escribe) / 3)));
  const listo = letras >= palabra.length;
  const s = pop(frame, fps, 0, 160);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* chat */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 250, height: 600, borderRadius: 40, background: '#0b141a', border: `5px solid ${LINEA}`, overflow: 'hidden', transform: `scale(${s})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '18px 24px', background: '#1f2c33'}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: '#8c8f98', display: 'grid', placeItems: 'center', fontSize: 36}}>📓</div>
          <div>
            <div style={{fontWeight: 800, fontSize: 34}}>{contacto}</div>
            <div style={{fontSize: 22, color: '#8fa3ad'}}>en línea</div>
          </div>
        </div>
        <div style={{position: 'absolute', right: 24, top: 130, width: 520, transform: `translateY(${(1 - pop(frame, fps, envio, 200)) * 400}px)`, background: '#005c4b', borderRadius: '24px 24px 6px 24px', padding: 12}}>
          <div style={{height: 250, borderRadius: 16, overflow: 'hidden', position: 'relative', background: 'linear-gradient(180deg, #2a0f2e, #FF7A3D)'}}>
            <div style={{position: 'absolute', left: 150, top: 10}}><Comerciante tipo="pro" pose="corre" cara="canchero" size={230} objeto="celular" /></div>
            <div style={{position: 'absolute', left: 16, top: 12, ...mono, fontWeight: 900, fontSize: 22, background: '#FFC857', color: '#140d08', borderRadius: 8, padding: '2px 8px'}}>NOVATO vs PRO</div>
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 35, background: '#000a', display: 'grid', placeItems: 'center', fontSize: 34}}>▶</div>
          </div>
          <div style={{fontSize: 30, fontWeight: 700, marginTop: 10}}>{mensaje}</div>
          <div style={{textAlign: 'right', fontSize: 22, color: '#53bdeb'}}>✓✓</div>
        </div>
      </div>
      {/* comentario */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 920, display: 'flex', alignItems: 'center', gap: 20, background: '#1c1a24', border: `5px solid ${listo ? acento : '#3a3744'}`, borderRadius: 70, padding: '18px 18px 18px 40px', boxShadow: listo ? `0 0 60px ${acento}` : 'none', opacity: frame >= escribe - 6 ? 1 : 0}}>
        <div style={{flex: 1, fontSize: 76, fontWeight: 900, color: acento}}>{palabra.slice(0, letras)}{!listo && frame % 16 < 8 ? '|' : ''}</div>
        <div style={{width: 104, height: 104, borderRadius: 52, background: listo ? acento : '#3a3744', display: 'grid', placeItems: 'center'}}>
          <svg width="52" height="52" viewBox="0 0 24 24"><path d="M3 11.5L21 3l-8.5 18-2-7.5z" fill="white" /></svg>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1080, width: '100%', textAlign: 'center', fontSize: 44, fontWeight: 800, color: theme.color.textoSuave, opacity: listo ? 1 : 0}}>y te mando el Kit Negocio en Marcha</div>
      <Explosion x={900} y={980} alFrame={escribe + palabra.length * 3} color={acento} cantidad={70} radio={800} semilla="pro" />
    </AbsoluteFill>
  );
};
