import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Grano} from './pro';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';

// "3 cosas que tenés que configurar en Claude HOY" (formato "hacé esto ya", varios >1M).
// Teléfono gigante con la pantalla de ajustes; cada cosa se configura literal y se ve el antes/después.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#34d6ff';
const ROJO = '#ff3b4e';
const VERDE = '#29d17a';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const rebote = Easing.out(Easing.back(2));
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const Fondo: React.FC<{f: number; tono: string}> = ({f, tono}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${tono}40 0%, #0b0812 55%, #040307 100%)`}} />
    {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 540 - 500 - k * 150, top: 420 - 500 - k * 150, width: 1000 + k * 300, height: 1000 + k * 300, borderRadius: '50%', border: `2px dashed ${tono}22`, transform: `rotate(${f * (k % 2 ? -0.4 : 0.3)}deg)`}} />)}
  </>
);

const Panel: React.FC<{children: React.ReactNode; top: number; borde?: string; t?: number}> = ({children, top, borde = NARANJA, t = 1}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top, padding: 30, borderRadius: 34, background: 'linear-gradient(160deg, #241d33f5, #120e1cf5)', border: `3px solid ${borde}`, boxShadow: `0 30px 80px #000, 0 0 40px ${borde}44`, transform: `scale(${0.6 + t * 0.4})`, opacity: t}}>{children}</div>
);

const Toggle: React.FC<{on: number; label: string}> = ({on, label}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 40, fontWeight: 700}}>
    <span>{label}</span>
    <div style={{width: 130, height: 70, borderRadius: 35, background: on > 0.5 ? VERDE : '#555', position: 'relative', boxShadow: on > 0.5 ? `0 0 30px ${VERDE}` : 'none'}}>
      <div style={{position: 'absolute', top: 7, left: 7 + on * 60, width: 56, height: 56, borderRadius: 28, background: 'white'}} />
    </div>
  </div>
);

const Numero: React.FC<{n: number; f: number}> = ({n, f}) => (
  <div style={{position: 'absolute', left: 60, top: 60, fontSize: 200, fontWeight: 900, lineHeight: 1, color: NARANJA, textShadow: `0 0 40px ${NARANJA}`, transform: `scale(${t01(f, 0, 10, rebote)})`}}>{n}</div>
);

const Burbuja: React.FC<{texto: string; color: string; t: number; etiqueta: string; mal?: boolean}> = ({texto, color, t, etiqueta, mal}) => (
  <div style={{opacity: t, transform: `translateY(${(1 - t) * 40}px)`, marginTop: 18}}>
    <div style={{...mono, fontSize: 24, color, marginBottom: 6}}>{etiqueta}</div>
    <div style={{padding: '18px 24px', borderRadius: 24, background: mal ? '#2a2a2e' : `${color}26`, border: `2px solid ${color}`, fontSize: 32, lineHeight: 1.25, textDecoration: mal && t > 0.9 ? 'line-through' : 'none', textDecorationColor: ROJO}}>{texto}</div>
  </div>
);

type Modo = 'gancho' | 'preferencias' | 'proyecto' | 'memoria' | 'resultado';

export const ConfigHero: React.FC<Base & {modo: Modo}> = ({modo, duracion}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      {modo === 'gancho' && <Gancho f={f} />}
      {modo === 'preferencias' && <Preferencias f={f} />}
      {modo === 'proyecto' && <Proyecto f={f} />}
      {modo === 'memoria' && <Memoria f={f} />}
      {modo === 'resultado' && <Resultado f={f} />}
      {f > duracion - 5 && <AbsoluteFill style={{background: 'white', opacity: (f - (duracion - 5)) / 10}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// Alarma roja "HOY", engranaje gigante girando con el logo de Claude y un 3 que late.
const Gancho: React.FC<{f: number}> = ({f}) => {
  const late = 1 + Math.max(0, Math.sin(f / 3)) * 0.06;
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={ROJO} />
      <AbsoluteFill style={{background: ROJO, opacity: (Math.sin(f / 3) + 1) * 0.06}} />
      <svg viewBox="-260 -260 520 520" style={{position: 'absolute', left: 540 - 260, top: 380, width: 520, height: 520, transform: `rotate(${f * 3}deg) scale(${t01(f, 0, 12, rebote) * 0.8})`}}>
        {Array.from({length: 12}, (_, k) => <rect key={k} x={-34} y={-250} width={68} height={90} rx={12} fill="#cfd2d9" transform={`rotate(${k * 30})`} />)}
        <circle r={190} fill="url(#gg)" />
        <circle r={95} fill="#120e1c" />
        <defs><radialGradient id="gg"><stop offset="0" stopColor="#f2f3f6" /><stop offset="1" stopColor="#7d828b" /></radialGradient></defs>
      </svg>
      <div style={{position: 'absolute', left: 540 - 65, top: 575, transform: `rotate(${-f * 3}deg)`}}><Logo marca="claude" size={130} /></div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 70, textAlign: 'center', fontWeight: 900, fontSize: 84, lineHeight: 1.02, textShadow: '0 8px 30px #000'}}>
        <span style={{color: NARANJA, fontSize: 120}}>3</span> COSAS QUE TENÉS QUE CONFIGURAR EN <span style={{color: NARANJA}}>CLAUDE</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'flex-end', paddingRight: 90}}>
        <div style={{padding: '10px 50px', borderRadius: 24, background: ROJO, fontSize: 110, fontWeight: 900, transform: `rotate(-6deg) scale(${t01(f, 14, 22, rebote) * late})`, boxShadow: `0 0 60px ${ROJO}`}}>HOY</div>
      </div>
      <div style={{position: 'absolute', left: 540 - 420, top: 1150}}>
        <Persona f={f} size={840} expresion="sorpresa" luz={ROJO} ropa="#1b1b22" peinado="corto" pelo="#1a120c" piel="#c98a64" barba habla id="cf0" />
      </div>
    </AbsoluteFill>
  );
};

// 1) Preferencias: se escribe quién sos y la respuesta deja de ser de robot.
const Preferencias: React.FC<{f: number}> = ({f}) => {
  const txt = 'Tengo una ferretería en Rosario. Hablame de vos, corto y sin vueltas.';
  const n = Math.floor(interpolate(f, [12, 12 + txt.length * 0.7], [0, txt.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={NARANJA} />
      <Numero n={1} f={f} />
      <div style={{position: 'absolute', left: 230, top: 110, fontSize: 64, fontWeight: 900}}>TUS <span style={{color: NARANJA}}>PREFERENCIAS</span></div>
      <Panel top={270} t={t01(f, 4, 16)}>
        <div style={{...mono, fontSize: 26, color: CIAN}}>Ajustes › Perfil › ¿Qué debería saber Claude de vos?</div>
        <div style={{marginTop: 14, padding: 20, borderRadius: 18, background: '#0008', fontSize: 36, minHeight: 130, lineHeight: 1.3}}>{txt.slice(0, n)}<span style={{opacity: n < txt.length ? 1 : 0}}>|</span></div>
      </Panel>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1120}}>
        <Burbuja etiqueta="ANTES" texto="¡Hola! Estaré encantado de asistirle con su consulta." color="#999" t={t01(f, 70, 80)} mal />
        <Burbuja etiqueta="DESPUÉS" texto="Dale. Te paso 3 precios de taladros y cuál te conviene." color={VERDE} t={t01(f, 86, 96, rebote)} />
      </div>
    </AbsoluteFill>
  );
};

// 2) Proyecto: los archivos del negocio vuelan adentro de una carpeta-proyecto.
const ARCHIVOS = [{n: 'precios.xlsx', c: '#1f9d55'}, {n: 'catalogo.pdf', c: ROJO}, {n: 'envios.docx', c: '#2b6cff'}, {n: 'preguntas.txt', c: '#aaa'}];
const Proyecto: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill>
    <Fondo f={f} tono={VIOLETA} />
    <Numero n={2} f={f} />
    <div style={{position: 'absolute', left: 230, top: 110, fontSize: 64, fontWeight: 900}}>UN <span style={{color: NARANJA}}>PROYECTO</span></div>
    {/* carpeta */}
    <div style={{position: 'absolute', left: 540 - 260, top: 470, width: 520, height: 380}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 220, height: 70, borderRadius: '24px 24px 0 0', background: '#c9762f'}} />
      <div style={{position: 'absolute', left: 0, top: 50, right: 0, bottom: 0, borderRadius: 28, background: 'linear-gradient(160deg, #ffad5c, #d9762f)', boxShadow: '0 30px 70px #000', display: 'grid', placeItems: 'center'}}>
        <div style={{textAlign: 'center', color: '#2a1608'}}>
          <div style={{fontSize: 34, fontWeight: 700}}>Proyecto</div>
          <div style={{fontSize: 56, fontWeight: 900}}>Mi Ferretería</div>
        </div>
      </div>
    </div>
    {ARCHIVOS.map((a, k) => {
      const t = t01(f, 10 + k * 10, 26 + k * 10, Easing.in(Easing.quad));
      const x0 = k % 2 ? 900 : -100, y0 = 260 + k * 60;
      return (
        <div key={k} style={{position: 'absolute', left: x0 + (540 - 110 - x0) * t, top: y0 + (600 - y0) * t, width: 220, padding: '16px 0', borderRadius: 16, background: '#fff', color: '#111', textAlign: 'center', fontSize: 28, fontWeight: 800, borderLeft: `14px solid ${a.c}`, transform: `rotate(${(1 - t) * (k % 2 ? 25 : -25)}deg) scale(${1 - t * 0.6})`, opacity: 1 - t01(f, 24 + k * 10, 28 + k * 10), boxShadow: '0 20px 40px #000a'}}>{a.n}</div>
      );
    })}
    <div style={{position: 'absolute', left: 70, right: 70, top: 1130}}>
      <Burbuja etiqueta="CLIENTE PREGUNTA" texto="¿Tenés mecha de 8 para hormigón?" color={CIAN} t={t01(f, 60, 70)} />
      <Burbuja etiqueta="CLAUDE, CON TUS DATOS" texto="Sí: Bosch x5 a $9.800. Envío a Fisherton mañana." color={VERDE} t={t01(f, 76, 86, rebote)} />
    </div>
  </AbsoluteFill>
);

// 3) Memoria: el switch se prende y se pegan notas de clientes en un cerebro.
const NOTAS = ['Marta: paga los viernes', 'Juan: pide siempre por WhatsApp', 'Obra Pellegrini: 40 bolsas', 'Proveedor: sube 5% en enero'];
const Memoria: React.FC<{f: number}> = ({f}) => {
  const on = t01(f, 14, 22);
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={CIAN} />
      <Numero n={3} f={f} />
      <div style={{position: 'absolute', left: 230, top: 110, fontSize: 64, fontWeight: 900}}>LA <span style={{color: NARANJA}}>MEMORIA</span></div>
      <Panel top={270} borde={on > 0.5 ? VERDE : '#666'} t={t01(f, 2, 12)}>
        <Toggle on={on} label="Memoria" />
      </Panel>
      <div style={{position: 'absolute', left: 540 - 200, top: 470, width: 400, height: 330, filter: `drop-shadow(0 0 ${on * 50}px ${CIAN})`}}>
        <svg viewBox="0 0 400 330" style={{width: 400, height: 330}}>
          <path d="M200 30 C120 0 40 40 40 120 C0 160 20 250 90 270 C120 320 190 310 200 290 C210 310 280 320 310 270 C380 250 400 160 360 120 C360 40 280 0 200 30Z" fill={on > 0.5 ? '#ff9ec4' : '#555'} stroke="#fff6" strokeWidth={6} />
          <path d="M200 30 L200 290 M110 90 Q150 130 110 170 M290 90 Q250 130 290 170 M90 220 Q140 200 170 240 M310 220 Q260 200 230 240" stroke="#0004" strokeWidth={8} fill="none" />
        </svg>
      </div>
      {NOTAS.map((nota, k) => {
        const t = t01(f, 30 + k * 10, 40 + k * 10, rebote);
        const pos = [[40, 470], [700, 500], [60, 690], [690, 720]][k];
        return <div key={k} style={{position: 'absolute', left: pos[0], top: pos[1], width: 330, padding: '16px 18px', background: ['#ffe066', '#9effc0', '#ffb3c7', '#a5d8ff'][k], color: '#222', fontSize: 28, fontWeight: 800, transform: `rotate(${k % 2 ? 5 : -5}deg) scale(${t})`, boxShadow: '0 12px 24px #000a'}}>{nota}</div>;
      })}
      <div style={{position: 'absolute', left: 540 - 400, top: 1150}}>
        <Persona f={f} size={800} expresion="feliz" luz={CIAN} ropa="#1b1b22" peinado="corto" pelo="#1a120c" piel="#c98a64" barba habla id="cf3" />
      </div>
    </AbsoluteFill>
  );
};

// Resultado: pantalla partida, Claude "de fábrica" vs Claude configurado.
const Resultado: React.FC<{f: number}> = ({f}) => {
  const corte = t01(f, 0, 14);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, #1a1a1e 50%, #120c1e 50%)'}} />
      <div style={{position: 'absolute', left: 540 - 3, top: 0, bottom: 0, width: 6, background: NARANJA, boxShadow: `0 0 30px ${NARANJA}`, transform: `scaleY(${corte})`}} />
      {[{x: 30, t: 'DE FÁBRICA', c: '#888', items: ['Respuestas genéricas', 'Te pregunta todo de nuevo', 'Inventa precios'], mal: true},
        {x: 570, t: 'CONFIGURADO', c: VERDE, items: ['Habla como vos', 'Usa tus precios reales', 'Se acuerda de tus clientes'], mal: false}].map((lado, i) => (
        <div key={i} style={{position: 'absolute', left: lado.x, top: 110, width: 480, opacity: t01(f, 6 + i * 10, 16 + i * 10)}}>
          <div style={{fontSize: 52, fontWeight: 900, color: lado.c, textAlign: 'center'}}>{lado.t}</div>
          {lado.items.map((it, k) => {
            const s = t01(f, 20 + i * 18 + k * 6, 28 + i * 18 + k * 6);
            return <div key={k} style={{marginTop: 22, padding: '20px 22px', borderRadius: 20, background: lado.mal ? '#2a2a2e' : `${VERDE}22`, border: `2px solid ${lado.c}`, fontSize: 34, fontWeight: 700, opacity: s, transform: `translateX(${(1 - s) * (i ? 40 : -40)}px)`}}>{lado.mal ? '✗' : '✓'} {it}</div>;
          })}
        </div>
      ))}
      <div style={{position: 'absolute', left: 540 - 140, top: 1240, transform: `scale(${t01(f, 60, 72, rebote)})`}}><Logo marca="claude" size={280} /></div>
    </AbsoluteFill>
  );
};
