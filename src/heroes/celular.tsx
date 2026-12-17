import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Grano, OrbeClaude} from './pro';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';

// "Claude acaba de matar a la computadora": prueba real (capturas anonimizadas de los canales)
// + el flujo de robots simplificado. Zona libre para subtítulos: y 900–1080.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#34d6ff';
const ROJO = '#ff3b4e';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const rebote = Easing.out(Easing.back(2));
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const Fondo: React.FC<{f: number; tono?: string}> = ({f, tono = NARANJA}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${tono}33 0%, #0b0812 50%, #040307 100%)`}} />
    {Array.from({length: 26}, (_, k) => {
      const x = random(`x${k}`) * 1080;
      const y = (random(`y${k}`) * 1920 - f * (0.6 + random(`v${k}`))) % 1920;
      return <div key={k} style={{position: 'absolute', left: x, top: y < 0 ? y + 1920 : y, width: 4, height: 4, borderRadius: 2, background: k % 3 ? tono : CIAN, opacity: 0.35, boxShadow: `0 0 10px ${tono}`}} />;
    })}
  </>
);

// Teléfono metálico. children = pantalla.
const Telefono: React.FC<{w: number; h: number; children?: React.ReactNode; brillo?: string}> = ({w, h, children, brillo = NARANJA}) => (
  <div style={{width: w, height: h, borderRadius: w * 0.14, padding: w * 0.035, background: 'linear-gradient(140deg, #6b6f7a, #1d1f26 40%, #4a4d57 70%, #15161b)', boxShadow: `0 40px 90px #000, 0 0 70px ${brillo}55, inset 0 2px 3px #fff6`}}>
    <div style={{width: '100%', height: '100%', borderRadius: w * 0.11, overflow: 'hidden', background: '#000', position: 'relative'}}>
      {children}
      <div style={{position: 'absolute', left: '50%', top: w * 0.03, width: w * 0.26, height: w * 0.07, marginLeft: -w * 0.13, borderRadius: 40, background: '#000'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, #ffffff22 0%, transparent 35%)'}} />
    </div>
  </div>
);

// Computadora de escritorio dibujada (monitor + torre + teclado).
const Computadora: React.FC<{rota: number; roto: number; gris: number}> = ({rota, roto, gris}) => (
  <div style={{position: 'absolute', left: 140, top: 470, width: 800, height: 560, transform: `rotate(${rota}deg)`, transformOrigin: '50% 100%', filter: `grayscale(${gris}) brightness(${1 - gris * 0.4})`}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 560, height: 360, borderRadius: 22, background: 'linear-gradient(160deg, #e9ebf0, #9ea3ad)', padding: 18, boxShadow: '0 30px 60px #000'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 10, background: 'linear-gradient(160deg, #1b3e8a, #0b1640)', position: 'relative', overflow: 'hidden'}}>
        {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 30 + (k % 2) * 90, top: 30 + Math.floor(k / 2) * 90, width: 60, height: 60, borderRadius: 10, background: '#ffffff33'}} />)}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 34, background: '#0008'}} />
        {roto > 0 && (
          <svg viewBox="0 0 524 324" style={{position: 'absolute', inset: 0, opacity: roto}}>
            {Array.from({length: 11}, (_, k) => {
              const a = (k / 11) * Math.PI * 2 + random(`ca${k}`);
              const l = 120 + random(`cl${k}`) * 220;
              const mx = 262 + Math.cos(a) * l * 0.5 + (random(`cm${k}`) - 0.5) * 40;
              const my = 120 + Math.sin(a) * l * 0.5;
              return <path key={k} d={`M262 120 L${mx} ${my} L${262 + Math.cos(a) * l} ${120 + Math.sin(a) * l}`} stroke="white" strokeWidth={3} fill="none" opacity={0.9} />;
            })}
            <circle cx={262} cy={120} r={26} fill="none" stroke="white" strokeWidth={3} />
          </svg>
        )}
      </div>
    </div>
    <div style={{position: 'absolute', left: 240, top: 378, width: 80, height: 70, background: 'linear-gradient(#b8bcc5, #80858f)'}} />
    <div style={{position: 'absolute', left: 170, top: 440, width: 220, height: 22, borderRadius: 10, background: '#8a8f99'}} />
    <div style={{position: 'absolute', left: 30, top: 490, width: 500, height: 56, borderRadius: 12, background: 'linear-gradient(#d9dce2, #9da2ab)', display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 4, padding: 8}}>
      {Array.from({length: 28}, (_, k) => <div key={k} style={{background: '#f4f5f8', borderRadius: 3}} />)}
    </div>
    <div style={{position: 'absolute', left: 600, top: 80, width: 190, height: 470, borderRadius: 18, background: 'linear-gradient(90deg, #cfd2d9, #8d929c)', boxShadow: '0 30px 60px #000'}}>
      <div style={{margin: '40px auto 0', width: 40, height: 40, borderRadius: 20, border: '5px solid #6a6f78', boxShadow: `0 0 ${gris ? 0 : 20}px ${CIAN}`}} />
      {[0, 1, 2].map((k) => <div key={k} style={{margin: '24px auto 0', width: 130, height: 10, borderRadius: 5, background: '#7d828b'}} />)}
    </div>
  </div>
);

const Sello: React.FC<{texto: string; t: number; color?: string; top?: number}> = ({texto, t, color = ROJO, top = 560}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: Math.min(1, t * 2)}}>
    <div style={{border: `10px solid ${color}`, color, fontWeight: 900, fontSize: 96, padding: '6px 34px', borderRadius: 18, transform: `rotate(-12deg) scale(${2.4 - t * 1.4})`, background: '#0006', letterSpacing: 4}}>{texto}</div>
  </div>
);

// Captura real dentro de un teléfono, con zoom opcional sobre una zona.
const Captura: React.FC<{src: string; zoom?: number; y?: number}> = ({src, zoom = 1, y = 0}) => (
  <Img src={staticFile(`pruebas/${src}.jpg`)} style={{width: '100%', transform: `scale(${zoom}) translateY(${-y}px)`, transformOrigin: '50% 0'}} />
);

const Titulo: React.FC<{texto: string; f: number; top?: number; tam?: number; acento?: string[]}> = ({texto, f, top = 90, tam = 88, acento = []}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22, fontWeight: 900, fontSize: tam, lineHeight: 1.02, textShadow: '0 8px 30px #000', zIndex: 8}}>
    {texto.split(' ').map((p, k) => {
      const s = t01(f, k * 2, k * 2 + 7, rebote);
      return <span key={k} style={{display: 'inline-block', transform: `scale(${s})`, color: acento.includes(p) ? NARANJA : 'white'}}>{p}</span>;
    })}
  </div>
);

type Modo = 'mata' | 'contador' | 'polaroids' | 'sinpc' | 'flujo' | 'kit';

export const CelularHero: React.FC<Base & {modo: Modo; paso?: number}> = ({modo, paso = 0, duracion}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      {modo === 'mata' && <Mata f={f} />}
      {modo === 'contador' && <Contador f={f} />}
      {modo === 'polaroids' && <Polaroids f={f} />}
      {modo === 'sinpc' && <SinPC f={f} />}
      {modo === 'flujo' && <Flujo f={f} paso={paso} />}
      {modo === 'kit' && <Kit f={f} />}
      {f > duracion - 5 && <AbsoluteFill style={{background: 'white', opacity: (f - (duracion - 5)) / 10}} />}
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// 1) El celular con Claude cae del cielo y le parte la pantalla a la PC.
const Mata: React.FC<{f: number}> = ({f}) => {
  const IMPACTO = 16;
  const cae = t01(f, 0, IMPACTO, Easing.in(Easing.quad));
  const golpe = f >= IMPACTO;
  const temblor = golpe ? Math.max(0, 1 - (f - IMPACTO) / 14) * 26 : 0;
  const tx = temblor * Math.sin(f * 3.1);
  const ty = temblor * Math.cos(f * 2.3);
  const cayendo = t01(f, IMPACTO + 18, IMPACTO + 40, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px)`}}>
      <Fondo f={f} tono={golpe ? ROJO : NARANJA} />
      <Computadora rota={cayendo * 14} roto={golpe ? 1 : 0} gris={t01(f, IMPACTO, IMPACTO + 12)} />
      {golpe && Array.from({length: 22}, (_, k) => {
        const a = random(`ea${k}`) * Math.PI * 2;
        const d = t01(f, IMPACTO, IMPACTO + 20) * (180 + random(`ed${k}`) * 320);
        return <div key={k} style={{position: 'absolute', left: 400 + Math.cos(a) * d, top: 620 + Math.sin(a) * d + d * d * 0.002, width: 18, height: 12, background: k % 2 ? '#9fd8ff' : '#fff', transform: `rotate(${k * 40 + f * 12}deg)`, opacity: 1 - t01(f, IMPACTO + 10, IMPACTO + 30)}} />;
      })}
      <div style={{position: 'absolute', left: 300, top: -700 + cae * 1120, transform: `rotate(${-18 + cae * 26}deg)`}}>
        <Telefono w={220} h={440} brillo={NARANJA}>
          <AbsoluteFill style={{background: 'radial-gradient(circle, #2a1608, #000)', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={110} /></AbsoluteFill>
        </Telefono>
      </div>
      {golpe && <AbsoluteFill style={{background: 'white', opacity: Math.max(0, 1 - (f - IMPACTO) / 5)}} />}
      <Titulo texto="CLAUDE ACABA DE MATAR A LA COMPUTADORA" f={f - IMPACTO + 4} tam={84} acento={['CLAUDE', 'COMPUTADORA']} />
      {f > IMPACTO + 30 && <Sello texto="R.I.P. PC" t={t01(f, IMPACTO + 30, IMPACTO + 38)} top={1180} />}
    </AbsoluteFill>
  );
};

// 2) Contador gigante 0 → 2.798.400 con la captura real dentro del celular.
const Contador: React.FC<{f: number}> = ({f}) => {
  const n = interpolate(f, [4, 70], [0, 2798400], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const entra = t01(f, 0, 14, rebote);
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={VIOLETA} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 80, textAlign: 'center'}}>
        <div style={{...mono, fontSize: 132, fontWeight: 800, color: 'white', textShadow: `0 0 30px ${VIOLETA}, 0 0 90px ${VIOLETA}`}}>{miles(n)}</div>
        <div style={{fontSize: 52, fontWeight: 900, color: NARANJA, marginTop: 4}}>VISTAS EN YOUTUBE</div>
      </div>
      <div style={{position: 'absolute', left: 540 - 230, top: 1110 - (1 - entra) * 600, transform: `rotate(${-6 + Math.sin(f / 20) * 2}deg)`}}>
        <Telefono w={460} h={940} brillo={VIOLETA}>
          <Captura src="canal-a-vistas-totales" zoom={1} />
          <div style={{position: 'absolute', left: 8, right: 8, top: 300, height: 70, borderRadius: 14, border: `5px solid ${NARANJA}`, boxShadow: `0 0 30px ${NARANJA}`, opacity: t01(f, 60, 70)}} />
        </Telefono>
      </div>
      <div style={{position: 'absolute', right: 40, top: 1160, padding: '18px 26px', borderRadius: 24, background: NARANJA, fontWeight: 900, fontSize: 42, transform: `rotate(8deg) scale(${t01(f, 40, 52, rebote)})`, boxShadow: '0 20px 40px #000'}}>📱 SOLO CON<br />EL CELULAR</div>
    </AbsoluteFill>
  );
};

// 3) Polaroids de las capturas reales clavadas en un corcho.
const Polaroids: React.FC<{f: number}> = ({f}) => {
  const fotos = [
    {src: 'canal-a-vistas-totales', x: 60, y: 140, r: -8, etiqueta: 'Canal 1 · 2,8 M', y0: 0},
    {src: 'canal-b-resumen', x: 560, y: 120, r: 7, etiqueta: 'Canal 2 · 161 mil', y0: 0},
    {src: 'canal-b-estadisticas', x: 300, y: 1130, r: -3, etiqueta: '¡explotó en 1 semana!', y0: 0},
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #6b4a2a, #2a1a0d 70%, #120a05)'}} />
      {Array.from({length: 120}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`cx${k}`) * 1080, top: random(`cy${k}`) * 1920, width: 6, height: 6, borderRadius: 3, background: '#00000044'}} />)}
      {fotos.map((p, k) => {
        const t = t01(f, k * 9, k * 9 + 14, rebote);
        return (
          <div key={k} style={{position: 'absolute', left: p.x, top: p.y - (1 - t) * 900, width: 440, padding: '20px 20px 80px', background: '#f7f3ea', boxShadow: '0 30px 60px #000c', transform: `rotate(${p.r * t + (1 - t) * 30}deg)`}}>
            <div style={{height: 520, overflow: 'hidden', background: '#000'}}><Captura src={p.src} zoom={1} y={k === 0 ? 120 : 40} /></div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', color: '#222', fontSize: 40, fontWeight: 800, fontFamily: 'cursive'}}>{p.etiqueta}</div>
            <div style={{position: 'absolute', left: '50%', top: -16, width: 34, height: 34, marginLeft: -17, borderRadius: 17, background: `radial-gradient(circle at 35% 35%, #ff8a8a, ${ROJO})`, boxShadow: '0 6px 10px #000a'}} />
          </div>
        );
      })}
      <Sello texto="REAL" t={t01(f, 40, 48)} color={'#29d17a'} top={760} />
    </AbsoluteFill>
  );
};

// 4) "Todos te dicen que necesitás una compu": la notebook tachada; la persona con el celular.
const SinPC: React.FC<{f: number}> = ({f}) => {
  const tacha = t01(f, 26, 36);
  return (
    <AbsoluteFill>
      <Fondo f={f} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontSize: 60, fontWeight: 900, opacity: t01(f, 0, 8)}}>
        <span style={{color: '#bbb'}}>“Necesitás una computadora”</span>
      </div>
      <div style={{position: 'absolute', left: 290, top: 220, width: 500, height: 320, transform: `scale(${1 - tacha * 0.15})`, filter: `grayscale(${tacha})`, opacity: 1 - tacha * 0.4}}>
        <div style={{width: 500, height: 300, borderRadius: 20, background: 'linear-gradient(160deg, #c9ccd4, #7c818b)', padding: 14}}>
          <div style={{width: '100%', height: '100%', borderRadius: 8, background: 'linear-gradient(160deg, #233a7a, #0d1533)'}} />
        </div>
        <div style={{width: 600, height: 26, marginLeft: -50, borderRadius: '0 0 20px 20px', background: '#9da2ab'}} />
      </div>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <path d={`M280 230 L${280 + tacha * 520} ${230 + tacha * 330}`} stroke={ROJO} strokeWidth={30} strokeLinecap="round" />
        <path d={`M800 230 L${800 - tacha * 520} ${230 + tacha * 330}`} stroke={ROJO} strokeWidth={30} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 610, textAlign: 'center', fontSize: 78, fontWeight: 900, transform: `scale(${t01(f, 40, 50, rebote)})`}}>YO <span style={{color: NARANJA}}>NO TENGO.</span></div>
      <div style={{position: 'absolute', left: 540 - 420, top: 830}}>
        <Persona f={f} size={840} expresion="feliz" luz={NARANJA} pantalla={CIAN} habla ropa="#22283a" peinado="corto" pelo="#2a1a12" id="cel" />
      </div>
      <div style={{position: 'absolute', left: 700, top: 1330, transform: `rotate(${8 + Math.sin(f / 12) * 3}deg)`}}>
        <Telefono w={190} h={380} brillo={CIAN}>
          <AbsoluteFill style={{background: 'radial-gradient(circle, #2a1608, #000)', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={90} /></AbsoluteFill>
        </Telefono>
        <div style={{position: 'absolute', left: -40, top: 200, width: 110, height: 150, borderRadius: 50, background: 'linear-gradient(90deg, #b87a56, #c98a64)'}} />
      </div>
    </AbsoluteFill>
  );
};

// 5) El flujo de robots, simplificado: celular → Claude → 4 robots → YouTube.
const ROBOTS = [
  {nombre: 'INVESTIGA', detalle: 'qué se está haciendo viral', color: CIAN, icono: '🔎'},
  {nombre: 'ESCRIBE', detalle: 'el guion con gancho', color: VIOLETA, icono: '✍️'},
  {nombre: 'PONE LA VOZ', detalle: 'narración lista', color: '#ff5fa2', icono: '🎙️'},
  {nombre: 'ANIMA', detalle: 'el video entero', color: NARANJA, icono: '🎬'},
];
const Flujo: React.FC<{f: number; paso: number}> = ({f, paso}) => {
  // paso 0: celular→Claude; 1..4: aparece cada robot; 5: sale a YouTube
  const pos = (k: number) => ({x: k % 2 === 0 ? 70 : 560, y: 1110 + Math.floor(k / 2) * 380});
  const vistas = paso >= 5 ? interpolate(f, [20, 90], [0, 2798400], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 0;
  return (
    <AbsoluteFill>
      <Fondo f={f} tono={VIOLETA} />
      {/* celular arriba a la izquierda, Claude al centro */}
      <div style={{position: 'absolute', left: 70, top: 120, transform: `scale(${paso === 0 ? t01(f, 0, 12, rebote) : 1})`}}>
        <Telefono w={170} h={340} brillo={NARANJA}>
          <AbsoluteFill style={{background: '#14101e', padding: 14, paddingTop: 40}}>
            <div style={{background: NARANJA, borderRadius: 14, padding: 8, fontSize: 18, fontWeight: 700}}>Hacé el video de hoy</div>
          </AbsoluteFill>
        </Telefono>
      </div>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <path d="M250 290 C 380 290 380 420 470 440" stroke={NARANJA} strokeWidth={8} fill="none" strokeDasharray="18 14" strokeDashoffset={-f * 3} opacity={paso === 0 ? t01(f, 10, 20) : 1} />
        {ROBOTS.map((r, k) => {
          const p = pos(k);
          const vis = paso > k + 1 ? 1 : paso === k + 1 ? t01(f, 0, 14) : 0;
          return <path key={k} d={`M540 700 C 540 900 ${p.x + 220} 950 ${p.x + 220} ${p.y}`} stroke={r.color} strokeWidth={7} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 3} opacity={vis * 0.8} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 540 - 140, top: 380}}><OrbeClaude f={f} size={280} /></div>
      {paso === 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: t01(f, 16, 26)}}>1 orden desde el <span style={{color: NARANJA}}>celular</span></div>}
      {ROBOTS.map((r, k) => {
        if (paso < k + 1) return null;
        const p = pos(k);
        const t = paso === k + 1 ? t01(f, 4, 18, rebote) : 1;
        const activo = paso === k + 1;
        return (
          <div key={k} style={{position: 'absolute', left: p.x, top: p.y, width: 450, height: 340, borderRadius: 34, background: 'linear-gradient(160deg, #241d33f5, #120e1cf5)', border: `3px solid ${r.color}${activo ? '' : '77'}`, boxShadow: activo ? `0 0 50px ${r.color}88` : 'none', transform: `scale(${t})`, opacity: t}}>
            <div style={{position: 'absolute', left: 10, top: 10, transform: 'scale(0.55)', transformOrigin: '0 0'}}><Robot size={300} pose={activo ? 'trabaja' : 'flota'} emocion={activo ? 'enfocado' : 'feliz'} color={r.color} propulsor={false} desfase={k * 11} /></div>
            <div style={{position: 'absolute', left: 190, top: 40, right: 16}}>
              <div style={{fontSize: 56}}>{r.icono}</div>
              <div style={{fontSize: 42, fontWeight: 900, color: r.color, lineHeight: 1}}>{r.nombre}</div>
              <div style={{fontSize: 28, opacity: 0.85, marginTop: 8}}>{r.detalle}</div>
            </div>
            <div style={{position: 'absolute', left: 30, right: 30, bottom: 26, height: 12, borderRadius: 6, background: '#ffffff22'}}>
              <div style={{height: '100%', borderRadius: 6, background: r.color, width: `${(activo ? t01(f, 10, 60) : 1) * 100}%`}} />
            </div>
          </div>
        );
      })}
      {paso >= 5 && (
        <div style={{position: 'absolute', left: 580, top: 160, width: 440, padding: 26, borderRadius: 30, background: '#0d0a16ee', border: `3px solid ${ROJO}`, boxShadow: `0 0 50px ${ROJO}66`, transform: `scale(${t01(f, 0, 14, rebote)})`}}>
          <Logo marca="youtube" size={90} />
          <div style={{...mono, fontSize: 54, fontWeight: 800, marginTop: 10}}>{miles(vistas)}</div>
          <div style={{fontSize: 30, opacity: 0.8}}>vistas · vos solo revisás</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// 6) Del mismo celular sale el Kit Negocio en Marcha con sus 5 áreas.
const AREAS = ['Clientes', 'Ventas', 'Contenido', 'Números', 'Equipo'];
const Kit: React.FC<{f: number}> = ({f}) => {
  const sube = t01(f, 6, 26, rebote);
  return (
    <AbsoluteFill>
      <Fondo f={f} />
      <AbsoluteFill style={{background: `conic-gradient(from ${f * 1.5}deg at 50% 45%, transparent 0deg, ${NARANJA}22 20deg, transparent 40deg, transparent 90deg, ${NARANJA}22 110deg, transparent 130deg, transparent 180deg, ${NARANJA}22 200deg, transparent 220deg, transparent 270deg, ${NARANJA}22 290deg, transparent 310deg)`}} />
      <div style={{position: 'absolute', left: 540 - 170, top: 1150}}>
        <Telefono w={340} h={680} brillo={NARANJA}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 20%, #ff7a3d66, #000 70%)'}} />
        </Telefono>
      </div>
      <div style={{position: 'absolute', left: 540 - 220, top: 1150 - sube * 820, width: 440, height: 300, borderRadius: 30, background: `linear-gradient(160deg, ${NARANJA}, #c2410c)`, boxShadow: `0 30px 80px #000, 0 0 80px ${NARANJA}`, display: 'grid', placeItems: 'center', textAlign: 'center', transform: `rotate(${(1 - sube) * -10}deg)`}}>
        <div style={{fontSize: 34, fontWeight: 700, opacity: 0.9}}>KIT</div>
        <div style={{fontSize: 58, fontWeight: 900, lineHeight: 1}}>NEGOCIO EN MARCHA</div>
      </div>
      {AREAS.map((a, k) => {
        const t = t01(f, 26 + k * 5, 38 + k * 5, rebote);
        const P = [[420, 690], [40, 1230], [800, 1230], [40, 1480], [800, 1480]][k];
        return <div key={k} style={{position: 'absolute', left: 540 - 120 + (P[0] + 120 - 540) * t, top: 1300 + (P[1] - 1300) * t, width: 240, padding: '16px 0', textAlign: 'center', borderRadius: 22, background: '#140f1ee6', border: `2px solid ${NARANJA}`, fontSize: 36, fontWeight: 800, opacity: t, transform: `scale(${t})`}}>{a}</div>;
      })}
    </AbsoluteFill>
  );
};
