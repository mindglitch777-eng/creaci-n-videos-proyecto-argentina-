import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {FondoPro, Grano, OrbeClaude, vidrio} from './pro';
import {CapaEstilo, type Estilo} from './pro2';
import {Persona} from '../fx/Persona';

const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const ROSA = '#ff3d7f';
const AMARILLO = '#ffb020';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const Marco: React.FC<{estilo: Estilo; acento: string; children: React.ReactNode; sacudon?: number}> = ({estilo, acento, children, sacudon = 0}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: sacudon ? `translate(${(random(`x${f}`) - 0.5) * sacudon}px, ${(random(`y${f}`) - 0.5) * sacudon}px)` : undefined}}>
        <FondoPro f={f} tono={acento} piso={false} />
        <CapaEstilo estilo={estilo} f={f} />
        {children}
      </AbsoluteFill>
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// ---------- 5 agentes de Claude revisan una idea en una mesa 3D ----------
const AGENTES = [
  {n: 'Mercado', c: CIAN},
  {n: 'Precio', c: AMARILLO},
  {n: 'Clientes', c: NARANJA},
  {n: 'Riesgos', c: ROSA},
  {n: 'Plan', c: VIOLETA},
];
export const ProMesa: React.FC<Base & {idea: string; notas: string[]; agujero: number; estilo?: Estilo}> = ({idea, notas, agujero, estilo = 'vidrio', acento, duracion}) => {
  const f = useCurrentFrame();
  const paso = (duracion * 0.7) / 5;
  const giro = f / 6;
  const alarma = f > 8 + agujero * paso + 6;
  return (
    <Marco estilo={estilo} acento={acento}>
      <AbsoluteFill style={{perspective: 1300, perspectiveOrigin: '50% 30%'}}>
        <div style={{position: 'absolute', left: 540, top: 760, transformStyle: 'preserve-3d', transform: 'rotateX(62deg)'}}>
          {/* mesa */}
          <div style={{position: 'absolute', left: -380, top: -380, width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.12), rgba(20,14,40,0.9) 70%)', border: `3px solid ${acento}88`, boxShadow: `0 0 80px ${acento}55, inset 0 0 80px ${acento}33`}} />
          <div style={{position: 'absolute', left: -380, top: -380, width: 760, height: 760, borderRadius: '50%', border: `2px dashed ${acento}66`, transform: `rotate(${giro}deg) scale(0.8)`}} />
        </div>
        {/* idea central */}
        <div style={{position: 'absolute', left: 540 - 220, top: 560, width: 440, ...vidrio(alarma ? ROSA : acento), padding: '22px 26px', textAlign: 'center', transform: `translateY(${Math.sin(f / 15) * 8}px)`, borderColor: alarma ? ROSA : undefined}}>
          <div style={{...mono, fontSize: 20, letterSpacing: 4, color: '#ffffffaa'}}>LA IDEA</div>
          <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1, marginTop: 6}}>{idea}</div>
        </div>
        {AGENTES.map((a, k) => {
          const ang = (k / 5) * Math.PI * 2 - Math.PI / 2;
          const x = 540 + Math.cos(ang) * 400;
          const y = 760 + Math.sin(ang) * 400 * 0.47;
          const e = t01(f, k * 3, k * 3 + 14, Easing.out(Easing.back(2)));
          const habla = f >= 8 + k * paso && f < 8 + (k + 1) * paso;
          const dijo = f >= 8 + k * paso;
          const malo = k === agujero;
          return (
            <div key={k} style={{position: 'absolute', left: x - 60, top: y - 140 - e * 0, transform: `scale(${e * (habla ? 1.15 : 0.9)})`, zIndex: Math.round(y)}}>
              <div style={{position: 'relative', width: 120, height: 120}}>
                <div style={{position: 'absolute', inset: -10, borderRadius: '50%', background: `${a.c}55`, filter: 'blur(18px)', opacity: habla ? 1 : 0.4}} />
                <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 34% 28%, #fff, ${a.c} 40%, #120a24 100%)`, boxShadow: `inset -10px -14px 30px rgba(0,0,0,0.5), 0 0 30px ${a.c}88`}} />
                <div style={{position: 'absolute', left: 30, top: 44, width: 14, height: habla && f % 10 < 2 ? 2 : 22, borderRadius: 7, background: '#0a0612'}} />
                <div style={{position: 'absolute', right: 30, top: 44, width: 14, height: habla && f % 10 < 2 ? 2 : 22, borderRadius: 7, background: '#0a0612'}} />
              </div>
              <div style={{textAlign: 'center', ...mono, fontSize: 20, color: a.c, marginTop: 6, textShadow: `0 0 12px ${a.c}`}}>{a.n.toUpperCase()}</div>
              {dijo && (
                <div style={{position: 'absolute', left: x > 540 ? -200 : -40, top: y < 700 ? -96 : 176, width: 360, ...vidrio(malo ? ROSA : a.c), borderRadius: 20, padding: '10px 16px', fontSize: 24, fontWeight: 800, opacity: t01(f, 8 + k * paso, 14 + k * paso), borderColor: malo ? ROSA : undefined, boxShadow: malo ? `0 0 40px ${ROSA}` : undefined}}>{malo ? '⚠ ' : '✓ '}{notas[k]}</div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
      {alarma && <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontWeight: 900, fontSize: 70, color: ROSA, textShadow: `0 0 30px ${ROSA}`, transform: `scale(${1 + Math.max(0, Math.sin(f / 4)) * 0.04})`}}>AGUJERO ENCONTRADO</div>}
    </Marco>
  );
};

// ---------- ring: Claude contra 5 apps sueltas (categorías, sin marcas) ----------
const RIVALES = [
  {n: 'App de agenda', i: '📅'},
  {n: 'App de posts', i: '📱'},
  {n: 'Bot de WhatsApp', i: '💬'},
  {n: 'Editor de video', i: '🎬'},
  {n: 'Planilla de ventas', i: '📊'},
];
export const ProRing: React.FC<Base & {estilo?: Estilo}> = ({estilo = 'neon', acento, duracion}) => {
  const f = useCurrentFrame();
  const paso = (duracion - 20) / 5;
  const round = Math.min(4, Math.floor(Math.max(0, f - 6) / paso));
  const t = (f - 6 - round * paso) / paso;
  const golpe = t > 0.6 && t < 0.72;
  const vuela = t01(t * paso, paso * 0.66, paso * 0.95);
  const r = RIVALES[round];
  return (
    <Marco estilo={estilo} acento={acento} sacudon={golpe ? 26 : 0}>
      {/* cuerdas del ring */}
      <AbsoluteFill style={{perspective: 1200}}>
        <div style={{position: 'absolute', left: 40, right: 40, top: 520, height: 560, transform: 'rotateX(18deg)'}}>
          {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 80 + k * 140, height: 10, borderRadius: 5, background: [ROSA, 'white', CIAN][k], boxShadow: `0 0 18px ${[ROSA, 'white', CIAN][k]}`, opacity: 0.85}} />)}
          {[0, 1].map((k) => <div key={k} style={{position: 'absolute', [k ? 'right' : 'left']: -10, top: 40, width: 26, height: 420, borderRadius: 8, background: 'linear-gradient(90deg, #bbb, #555)'}} />)}
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center'}}>
        <div style={{...mono, fontSize: 30, letterSpacing: 8, color: AMARILLO, textShadow: `0 0 20px ${AMARILLO}`}}>ROUND {round + 1}</div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 14}}>
          {RIVALES.map((_, k) => <div key={k} style={{width: 40, height: 40, borderRadius: '50%', background: k < round || (k === round && vuela > 0.5) ? '#5aff8a' : 'rgba(255,255,255,0.15)', boxShadow: k < round ? '0 0 16px #5aff8a' : undefined, display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 900, color: '#05040a'}}>{k < round || (k === round && vuela > 0.5) ? '✓' : ''}</div>)}
        </div>
      </div>
      {/* Claude */}
      <div style={{position: 'absolute', left: 120, top: 640, transform: `translateX(${golpe ? 120 : 0}px) scale(${golpe ? 1.1 : 1})`}}><OrbeClaude f={f} size={240} /></div>
      {/* rival */}
      <div style={{position: 'absolute', left: 700 + vuela * 600, top: 660 - vuela * 500, transform: `rotate(${vuela * 540}deg)`, opacity: 1 - vuela * 0.8}}>
        <div style={{width: 220, height: 220, borderRadius: 50, ...vidrio(CIAN), display: 'grid', placeItems: 'center', fontSize: 110}}>{r.i}</div>
      </div>
      <div style={{position: 'absolute', left: 560, width: 460, top: 900, textAlign: 'center', fontWeight: 800, fontSize: 34, opacity: 1 - vuela}}>{r.n}</div>
      {golpe && <div style={{position: 'absolute', left: 430, top: 600, fontWeight: 900, fontSize: 120, color: AMARILLO, transform: `rotate(-10deg) scale(${1 + (t - 0.6) * 4})`, textShadow: `0 0 30px ${AMARILLO}`}}>¡PUM!</div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', fontWeight: 900, fontSize: 46}}>
        <span style={{color: acento}}>Claude + Kit</span>: todo en un solo lugar
      </div>
    </Marco>
  );
};

// ---------- LECCIÓN: promesa, fórmula paso a paso y el muro ----------
type Look = {piel?: string; pelo?: string; peinado?: 'corto' | 'largo' | 'rulos' | 'rodete' | 'pelado'; ropa?: string; anteojos?: boolean; barba?: boolean};

export const ProPromesa: React.FC<Base & {numero: string; que: string; segundos?: number; estilo?: Estilo}> = ({numero, que, segundos = 60, estilo = 'cinetica', acento, duracion}) => {
  const f = useCurrentFrame();
  const e = t01(f, 0, 12, Easing.out(Easing.back(2)));
  const arco = t01(f, 0, duracion);
  return (
    <Marco estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 540 - 300, top: 260, width: 600, height: 600}}>
        <svg width={600} height={600} viewBox="0 0 600 600" style={{position: 'absolute', inset: 0}}>
          <circle cx={300} cy={300} r={270} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={18} />
          <circle cx={300} cy={300} r={270} fill="none" stroke={acento} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${arco * 1696} 1696`} transform="rotate(-90 300 300)" style={{filter: `drop-shadow(0 0 16px ${acento})`}} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})`}}>
          <div style={{fontWeight: 900, fontSize: 260, lineHeight: 0.9, backgroundImage: `linear-gradient(180deg, #fff, ${acento})`, WebkitBackgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 40px ${acento}88)`}}>{numero}</div>
          <div style={{fontWeight: 900, fontSize: 56, letterSpacing: 2, textTransform: 'uppercase', textAlign: 'center', maxWidth: 480, lineHeight: 1.05}}>{que}</div>
          <div style={{...mono, fontSize: 28, color: '#ffffffaa', marginTop: 10}}>{segundos === 60 ? "EN 1 MINUTO" : `EN ${segundos} SEGUNDOS`}</div>
        </div>
      </div>
    </Marco>
  );
};

// fórmula con huecos [así] resaltados, ejemplo malo tachado y ejemplo bueno
const Plantilla: React.FC<{texto: string; f: number; desde: number; acento: string}> = ({texto, f, desde, acento}) => {
  const partes = texto.split(/(\[[^\]]+\])/);
  let i = 0;
  return (
    <span>
      {partes.map((p, k) => {
        const hueco = p.startsWith('[');
        const e = t01(f, desde + i * 4, desde + i * 4 + 8);
        i++;
        return <span key={k} style={{opacity: e, display: 'inline', background: hueco ? `${acento}33` : undefined, border: hueco ? `2px dashed ${acento}` : undefined, borderRadius: 10, padding: hueco ? '0 8px' : 0, color: hueco ? '#ffd9c4' : 'white'}}>{p}</span>;
      })}
    </span>
  );
};
export const ProFormula: React.FC<Base & Look & {n: number; nombre: string; formula: string; malo: string; bueno: string; porque: string; estilo?: Estilo; etiqueta?: string; de?: number}> = ({n, nombre, formula, malo, bueno, porque, etiqueta = 'FÓRMULA', de = 3, estilo = 'cinetica', acento, duracion, ...look}) => {
  const f = useCurrentFrame();
  const entra = t01(f, 0, 12);
  const m = Math.round(duracion * 0.35);
  const b = Math.round(duracion * 0.55);
  const tacha = t01(f, b - 6, b + 2);
  const c = [CIAN, VIOLETA, NARANJA][(n - 1) % 3];
  return (
    <Marco estilo={estilo} acento={acento} sacudon={f > b && f < b + 6 ? 14 : 0}>
      <div style={{position: 'absolute', left: 80, right: 80, top: 130, display: 'flex', alignItems: 'center', gap: 22, opacity: entra, transform: `translateX(${(1 - entra) * -200}px)`}}>
        <div style={{width: 120, height: 120, borderRadius: 32, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 80, background: `radial-gradient(circle at 35% 30%, #fff, ${c} 55%, #140a26)`, color: '#05040a', boxShadow: `0 0 40px ${c}`}}>{n}</div>
        <div>
          <div style={{...mono, fontSize: 24, letterSpacing: 5, color: c}}>{etiqueta} {n} DE {de}</div>
          <div style={{fontWeight: 900, fontSize: 64, lineHeight: 1}}>{nombre}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 310, ...vidrio(c), padding: '28px 32px', fontWeight: 800, fontSize: 50, lineHeight: 1.3, opacity: entra}}>
        <Plantilla texto={formula} f={f} desde={8} acento={c} />
      </div>
      {/* ejemplo malo */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 600, opacity: t01(f, m, m + 8), transform: `translateY(${(1 - t01(f, m, m + 8)) * 30}px) scale(${1 - tacha * 0.06})`}}>
        <div style={{...vidrio(ROSA), padding: '18px 26px', position: 'relative', opacity: 1 - tacha * 0.45}}>
          <div style={{...mono, fontSize: 22, color: ROSA, letterSpacing: 3}}>✕ ASÍ NO</div>
          <div style={{fontSize: 40, fontWeight: 700, color: '#ffd0dc', marginTop: 4}}>"{malo}"</div>
          <div style={{position: 'absolute', left: 20, top: '58%', height: 6, width: `${tacha * 92}%`, background: ROSA, borderRadius: 3, boxShadow: `0 0 16px ${ROSA}`}} />
        </div>
      </div>
      {/* ejemplo bueno */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 800, opacity: t01(f, b, b + 8), transform: `scale(${0.85 + t01(f, b, b + 10, Easing.out(Easing.back(2))) * 0.15})`}}>
        <div style={{...vidrio('#5aff8a'), padding: '18px 26px', borderColor: '#5aff8a', boxShadow: '0 0 50px #5aff8a55'}}>
          <div style={{...mono, fontSize: 22, color: '#5aff8a', letterSpacing: 3}}>✓ ASÍ SÍ</div>
          <div style={{fontSize: 44, fontWeight: 900, marginTop: 4}}>"{bueno}"</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 420, top: 1040, fontSize: 32, fontWeight: 700, color: '#ffffffcc', opacity: t01(f, Math.round(duracion * 0.72), Math.round(duracion * 0.8))}}>💡 {porque}</div>
      <div style={{position: 'absolute', left: 1080 - 380, top: 1440}}><Persona f={f} size={340} expresion={f > b ? 'feliz' : 'concentrado'} luz={c} mirarX={-0.6} id={`fo${n}`} {...look} /></div>
    </Marco>
  );
};

export const ProMuro: React.FC<Base & Look & {tarea: string; porDia: number; dias?: number; estilo?: Estilo}> = ({tarea, porDia, dias = 30, estilo = 'cinetica', acento, duracion, ...look}) => {
  const f = useCurrentFrame();
  const total = Math.round(interpolate(f, [6, duracion - 10], [0, porDia * dias], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)}));
  const pila = Math.min(40, Math.floor(total / ((porDia * dias) / 40)));
  return (
    <Marco estilo={estilo} acento={acento} sacudon={pila > 34 ? 6 : 0}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center'}}>
        <div style={{...mono, fontSize: 28, letterSpacing: 5, color: ROSA}}>AHORA HACELO A MANO</div>
        <div style={{fontWeight: 900, fontSize: 60, marginTop: 8}}>{tarea}</div>
      </div>
      {Array.from({length: pila}, (_, k) => (
        <div key={k} style={{position: 'absolute', left: 140 + (random(`m${k}`) - 0.5) * 60, top: 1100 - k * 18, width: 480, height: 70, borderRadius: 14, ...vidrio([CIAN, VIOLETA, NARANJA, ROSA][k % 4]), transform: `rotate(${(random(`r${k}`) - 0.5) * 10}deg)`}} />
      ))}
      <div style={{position: 'absolute', right: 70, top: 330, ...vidrio(ROSA), padding: '20px 30px', textAlign: 'center'}}>
        <div style={{...mono, fontSize: 22, color: '#ffffffaa', letterSpacing: 3}}>EN {dias} DÍAS</div>
        <div style={{fontWeight: 900, fontSize: 110, color: ROSA, textShadow: `0 0 30px ${ROSA}`, lineHeight: 1}}>{total}</div>
      </div>
      <div style={{position: 'absolute', left: 1080 - 400, top: 1440}}><Persona f={f} size={380} expresion={pila > 20 ? 'cansado' : 'concentrado'} luz={ROSA} id="muro" {...look} /></div>
    </Marco>
  );
};
