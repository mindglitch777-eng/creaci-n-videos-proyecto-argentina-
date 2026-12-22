import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {FondoPro, Grano, OrbeClaude, Cinetica, vidrio} from './pro';

// Motor del formato PRO: golpe general → caso → despertar → revelación del Kit → desarrollo → CTA.
// Mismos colores (naranja/violeta/cian sobre negro); cambia el ESTILO de animación con la prop `estilo`.

export type Estilo = 'vidrio' | 'hud' | 'neon' | 'particulas' | 'papel' | 'crt' | 'iso' | 'cinetica';
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const ROSA = '#ff3d7f';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const AREAS = [
  {n: 'Clientes', i: '🎯', c: NARANJA},
  {n: 'Ventas', i: '📈', c: '#ffb020'},
  {n: 'Contenido', i: '🎬', c: VIOLETA},
  {n: 'Ideas', i: '💡', c: CIAN},
  {n: 'Sistema', i: '⚙️', c: ROSA},
];

// ---------- capas de estilo (encima del fondo base) ----------
export const CapaEstilo: React.FC<{estilo: Estilo; f: number}> = ({estilo, f}) => {
  if (estilo === 'hud')
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(0deg, ${CIAN}10 0 2px, transparent 2px 6px)`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: (f * 14) % 1920, height: 120, background: `linear-gradient(180deg, transparent, ${CIAN}22, transparent)`}} />
        {[[40, 40], [1040, 40], [40, 1880], [1040, 1880]].map(([x, y], k) => (
          <div key={k} style={{position: 'absolute', left: x - (k % 2 ? 60 : 0), top: y - (k > 1 ? 60 : 0), width: 60, height: 60, borderLeft: k % 2 ? 'none' : `3px solid ${CIAN}`, borderRight: k % 2 ? `3px solid ${CIAN}` : 'none', borderTop: k > 1 ? 'none' : `3px solid ${CIAN}`, borderBottom: k > 1 ? `3px solid ${CIAN}` : 'none', opacity: 0.7}} />
        ))}
        <div style={{position: 'absolute', left: 60, top: 70, ...mono, fontSize: 22, color: CIAN, opacity: 0.8, letterSpacing: 3}}>● ANALIZANDO · {String(Math.floor(f * 37) % 10000).padStart(4, '0')}</div>
      </AbsoluteFill>
    );
  if (estilo === 'neon')
    return (
      <AbsoluteFill style={{pointerEvents: 'none', perspective: 900}}>
        <div style={{position: 'absolute', left: -400, right: -400, top: -600, height: 1100, transform: 'rotateX(-70deg)', transformOrigin: '50% 100%', backgroundImage: `linear-gradient(${VIOLETA}66 2px, transparent 2px), linear-gradient(90deg, ${VIOLETA}66 2px, transparent 2px)`, backgroundSize: '100px 100px', backgroundPosition: `0 ${-(f * 5) % 100}px`, opacity: 0.45, WebkitMaskImage: 'linear-gradient(0deg, black, transparent 80%)'}} />
        <div style={{position: 'absolute', left: 540 - 450, top: 1500, width: 900, height: 900, borderRadius: '50%', border: `3px solid ${NARANJA}`, boxShadow: `0 0 40px ${NARANJA}, inset 0 0 40px ${NARANJA}`, transform: 'rotateX(75deg)', opacity: 0.5}} />
      </AbsoluteFill>
    );
  if (estilo === 'particulas')
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {Array.from({length: 120}, (_, k) => {
          const a = random(`a${k}`) * Math.PI * 2 + f / (60 + random(`s${k}`) * 80);
          const r = 200 + random(`r${k}`) * 700;
          return <div key={k} style={{position: 'absolute', left: 540 + Math.cos(a) * r, top: 800 + Math.sin(a) * r * 1.3, width: 4, height: 4, borderRadius: 2, background: [NARANJA, VIOLETA, CIAN][k % 3], boxShadow: `0 0 10px ${[NARANJA, VIOLETA, CIAN][k % 3]}`, opacity: 0.6}} />;
        })}
      </AbsoluteFill>
    );
  if (estilo === 'papel')
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {[0, 1, 2].map((k) => (
          <svg key={k} width={1300} height={600} viewBox="0 0 1300 600" style={{position: 'absolute', left: -110 + Math.sin(f / 50 + k) * (20 + k * 15), top: 1400 + k * 140, filter: `drop-shadow(0 -12px 18px rgba(0,0,0,0.7))`}}>
            <path d={`M0 ${120 - k * 20} Q 200 ${40 + k * 30} 420 ${110} T 860 ${90 + k * 10} T 1300 ${70} V600 H0Z`} fill={['#2a1440', '#3b1a4a', '#1b0d2a'][k]} />
          </svg>
        ))}
      </AbsoluteFill>
    );
  if (estilo === 'crt')
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 4px)'}} />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,0.9)', borderRadius: 60}} />
        {f % 47 < 3 && <div style={{position: 'absolute', left: 0, right: 0, top: (f * 91) % 1800, height: 40, background: `${CIAN}33`, mixBlendMode: 'screen'}} />}
      </AbsoluteFill>
    );
  if (estilo === 'iso')
    return (
      <AbsoluteFill style={{pointerEvents: 'none', perspective: 1600}}>
        <div style={{position: 'absolute', left: 540 - 700, top: 1150, width: 1400, height: 1400, transform: 'rotateX(60deg) rotateZ(45deg)', backgroundImage: `linear-gradient(${NARANJA}40 2px, transparent 2px), linear-gradient(90deg, ${NARANJA}40 2px, transparent 2px)`, backgroundSize: '140px 140px', opacity: 0.5}} />
      </AbsoluteFill>
    );
  return null;
};

export const Escena: React.FC<{estilo?: Estilo; acento?: string; children: React.ReactNode; sacudon?: number; piso?: boolean}> = ({estilo = 'vidrio', acento = NARANJA, children, sacudon = 0, piso}) => {
  const f = useCurrentFrame();
  const sx = sacudon ? (random(`sx${f}`) - 0.5) * sacudon : 0;
  const sy = sacudon ? (random(`sy${f}`) - 0.5) * sacudon : 0;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
        <FondoPro f={f} tono={acento} piso={piso ?? (estilo === 'vidrio' || estilo === 'cinetica')} />
        <CapaEstilo estilo={estilo} f={f} />
        {children}
      </AbsoluteFill>
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// ---------- efectos de impacto para el golpe ----------
const Fragmentos: React.FC<{f: number; desde: number; color: string; cantidad?: number}> = ({f, desde, color, cantidad = 26}) => {
  const t = f - desde;
  if (t < 0) return null;
  return (
    <>
      {Array.from({length: cantidad}, (_, k) => {
        const a = random(`fa${k}`) * Math.PI * 2;
        const v = 18 + random(`fv${k}`) * 40;
        const s = 30 + random(`fs${k}`) * 110;
        const x = 540 + Math.cos(a) * v * t;
        const y = 760 + Math.sin(a) * v * t + 0.9 * t * t;
        return <div key={k} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s * (0.5 + random(`fh${k}`)), clipPath: 'polygon(0 0, 100% 20%, 70% 100%, 10% 80%)', background: `linear-gradient(135deg, rgba(255,255,255,0.7), ${color}88 40%, rgba(255,255,255,0.1))`, transform: `rotate(${t * (random(`fr${k}`) * 30 - 15)}deg)`, opacity: Math.max(0, 1 - t / 30), boxShadow: `0 0 20px ${color}`}} />;
      })}
    </>
  );
};

type Efecto = 'vidrio' | 'tajo' | 'sello' | 'glitch' | 'zoom' | 'alarma' | 'fuego' | 'cronometro' | 'caida' | 'ring';

export const ProGolpe: React.FC<Base & {frase: string; resaltar?: string[]; efecto?: Efecto; estilo?: Estilo; sello?: string; objeto?: string}> = ({frase, resaltar = [], efecto = 'vidrio', estilo = 'vidrio', sello = 'RECHAZADO', objeto = '🎬', acento, duracion}) => {
  const f = useCurrentFrame();
  const impacto = 6;
  const flash = Math.max(0, 1 - Math.abs(f - impacto) / 5);
  const sac = f < impacto + 14 && f >= impacto ? (1 - (f - impacto) / 14) * 46 : 0;
  const slam = t01(f, -4, impacto, Easing.in(Easing.cubic));
  const zoomCam = interpolate(f, [0, duracion], [1.08, 1], {extrapolateRight: 'clamp'});
  return (
    <Escena estilo={estilo} acento={acento} sacudon={sac}>
      <AbsoluteFill style={{transform: `scale(${zoomCam})`}}>
        {/* objeto que recibe el golpe */}
        {efecto === 'vidrio' && f < impacto + 1 && <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 400, ...vidrio(acento), display: 'flex', alignItems: 'center', padding: 30, gap: 8}}>{Array.from({length: 14}, (_, k) => <div key={k} style={{flex: 1, height: 60 + (k % 4) * 30, borderRadius: 8, background: [NARANJA, VIOLETA, CIAN][k % 3]}} />)}</div>}
        {efecto === 'vidrio' && <Fragmentos f={f} desde={impacto} color={acento} />}
        {efecto === 'tajo' && (
          <>
            {Array.from({length: 10}, (_, k) => {
              const t = t01(f, impacto, impacto + 18);
              const col = k % 5, fil = Math.floor(k / 5);
              return <div key={k} style={{position: 'absolute', left: 300 + col * 96 + (col - 2) * t * 90, top: 560 + fil * 200 + (fil - 0.5) * t * 140, width: 90, height: 190, borderRadius: 14, background: `linear-gradient(160deg, ${[NARANJA, VIOLETA, CIAN, ROSA][k % 4]}, #120a24)`, border: '1.5px solid rgba(255,255,255,0.4)', transform: `rotate(${(col - 2) * t * 6}deg)`, boxShadow: `0 0 30px ${[NARANJA, VIOLETA, CIAN, ROSA][k % 4]}66`}} />;
            })}
            <div style={{position: 'absolute', left: -100, top: 750, width: 1300 * t01(f, impacto - 3, impacto + 1), height: 10, background: 'white', boxShadow: `0 0 40px white, 0 0 80px ${acento}`, transform: 'rotate(-12deg)', transformOrigin: '0 50%', opacity: 1 - t01(f, impacto + 4, impacto + 12)}} />
          </>
        )}
        {efecto === 'sello' && (
          <div style={{position: 'absolute', left: 540 - 380, top: 640, width: 760, padding: '30px 0', textAlign: 'center', border: `12px solid ${ROSA}`, borderRadius: 24, color: ROSA, fontWeight: 900, fontSize: 120, letterSpacing: 6, transform: `rotate(-12deg) scale(${interpolate(slam, [0, 1], [3.5, 1])})`, opacity: slam, textShadow: `0 0 30px ${ROSA}`, boxShadow: `0 0 60px ${ROSA}88, inset 0 0 40px ${ROSA}55`, mixBlendMode: 'screen'}}>{sello}</div>
        )}
        {efecto === 'glitch' && (
          <AbsoluteFill>
            {Array.from({length: 12}, (_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: random(`gl${k}${Math.floor(f / 2)}`) * 1900, height: 10 + random(`gh${k}`) * 60, background: [NARANJA, CIAN, VIOLETA][k % 3], opacity: f > impacto - 2 && f < impacto + 16 ? 0.5 : 0.05, transform: `translateX(${(random(`gx${k}${f}`) - 0.5) * 200}px)`, mixBlendMode: 'screen'}} />)}
            <div style={{position: 'absolute', left: 240, top: 520, width: 600, height: 460, borderRadius: 40, background: '#1a1a22', border: '14px solid #3a3a44', boxShadow: 'inset 0 0 80px #000', display: 'grid', placeItems: 'center', ...mono, color: '#5aff8a', fontSize: 40, filter: f > impacto ? `hue-rotate(${f * 20}deg)` : 'none', opacity: 1 - t01(f, impacto + 8, impacto + 18)}}>C:\&gt; 2015_</div>
          </AbsoluteFill>
        )}
        {efecto === 'alarma' && (
          <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${ROSA}${f % 10 < 5 ? '55' : '22'}, transparent 60%)`}}>
            <div style={{position: 'absolute', left: 540 - 140, top: 620, width: 280, height: 280, borderRadius: '50%', border: `6px solid ${ROSA}`, boxShadow: `0 0 60px ${ROSA}`, transform: `scale(${1 + (f % 15) / 15})`, opacity: 1 - (f % 15) / 15}} />
            <div style={{position: 'absolute', left: 540 - 70, top: 690, fontSize: 130, lineHeight: 1}}>⚠️</div>
          </AbsoluteFill>
        )}
        {efecto === 'fuego' && (
          <AbsoluteFill>
            {Array.from({length: 40}, (_, k) => {
              const x = 160 + random(`fx${k}`) * 760;
              const y = 980 - ((f * (6 + random(`fy${k}`) * 8) + random(`fo${k}`) * 400) % 420);
              const s = 40 + random(`fz${k}`) * 70;
              return <div key={k} style={{position: 'absolute', left: x, top: y, width: s, height: s * 1.5, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: `radial-gradient(circle at 50% 70%, #fff3c4, ${NARANJA} 45%, transparent 70%)`, filter: 'blur(6px)', opacity: 0.8 * t01(f, impacto - 4, impacto + 4), mixBlendMode: 'screen'}} />;
            })}
          </AbsoluteFill>
        )}
        {efecto === 'cronometro' && (
          <div style={{position: 'absolute', left: 540 - 260, top: 520, width: 520, height: 520, transform: `scale(${interpolate(slam, [0, 1], [3, 1])})`, opacity: slam}}>
            <svg width={520} height={520} viewBox="0 0 520 520">
              <defs><linearGradient id="cr" x1="0" x2="1"><stop offset="0" stopColor="#d8d8e2" /><stop offset="1" stopColor="#5a5a68" /></linearGradient></defs>
              <circle cx={260} cy={280} r={220} fill="#0d0b16" stroke="url(#cr)" strokeWidth={22} />
              <rect x={225} y={20} width={70} height={50} rx={10} fill="url(#cr)" />
              <circle cx={260} cy={280} r={190} fill="none" stroke={ROSA} strokeWidth={16} strokeDasharray={`${(f * 22) % 1194} 1194`} transform="rotate(-90 260 280)" style={{filter: `drop-shadow(0 0 12px ${ROSA})`}} />
              <line x1={260} y1={280} x2={260 + Math.sin(f / 3) * 160} y2={280 - Math.cos(f / 3) * 160} stroke="white" strokeWidth={10} strokeLinecap="round" />
              <circle cx={260} cy={280} r={16} fill={acento} />
            </svg>
          </div>
        )}
        {efecto === 'zoom' && (
          <div style={{position: 'absolute', left: 540 - 200, top: 560, width: 400, height: 400, fontSize: 300, lineHeight: '400px', textAlign: 'center', transform: `scale(${interpolate(slam, [0, 1], [0.2, 1.3])})`, filter: `drop-shadow(0 0 60px ${acento})`}}>{objeto}</div>
        )}
        {efecto === 'caida' && (
          <div style={{position: 'absolute', left: 540 - 180, top: interpolate(slam, [0, 1], [-500, 600]), width: 360, height: 360, fontSize: 260, lineHeight: '360px', textAlign: 'center', filter: `drop-shadow(0 30px 40px #000) drop-shadow(0 0 40px ${acento})`}}>{objeto}</div>
        )}
        {efecto === 'ring' && (
          <AbsoluteFill>
            {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 100, right: 100, top: 640 + k * 90, height: 10, borderRadius: 5, background: [ROSA, 'white', CIAN][k], boxShadow: `0 0 20px ${[ROSA, 'white', CIAN][k]}`}} />)}
            <div style={{position: 'absolute', left: 540 - 90, top: 420, fontSize: 160, transform: `rotate(${Math.sin(f) * 20 * (f > impacto && f < impacto + 20 ? 1 : 0)}deg)`}}>🔔</div>
          </AbsoluteFill>
        )}
        {/* onda expansiva */}
        <div style={{position: 'absolute', left: 540 - 50, top: 760 - 50, width: 100, height: 100, borderRadius: '50%', border: `8px solid ${acento}`, transform: `scale(${t01(f, impacto, impacto + 16) * 22})`, opacity: f >= impacto ? 1 - t01(f, impacto, impacto + 16) : 0, boxShadow: `0 0 40px ${acento}`}} />
        {/* frase que entra de golpe */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 170, display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(slam, [0, 1], [2.6, 1])})`, opacity: slam, filter: `blur(${(1 - slam) * 14}px)`}}>
          <Cinetica texto={frase} f={f + 30} desde={0} tam={frase.length > 50 ? 82 : 96} resaltar={resaltar} acento={acento} ancho={1000} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'white', opacity: flash * 0.45, mixBlendMode: 'overlay'}} />
    </Escena>
  );
};

// ---------- caso: ficha del nicho que entra como expediente ----------
export const ProCaso: React.FC<Base & {rubro: string; icono: string; quien: string; problema: string; estilo?: Estilo}> = ({rubro, icono, quien, problema, estilo = 'vidrio', acento, duracion}) => {
  const f = useCurrentFrame();
  const e = t01(f, 0, 20);
  const giro = interpolate(f, [0, duracion], [-14, 8]);
  return (
    <Escena estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', ...mono, fontSize: 30, letterSpacing: 8, color: acento, opacity: e, textShadow: `0 0 20px ${acento}`}}>CASO REAL DE TODOS LOS DÍAS</div>
      <AbsoluteFill style={{perspective: 1400}}>
        <div style={{position: 'absolute', left: 110, top: 260, width: 860, transform: `rotateY(${giro}deg) rotateX(8deg) translateZ(${(1 - e) * -900}px)`, opacity: e}}>
          <div style={{...vidrio(acento), padding: 46, position: 'relative', overflow: 'hidden'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
              <div style={{width: 170, height: 170, borderRadius: 40, display: 'grid', placeItems: 'center', fontSize: 100, background: `radial-gradient(circle at 35% 30%, ${acento}aa, #1a0c2a)`, boxShadow: `0 0 50px ${acento}66, inset 0 2px 0 rgba(255,255,255,0.4)`}}>{icono}</div>
              <div>
                <div style={{...mono, fontSize: 26, color: '#ffffff88', letterSpacing: 4}}>RUBRO</div>
                <div style={{fontWeight: 900, fontSize: 76, lineHeight: 1, letterSpacing: -2}}>{rubro}</div>
              </div>
            </div>
            <div style={{height: 2, background: `linear-gradient(90deg, ${acento}, transparent)`, margin: '36px 0'}} />
            <div style={{fontSize: 44, fontWeight: 700, color: '#ffffffdd', lineHeight: 1.2, opacity: t01(f, 18, 30)}}>{quien}</div>
            <div style={{marginTop: 26, display: 'flex', gap: 18, alignItems: 'flex-start', opacity: t01(f, 30, 42), transform: `translateY(${(1 - t01(f, 30, 42)) * 20}px)`}}>
              <div style={{fontSize: 44, color: ROSA, textShadow: `0 0 20px ${ROSA}`}}>✕</div>
              <div style={{fontSize: 46, fontWeight: 800, color: '#ffd0dc', lineHeight: 1.15}}>{problema}</div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </Escena>
  );
};

// ---------- despertar: tres tipos de persona ----------
const TIPOS = [
  {k: 'NO SABÉS QUE LO TENÉS', c: CIAN},
  {k: 'SABÉS, PERO NO SABÉS CÓMO', c: VIOLETA},
  {k: 'LO HACÉS A MANO', c: NARANJA},
];
export const ProDespertar: React.FC<Base & {lineas: string[]; estilo?: Estilo}> = ({lineas, estilo = 'vidrio', acento, duracion}) => {
  const f = useCurrentFrame();
  const paso = duracion / 3.2;
  return (
    <Escena estilo={estilo} acento={acento}>
      <AbsoluteFill style={{perspective: 1500}}>
        {TIPOS.map((t, k) => {
          const e = t01(f, 4 + k * paso, 18 + k * paso);
          const activo = f >= 4 + k * paso && f < 4 + (k + 1) * paso;
          return (
            <div key={k} style={{position: 'absolute', left: 80, right: 80, top: 190 + k * 330, transform: `translateX(${(1 - e) * (k % 2 ? 900 : -900)}px) rotateY(${(1 - e) * (k % 2 ? -40 : 40)}deg) scale(${activo ? 1.03 : 0.97})`, opacity: e * (activo ? 1 : 0.55)}}>
              <div style={{...vidrio(t.c), padding: '30px 36px', borderColor: activo ? t.c : 'rgba(255,255,255,0.2)', boxShadow: activo ? `0 0 60px ${t.c}66, 0 30px 60px rgba(0,0,0,0.6)` : vidrio(t.c).boxShadow}}>
                <div style={{...mono, fontSize: 26, letterSpacing: 4, color: t.c, textShadow: `0 0 14px ${t.c}`}}>0{k + 1} · {t.k}</div>
                <div style={{fontSize: 46, fontWeight: 800, marginTop: 10, lineHeight: 1.15}}>{lineas[k]}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </Escena>
  );
};

// ---------- revelación: Claude enciende el Kit Negocio en Marcha ----------
export const ProRevelacion: React.FC<Base & {destaca?: number; resultados?: string[]; estilo?: Estilo}> = ({destaca = 0, resultados = [], estilo = 'vidrio', acento, duracion}) => {
  const f = useCurrentFrame();
  const enc = t01(f, 0, 16);
  const abre = t01(f, 16, 40);
  const foco = t01(f, Math.round(duracion * 0.5), Math.round(duracion * 0.62));
  const onda = t01(f, 10, 34);
  return (
    <Escena estilo={estilo} acento={acento} sacudon={f > 12 && f < 22 ? 18 : 0}>
      {/* haz de luz */}
      <div style={{position: 'absolute', left: 540 - 300, top: -200, width: 600, height: 1300, background: `linear-gradient(180deg, transparent, ${acento}44 60%, transparent)`, filter: 'blur(30px)', opacity: enc}} />
      <div style={{position: 'absolute', left: 540 - 60, top: 640 - 60, width: 120, height: 120, borderRadius: '50%', border: `6px solid ${acento}`, transform: `scale(${onda * 18})`, opacity: 1 - onda}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', opacity: t01(f, 8, 20)}}>
        <div style={{...mono, fontSize: 28, letterSpacing: 8, color: '#ffffffaa'}}>CLAUDE ACTIVA EL</div>
        <div style={{fontWeight: 900, fontSize: 92, letterSpacing: -3, lineHeight: 1, backgroundImage: `linear-gradient(180deg, #fff, #ffd0b4 40%, ${acento})`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 30px ${acento}88)`}}>Kit Negocio en Marcha</div>
      </div>
      {/* orbe central */}
      <div style={{position: 'absolute', left: 540 - 130, top: 640 - 130, transform: `scale(${0.2 + enc * 0.8 - foco * 0.25})`, opacity: enc}}><OrbeClaude f={f} size={260} /></div>
      {/* las 5 áreas orbitan y se acomodan */}
      <AbsoluteFill style={{perspective: 1400}}>
        {AREAS.map((a, k) => {
          const ang = (k / 5) * Math.PI * 2 - Math.PI / 2 + (1 - abre) * 2 + f / 120;
          const r = 330 * abre;
          const x = 540 + Math.cos(ang) * r;
          const y = 640 + Math.sin(ang) * r * 0.85;
          const es = k === destaca;
          const fx = es ? interpolate(foco, [0, 1], [x, 540]) : x;
          const fy = es ? interpolate(foco, [0, 1], [y, 880]) : y;
          const sc = es ? 1 + foco * 0.5 : 1 - foco * 0.25;
          return (
            <div key={k} style={{position: 'absolute', left: fx - 100, top: fy - 75, width: 200, height: 150, transform: `scale(${sc}) rotateY(${Math.sin(f / 30 + k) * 12}deg)`, opacity: abre * (es || foco < 0.5 ? 1 : 1 - foco * 0.6), zIndex: es ? 2 : 1}}>
              <div style={{...vidrio(a.c), width: '100%', height: '100%', borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderColor: a.c, boxShadow: `0 0 ${es ? 60 * (1 + foco) : 30}px ${a.c}88, inset 0 1px 0 rgba(255,255,255,0.4)`}}>
                <div style={{fontSize: 54}}>{a.i}</div>
                <div style={{fontWeight: 800, fontSize: 30}}>{a.n}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      {/* resultados del área destacada */}
      <div style={{position: 'absolute', left: 120, right: 120, top: 1035, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center'}}>
        {resultados.map((r, k) => {
          const e = t01(f, Math.round(duracion * 0.62) + k * 7, Math.round(duracion * 0.62) + k * 7 + 10);
          return <div key={k} style={{opacity: e, transform: `translateY(${(1 - e) * 20}px)`, fontSize: 31, fontWeight: 700, ...vidrio(AREAS[destaca].c), borderRadius: 999, padding: '6px 24px'}}><span style={{color: '#5aff8a'}}>✓</span> {r}</div>;
        })}
      </div>
    </Escena>
  );
};

// ---------- desarrollo #2: un video se multiplica en formatos ----------
const FORMATOS = [
  {n: 'Reel', w: 150, h: 266, c: NARANJA},
  {n: 'TikTok', w: 150, h: 266, c: ROSA},
  {n: 'Short', w: 150, h: 266, c: '#ff3b30'},
  {n: 'Carrusel', w: 200, h: 200, c: VIOLETA},
  {n: 'Hilo', w: 200, h: 240, c: CIAN},
  {n: 'Newsletter', w: 210, h: 260, c: '#ffb020'},
  {n: 'Post', w: 200, h: 200, c: NARANJA},
  {n: 'Clip 2', w: 150, h: 266, c: VIOLETA},
  {n: 'Story', w: 150, h: 266, c: CIAN},
  {n: 'Blog', w: 210, h: 260, c: ROSA},
];
export const ProMultiplica: React.FC<Base & {estilo?: Estilo}> = ({estilo = 'particulas', acento, duracion}) => {
  const f = useCurrentFrame();
  const corte = t01(f, 18, 46);
  const cam = interpolate(f, [0, duracion], [0, 1]);
  return (
    <Escena estilo={estilo} acento={acento}>
      <AbsoluteFill style={{perspective: 1600}}>
        <div style={{position: 'absolute', left: 540, top: 700, transformStyle: 'preserve-3d', transform: `rotateX(${12 - cam * 6}deg) rotateY(${-10 + cam * 20}deg)`}}>
          {/* video madre */}
          <div style={{position: 'absolute', left: -170, top: -300, width: 340, height: 600, borderRadius: 40, ...vidrio(acento), background: `linear-gradient(170deg, ${acento}, #2a0e44 65%)`, transform: `scale(${1 - corte * 0.45}) translateZ(${-corte * 200}px)`, opacity: 1 - corte * 0.5, display: 'grid', placeItems: 'center', fontSize: 90}}>▶</div>
          {FORMATOS.map((p, k) => {
            const ang = (k / FORMATOS.length) * Math.PI * 2;
            const r = 400 * corte;
            const e = t01(f, 18 + k * 2, 40 + k * 2);
            return (
              <div key={k} style={{position: 'absolute', left: Math.cos(ang) * r - p.w / 2, top: Math.sin(ang) * r * 1.05 - p.h / 2, width: p.w, height: p.h, transform: `translateZ(${Math.sin(ang * 2 + f / 20) * 80}px) rotateZ(${(1 - e) * 90}deg) scale(${e})`, borderRadius: 22, background: `linear-gradient(160deg, ${p.c}, #140a26 75%)`, border: `2px solid ${p.c}`, boxShadow: `0 0 30px ${p.c}88`, opacity: e}}>
                <div style={{position: 'absolute', left: 12, right: 12, bottom: 12, fontWeight: 800, fontSize: 24, textAlign: 'center'}}>{p.n}</div>
                <div style={{position: 'absolute', left: 16, right: 16, top: 18, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.6)'}} />
                <div style={{position: 'absolute', left: 16, width: '50%', top: 36, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.35)'}} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: t01(f, 50, 62)}}>
        <div style={{...vidrio(acento), borderRadius: 999, padding: '14px 36px', fontWeight: 900, fontSize: 52}}>1 video → <span style={{color: acento, textShadow: `0 0 20px ${acento}`}}>10 piezas</span></div>
      </div>
    </Escena>
  );
};

// ---------- desarrollo #3: lluvia de hooks y filtro ----------
const HOOKS = ['Nadie te dice esto…', 'Dejá de hacer esto', 'El error que todos cometen', 'Esto cambia todo', 'Probé esto 7 días', 'No subas otro video sin ver esto', 'Lo que nadie te muestra', 'Esto es ilegal de lo fácil', 'Si hacés esto, frená', 'La forma vieja vs la nueva', 'Te están mintiendo con esto', 'Hacé esto antes de publicar'];
export const ProFiltroHooks: React.FC<Base & {elegidos?: number[]; estilo?: Estilo}> = ({elegidos = [1, 5, 9], estilo = 'cinetica', acento, duracion}) => {
  const f = useCurrentFrame();
  const fin = t01(f, Math.round(duracion * 0.6), Math.round(duracion * 0.75));
  return (
    <Escena estilo={estilo} acento={acento} piso={false}>
      {/* filtro láser */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 720, height: 14, borderRadius: 7, background: `linear-gradient(90deg, ${CIAN}, ${acento}, ${VIOLETA})`, boxShadow: `0 0 40px ${acento}, 0 0 90px ${CIAN}`}} />
      <div style={{position: 'absolute', left: 60, top: 680, ...mono, fontSize: 22, color: CIAN, letterSpacing: 3}}>FILTRO CLAUDE · RETENCIÓN · CLARIDAD · CURIOSIDAD</div>
      {Array.from({length: 22}, (_, k) => {
        const h = HOOKS[k % HOOKS.length];
        const pasa = elegidos.includes(k % HOOKS.length) && k < HOOKS.length;
        const t0 = k * 4;
        const y = 250 + (f - t0) * 14;
        const x = 80 + random(`hx${k}`) * 520;
        if (f < t0) return null;
        if (!pasa && y > 690) {
          const q = (y - 690) / 14;
          if (q > 14) return null;
          return <div key={k} style={{position: 'absolute', left: x, top: 690, fontWeight: 800, fontSize: 30, color: ROSA, opacity: 1 - q / 14, transform: `scale(${1 + q * 0.06})`, filter: `blur(${q}px)`, textShadow: `0 0 20px ${ROSA}`}}>{h}</div>;
        }
        const yy = pasa ? Math.min(y, 820 + elegidos.indexOf(k % HOOKS.length) * 120) : y;
        return <div key={k} style={{position: 'absolute', left: pasa ? 100 + (1 - fin) * 0 : x, top: yy, ...vidrio(pasa ? acento : VIOLETA), borderRadius: 18, padding: '10px 22px', fontWeight: 800, fontSize: pasa && y > 720 ? 40 : 30, borderColor: pasa && y > 720 ? '#5aff8a' : undefined, boxShadow: pasa && y > 720 ? `0 0 40px #5aff8a66` : undefined, whiteSpace: 'nowrap'}}>{pasa && y > 720 ? '✓ ' : ''}{h}</div>;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}>
        <div style={{fontWeight: 900, fontSize: 84, letterSpacing: -2}}><span style={{color: acento, textShadow: `0 0 30px ${acento}`}}>50</span> hooks → <span style={{color: '#5aff8a', textShadow: '0 0 30px #5aff8a'}}>3</span></div>
      </div>
    </Escena>
  );
};

// ---------- CTA final: meta + palabra clave ----------
export const ProCierre: React.FC<Base & {palabra: string; promesa?: string; estilo?: Estilo}> = ({palabra, promesa = 'te paso el flujo', estilo = 'vidrio', acento, duracion}) => {
  const f = useCurrentFrame();
  const meta = t01(f, 0, 14);
  const cta = t01(f, Math.round(duracion * 0.35), Math.round(duracion * 0.5));
  const pal = Array.from(palabra);
  const esc = Math.floor(t01(f, Math.round(duracion * 0.45), Math.round(duracion * 0.65)) * pal.length);
  return (
    <Escena estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 540 - 110, top: 200, transform: `scale(${0.6 + meta * 0.4})`, opacity: meta}}><OrbeClaude f={f} size={220} /></div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 520, display: 'flex', justifyContent: 'center'}}><Cinetica texto="Este video también lo hizo Claude." f={f} desde={2} tam={80} resaltar={['Claude.']} acento={acento} /></div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 800, opacity: cta, transform: `translateY(${(1 - cta) * 80}px) scale(${0.9 + cta * 0.1})`}}>
        <div style={{...vidrio(acento), padding: '34px 40px', textAlign: 'center'}}>
          <div style={{...mono, fontSize: 28, color: '#ffffff99', letterSpacing: 4}}>COMENTÁ</div>
          <div style={{fontWeight: 900, fontSize: 120, letterSpacing: 4, lineHeight: 1.1, color: acento, textShadow: `0 0 40px ${acento}`}}>{pal.slice(0, esc).join('')}<span style={{opacity: f % 14 < 7 ? 1 : 0}}>|</span></div>
          <div style={{fontSize: 38, fontWeight: 700, color: '#ffffffdd'}}>y {promesa}</div>
        </div>
      </div>
    </Escena>
  );
};
