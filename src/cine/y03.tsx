import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, Grano, PistaSfx, Subs, lerp, t01, temblor, type Sfx} from './base';
import {Abs, Comentario, Contador, Mundo, Sello, Tachar, Tarjeta, Telefono, Tipo, buscador, camara, pop, type Llave, type PropsTL, type TL} from './kit2';
import {Tipeo} from './ocomun';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Comerciante} from '../fx/Comerciante';

// y03 = pirámide v2 (feedback 19/12): más exagerada y colorida. Cada escalón con su color y su escena
// ilustrada SIEMPRE visible (así el plano general de entrada muestra de peor a mejor), argentino con el celular
// y la bandera entrando con fuerza, el pobre que no sabe qué buscar, 5 robots haciendo 5 videos en 5 estilos
// (clips reales del usuario) y un negocio facturando con robots que hacen todo. Misma voz/tiempos que y02.

const Y = [3000, 2300, 1600, 900];
const AN = [2600, 2050, 1500, 950];
const ALTO = 700;
const COL = ['#74acdf', '#ff4a3d', '#ffc83d', '#3ddc84'];
const CARA = (i: number) => Y[i] + 400;
const CIMA = {x: 0, y: 470};
const CTA = {x: 2800, y: 1500};
const mix = (c: string, k: number, con = '#0b0a09') => `color-mix(in srgb, ${c} ${k}%, ${con})`;

export const metadataY03: CalculateMetadataFunction<PropsTL> = async () => {
  const res = await fetch(staticFile('voz/y02-piramide-comunidad/timeline.json'));
  const timeline = (await res.json()) as TL;
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + 2600;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {timeline}};
};

const Escalon: React.FC<{i: number; activo: boolean; titulo: string}> = ({i, activo, titulo}) => {
  const w = AN[i], b = 70, c = COL[i];
  return (
    <div style={{position: 'absolute', left: -w / 2, top: Y[i], width: w, height: ALTO}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${b}px 0, ${w - b}px 0, 100% 100%, 0 100%)`, background: `linear-gradient(180deg, ${mix(c, activo ? 30 : 18)} 0%, ${mix(c, activo ? 10 : 5)} 100%)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: b, height: '100%', clipPath: 'polygon(100% 0, 100% 100%, 0 100%)', background: mix(c, 30)}} />
      <div style={{position: 'absolute', right: 0, top: 0, width: b, height: '100%', clipPath: 'polygon(0 0, 100% 100%, 0 100%)', background: 'rgba(0,0,0,0.4)'}} />
      <div style={{position: 'absolute', left: b, right: b, top: 0, height: activo ? 12 : 8, background: c}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 34, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 20}}>
        <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, color: c, lineHeight: 1}}>{String(i + 1).padStart(2, '0')}</span>
        <span style={{fontFamily: F.pesada, fontSize: 48, color: C.tinta, letterSpacing: 1}}>{titulo}</span>
      </div>
    </div>
  );
};

export const Bandera: React.FC<{w: number; t: number}> = ({w, t}) => {
  const h = w * 0.62, n = 24;
  const ola = (x: number) => Math.sin(x * 6 + t * 7) * w * 0.035 * x;
  const franja = (y0: number, y1: number, color: string) => {
    const top = Array.from({length: n + 1}, (_, k) => { const x = k / n; return `${x * w},${y0 * h + ola(x)}`; });
    const bot = Array.from({length: n + 1}, (_, k) => { const x = 1 - k / n; return `${x * w},${y1 * h + ola(x)}`; });
    return <polygon points={[...top, ...bot].join(' ')} fill={color} />;
  };
  return (
    <svg width={w} height={h * 1.15} style={{overflow: 'visible'}}>
      {franja(0, 0.34, '#74acdf')}{franja(0.33, 0.67, '#ffffff')}{franja(0.66, 1, '#74acdf')}
      <g transform={`translate(${w * 0.5}, ${h * 0.5 + ola(0.5)})`}>
        {Array.from({length: 16}).map((_, k) => <line key={k} x1={0} y1={0} x2={Math.cos((k / 16) * Math.PI * 2) * h * 0.13} y2={Math.sin((k / 16) * Math.PI * 2) * h * 0.13} stroke="#f6b40e" strokeWidth={w * 0.012} />)}
        <circle r={h * 0.075} fill="#f6b40e" stroke="#85340a" strokeWidth={w * 0.004} />
      </g>
    </svg>
  );
};

export const Celu: React.FC<{w: number; children?: React.ReactNode; borde?: string}> = ({w, children, borde = '#2a2724'}) => (
  <div style={{width: w, height: w * 2.05, borderRadius: w * 0.14, background: '#050505', padding: w * 0.04, boxSizing: 'border-box', boxShadow: `0 30px 70px rgba(0,0,0,0.6), inset 0 0 0 3px ${borde}`}}>
    <div style={{width: '100%', height: '100%', borderRadius: w * 0.1, overflow: 'hidden', position: 'relative', background: '#000'}}>{children}</div>
  </div>
);

export const Billete: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 120, height: 58, borderRadius: 8, background: 'linear-gradient(135deg, #7fe0a8, #2fae6a)', border: '3px solid #1d6b43', transform: `rotate(${r}deg)`, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 34, color: '#0d3d24'}}>$</div>
);

export const Y03: React.FC<PropsTL> = ({timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  const W = buscador(timeline);
  const w = {
    noventa: W('noventa'), argentinos: W('argentinos'), claude: W('Claude', 'gancho'), escalon: W('escalón', 'gancho'), bajo: W('bajo.'), vos: W('¿Vos'),
    e1: W('Escalón', 'e1'), nunca: W('nunca'), primer: W('Primer'), foto: W('foto'), explica: W('explica'), criollo: W('criollo.'),
    e2: W('Escalón', 'e2'), google: W('Google.'), pedis: W('pedís'), cualquier: W('cualquier'), dale: W('Dale'), rol: W('rol'), contexto: W('contexto,'), arma2: W('arma', 'e2'), guion2: W('guion', 'e2'), entero: W('entero.'),
    e3: W('Escalón', 'e3'), creas: W('creás'), robots: W('Robots'), idea: W('idea,'), guion3: W('guion', 'e3'), titulo: W('título'), todos: W('todos'), asi: W('Así'), millones: W('millones'), vistas: W('vistas.'),
    e4: W('Escalón', 'e4'), negocio: W('negocio.'), contesta: W('contesta'), presupuestos: W('presupuestos'), devuelve: W('devuelve', 'e4'), horas: W('horas'),
    cima: W('cima:'), primera: W('primera'), comunidad: W('comunidad', 'cima'), gratis: W('Gratis:'), prompt: W('prompt'), demos: W('demos'), camino: W('camino'), subir: W('subir'), cada: W('cada', 'cima', 1),
    comenta: W('Comentá'), comu: W('COMUNIDAD', 'cta'), agregamos: W('agregamos.'),
  };
  const enviar = w.comu + 0.9;
  const activo = (i: number) => [t < w.e2, t >= w.e2 && t < w.e3, t >= w.e3 && t < w.e4, t >= w.e4 && t < w.cima][i];

  const K: Llave[] = [
    [0, 0, 1900, 0.42], [w.argentinos, 0, 1960, 0.44, 1],
    [w.escalon, 0, CARA(0) - 40, 0.78, -2], [w.vos, 0, 1950, 0.43, 2],
    [w.e1, 0, CARA(0), 0.98], [w.foto, 0, CARA(0) + 40, 1.25, -2], [w.explica, 220, CARA(0) + 40, 1.2, 2], [w.criollo, 0, CARA(0) + 20, 1.0],
    [w.e2, 0, CARA(1), 0.98], [w.pedis, 120, CARA(1) - 140, 1.25, 2], [w.cualquier, 0, CARA(1) + 30, 1.15, -2], [w.dale, 60, CARA(1) - 80, 1.1], [w.guion2, 120, CARA(1) + 40, 1.08, 2],
    [w.e3, 0, CARA(2), 0.92], [w.robots, -360, CARA(2) + 20, 1.35, -2], [w.guion3, 0, CARA(2) + 20, 1.35], [w.titulo, 360, CARA(2) + 20, 1.35, 2], [w.todos, 0, CARA(2) + 30, 0.9], [w.asi, 0, CARA(2) + 30, 1.0, -1], [w.millones, 170, CARA(2) + 20, 1.2, 2],
    [w.e4, 0, CARA(3), 1.0], [w.contesta, -250, CARA(3) + 40, 1.35, -2], [w.presupuestos, 250, CARA(3) + 40, 1.35, 2], [w.devuelve, 0, CARA(3) + 60, 1.05],
    [w.cima, CIMA.x, CIMA.y + 150, 0.78], [w.primera, CIMA.x, CIMA.y + 40, 1.0, -2], [w.gratis, CIMA.x, CIMA.y + 230, 0.9, 2], [w.camino, CIMA.x, CIMA.y + 330, 0.98], [w.subir, 0, 1950, 0.43],
    [w.comenta - 0.1, CTA.x, CTA.y + 60, 1.0], [w.agregamos, CTA.x, CTA.y + 120, 0.95, -1],
  ];
  const cam = camara(t, K);
  const golpes = [0, w.argentinos, w.escalon, w.e1, w.foto, w.e2, w.cualquier, w.entero, w.e3, w.millones, w.e4, w.devuelve, w.cima, w.gratis, w.agregamos].map((x) => Math.round(x * fps));
  const sh = temblor(f, golpes, 22);

  const sfx: Sfx[] = [{f: 0, s: 'flash', v: 0.55}, {f: 0, s: 'sub', v: 0.75}];
  K.slice(1).forEach((k) => sfx.push({f: k[0] * fps - 3, s: 'whoosh', v: 0.3}));
  golpes.slice(1).forEach((g) => sfx.push({f: g, s: 'golpe', v: 0.5}));
  sfx.push({f: (w.argentinos - 0.4) * fps, s: 'riser', v: 0.35});
  sfx.push({f: w.foto * fps, s: 'flash', v: 0.45}, {f: w.explica * fps, s: 'pop', v: 0.45});
  for (let i = 0; i < 15; i++) sfx.push({f: (w.pedis + i * 0.045) * fps, s: 'tecla', v: 0.28});
  [w.rol, w.contexto, w.robots, w.idea, w.guion3, w.titulo, w.contesta, w.presupuestos, w.prompt, w.demos, w.camino].forEach((x) => sfx.push({f: x * fps, s: 'pop', v: 0.45}));
  for (let i = 0; i < 12; i++) sfx.push({f: (w.millones + i * 0.06) * fps, s: 'tic', v: 0.25});
  for (let i = 0; i < 10; i++) sfx.push({f: (w.negocio + 0.2 + i * 0.12) * fps, s: 'ding', v: 0.18});
  sfx.push({f: (w.cima - 0.9) * fps, s: 'riser', v: 0.4}, {f: w.cima * fps, s: 'flash', v: 0.35}, {f: w.subir * fps, s: 'riser', v: 0.3});
  for (let i = 0; i < 9; i++) sfx.push({f: (w.comu + i * 0.08) * fps, s: 'tecla', v: 0.4});
  sfx.push({f: enviar * fps, s: 'pop', v: 0.5}, {f: w.agregamos * fps, s: 'ding', v: 0.45});

  const pinI = t >= w.vos && t < w.e1 ? Math.min(3, Math.floor((t - w.vos) / 0.3) % 4) : -1;
  const camino = [[-AN[0] / 2 + 200, Y[0] - 10], [-AN[1] / 2 - 30, Y[0] - 10], [-AN[1] / 2 - 30, Y[1] - 10], [AN[2] / 2 + 30, Y[1] - 10], [AN[2] / 2 + 30, Y[2] - 10], [-AN[3] / 2 - 30, Y[2] - 10], [-AN[3] / 2 - 30, Y[3] - 10], [0, Y[3] - 10], [0, CIMA.y + 300]];
  const largo = camino.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - camino[i][0], p[1] - camino[i][1]), 0);
  const kCam = t01(f, w.subir * fps, (w.cada + 0.6) * fps);
  const plata = Math.round(lerp(120000, 4870000, t01(f, w.negocio * fps, (w.devuelve + 0.5) * fps)));

  // héroe de entrada (pantalla): argentino con el celular y la bandera
  const kIn = t01(f, (w.argentinos - 0.15) * fps, (w.argentinos + 0.25) * fps);
  const kOut = t01(f, (w.escalon - 0.1) * fps, (w.escalon + 0.35) * fps);

  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mundo cam={cam} sh={sh}>
        {/* cielo: halo de color detrás de la pirámide */}
        <div style={{position: 'absolute', left: -2200, top: -600, width: 4400, height: 5000, background: 'radial-gradient(ellipse at 50% 12%, rgba(255,200,61,0.22), rgba(255,122,61,0.10) 30%, rgba(0,0,0,0) 62%)'}} />
        {[0, 1, 2, 3].map((i) => <Escalon key={i} i={i} activo={activo(i)} titulo={['NUNCA LO ABRISTE', 'LO USÁS COMO GOOGLE', 'CREÁS CONTENIDO', 'TU NEGOCIO'][i]} />)}

        {/* ===== 01 celeste: nunca lo abriste ===== */}
        <div style={{position: 'absolute', left: -470, top: CARA(0) - 170}}><Comerciante tipo="novato" pose="quieto" cara={t >= w.explica ? 'feliz' : 'confundido'} objeto="celular" size={300} desfase={5} /></div>
        {t < w.primer && <Abs x={-330} y={CARA(0) - 230}><div style={{fontFamily: F.pesada, fontSize: 130, color: COL[0], transform: `rotate(${Math.sin(t * 4) * 10}deg)`}}>?</div></Abs>}
        <Abs x={60} y={CARA(0) + 60} style={{transform: `translate(-50%,-50%) rotate(-3deg) scale(${t >= w.primer - 0.1 ? pop(t, w.primer - 0.1, 0.3) : 0.9})`}}>
          <div style={{width: 300, height: 380, borderRadius: 16, background: '#f4efe6', padding: 24, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,0.55)', position: 'relative'}}>
            <div style={{fontFamily: F.pesada, fontSize: 30, color: '#1a1714'}}>FACTURA</div>
            <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 19, color: '#8a8178'}}>Luz · bimestre</div>
            {[0.9, 0.7, 0.8, 0.55, 0.75].map((x, i) => <div key={i} style={{height: 12, width: `${x * 100}%`, borderRadius: 6, background: '#d8cfc2', marginTop: 17}} />)}
            <div style={{position: 'absolute', left: 24, right: 24, bottom: 22, display: 'flex', justifyContent: 'space-between', fontFamily: F.pesada, fontSize: 30, color: '#1a1714'}}><span>TOTAL</span><span>$38.200</span></div>
            {t >= w.foto - 0.25 && [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
              <div key={i} style={{position: 'absolute', left: a ? undefined : -16, right: a ? -16 : undefined, top: b ? undefined : -16, bottom: b ? -16 : undefined, width: 60, height: 60, borderLeft: a ? 'none' : `8px solid ${COL[0]}`, borderRight: a ? `8px solid ${COL[0]}` : 'none', borderTop: b ? 'none' : `8px solid ${COL[0]}`, borderBottom: b ? `8px solid ${COL[0]}` : 'none'}} />
            ))}
            <div style={{position: 'absolute', inset: -20, background: '#fff', opacity: t >= w.foto ? 1 - t01(f, w.foto * fps, w.foto * fps + 7) : 0}} />
          </div>
        </Abs>
        {t >= w.explica - 0.1 && t < w.e2 + 0.6 && (
          <Abs x={330} y={CARA(0) + 40} style={{opacity: t01(f, (w.explica - 0.1) * fps, w.explica * fps + 5), transform: `translate(-50%,-50%) translateX(${(1 - t01(f, (w.explica - 0.1) * fps, w.explica * fps + 6)) * 120}px)`}}>
            <div style={{width: 390, borderRadius: 28, background: '#fff', padding: 26, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,0.5)'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Logo marca="claude" size={50} /><span style={{fontFamily: F.ui, fontWeight: 800, fontSize: 28, color: '#1a1714'}}>Claude</span></div>
              <div style={{marginTop: 14, fontFamily: F.ui, fontWeight: 600, fontSize: 28, lineHeight: 1.35, color: '#1a1714'}}>
                <Tipeo t={t} t0={w.explica + 0.1} vel={0.022} texto="Pagás $38.200: $24.100 es lo que consumiste y el resto son impuestos. Gastaste 30% más que el bimestre pasado." />
              </div>
            </div>
          </Abs>
        )}
        <Abs x={330} y={CARA(0) + 270}><Sello t={t} t0={w.criollo} texto="EN CRIOLLO" color={COL[0]} size={60} giro={-5} /></Abs>

        {/* ===== 02 rojo: el pobre que no sabe qué buscar ===== */}
        <div style={{position: 'absolute', left: -560, top: CARA(1) - 200}}><Comerciante tipo={t >= w.entero ? 'pro' : 'novato'} pose={t >= w.entero ? 'festeja' : 'desesperado'} cara={t >= w.entero ? 'feliz' : 'asustado'} size={310} desfase={11} /></div>
        {t < w.entero && ['?', '?', '?'].map((q, i) => <Abs key={i} x={-480 + i * 90} y={CARA(1) - 230 - Math.abs(Math.sin(t * 3 + i)) * 40}><div style={{fontFamily: F.pesada, fontSize: 80 + i * 16, color: COL[1]}}>{q}</div></Abs>)}
        {t < w.entero && <Abs x={-410} y={CARA(1) + 250}><div style={{padding: '8px 18px', borderRadius: 14, background: '#2a1512', border: `3px dashed ${COL[1]}`, fontFamily: F.pesada, fontSize: 34, color: COL[1]}}>BILLETERA: $0</div></Abs>}
        <Abs x={150} y={CARA(1) - 150}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, width: 640, padding: '20px 26px', borderRadius: 50, background: '#fff', boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,0.45)'}}>
            <div style={{width: 38, height: 38, borderRadius: 19, border: '6px solid #8a8178', flexShrink: 0}} />
            <div style={{flex: 1, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center'}}>
              {t >= w.rol && <span style={{padding: '5px 14px', borderRadius: 26, background: COL[1], color: '#fff', fontFamily: F.pesada, fontSize: 24, transform: `scale(${pop(t, w.rol, 0.25)})`, display: 'inline-block'}}>ROL: guionista</span>}
              {t >= w.contexto && <span style={{padding: '5px 14px', borderRadius: 26, background: '#ff7a3d', color: '#fff', fontFamily: F.pesada, fontSize: 24, transform: `scale(${pop(t, w.contexto, 0.25)})`, display: 'inline-block'}}>CONTEXTO: fútbol</span>}
              <Tipeo t={t} t0={w.pedis} vel={0.045} texto="ideas de videos" style={{fontFamily: F.ui, fontWeight: 600, fontSize: 34, color: '#1a1714'}} />
            </div>
          </div>
        </Abs>
        {t >= w.cualquier - 0.3 && t < w.arma2 && (
          <>
            {['Hacé videos de lo que te gusta', 'Usá tendencias', 'Sé constante', 'Interactuá con tu público'].map((x, i) => {
              const cae = t >= w.dale ? (t - w.dale) : 0;
              return <Abs key={x} x={150 + (i % 2 ? 60 : -40)} y={CARA(1) + 10 + i * 70 + cae * cae * 1800} style={{opacity: t01(f, (w.cualquier - 0.25 + i * 0.07) * fps, (w.cualquier + i * 0.07) * fps), transform: `translate(-50%,-50%) rotate(${(i % 2 ? 4 : -3) + cae * 90}deg)`}}><div style={{padding: '12px 22px', borderRadius: 14, background: '#2a2522', fontFamily: F.ui, fontWeight: 600, fontSize: 28, color: C.suave, whiteSpace: 'nowrap'}}>{x}</div></Abs>;
            })}
            <Abs x={360} y={CARA(1) + 20}><Sello t={t} t0={w.cualquier + 0.25} texto="GENÉRICO" color={COL[1]} size={66} giro={8} /></Abs>
          </>
        )}
        {t >= w.arma2 - 0.1 && t < w.e3 + 0.6 && (
          <Abs x={150} y={CARA(1) + 130} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.arma2 - 0.1, 0.3)})`}}>
            <Tarjeta w={640} h={330} style={{padding: 28, border: `3px solid ${COL[1]}`, background: '#1b1311'}}>
              {[['GANCHO', '“El gol que nadie vio venir…”'], ['DESARROLLO', '3 jugadas en 15 segundos'], ['FINAL', '“¿Cuál fue el mejor?”']].map(([a, b], i) => {
                const k = t01(f, (w.guion2 + i * 0.18) * fps, (w.guion2 + i * 0.18) * fps + 7);
                return (
                  <div key={a} style={{display: 'flex', gap: 16, alignItems: 'baseline', marginBottom: 24, opacity: k, transform: `translateX(${(1 - k) * 60}px)`}}>
                    <span style={{fontFamily: F.pesada, fontSize: 26, color: COL[1], width: 200}}>{a}</span>
                    <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 38, color: C.tinta}}>{b}</span>
                  </div>
                );
              })}
              <div style={{position: 'absolute', right: 24, bottom: 20, width: 70, height: 70, borderRadius: 35, background: C.verde, display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 42, color: '#08130c', transform: `scale(${t >= w.entero ? pop(t, w.entero, 0.25) : 0})`}}>✓</div>
            </Tarjeta>
          </Abs>
        )}

        {/* ===== 03 amarillo: 5 robots, 5 videos, 5 estilos (clips reales) ===== */}
        {[['s01', 'STICK'], ['g01', 'VIDEOJUEGO'], ['f01', 'CINE'], ['q01', 'PERSONAS'], ['m4', 'CARTOON']].map(([clip, rot], i) => {
          const x = (i - 2) * 250;
          const on = t >= w.robots + i * 0.12 || t < w.e3 - 0.5;
          const dim = t >= w.asi - 0.1 && t < w.e4 ? 0.25 : 1;
          return (
            <React.Fragment key={clip}>
              <Abs x={x} y={CARA(2) + 30} style={{opacity: dim, transform: `translate(-50%,-50%) scale(${t >= w.robots + i * 0.12 && t < w.robots + i * 0.12 + 0.4 ? pop(t, w.robots + i * 0.12, 0.3) : 1})`}}>
                <Celu w={170} borde={COL[2]}>
                  {on && <OffthreadVideo src={staticFile(`clips/${clip}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
                </Celu>
              </Abs>
              <div style={{position: 'absolute', left: x - 120, top: CARA(2) + 120, opacity: dim}}><Robot size={130} pose="trabaja" emocion="enfocado" desfase={i * 13} /></div>
              <Abs x={x} y={CARA(2) + 245} style={{opacity: dim}}><div style={{padding: '6px 14px', borderRadius: 12, background: COL[2], fontFamily: F.pesada, fontSize: 24, color: '#1a1300', whiteSpace: 'nowrap'}}>{rot}</div></Abs>
            </React.Fragment>
          );
        })}
        {t >= w.idea - 0.1 && t < w.asi && (
          <Abs x={0} y={CARA(2) - 245} style={{display: 'flex', gap: 14}}>
            {[['IDEA', w.idea], ['GUION', w.guion3], ['TÍTULO', w.titulo], ['TODOS LOS DÍAS', w.todos]].map(([l, t0]) => (
              <div key={l as string} style={{transform: `scale(${t >= (t0 as number) ? pop(t, t0 as number, 0.25) : 0})`, padding: '8px 18px', borderRadius: 14, background: '#1a1300', border: `3px solid ${COL[2]}`, fontFamily: F.pesada, fontSize: 30, color: COL[2], whiteSpace: 'nowrap'}}>✓ {l as string}</div>
            ))}
          </Abs>
        )}
        {t >= w.asi - 0.1 && t < w.e4 + 0.6 && (
          <>
            <Abs x={-230} y={CARA(2) + 40} style={{transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(t, w.asi - 0.1, 0.3)})`}}><Telefono w={250} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
            <Abs x={200} y={CARA(2) - 20} style={{textAlign: 'center', opacity: t >= w.millones - 0.1 ? 1 : 0}}>
              <Contador t={t} t0={w.millones - 0.1} t1={w.millones + 0.8} b={2798400} size={86} color={COL[2]} />
              <div style={{fontFamily: F.pesada, fontSize: 44, color: C.tinta}}>VISTAS</div>
              <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 38, color: C.suave}}>un solo canal · sin cara</div>
            </Abs>
            <Abs x={200} y={CARA(2) + 200}><Sello t={t} t0={w.vistas} texto="REAL" color={C.verde} size={66} giro={-6} /></Abs>
          </>
        )}

        {/* ===== 04 verde: negocio facturando con robots ===== */}
        <div style={{position: 'absolute', left: -440, top: Y[3] + 150, width: 880, height: 520}}>
          {/* toldo */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 70, display: 'flex', borderRadius: '14px 14px 0 0', overflow: 'hidden'}}>{Array.from({length: 11}).map((_, k) => <div key={k} style={{flex: 1, background: k % 2 ? '#f4efe6' : COL[3]}} />)}</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, height: 26, background: `repeating-radial-gradient(circle at 20px -6px, ${COL[3]} 0 22px, transparent 23px 40px)`, backgroundSize: '40px 26px'}} />
          {/* vidriera */}
          <div style={{position: 'absolute', left: 20, right: 20, top: 96, bottom: 0, background: 'linear-gradient(180deg, #13251b, #0c1510)', border: `4px solid ${mix(COL[3], 60)}`, borderTop: 'none'}} />
          {/* caja registradora con facturación */}
          <div style={{position: 'absolute', left: 300, top: 120, width: 300, padding: '14px 10px', borderRadius: 14, background: '#081a10', border: `3px solid ${COL[3]}`, textAlign: 'center'}}>
            <div style={{fontFamily: F.pesada, fontSize: 20, color: COL[3], letterSpacing: 2}}>VENTAS DEL MES</div>
            <div style={{fontFamily: F.pesada, fontSize: 46, color: '#eafff2', fontVariantNumeric: 'tabular-nums'}}>${plata.toLocaleString('es-AR')}</div>
          </div>
          <div style={{position: 'absolute', left: 330, top: 260}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="mate" size={230} desfase={3} /></div>
          <div style={{position: 'absolute', left: 20, top: 240}}><Robot size={170} pose="trabaja" emocion="feliz" desfase={4} /></div>
          <div style={{position: 'absolute', left: 660, top: 240}}><Robot size={170} pose="trabaja" emocion="feliz" desfase={21} /></div>
          {/* globos de chat respondidos (robot izq) */}
          {t >= w.contesta - 0.1 && ['¿Precio?', '¿Turno?', '¿Envío?'].map((q, i) => (
            <div key={q} style={{position: 'absolute', left: 24 + i * 8, top: 120 + i * 40, transform: `scale(${pop(t, w.contesta + i * 0.18, 0.22)})`, transformOrigin: 'left', display: 'flex', gap: 6, alignItems: 'center', padding: '5px 12px', borderRadius: 14, background: '#fff', fontFamily: F.ui, fontWeight: 700, fontSize: 20, color: '#1a1714'}}>{q} <span style={{color: '#1faa59'}}>✓✓</span></div>
          ))}
          {/* presupuesto (robot der) */}
          {t >= w.presupuestos - 0.1 && (
            <div style={{position: 'absolute', left: 690, top: 110, width: 150, height: 120, borderRadius: 10, background: '#f4efe6', padding: 10, boxSizing: 'border-box', transform: `rotate(5deg) scale(${pop(t, w.presupuestos, 0.25)})`}}>
              <div style={{fontFamily: F.pesada, fontSize: 15, color: '#1a1714'}}>PRESUPUESTO</div>
              {[0.8, 0.6, 0.7].map((x, i) => <div key={i} style={{height: 8, width: `${x * 100}%`, borderRadius: 4, background: '#d8cfc2', marginTop: 10}} />)}
              <div style={{fontFamily: F.pesada, fontSize: 15, color: '#1faa59', marginTop: 8}}>ENVIADO ✓</div>
            </div>
          )}
        </div>
        {/* lluvia de billetes */}
        {t >= w.negocio && t < w.cima + 0.6 && Array.from({length: 14}).map((_, k) => {
          const tt = (t - w.negocio) * 0.9 + k * 0.23;
          const ciclo = tt % 1.6;
          return <Billete key={k} x={-470 + ((k * 137) % 900)} y={Y[3] + 40 + ciclo * 600} r={Math.sin(tt * 5 + k) * 40} />;
        })}
        {t >= w.devuelve - 0.1 && t < w.cima + 0.6 && (
          <Abs x={0} y={CARA(3) + 60} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.devuelve - 0.1, 0.3)})`}}>
            <div style={{width: 600, padding: '28px 34px', borderRadius: 30, background: COL[3], display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
              <svg width={110} height={110} viewBox="0 0 130 130">
                <circle cx={65} cy={65} r={56} fill="none" stroke="#08130c" strokeWidth={10} />
                <line x1={65} y1={65} x2={65 + 40 * Math.sin(-t * 7)} y2={65 - 40 * Math.cos(-t * 7)} stroke="#08130c" strokeWidth={10} strokeLinecap="round" />
                <line x1={65} y1={65} x2={65 + 26 * Math.sin(-t * 0.8)} y2={65 - 26 * Math.cos(-t * 0.8)} stroke="#08130c" strokeWidth={10} strokeLinecap="round" />
              </svg>
              <div style={{fontFamily: F.pesada, fontSize: 60, color: '#08130c', lineHeight: 1}}>HORAS<br /><span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 50}}>de vuelta, cada semana</span></div>
            </div>
          </Abs>
        )}

        {/* ===== CIMA: Claude en Acción ===== */}
        <div style={{position: 'absolute', left: -230, top: CIMA.y - 470}}><Bandera w={460} t={t} /></div>
        <Abs x={CIMA.x} y={CIMA.y + 120} style={{transform: `translate(-50%,-50%) scale(${t >= w.cima - 0.15 ? pop(t, w.cima - 0.15, 0.35) : 0.9})`}}>
          <div style={{width: 860, borderRadius: 40, background: 'linear-gradient(180deg, #221c17, #131110)', border: `3px solid #ff7a3d`, padding: '40px 44px', boxSizing: 'border-box', boxShadow: '0 40px 100px rgba(0,0,0,0.65)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
              <div style={{width: 116, height: 116, borderRadius: 30, background: '#ff7a3d', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={76} ficha={false} color="#fff" /></div>
              <div>
                <div style={{fontFamily: F.pesada, fontSize: 62, color: C.tinta, lineHeight: 1}}>CLAUDE</div>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 68, color: '#ff7a3d', lineHeight: 1}}>en Acción</div>
              </div>
            </div>
            <div style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: 60, height: 40, borderRadius: 6, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}><div style={{flex: 1, background: '#74acdf'}} /><div style={{flex: 1, background: '#fff'}} /><div style={{flex: 1, background: '#74acdf'}} /></div>
              <span style={{fontFamily: F.pesada, fontSize: 38, color: C.tinta}}>COMUNIDAD DE IA · ARGENTINA</span>
            </div>
            {t >= w.prompt - 0.1 && (
              <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
                {[['1 PROMPT NUEVO', 'cada semana', w.prompt, COL[0]], ['DEMOS REALES', 'robots trabajando', w.demos, COL[2]], ['EL CAMINO', 'escalón por escalón', w.camino, COL[3]]].map(([a, b, t0, c]) => {
                  const k = t01(f, ((t0 as number) - 0.1) * fps, (t0 as number) * fps + 6);
                  return (
                    <div key={a as string} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 22px', borderRadius: 20, background: C.superficie2, borderLeft: `8px solid ${c as string}`, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
                      <span style={{fontFamily: F.pesada, fontSize: 38, color: C.tinta}}>{a as string}</span>
                      <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 36, color: C.suave}}>{b as string}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Abs>
        <Abs x={CIMA.x + 330} y={CIMA.y - 160}><Sello t={t} t0={w.primera} texto="LA PRIMERA" color="#ff7a3d" size={62} giro={7} /></Abs>
        <Abs x={CIMA.x - 330} y={CIMA.y - 160}><Sello t={t} t0={w.gratis} texto="GRATIS" color={C.verde} size={90} giro={-8} /></Abs>
        {/* confeti en la cima */}
        {t >= w.cima && t < w.comenta && Array.from({length: 40}).map((_, k) => {
          const tt = t - w.cima;
          const x = Math.sin(k * 91.7) * 600, vy = 300 + (k % 7) * 60;
          return <div key={k} style={{position: 'absolute', left: x + Math.sin(tt * 3 + k) * 40, top: CIMA.y - 600 + ((tt * vy + k * 53) % 1400), width: 18, height: 30, background: ['#74acdf', '#fff', '#ff7a3d', '#ffc83d', '#3ddc84'][k % 5], transform: `rotate(${tt * 300 + k * 40}deg)`, opacity: 0.85}} />;
        })}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          <polyline points={camino.map((p) => p.join(',')).join(' ')} fill="none" stroke="#ff7a3d" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - kCam)} opacity={t >= w.subir ? 1 : 0} />
        </svg>

        {/* VOS: marcador que salta de escalón en escalón */}
        {pinI >= 0 && (
          <Abs x={AN[pinI] / 2 + 330} y={Y[pinI] + 250} style={{display: 'flex', alignItems: 'center', gap: 30}}>
            <div style={{width: 0, height: 0, borderRight: `110px solid ${COL[pinI]}`, borderTop: '70px solid transparent', borderBottom: '70px solid transparent'}} />
            <div style={{fontFamily: F.pesada, fontSize: 210, color: COL[pinI], whiteSpace: 'nowrap'}}>¿VOS?</div>
          </Abs>
        )}

        {/* ===== CTA ===== */}
        {t >= w.comenta - 0.8 && (
          <div style={{position: 'absolute', left: CTA.x, top: CTA.y}}>
            <div style={{position: 'absolute', left: -230, top: -720}}><Bandera w={460} t={t} /></div>
            <Abs x={0} y={-330}><div style={{fontFamily: F.pesada, fontSize: 80, color: C.suave, opacity: t01(f, (w.comenta - 0.1) * fps, w.comenta * fps + 4)}}>COMENTÁ</div></Abs>
            <Abs x={0} y={-160}><Tipo t={t} t0={w.comu - 0.05} texto="COMUNIDAD" size={150} color="#ff7a3d" /></Abs>
            <Abs x={0} y={60}><Comentario t={t} t0={w.comu} palabra="COMUNIDAD" enviar={enviar} /></Abs>
            <Abs x={0} y={330} style={{display: 'flex', flexWrap: 'wrap', gap: 14, width: 860, justifyContent: 'center'}}>
              {['Lu', 'Fede', 'Caro', 'Nico', 'Sofi', 'Juan', 'Meli', 'Tomi'].map((n, i) => {
                const k = t >= w.agregamos + i * 0.09 ? pop(t, w.agregamos + i * 0.09, 0.22) : 0;
                return <div key={n} style={{transform: `scale(${k})`, padding: '12px 24px', borderRadius: 40, background: [COL[0], '#fff', COL[2], COL[3]][i % 4], fontFamily: F.ui, fontWeight: 800, fontSize: 32, color: '#111'}}>+ {n}</div>;
              })}
            </Abs>
            <Abs x={0} y={520}><Sello t={t} t0={w.agregamos} texto="TE AGREGAMOS" color={C.verde} size={84} giro={-4} /></Abs>
          </div>
        )}
      </Mundo>

      {/* ===== GANCHO en pantalla: 90% + argentino con celular y bandera ===== */}
      {t < w.escalon + 0.4 && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(180deg, rgba(11,10,9,0.92) 55%, rgba(11,10,9,0))', opacity: 1 - kOut}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', transform: `translateY(${-kOut * 500}px)`}}>
            <span style={{fontFamily: F.pesada, fontSize: 330, color: '#ff7a3d', letterSpacing: -12, lineHeight: 0.9, textShadow: '0 12px 0 rgba(0,0,0,0.5)'}}>90</span>
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 260, color: '#ff7a3d', lineHeight: 0.9}}>%</span>
            <div style={{fontFamily: F.pesada, fontSize: 62, color: C.tinta, marginTop: 10, opacity: t01(f, (w.argentinos - 0.1) * fps, w.argentinos * fps + 4), textShadow: '0 6px 0 rgba(0,0,0,0.6)'}}>DE LOS ARGENTINOS</div>
          </div>
          {t >= w.argentinos - 0.2 && (
            <div style={{position: 'absolute', left: 540, top: 1180, transform: `translate(-50%,-50%) translateY(${(1 - kIn) * 900 + kOut * 1200}px) scale(${lerp(1.25, 1, kIn) * lerp(1, 0.3, kOut)})`}}>
              <div style={{position: 'absolute', left: -380, top: -330, transform: 'rotate(-6deg)'}}><Bandera w={760} t={t} /></div>
              <div style={{position: 'absolute', left: -300, top: -300}}><Comerciante tipo="pro" pose="quieto" cara="feliz" objeto="celular" size={600} desfase={7} /></div>
              <div style={{position: 'absolute', left: 150, top: -120, transform: `rotate(8deg) scale(${t >= w.claude - 0.05 ? pop(t, w.claude - 0.05, 0.3) : 0})`}}>
                <Celu w={190} borde="#ff7a3d"><div style={{position: 'absolute', inset: 0, background: '#f4efe6', display: 'grid', placeItems: 'center'}}><div style={{textAlign: 'center'}}><Logo marca="claude" size={100} /><div style={{fontFamily: F.pesada, fontSize: 30, color: '#1a1714', marginTop: 10}}>Claude</div></div></div></Celu>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: 0.75 * (1 - t01(f, 0, 6)), pointerEvents: 'none'}} />
      <Subs palabras={timeline.palabras} resaltar={['Claude', 'noventa', 'bajo', 'Google', 'rol', 'contexto', 'Robots', 'millones', 'negocio', 'horas', 'Acción', 'comunidad', 'Gratis', 'COMUNIDAD']} top={1570} />
      <Grano fuerza={0.08} />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile(timeline.audio)} />
    </AbsoluteFill>
  );
};
