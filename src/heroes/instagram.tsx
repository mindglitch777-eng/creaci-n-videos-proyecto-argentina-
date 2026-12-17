import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Grano, OrbeClaude} from './pro';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';

// "Claude acaba de matar a Instagram (como lo usabas)": formato outlier AR ~92x.
// Cada frase pasa literal. Zona de subtítulos libre: y 900–1080.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#34d6ff';
const ROSA = '#ff3d8b';
const IG = 'linear-gradient(45deg, #feda75, #fa7e1e 25%, #d62976 50%, #962fbf 75%, #4f5bd5)';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const rebote = Easing.out(Easing.back(2));
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const Fondo: React.FC<{f: number; tono?: string}> = ({f, tono = ROSA}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 28%, ${tono}38 0%, #0c0812 52%, #040307 100%)`}} />
    <AbsoluteFill style={{background: `repeating-linear-gradient(90deg, transparent 0 119px, #ffffff08 119px 120px), repeating-linear-gradient(0deg, transparent 0 119px, #ffffff08 119px 120px)`, transform: `perspective(900px) rotateX(62deg) translateY(${(f * 2) % 120}px)`, transformOrigin: '50% 100%', top: 1100}} />
  </>
);

// Logo de Instagram grande hecho con divs (para poder romperlo en pedazos).
const LogoIG: React.FC<{size: number; roto?: number}> = ({size, roto = 0}) => {
  const n = 6;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      {Array.from({length: n * n}, (_, k) => {
        const cx = k % n, cy = Math.floor(k / n);
        const a = random(`ig${k}`) * Math.PI * 2;
        const d = roto * (300 + random(`igd${k}`) * 600);
        return (
          <div key={k} style={{position: 'absolute', left: (cx * size) / n, top: (cy * size) / n, width: size / n + 1, height: size / n + 1, overflow: 'hidden', transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + d * d * 0.0015}px) rotate(${roto * (random(`igr${k}`) - 0.5) * 720}deg)`, opacity: 1 - roto * 0.8}}>
            <div style={{position: 'absolute', left: (-cx * size) / n, top: (-cy * size) / n, width: size, height: size, borderRadius: size * 0.26, background: IG}}>
              <div style={{position: 'absolute', inset: size * 0.17, borderRadius: size * 0.2, border: `${size * 0.07}px solid white`}} />
              <div style={{position: 'absolute', left: size * 0.33, top: size * 0.33, width: size * 0.34, height: size * 0.34, borderRadius: '50%', border: `${size * 0.07}px solid white`, boxSizing: 'border-box'}} />
              <div style={{position: 'absolute', left: size * 0.66, top: size * 0.24, width: size * 0.08, height: size * 0.08, borderRadius: '50%', background: 'white'}} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Sello: React.FC<{texto: string; t: number; color?: string; top: number; tam?: number}> = ({texto, t, color = '#ff3b4e', top, tam = 72}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: Math.min(1, t * 2), zIndex: 9}}>
    <div style={{border: `9px solid ${color}`, color, fontWeight: 900, fontSize: tam, padding: '6px 30px', borderRadius: 16, transform: `rotate(-9deg) scale(${2.3 - t * 1.3})`, background: '#000a', textAlign: 'center', lineHeight: 1.05}}>{texto}</div>
  </div>
);

const Chat: React.FC<{texto: string; n: number; top: number; yo?: boolean}> = ({texto, n, top, yo = true}) => (
  <div style={{position: 'absolute', top, left: yo ? 200 : 70, right: yo ? 70 : 200, display: 'flex', justifyContent: yo ? 'flex-end' : 'flex-start'}}>
    <div style={{maxWidth: 800, padding: '22px 30px', borderRadius: 34, background: yo ? 'linear-gradient(160deg, #3a3150, #241d33)' : '#f4efe9', color: yo ? 'white' : '#1b1b1b', fontSize: 44, fontWeight: 600, boxShadow: '0 20px 50px #000a'}}>
      {texto.slice(0, n)}
      {n < texto.length && <span style={{opacity: 0.6}}>|</span>}
    </div>
  </div>
);

type Modo = 'mata' | 'scroll' | 'rubro' | 'ideas' | 'guion' | 'tarde';

export const InstaHero: React.FC<Base & {modo: Modo}> = ({modo, duracion}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      {modo === 'mata' && <Mata f={f} />}
      {modo === 'scroll' && <Scroll f={f} />}
      {modo === 'rubro' && <Rubro f={f} />}
      {modo === 'ideas' && <Ideas f={f} />}
      {modo === 'guion' && <Guion f={f} />}
      {modo === 'tarde' && <Tarde f={f} />}
      {f > duracion - 5 && <AbsoluteFill style={{background: 'white', opacity: (f - (duracion - 5)) / 10}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// 1) El orbe de Claude dispara un rayo y el logo de Instagram estalla en pedazos.
const Mata: React.FC<{f: number}> = ({f}) => {
  const RAYO = 12, BOOM = 20;
  const rayo = t01(f, RAYO, BOOM);
  const roto = t01(f, BOOM, BOOM + 26, Easing.out(Easing.quad));
  const tiembla = f > BOOM ? Math.max(0, 1 - (f - BOOM) / 14) * 24 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${tiembla * Math.sin(f * 3)}px, ${tiembla * Math.cos(f * 2.2)}px)`}}>
      <Fondo f={f} tono={f > BOOM ? NARANJA : ROSA} />
      <div style={{position: 'absolute', left: 540 - 260, top: 360, transform: `scale(${1 + Math.sin(f / 4) * 0.02})`}}><LogoIG size={520} roto={roto} /></div>
      <div style={{position: 'absolute', left: 540 - 110, top: 1180 + (1 - t01(f, 0, 12, rebote)) * 500}}><OrbeClaude f={f} size={220} /></div>
      {f >= RAYO && f < BOOM + 10 && (
        <div style={{position: 'absolute', left: 540 - 22, top: 620 + (1 - rayo) * 560, width: 44, height: rayo * 560, borderRadius: 22, background: `linear-gradient(${NARANJA}, #fff, ${NARANJA})`, boxShadow: `0 0 60px ${NARANJA}, 0 0 140px ${NARANJA}`, opacity: f > BOOM ? 1 - (f - BOOM) / 10 : 1}} />
      )}
      {f >= BOOM && <AbsoluteFill style={{background: 'white', opacity: Math.max(0, 1 - (f - BOOM) / 6)}} />}
      <div style={{position: 'absolute', left: 40, right: 40, top: 80, textAlign: 'center', fontWeight: 900, fontSize: 86, lineHeight: 1.02, textShadow: '0 8px 30px #000', transform: `scale(${t01(f, BOOM, BOOM + 8, rebote)})`}}>
        <span style={{color: NARANJA}}>CLAUDE</span> ACABA DE MATAR A <span style={{background: IG, WebkitBackgroundClip: 'text', color: 'transparent'}}>INSTAGRAM</span>
      </div>
      {f > BOOM + 26 && <Sello texto="R.I.P. 3 HORAS POR DÍA" t={t01(f, BOOM + 26, BOOM + 34)} top={700} tam={64} />}
    </AbsoluteFill>
  );
};

// 2) Persona cansada scrolleando: feed infinito + reloj que suma horas.
const Scroll: React.FC<{f: number}> = ({f}) => {
  const horas = interpolate(f, [0, 110], [0, 3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const hh = Math.floor(horas), mm = Math.floor((horas - hh) * 60);
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={VIOLETA} />
      <div style={{position: 'absolute', left: 300, top: 110, width: 480, height: 760, borderRadius: 60, padding: 16, background: 'linear-gradient(140deg, #6b6f7a, #1d1f26 45%, #4a4d57)', boxShadow: '0 40px 90px #000'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 46, overflow: 'hidden', background: '#000', position: 'relative'}}>
          {Array.from({length: 14}, (_, k) => {
            const y = k * 300 - ((f * 22) % (300 * 7));
            return (
              <div key={k} style={{position: 'absolute', left: 14, right: 14, top: y, height: 280, borderRadius: 20, background: `linear-gradient(${120 + k * 40}deg, hsl(${k * 47},70%,45%), hsl(${k * 47 + 60},70%,25%))`, filter: 'blur(1.5px)'}}>
                <div style={{position: 'absolute', left: 14, top: 14, width: 44, height: 44, borderRadius: 22, background: '#fff5'}} />
                <div style={{position: 'absolute', left: 70, top: 26, width: 160, height: 16, borderRadius: 8, background: '#fff6'}} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 160, width: 240, textAlign: 'center', padding: 20, borderRadius: 30, background: '#140f1ee6', border: `3px solid ${ROSA}`, boxShadow: `0 0 40px ${ROSA}66`}}>
        <div style={{fontSize: 70}}>⏰</div>
        <div style={{...mono, fontSize: 64, fontWeight: 800, color: ROSA}}>{hh}:{String(mm).padStart(2, '0')}</div>
        <div style={{fontSize: 28, opacity: 0.8}}>horas hoy</div>
      </div>
      <div style={{position: 'absolute', left: 790, top: 520, fontSize: 52, fontWeight: 900, color: '#bbb', transform: `rotate(10deg)`, opacity: t01(f, 40, 50)}}>¿qué<br />publico?</div>
      <div style={{position: 'absolute', left: 540 - 430, top: 1120}}>
        <Persona f={f} size={860} expresion="cansado" luz={VIOLETA} pantalla={CIAN} ropa="#2b2f45" peinado="largo" pelo="#3a2418" piel="#d9a27e" id="ig1" />
      </div>
    </AbsoluteFill>
  );
};

// 3) Le escribe a Claude su rubro.
const Rubro: React.FC<{f: number}> = ({f}) => {
  const txt = 'Tengo una heladería en Mar del Plata';
  const n = Math.floor(interpolate(f, [6, 6 + txt.length * 1.2], [0, txt.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={NARANJA} />
      <div style={{position: 'absolute', left: 60, top: 110, display: 'flex', alignItems: 'center', gap: 20, opacity: t01(f, 0, 8)}}>
        <Logo marca="claude" size={90} />
        <div style={{fontSize: 46, fontWeight: 800}}>Claude</div>
      </div>
      <Chat texto={txt} n={n} top={300} />
      <div style={{position: 'absolute', left: 70, top: 520, display: 'flex', gap: 14, opacity: t01(f, 70, 80)}}>
        {[0, 1, 2].map((k) => <div key={k} style={{width: 26, height: 26, borderRadius: 13, background: NARANJA, transform: `translateY(${Math.sin(f / 4 + k) * 8}px)`}} />)}
      </div>
      {/* la heladería, literal */}
      <div style={{position: 'absolute', left: 540 - 300, top: 1180, width: 600, height: 520, transform: `scale(${t01(f, 20, 34, rebote)})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120, borderRadius: '30px 30px 0 0', background: 'repeating-linear-gradient(90deg, #ff9ec4 0 60px, #fff 60px 120px)'}} />
        <div style={{position: 'absolute', left: 30, right: 30, top: 120, bottom: 0, background: 'linear-gradient(#2a2036, #1a1424)', borderRadius: '0 0 20px 20px'}}>
          <div style={{textAlign: 'center', fontSize: 52, fontWeight: 900, marginTop: 24, color: '#ffd6e7'}}>HELADERÍA</div>
          <div style={{display: 'flex', justifyContent: 'center', gap: 30, marginTop: 40}}>
            {['#ffd6e7', '#7a4a2a', '#fff3b0', '#9effc0'].map((c, k) => (
              <div key={k} style={{width: 80, height: 170, position: 'relative'}}>
                <div style={{position: 'absolute', left: 10, top: 0, width: 60, height: 60, borderRadius: 30, background: c}} />
                <div style={{position: 'absolute', left: 14, top: 44, width: 0, height: 0, borderLeft: '26px solid transparent', borderRight: '26px solid transparent', borderTop: '110px solid #d9a45a'}} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 4) Llueven 30 ideas de reels en 10 segundos.
const IDEAS = ['Sabor secreto del mes', 'POV: primer helado del verano', 'Cuánto helado entra en 1 kg', 'Te armo el cucurucho en 3 s', 'El sabor que nadie pide', 'Antes de abrir el local', '¿Dulce de leche o granizado?', 'Reaccionando a pedidos raros', 'Probé todos los sabores', '1 día atendiendo en enero'];
const Ideas: React.FC<{f: number}> = ({f}) => {
  const n = Math.min(30, Math.floor(interpolate(f, [4, 80], [0, 30], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const seg = Math.min(10, interpolate(f, [4, 80], [0, 10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={NARANJA} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontSize: 70, fontWeight: 900}}><span style={{color: NARANJA}}>{n}</span> ideas</div>
        <div style={{...mono, fontSize: 52, padding: '8px 22px', borderRadius: 20, background: '#140f1ee6', border: `3px solid ${CIAN}`}}>⏱ {seg.toFixed(1)} s</div>
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 200, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12}}>
        {Array.from({length: 30}, (_, k) => {
          const vis = k < n;
          const t = vis ? t01(f, 4 + k * 2.5, 12 + k * 2.5, rebote) : 0;
          return (
            <div key={k} style={{height: 62, borderRadius: 14, background: k % 3 === 0 ? `${NARANJA}dd` : k % 3 === 1 ? `${VIOLETA}dd` : '#2a2238', fontSize: 22, fontWeight: 700, padding: '6px 10px', display: 'flex', alignItems: 'center', transform: `translateY(${(1 - t) * -400}px) rotate(${(1 - t) * 20}deg)`, opacity: t, overflow: 'hidden', whiteSpace: 'nowrap'}}>
              🎬 {IDEAS[k % IDEAS.length]}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 540 - 400, top: 1130}}>
        <Persona f={f} size={800} expresion="sorpresa" luz={NARANJA} pantalla={NARANJA} ropa="#2b2f45" peinado="largo" pelo="#3a2418" piel="#d9a27e" id="ig2" />
      </div>
    </AbsoluteFill>
  );
};

// 5) Una idea se agranda y se convierte en guion toma por toma.
const Guion: React.FC<{f: number}> = ({f}) => {
  const abre = t01(f, 4, 20, rebote);
  const tomas = [
    {t: 'TOMA 1', d: 'Cucurucho vacío en primer plano', icono: '🍦'},
    {t: 'TOMA 2', d: 'Bocha de dulce de leche cae en cámara lenta', icono: '🎥'},
    {t: 'TOMA 3', d: 'Texto: "el sabor que más se pide en enero"', icono: '✍️'},
    {t: 'CIERRE', d: 'Comentá tu sabor y te regalamos uno', icono: '💬'},
  ];
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={VIOLETA} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 100, padding: 34, borderRadius: 36, background: 'linear-gradient(160deg, #241d33f5, #120e1cf5)', border: `3px solid ${NARANJA}`, boxShadow: `0 30px 80px #000, 0 0 50px ${NARANJA}44`, transform: `scale(${0.4 + abre * 0.6})`, transformOrigin: '50% 0'}}>
        <div style={{fontSize: 30, color: NARANJA, fontWeight: 800}}>GUION · REEL 7</div>
        <div style={{fontSize: 50, fontWeight: 900, marginBottom: 20}}>🎬 El sabor que nadie pide</div>
        {tomas.map((x, k) => {
          const s = t01(f, 22 + k * 14, 32 + k * 14);
          return (
            <div key={k} style={{display: 'flex', gap: 18, alignItems: 'center', padding: '14px 0', borderTop: '2px solid #ffffff18', opacity: s, transform: `translateX(${(1 - s) * 60}px)`}}>
              <div style={{fontSize: 44}}>{x.icono}</div>
              <div>
                <div style={{...mono, fontSize: 24, color: CIAN}}>{x.t}</div>
                <div style={{fontSize: 32, fontWeight: 600}}>{x.d}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 540 - 400, top: 1130}}>
        <Persona f={f} size={800} expresion="feliz" luz={NARANJA} ropa="#2b2f45" peinado="largo" pelo="#3a2418" piel="#d9a27e" habla id="ig3" />
      </div>
    </AbsoluteFill>
  );
};

// 6) Graba en una tarde (el sol cruza la ventana) y el calendario del mes se llena.
const Tarde: React.FC<{f: number}> = ({f}) => {
  const sol = t01(f, 0, 70, Easing.inOut(Easing.quad));
  const llenos = Math.floor(interpolate(f, [40, 120], [0, 30], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(${interpolate(sol, [0, 1], [0, 1]) > 0.6 ? '#3a1a2a' : '#1b2a4a'}, #08060c)`}} />
      {/* ventana con el sol que cruza */}
      <div style={{position: 'absolute', left: 90, top: 1140, width: 360, height: 440, borderRadius: 20, overflow: 'hidden', border: '14px solid #3a2a20', background: `linear-gradient(${interpolate(sol, [0, 1], [200, 20])}deg, #6fb7ff, #ffb36b)`}}>
        <div style={{position: 'absolute', left: 30 + sol * 260, top: 60 + Math.sin(sol * Math.PI) * -40 + sol * 220, width: 90, height: 90, borderRadius: 45, background: '#fff1a8', boxShadow: '0 0 60px #ffd36b'}} />
        <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 12, background: '#3a2a20'}} />
      </div>
      {/* celular en trípode grabando */}
      <div style={{position: 'absolute', left: 600, top: 1180}}>
        <div style={{width: 200, height: 360, borderRadius: 34, background: '#111', border: '8px solid #555', position: 'relative'}}>
          <div style={{position: 'absolute', right: 18, top: 18, width: 24, height: 24, borderRadius: 12, background: f % 30 < 18 ? '#ff3b4e' : '#5a1a20'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', ...mono, fontSize: 26}}>REC</div>
        </div>
        <div style={{width: 12, height: 260, background: '#666', margin: '0 auto'}} />
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 90, textAlign: 'center', fontSize: 60, fontWeight: 900}}>ENERO <span style={{color: NARANJA}}>RESUELTO</span></div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 200, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10}}>
        {Array.from({length: 31}, (_, k) => {
          const lleno = k < llenos;
          const t = lleno ? t01(f, 40 + k * 2.6, 48 + k * 2.6, rebote) : 0;
          return (
            <div key={k} style={{height: 92, borderRadius: 14, background: '#ffffff12', position: 'relative', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 6, top: 4, fontSize: 20, opacity: 0.7}}>{k + 1}</div>
              <div style={{position: 'absolute', inset: 6, top: 28, borderRadius: 10, background: `linear-gradient(${k * 30}deg, ${NARANJA}, ${ROSA})`, transform: `scale(${t})`, display: 'grid', placeItems: 'center', fontSize: 30}}>▶</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', right: 60, top: 760, ...mono, fontSize: 40, padding: '10px 22px', borderRadius: 18, background: '#140f1ee6', border: `3px solid ${CIAN}`}}>{llenos}/30 reels</div>
    </AbsoluteFill>
  );
};
