import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {entre} from '../lib/anim';
import {theme} from '../theme';
import {Logo} from '../fx/Logo';
import type {Base} from '../scenes/basicas';

// Estilo PRO (serie creadores): motion design con profundidad.
// Fondo de manchas de luz que respiran, rayos volumétricos, piso en perspectiva, partículas con desenfoque por distancia,
// grano de película y viñeta. Paneles de vidrio con borde degradé y brillo interior, cámara 3D, tipografía cinética
// con máscara. Nada de contornos gruesos ni dibujo plano.

const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// ---------- fondo cinematográfico ----------
export const FondoPro: React.FC<{f: number; tono?: string; piso?: boolean}> = ({f, tono = NARANJA, piso = true}) => (
  <AbsoluteFill style={{background: '#05040a', overflow: 'hidden'}}>
    {/* manchas de luz */}
    {[
      {c: tono, x: 250, y: 500, r: 900, v: 0},
      {c: VIOLETA, x: 850, y: 1100, r: 1000, v: 2},
      {c: CIAN, x: 200, y: 1600, r: 700, v: 4},
    ].map((b, k) => (
      <div key={k} style={{position: 'absolute', left: b.x + Math.sin(f / 60 + b.v) * 120 - b.r / 2, top: b.y + Math.cos(f / 70 + b.v) * 100 - b.r / 2, width: b.r, height: b.r, borderRadius: '50%', background: `radial-gradient(circle, ${b.c}55 0%, ${b.c}18 35%, transparent 70%)`, filter: 'blur(40px)'}} />
    ))}
    {/* rayos volumétricos desde arriba */}
    <div style={{position: 'absolute', left: -540, top: -400, width: 2160, height: 2000, background: `conic-gradient(from ${180 + Math.sin(f / 50) * 8}deg at 50% 0%, transparent 0deg, ${tono}22 6deg, transparent 12deg, transparent 20deg, #ffffff14 24deg, transparent 30deg, ${VIOLETA}1c 38deg, transparent 46deg, transparent 314deg, #ffffff10 322deg, transparent 330deg, ${tono}1a 340deg, transparent 350deg)`, mixBlendMode: 'screen', filter: 'blur(6px)'}} />
    {/* piso en perspectiva que avanza */}
    {piso && (
      <div style={{position: 'absolute', left: -600, right: -600, top: 1180, height: 1400, transform: 'perspective(700px) rotateX(72deg)', transformOrigin: '50% 0', backgroundImage: `linear-gradient(${tono}55 2px, transparent 2px), linear-gradient(90deg, ${tono}55 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `0 ${(f * 6) % 120}px`, maskImage: 'linear-gradient(180deg, transparent, black 30%, black 60%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 25%, black 55%, transparent 90%)', opacity: 0.5}} />
    )}
    {/* partículas con profundidad */}
    {Array.from({length: 70}, (_, k) => {
      const z = random(`z${k}`);
      const x = (random(`x${k}`) * 1200 + f * (0.3 + z * 1.2)) % 1200 - 60;
      const y = (random(`y${k}`) * 2000 - f * (0.4 + z)) % 2000;
      const s = 2 + z * 7;
      return <div key={k} style={{position: 'absolute', left: x, top: y < 0 ? y + 2000 : y, width: s, height: s, borderRadius: '50%', background: k % 4 ? '#ffffff' : tono, opacity: 0.15 + z * 0.5, filter: `blur(${(1 - z) * 3 + (z > 0.85 ? 2 : 0)}px)`, boxShadow: z > 0.7 ? `0 0 ${s * 3}px ${tono}` : 'none'}} />;
    })}
    {/* viñeta */}
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, #000000d0 100%)'}} />
  </AbsoluteFill>
);

// grano de película (encima de todo)
export const Grano: React.FC<{f: number}> = ({f}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id={`g${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /></filter>
    <rect width="1080" height="1920" filter={`url(#g${f % 6})`} />
  </svg>
);

// panel de vidrio
export const vidrio = (acento = NARANJA): React.CSSProperties => ({
  background: 'linear-gradient(140deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.08))',
  border: '1.5px solid rgba(255,255,255,0.22)',
  borderRadius: 36,
  backdropFilter: 'blur(22px) saturate(1.4)',
  WebkitBackdropFilter: 'blur(22px) saturate(1.4)',
  boxShadow: `0 40px 90px rgba(0,0,0,0.65), 0 0 60px ${acento}22, inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -20px 40px rgba(0,0,0,0.25)`,
});

// barrido de luz que cruza un elemento
const Barrido: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 'inherit', overflow: 'hidden', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: -200, bottom: -200, width: 160, left: interpolate(t, [0, 1], [-300, 1300]), transform: 'rotate(20deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', filter: 'blur(4px)'}} />
  </div>
);

// orbe de Claude: esfera con luz, anillos en 3D
export const OrbeClaude: React.FC<{f: number; size?: number}> = ({f, size = 320}) => (
  <div style={{position: 'relative', width: size, height: size, transformStyle: 'preserve-3d'}}>
    <div style={{position: 'absolute', inset: -size * 0.6, borderRadius: '50%', background: `radial-gradient(circle, ${NARANJA}66, transparent 60%)`, filter: 'blur(20px)', opacity: 0.8 + Math.sin(f / 8) * 0.2}} />
    {[0, 1, 2].map((k) => (
      <div key={k} style={{position: 'absolute', inset: -size * (0.25 + k * 0.14), borderRadius: '50%', border: `2px solid ${[NARANJA, VIOLETA, CIAN][k]}aa`, transform: `rotateX(${68 + k * 6}deg) rotateZ(${f * (1.4 - k * 0.4) + k * 60}deg)`, boxShadow: `0 0 18px ${[NARANJA, VIOLETA, CIAN][k]}88`}}>
        <div style={{position: 'absolute', left: '50%', top: -7, width: 14, height: 14, borderRadius: '50%', background: 'white', boxShadow: `0 0 16px ${[NARANJA, VIOLETA, CIAN][k]}`}} />
      </div>
    ))}
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, #fff2e8 0%, #ffb48a 14%, #ff7a3d 38%, #b8360f 72%, #3a0d02 100%)', boxShadow: `inset -20px -30px 60px rgba(0,0,0,0.55), inset 10px 14px 30px rgba(255,255,255,0.25), 0 30px 80px ${NARANJA}66`}} />
    <div style={{position: 'absolute', left: '22%', top: '14%', width: '30%', height: '18%', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.8), transparent 70%)', filter: 'blur(4px)'}} />
    <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', transform: `rotate(${f * 1.2}deg)`, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.4))'}}><Logo marca="claude" size={size * 0.42} ficha={false} color="#fff6ee" /></div>
  </div>
);

// tipografía cinética: palabras que suben desde una máscara, con relleno degradé
export const Cinetica: React.FC<{texto: string; f: number; desde?: number; tam?: number; resaltar?: string[]; acento?: string; ancho?: number}> = ({texto, f, desde = 0, tam = 96, resaltar = [], acento = NARANJA, ancho = 960}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${tam * 0.28}px`, width: ancho, fontFamily: theme.fuente, fontWeight: 900, fontSize: tam, lineHeight: 1.02, letterSpacing: -tam * 0.03}}>
    {texto.split(' ').map((w, i) => {
      const t = t01(f, desde + i * 3, desde + i * 3 + 14);
      const hi = resaltar.includes(w);
      return (
        <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: tam * 0.08}}>
          <span style={{display: 'inline-block', transform: `translateY(${(1 - t) * 110}%) rotate(${(1 - t) * 8}deg)`, backgroundImage: hi ? `linear-gradient(180deg, #ffe0c8, ${acento} 60%, #c2410c)` : 'linear-gradient(180deg, #ffffff, #c9c2d8)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: hi ? `drop-shadow(0 0 24px ${acento}aa)` : 'drop-shadow(0 6px 20px rgba(0,0,0,0.6))'}}>{w}</span>
        </span>
      );
    })}
  </div>
);

// miniatura de video (tarjeta del túnel)
const Miniatura: React.FC<{k: number; f: number}> = ({k, f}) => {
  const c = [NARANJA, VIOLETA, CIAN, '#ff3d7f'][k % 4];
  return (
    <div style={{...vidrio(c), width: 360, height: 640, borderRadius: 40, overflow: 'hidden', position: 'relative'}}>
      <div style={{position: 'absolute', inset: 10, borderRadius: 32, background: `linear-gradient(${160 + k * 20}deg, ${c}cc, #120a24 70%)`}} />
      <div style={{position: 'absolute', left: 30, right: 30, top: 380, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.85)'}} />
      <div style={{position: 'absolute', left: 30, width: 200, top: 420, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.5)'}} />
      <div style={{position: 'absolute', left: 130, top: 200, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.6)', display: 'grid', placeItems: 'center', fontSize: 40, color: 'white'}}>▶</div>
      <div style={{position: 'absolute', left: 20, right: 20, bottom: 26, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.25)'}}><div style={{width: `${((f * 0.8 + k * 30) % 100)}%`, height: 6, borderRadius: 3, background: 'white'}} /></div>
    </div>
  );
};

// ---------- 1. GOLPE: vuelo por un túnel de videos hacia el orbe ----------
export const ProHook: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = [], acento}) => {
  const f = useCurrentFrame();
  const llegada = t01(f, 0, 50);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white'}}>
      <FondoPro f={f} tono={acento} />
      <AbsoluteFill style={{perspective: 1100, perspectiveOrigin: '50% 40%'}}>
        <div style={{position: 'absolute', left: 540, top: 760, transformStyle: 'preserve-3d', transform: `rotateZ(${Math.sin(f / 40) * 3}deg)`}}>
          {Array.from({length: 16}, (_, k) => {
            const z = ((k * 420 + f * 38) % (16 * 420)) - 16 * 420 + 900;
            const lado = k % 2 ? 1 : -1;
            const x = lado * (330 + (k % 3) * 40);
            const y = ((k * 137) % 3 - 1) * 260;
            const lejos = Math.max(0, Math.min(1, -z / 5000));
            return (
              <div key={k} style={{position: 'absolute', left: -180, top: -320, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${-lado * 28}deg)`, opacity: z > 700 ? Math.max(0, 1 - (z - 700) / 200) : 1 - lejos * 0.8, filter: `blur(${lejos * 6 + (z > 400 ? (z - 400) / 60 : 0)}px)`}}>
                <Miniatura k={k} f={f} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 540 - 160, top: 600 - 160, transform: `scale(${0.3 + llegada * 0.7})`, opacity: llegada}}><OrbeClaude f={f} size={320} /></div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 230, display: 'flex', justifyContent: 'center'}}><Cinetica texto={titulo} f={f} desde={4} tam={104} resaltar={resaltar} acento={acento} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', opacity: t01(f, 30, 44)}}>
        <div style={{...vidrio(acento), borderRadius: 999, padding: '14px 34px', ...mono, fontSize: 32, letterSpacing: 2, color: '#ffd9c4'}}>SIN EDITOR · SIN AFTER EFFECTS · CON CÓDIGO</div>
      </div>
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// ---------- 2. LA TERMINAL Y LAS CAPAS QUE SE ARMAN ----------
const CAPAS = [
  {n: 'GUION', d: 'hook · desarrollo · CTA', c: NARANJA, i: '✍️'},
  {n: 'VOZ', d: 'locución con timing', c: VIOLETA, i: '🎙️'},
  {n: 'ANIMACIÓN', d: 'escenas en Remotion', c: CIAN, i: '✨'},
  {n: 'SUBTÍTULOS', d: 'palabra por palabra', c: '#ff3d7f', i: '💬'},
];
export const ProCapas: React.FC<Base & {comando: string}> = ({comando, acento, duracion}) => {
  const f = useCurrentFrame();
  const ch = Array.from(comando);
  const tipeo = t01(f, 4, 26);
  const abre = t01(f, Math.round(duracion * 0.3), Math.round(duracion * 0.55));
  const cam = interpolate(f, [0, duracion], [0, 1]);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white'}}>
      <FondoPro f={f} tono={acento} />
      {/* terminal 3D */}
      <AbsoluteFill style={{perspective: 1400}}>
        <div style={{position: 'absolute', left: 70, top: 220, width: 940, transform: `rotateX(${14 - abre * 10}deg) rotateY(${-16 + cam * 10}deg) translateZ(${-abre * 200}px)`, transformOrigin: '50% 0', opacity: 1 - abre * 0.35}}>
          <div style={{...vidrio(acento), padding: 0, overflow: 'hidden', position: 'relative'}}>
            <div style={{display: 'flex', gap: 12, padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.12)', alignItems: 'center'}}>
              {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: '50%', background: c, boxShadow: `0 0 10px ${c}`}} />)}
              <div style={{...mono, fontSize: 24, color: '#ffffff88', marginLeft: 14}}>claude — ~/videos</div>
            </div>
            <div style={{padding: '26px 30px', ...mono, fontSize: 34, lineHeight: 1.5}}>
              <div><span style={{color: acento}}>❯</span> {ch.slice(0, Math.floor(tipeo * ch.length)).join('')}<span style={{opacity: f % 16 < 8 ? 1 : 0, color: acento}}>▍</span></div>
              {CAPAS.map((c, k) => {
                const v = t01(f, 26 + k * 5, 32 + k * 5);
                return <div key={k} style={{opacity: v, transform: `translateX(${(1 - v) * -20}px)`, color: '#ffffffcc', fontSize: 28}}><span style={{color: '#28c840'}}>✓</span> {c.n.toLowerCase()} <span style={{color: '#ffffff55'}}>· {c.d}</span></div>;
              })}
            </div>
            <Barrido t={t01(f, 20, 50)} />
          </div>
        </div>
      </AbsoluteFill>
      {/* las capas en vista explotada isométrica */}
      <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: '50% 30%'}}>
        <div style={{position: 'absolute', left: 540, top: 900, transformStyle: 'preserve-3d', transform: `rotateX(58deg) rotateZ(${-38 + cam * 12}deg)`}}>
          {CAPAS.map((c, k) => {
            const sep = abre * (k * 120);
            const entra = t01(f, Math.round(duracion * 0.3) + k * 5, Math.round(duracion * 0.3) + k * 5 + 16);
            return (
              <div key={k} style={{position: 'absolute', left: -300, top: -200, width: 600, height: 400, transform: `translateZ(${sep - (1 - entra) * 400}px)`, opacity: entra, borderRadius: 34, background: `linear-gradient(140deg, ${c.c}55, rgba(20,14,40,0.85) 60%)`, border: `2px solid ${c.c}`, boxShadow: `0 0 50px ${c.c}66, inset 0 0 40px ${c.c}33`}}>
                <div style={{position: 'absolute', left: 30, top: 24, fontWeight: 900, fontSize: 52, letterSpacing: -1, textShadow: `0 0 20px ${c.c}`}}>{c.i} {c.n}</div>
                <div style={{position: 'absolute', left: 30, right: 30, bottom: 30, height: 120, display: 'flex', gap: 10, alignItems: 'flex-end'}}>
                  {Array.from({length: 18}, (_, j) => <div key={j} style={{flex: 1, borderRadius: 6, background: c.c, opacity: 0.7, height: 20 + Math.abs(Math.sin(f / 5 + j * 0.8 + k)) * 90}} />)}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// ---------- 3. EL TELÉFONO CON EL REEL LISTO + CTA ----------
export const ProTelefono: React.FC<Base & {palabra: string; texto: string}> = ({palabra, texto, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const giro = interpolate(f, [0, duracion], [-28, 14], {easing: Easing.inOut(Easing.cubic)});
  const cta = t01(f, Math.round(duracion * 0.45), Math.round(duracion * 0.6));
  const pal = Array.from(palabra);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white'}}>
      <FondoPro f={f} tono={acento} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 200, display: 'flex', justifyContent: 'center'}}><Cinetica texto={texto} f={f} desde={2} tam={84} resaltar={['revisás', 'subís.']} acento={acento} /></div>
      <AbsoluteFill style={{perspective: 1500}}>
        <div style={{position: 'absolute', left: 540 - 210, top: 420, width: 420, height: 860, transform: `rotateY(${giro}deg) rotateX(6deg) translateY(${Math.sin(f / 20) * 10}px)`, transformStyle: 'preserve-3d'}}>
          {/* canto metálico */}
          <div style={{position: 'absolute', inset: 0, borderRadius: 70, background: 'linear-gradient(120deg, #8a8a96, #2a2a33 30%, #c9c9d4 55%, #2a2a33 80%, #6a6a75)', boxShadow: `0 60px 120px rgba(0,0,0,0.8), 0 0 80px ${acento}44`}} />
          <div style={{position: 'absolute', inset: 12, borderRadius: 60, background: '#000', overflow: 'hidden'}}>
            {/* el reel adentro */}
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(170deg, ${acento}, #2a0e44 60%, #05040a)`}} />
            <div style={{position: 'absolute', left: 105, top: 170, transform: 'scale(0.6)', transformOrigin: '0 0'}}><OrbeClaude f={f} size={320} /></div>
            <div style={{position: 'absolute', left: 26, right: 26, top: 520, fontWeight: 900, fontSize: 40, lineHeight: 1.05, textShadow: '0 4px 20px rgba(0,0,0,0.6)'}}>Este video lo hizo Claude</div>
            <div style={{position: 'absolute', right: 18, top: 300, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center', fontSize: 40}}>{['♥', '💬', '↗'].map((s) => <div key={s} style={{filter: 'drop-shadow(0 2px 6px #000)'}}>{s}</div>)}</div>
            <div style={{position: 'absolute', left: 20, right: 20, bottom: 30, height: 6, borderRadius: 3, background: '#ffffff40'}}><div style={{width: `${(f * 1.2) % 100}%`, height: 6, borderRadius: 3, background: 'white'}} /></div>
            <div style={{position: 'absolute', left: 150, top: 18, width: 120, height: 34, borderRadius: 20, background: '#000'}} />
            {/* reflejo del vidrio */}
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${110 + giro}deg, transparent 35%, rgba(255,255,255,0.18) 45%, transparent 55%)`}} />
          </div>
        </div>
      </AbsoluteFill>
      {/* CTA: campo de comentario de vidrio */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 1060, opacity: cta, transform: `translateY(${(1 - cta) * 60}px) scale(${0.9 + cta * 0.1})`}}>
        <div style={{...vidrio(acento), borderRadius: 999, padding: '22px 34px', display: 'flex', alignItems: 'center', gap: 18, position: 'relative'}}>
          <div style={{...mono, fontSize: 30, color: '#ffffff88'}}>Comentá</div>
          <div style={{fontWeight: 900, fontSize: 56, letterSpacing: 2, color: acento, textShadow: `0 0 24px ${acento}`}}>{pal.slice(0, Math.floor(t01(f, Math.round(duracion * 0.55), Math.round(duracion * 0.72)) * pal.length)).join('')}<span style={{opacity: f % 14 < 7 ? 1 : 0}}>|</span></div>
          <div style={{marginLeft: 'auto', width: 74, height: 74, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ffd2b8, ${acento} 60%)`, display: 'grid', placeItems: 'center', fontSize: 34, boxShadow: `0 0 30px ${acento}`, transform: `scale(${1 + Math.max(0, Math.sin((f - 60) / 4)) * 0.08 * (f > 60 ? 1 : 0)})`}}>➤</div>
          <Barrido t={t01(f, Math.round(duracion * 0.7), Math.round(duracion * 0.95))} />
        </div>
      </div>
      <Grano f={f} />
      <div style={{display: 'none'}}>{fps}</div>
    </AbsoluteFill>
  );
};

export const _e = entre;
