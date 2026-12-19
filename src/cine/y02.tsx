import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, Grano, PistaSfx, Subs, lerp, t01, temblor, type Sfx} from './base';
import {Abs, Comentario, Contador, Mundo, Puesto, Sello, Tachar, Tarjeta, Telefono, Tipo, buscador, camara, pop, type Llave, type PropsTL, type TL} from './kit2';
import {Tipeo} from './ocomun';
import {Logo} from '../fx/Logo';

// y02 "La escalera de Claude" (promo de la comunidad): UN mundo = escalera/pirámide de piedra de 4 escalones
// + la cima. La cámara arranca abajo con la multitud, sube escalón por escalón entrando en la cara de cada uno
// (ahí vive el ejemplo literal) y termina en la cima: Claude en Acción. Cierre: comentá COMUNIDAD.

const Y = [3000, 2300, 1600, 900]; // borde superior de cada escalón
const AN = [2600, 2050, 1500, 950]; // ancho de cada escalón
const ALTO = 700;
const CARA = (i: number) => Y[i] + 390; // centro del ejemplo en la cara del escalón
const CIMA = {x: 0, y: 520};
const CTA = {x: 2700, y: 1500};

export const metadataY02: CalculateMetadataFunction<PropsTL> = async () => {
  const res = await fetch(staticFile('voz/y02-piramide-comunidad/timeline.json'));
  const timeline = (await res.json()) as TL;
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + 2600;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {timeline}};
};

const Escalon: React.FC<{i: number; t: number; t0: number; activo: boolean; titulo: string}> = ({i, t, t0, activo, titulo}) => {
  const w = AN[i], bisel = 70;
  const k = t01(t * 30, t0 * 30, t0 * 30 + 8);
  return (
    <div style={{position: 'absolute', left: -w / 2, top: Y[i], width: w, height: ALTO}}>
      {/* cara frontal con bisel lateral = volumen */}
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${bisel}px 0, ${w - bisel}px 0, 100% 100%, 0 100%)`, background: activo ? 'linear-gradient(180deg, #24201c 0%, #14110f 100%)' : 'linear-gradient(180deg, #1a1714 0%, #0f0d0b 100%)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: bisel, height: '100%', clipPath: 'polygon(100% 0, 100% 100%, 0 100%)', background: 'rgba(255,255,255,0.035)'}} />
      <div style={{position: 'absolute', right: 0, top: 0, width: bisel, height: '100%', clipPath: 'polygon(0 0, 100% 100%, 0 100%)', background: 'rgba(0,0,0,0.35)'}} />
      {/* canto superior iluminado */}
      <div style={{position: 'absolute', left: bisel, right: bisel, top: 0, height: 6, background: activo ? C.naranja : 'rgba(244,239,230,0.18)'}} />
      {/* rótulo */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 46, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 22, opacity: k}}>
        <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, color: activo ? C.naranja : C.suave, lineHeight: 1}}>{String(i + 1).padStart(2, '0')}</span>
        <span style={{fontFamily: F.pesada, fontSize: 46, color: activo ? C.tinta : C.suave, letterSpacing: 1}}>{titulo}</span>
      </div>
    </div>
  );
};

const Persona: React.FC<{x: number; y: number; on: boolean; c: string}> = ({x, y, on, c}) => (
  <div style={{position: 'absolute', left: x - 11, top: y - 46, width: 22, height: 46, opacity: on ? 1 : 0, transform: `scaleY(${on ? 1 : 0.2})`, transformOrigin: 'bottom'}}>
    <div style={{width: 18, height: 18, borderRadius: 9, background: c, margin: '0 auto'}} />
    <div style={{width: 22, height: 26, borderRadius: '11px 11px 4px 4px', background: c, marginTop: 2}} />
  </div>
);

export const Y02: React.FC<PropsTL> = ({timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  const W = buscador(timeline);
  const w = {
    noventa: W('noventa'), argentinos: W('argentinos'), claude: W('Claude', 'gancho'), escalon: W('escalón', 'gancho'), bajo: W('bajo.'), vos: W('¿Vos'), estas: W('estás?'),
    e1: W('Escalón', 'e1'), nunca: W('nunca'), primer: W('Primer'), foto: W('foto'), factura: W('factura'), explica: W('explica'), criollo: W('criollo.'),
    e2: W('Escalón', 'e2'), google: W('Google.'), pedis: W('pedís'), cualquier: W('cualquier'), dale: W('Dale'), rol: W('rol'), contexto: W('contexto,'), arma2: W('arma', 'e2'), guion2: W('guion', 'e2'), entero: W('entero.'),
    e3: W('Escalón', 'e3'), creas: W('creás'), robots: W('Robots'), idea: W('idea,'), guion3: W('guion', 'e3'), titulo: W('título'), todos: W('todos'), asi: W('Así'), millones: W('millones'), vistas: W('vistas.'),
    e4: W('Escalón', 'e4'), negocio: W('negocio.'), contesta: W('contesta'), presupuestos: W('presupuestos'), devuelve: W('devuelve'), horas: W('horas'), semana4: W('semana.', 'e4'),
    cima: W('cima:'), accion: W('Acción,'), primera: W('primera'), comunidad: W('comunidad', 'cima'), argentina: W('argentina'), gratis: W('Gratis:'), prompt: W('prompt'), demos: W('demos'), camino: W('camino'), subir: W('subir'), cada: W('cada', 'cima', 1),
    comenta: W('Comentá'), comu: W('COMUNIDAD', 'cta'), agregamos: W('agregamos.'),
    fin: timeline.tramos[timeline.tramos.length - 1].finMs / 1000,
  };
  const enviar = w.comu + 0.9;
  const activo = (i: number) => [t >= w.escalon && t < w.e2, t >= w.e2 && t < w.e3, t >= w.e3 && t < w.e4, t >= w.e4 && t < w.cima][i];

  const K: Llave[] = [
    [0, 0, CARA(0) - 120, 1.25], [w.argentinos, 0, Y[0] - 60, 0.82, -2], [w.claude, 0, Y[0] + 80, 0.95, 1],
    [w.escalon, 0, 2200, 0.38], [w.vos, 0, 2000, 0.4, 2],
    [w.e1, 0, CARA(0) - 40, 0.98], [w.foto, -170, CARA(0) + 40, 1.3, -2], [w.explica, 170, CARA(0) + 40, 1.25, 2], [w.criollo, 0, CARA(0), 1.0],
    [w.e2, 0, CARA(1) - 40, 0.98], [w.pedis, 0, CARA(1) - 140, 1.3, 2], [w.cualquier, 0, CARA(1) + 20, 1.2, -2], [w.dale, 0, CARA(1) - 100, 1.15], [w.guion2, 0, CARA(1) + 40, 1.05, 2],
    [w.e3, 0, CARA(2) - 40, 0.9], [w.robots, -330, CARA(2) + 20, 1.2, -2], [w.guion3, 0, CARA(2) + 20, 1.2], [w.titulo, 330, CARA(2) + 20, 1.2, 2], [w.todos, 0, CARA(2) + 120, 0.95], [w.asi, 0, CARA(2) + 30, 1.0, -1], [w.millones, 180, CARA(2) + 20, 1.25, 2],
    [w.e4, 0, CARA(3) - 40, 1.0], [w.contesta, -10, CARA(3) - 60, 1.2, -2], [w.presupuestos, 0, CARA(3) + 40, 1.2, 2], [w.horas, 0, CARA(3) + 60, 1.15],
    [w.cima, CIMA.x, CIMA.y + 200, 0.78], [w.primera, CIMA.x, CIMA.y - 20, 1.05, -2], [w.gratis, CIMA.x, CIMA.y + 260, 0.9, 2], [w.camino, CIMA.x, CIMA.y + 380, 1.0], [w.subir, 0, 2100, 0.36],
    [w.comenta - 0.1, CTA.x, CTA.y + 60, 1.0], [w.agregamos, CTA.x, CTA.y + 120, 0.95, -1],
  ];
  const cam = camara(t, K);
  const golpes = [0, w.noventa, w.bajo, w.e1, w.foto, w.e2, w.cualquier, w.entero, w.e3, w.millones, w.e4, w.horas, w.cima, w.gratis, w.agregamos].map((x) => Math.round(x * fps));
  const sh = temblor(f, golpes, 20);

  const sfx: Sfx[] = [{f: 0, s: 'flash', v: 0.55}, {f: 0, s: 'sub', v: 0.7}];
  K.slice(1).forEach((k) => sfx.push({f: k[0] * fps - 3, s: 'whoosh', v: 0.3}));
  golpes.slice(1).forEach((g) => sfx.push({f: g, s: 'golpe', v: 0.5}));
  for (let i = 0; i < 18; i++) sfx.push({f: (w.argentinos + i * 0.03) * fps, s: 'tic', v: 0.2});
  sfx.push({f: w.foto * fps, s: 'flash', v: 0.45}, {f: w.explica * fps, s: 'pop', v: 0.45}, {f: w.criollo * fps, s: 'golpe', v: 0.4});
  for (let i = 0; i < 15; i++) sfx.push({f: (w.pedis + i * 0.045) * fps, s: 'tecla', v: 0.28});
  [w.rol, w.contexto, w.robots, w.guion3, w.titulo, w.contesta, w.presupuestos, w.prompt, w.demos, w.camino].forEach((x) => sfx.push({f: x * fps, s: 'pop', v: 0.45}));
  for (let i = 0; i < 7; i++) sfx.push({f: (w.todos + 0.1 + i * 0.07) * fps, s: 'tic', v: 0.3});
  for (let i = 0; i < 12; i++) sfx.push({f: (w.millones + i * 0.06) * fps, s: 'tic', v: 0.25});
  sfx.push({f: (w.cima - 0.9) * fps, s: 'riser', v: 0.4}, {f: w.cima * fps, s: 'flash', v: 0.35}, {f: w.subir * fps, s: 'riser', v: 0.3});
  for (let i = 0; i < 9; i++) sfx.push({f: (w.comu + i * 0.08) * fps, s: 'tecla', v: 0.4});
  sfx.push({f: enviar * fps, s: 'pop', v: 0.5}, {f: w.agregamos * fps, s: 'ding', v: 0.45});

  // multitud: muchos abajo, casi nadie arriba (parados en el canto de cada escalón)
  const gente: {x: number; y: number; i: number; c: string}[] = [];
  [150, 34, 10, 4].forEach((n, i) => {
    const borde = i < 3 ? AN[i + 1] / 2 + 40 : 340, ext = AN[i] / 2 - 90;
    for (let j = 0; j < n; j++) {
      const r = Math.abs(Math.sin(j * 12.9898 + i * 78.233) * 43758.5453) % 1;
      const lado = j % 2 ? 1 : -1;
      gente.push({i, x: lado * (borde + r * (ext - borde)), y: Y[i] + 4 + ((j * 7) % 3) * 8, c: j % 3 === 0 ? '#74acdf' : j % 3 === 1 ? '#f4efe6' : 'rgba(244,239,230,0.6)'});
    }
  });
  const pinI = t < w.vos ? -1 : t < w.e1 ? Math.min(3, Math.floor((t - w.vos) / 0.3) % 4) : -1;

  // camino naranja que sube por la escalera (cierre de la cima)
  const camino = [[-AN[0] / 2 + 200, Y[0] - 10], [-AN[1] / 2 - 30, Y[0] - 10], [-AN[1] / 2 - 30, Y[1] - 10], [AN[2] / 2 + 30, Y[1] - 10], [AN[2] / 2 + 30, Y[2] - 10], [-AN[3] / 2 - 30, Y[2] - 10], [-AN[3] / 2 - 30, Y[3] - 10], [0, Y[3] - 10], [0, CIMA.y + 300]];
  const largo = camino.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - camino[i][0], p[1] - camino[i][1]), 0);
  const kCam = t01(f, w.subir * fps, (w.cada + 0.6) * fps);

  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mundo cam={cam} sh={sh}>
        {/* luz de la cima, cono suave hacia abajo */}
        <div style={{position: 'absolute', left: -1400, top: CIMA.y - 400, width: 2800, height: 3600, background: 'radial-gradient(ellipse at 50% 0%, rgba(255,122,61,0.13), rgba(255,122,61,0) 60%)', opacity: t >= w.cima - 0.3 || t < w.e1 ? 1 : 0.4}} />
        {[0, 1, 2, 3].map((i) => <Escalon key={i} i={i} t={t} t0={i === 0 ? w.e1 - 0.3 : w.escalon + i * 0.08} activo={activo(i)} titulo={['NUNCA LO ABRISTE', 'LO USÁS COMO GOOGLE', 'CREÁS CONTENIDO', 'TU NEGOCIO'][i]} />)}
        {gente.map((g, j) => <Persona key={j} x={g.x} y={g.y} c={g.c} on={g.i === 0 ? t >= w.argentinos + (j % 150) * 0.004 : t >= w.escalon + 0.2 + g.i * 0.12} />)}

        {/* ---------- GANCHO: 90% ---------- */}
        {t < w.e1 && (
          <>
            <Abs x={0} y={CARA(0) - 180} style={{display: 'flex', alignItems: 'baseline'}}>
              <span style={{fontFamily: F.pesada, fontSize: 400, color: C.naranja, lineHeight: 0.9, letterSpacing: -14}}>90</span>
              <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 300, color: C.naranja, lineHeight: 0.9}}>%</span>
            </Abs>
            <Abs x={0} y={CARA(0) + 110} style={{opacity: t01(f, (w.argentinos - 0.1) * fps, w.argentinos * fps + 5), fontFamily: F.pesada, fontSize: 70, color: C.tinta, whiteSpace: 'nowrap'}}>DE LOS ARGENTINOS</Abs>
            <Abs x={0} y={CARA(0) + 230} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: t >= w.claude ? 1 : 0, transform: `translate(-50%,-50%) scale(${pop(t, w.claude - 0.05, 0.3)})`}}>
              <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: C.suave}}>que usan</span>
              <Logo marca="claude" size={86} />
              <span style={{fontFamily: F.pesada, fontSize: 70, color: C.tinta}}>CLAUDE</span>
            </Abs>
            <div style={{position: 'absolute', left: -AN[0] / 2 - 30, top: Y[0] - 30, width: AN[0] + 60, height: ALTO + 60, border: `14px solid ${C.naranja}`, borderRadius: 30, opacity: t >= w.bajo ? 0.6 + 0.4 * Math.sin(t * 9) : 0}} />
            {pinI >= 0 && (
              <Abs x={AN[pinI] / 2 + 340} y={Y[pinI] + 200} style={{display: 'flex', alignItems: 'center', gap: 34}}>
                <div style={{width: 0, height: 0, borderRight: `110px solid ${C.naranja}`, borderTop: '70px solid transparent', borderBottom: '70px solid transparent'}} />
                <div style={{fontFamily: F.pesada, fontSize: 210, color: C.naranja, whiteSpace: 'nowrap'}}>¿VOS?</div>
              </Abs>
            )}
          </>
        )}

        {/* ---------- E1: foto a la factura, Claude la explica ---------- */}
        {t >= w.e1 - 0.6 && t < w.e2 + 0.6 && (
          <>
            <Abs x={-200} y={CARA(0) + 40} style={{transform: `translate(-50%,-50%) rotate(-3deg) scale(${pop(t, w.primer - 0.1, 0.3)})`}}>
              <div style={{width: 380, height: 470, borderRadius: 18, background: '#f4efe6', padding: 30, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,0.55)', position: 'relative'}}>
                <div style={{fontFamily: F.pesada, fontSize: 34, color: '#1a1714'}}>FACTURA</div>
                <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 22, color: '#8a8178'}}>Servicio de luz · bimestre</div>
                {[0.9, 0.7, 0.8, 0.55, 0.75, 0.6].map((x, i) => <div key={i} style={{height: 14, width: `${x * 100}%`, borderRadius: 7, background: '#d8cfc2', marginTop: 20}} />)}
                <div style={{position: 'absolute', left: 30, right: 30, bottom: 28, display: 'flex', justifyContent: 'space-between', fontFamily: F.pesada, fontSize: 36, color: '#1a1714'}}><span>TOTAL</span><span>$38.200</span></div>
                {/* visor de cámara */}
                {t >= w.foto - 0.25 && [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
                  <div key={i} style={{position: 'absolute', left: a ? undefined : -18, right: a ? -18 : undefined, top: b ? undefined : -18, bottom: b ? -18 : undefined, width: 70, height: 70, borderLeft: a ? 'none' : `8px solid ${C.naranja}`, borderRight: a ? `8px solid ${C.naranja}` : 'none', borderTop: b ? 'none' : `8px solid ${C.naranja}`, borderBottom: b ? `8px solid ${C.naranja}` : 'none'}} />
                ))}
                <div style={{position: 'absolute', inset: -20, background: '#fff', opacity: t >= w.foto ? 1 - t01(f, w.foto * fps, w.foto * fps + 7) : 0}} />
              </div>
            </Abs>
            <Abs x={235} y={CARA(0) + 60} style={{opacity: t01(f, (w.explica - 0.1) * fps, w.explica * fps + 5), transform: `translate(-50%,-50%) translateX(${(1 - t01(f, (w.explica - 0.1) * fps, w.explica * fps + 6)) * 120}px)`}}>
              <div style={{width: 430, borderRadius: 30, background: C.superficie2, border: `1px solid ${C.borde}`, padding: 30, boxSizing: 'border-box'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Logo marca="claude" size={56} /><span style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30, color: C.tinta}}>Claude</span></div>
                <div style={{marginTop: 18, fontFamily: F.ui, fontWeight: 600, fontSize: 31, lineHeight: 1.35, color: C.tinta}}>
                  <Tipeo t={t} t0={w.explica + 0.1} vel={0.022} texto="Pagás $38.200: $24.100 es lo que consumiste y el resto son impuestos. Ojo: gastaste 30% más que el bimestre pasado." />
                </div>
              </div>
            </Abs>
            <Abs x={240} y={CARA(0) + 300}><Sello t={t} t0={w.criollo} texto="EN CRIOLLO" color={C.verde} size={62} giro={-5} /></Abs>
          </>
        )}

        {/* ---------- E2: como Google → con rol y contexto ---------- */}
        {t >= w.e2 - 0.6 && t < w.e3 + 0.6 && (
          <>
            <Abs x={0} y={CARA(1) - 150}>
              <div style={{display: 'flex', alignItems: 'center', gap: 20, width: 860, padding: '26px 34px', borderRadius: 60, background: '#f4efe6', boxSizing: 'border-box', transform: `scale(${pop(t, w.google - 0.15, 0.3)})`}}>
                <div style={{width: 46, height: 46, borderRadius: 23, border: '6px solid #8a8178', flexShrink: 0}} />
                <div style={{flex: 1, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center'}}>
                  {t >= w.rol && <span style={{padding: '6px 18px', borderRadius: 30, background: C.naranja, color: '#fff', fontFamily: F.pesada, fontSize: 30, transform: `scale(${pop(t, w.rol, 0.25)})`, display: 'inline-block'}}>ROL: guionista</span>}
                  {t >= w.contexto && <span style={{padding: '6px 18px', borderRadius: 30, background: C.naranja, color: '#fff', fontFamily: F.pesada, fontSize: 30, transform: `scale(${pop(t, w.contexto, 0.25)})`, display: 'inline-block'}}>CONTEXTO: canal de fútbol</span>}
                  <Tipeo t={t} t0={w.pedis} vel={0.045} texto="ideas de videos" style={{fontFamily: F.ui, fontWeight: 600, fontSize: 40, color: '#1a1714'}} />
                </div>
              </div>
            </Abs>
            {/* respuesta genérica */}
            {t < w.arma2 && (
              <Abs x={0} y={CARA(1) + 140} style={{opacity: t01(f, (w.cualquier - 0.2) * fps, w.cualquier * fps + 4)}}>
                <Tarjeta w={760} h={330} style={{padding: 36}}>
                  {['1. Hacé videos de lo que te gusta', '2. Usá tendencias', '3. Sé constante', '4. Interactuá con tu público'].map((x, i) => <div key={x} style={{fontFamily: F.ui, fontWeight: 600, fontSize: 34, color: C.suave, marginBottom: 16}}>{x}</div>)}
                  <div style={{position: 'absolute', inset: 0}}>{t >= w.dale && <Tachar t={t} t0={w.dale + 0.1} w={760} h={330} />}</div>
                </Tarjeta>
              </Abs>
            )}
            {t < w.arma2 && <Abs x={260} y={CARA(1) + 20}><Sello t={t} t0={w.cualquier + 0.25} texto="GENÉRICO" size={70} giro={6} /></Abs>}
            {/* guion entero */}
            {t >= w.arma2 - 0.1 && (
              <Abs x={0} y={CARA(1) + 150} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.arma2 - 0.1, 0.3)})`}}>
                <Tarjeta w={780} h={380} style={{padding: 34, border: `2px solid ${C.naranja}`}}>
                  {[['GANCHO', '“El gol que nadie vio venir…”'], ['DESARROLLO', '3 jugadas en 15 segundos'], ['FINAL', '“¿Cuál fue el mejor? Comentá”']].map(([a, b], i) => {
                    const k = t01(f, (w.guion2 + i * 0.18) * fps, (w.guion2 + i * 0.18) * fps + 7);
                    return (
                      <div key={a} style={{display: 'flex', gap: 20, alignItems: 'baseline', marginBottom: 26, opacity: k, transform: `translateX(${(1 - k) * 60}px)`}}>
                        <span style={{fontFamily: F.pesada, fontSize: 30, color: C.naranja, width: 230}}>{a}</span>
                        <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 42, color: C.tinta}}>{b}</span>
                      </div>
                    );
                  })}
                  <div style={{position: 'absolute', right: 30, bottom: 24, width: 76, height: 76, borderRadius: 38, background: C.verde, display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 46, color: '#08130c', transform: `scale(${t >= w.entero ? pop(t, w.entero, 0.25) : 0})`}}>✓</div>
                </Tarjeta>
              </Abs>
            )}
          </>
        )}

        {/* ---------- E3: robots de contenido + prueba real ---------- */}
        {t >= w.e3 - 0.6 && t < w.e4 + 0.6 && (
          <>
            {t < w.asi + 0.1 && (
              <>
                <svg style={{position: 'absolute', left: -600, top: CARA(2) - 300, overflow: 'visible'}} width={1200} height={600}>
                  {[[w.guion3, 270], [w.titulo, 600]].map(([t0, x], i) => { const k = t01(f, ((t0 as number) - 0.25) * fps, (t0 as number) * fps); return <line key={i} x1={(x as number) - 80} y1={240} x2={(x as number) - 80 + 160 * k} y2={240} stroke={C.naranja} strokeWidth={8} />; })}
                </svg>
                {[['IDEA', w.idea, -330], ['GUION', w.guion3, 0], ['TÍTULO', w.titulo, 330]].map(([r, t0, x]) => (
                  <Abs key={r as string} x={x as number} y={CARA(2) - 50}><Puesto t={t} t0={(t0 as number) - 0.05} rotulo={r as string} size={190} /></Abs>
                ))}
                <Abs x={0} y={CARA(2) + 230} style={{display: 'flex', gap: 12}}>
                  {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => {
                    const on = t >= w.todos + 0.1 + i * 0.07;
                    return <div key={i} style={{width: 92, height: 92, borderRadius: 18, background: on ? C.naranja : 'rgba(244,239,230,0.07)', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 38, color: on ? '#fff' : C.suave, transform: `scale(${on ? pop(t, w.todos + 0.1 + i * 0.07, 0.2) : 1})`}}>{d}</div>;
                  })}
                </Abs>
              </>
            )}
            {t >= w.asi - 0.1 && (
              <>
                <Abs x={-250} y={CARA(2) + 50} style={{transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(t, w.asi - 0.1, 0.3)})`}}><Telefono w={260} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
                <Abs x={230} y={CARA(2) - 30} style={{textAlign: 'center', opacity: t >= w.millones - 0.1 ? 1 : 0}}>
                  <Contador t={t} t0={w.millones - 0.1} t1={w.millones + 0.8} b={2798400} size={92} color={C.naranja} />
                  <div style={{fontFamily: F.pesada, fontSize: 46, color: C.tinta}}>VISTAS</div>
                  <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, color: C.suave}}>un solo canal · sin cara</div>
                </Abs>
                <Abs x={230} y={CARA(2) + 210}><Sello t={t} t0={w.vistas} texto="REAL" color={C.verde} size={70} giro={-6} /></Abs>
              </>
            )}
          </>
        )}

        {/* ---------- E4: negocio ---------- */}
        {t >= w.e4 - 0.6 && t < w.cima + 0.6 && (
          <>
            <Abs x={-190} y={CARA(3) - 60} style={{opacity: t01(f, (w.contesta - 0.15) * fps, w.contesta * fps + 4) * (t >= w.devuelve ? 0.2 : 1)}}>
              <Tarjeta w={420} h={330} style={{padding: 26}}>
                {['¿Precio del corte?', '¿Tenés turno mañana?', '¿Hacen envíos?'].map((q, i) => {
                  const ok = t >= w.contesta + 0.25 + i * 0.2;
                  return (
                    <div key={q} style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20}}>
                      <div style={{flex: 1, padding: '12px 18px', borderRadius: 18, background: C.superficie2, fontFamily: F.ui, fontWeight: 600, fontSize: 25, color: C.tinta}}>{q}</div>
                      <div style={{width: 46, height: 46, borderRadius: 23, background: ok ? C.verde : 'rgba(244,239,230,0.08)', display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 28, color: '#08130c', transform: `scale(${ok ? pop(t, w.contesta + 0.25 + i * 0.2, 0.2) : 1})`}}>{ok ? '✓' : ''}</div>
                    </div>
                  );
                })}
              </Tarjeta>
            </Abs>
            <Abs x={230} y={CARA(3) + 20} style={{transform: `translate(-50%,-50%) rotate(3deg) scale(${pop(t, w.presupuestos - 0.1, 0.3)})`, opacity: t >= w.presupuestos - 0.15 ? (t >= w.devuelve ? 0.2 : 1) : 0}}>
              <div style={{width: 330, height: 420, borderRadius: 18, background: '#f4efe6', padding: 26, boxSizing: 'border-box', position: 'relative', boxShadow: '0 30px 70px rgba(0,0,0,0.55)'}}>
                <div style={{fontFamily: F.pesada, fontSize: 32, color: '#1a1714'}}>PRESUPUESTO</div>
                {[0.85, 0.6, 0.75, 0.5].map((x, i) => <div key={i} style={{height: 13, width: `${x * 100}%`, borderRadius: 7, background: '#d8cfc2', marginTop: 22}} />)}
                <div style={{position: 'absolute', left: 26, right: 26, bottom: 26, padding: '12px 0', borderTop: '3px solid #1a1714', fontFamily: F.pesada, fontSize: 30, color: '#1a1714'}}>TOTAL ✓</div>
              </div>
            </Abs>
            {t >= w.devuelve - 0.1 && (
              <Abs x={0} y={CARA(3) + 60} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.devuelve - 0.1, 0.3)})`}}>
                <div style={{width: 640, padding: '34px 40px', borderRadius: 34, background: C.naranja, display: 'flex', alignItems: 'center', gap: 34, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
                  <svg width={130} height={130} viewBox="0 0 130 130">
                    <circle cx={65} cy={65} r={56} fill="none" stroke="#fff" strokeWidth={9} />
                    <line x1={65} y1={65} x2={65 + 40 * Math.sin(-t * 7)} y2={65 - 40 * Math.cos(-t * 7)} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
                    <line x1={65} y1={65} x2={65 + 26 * Math.sin(-t * 0.8)} y2={65 - 26 * Math.cos(-t * 0.8)} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
                  </svg>
                  <div style={{fontFamily: F.pesada, fontSize: 64, color: '#fff', lineHeight: 1}}>HORAS<br /><span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 58}}>de vuelta, cada semana</span></div>
                </div>
              </Abs>
            )}
          </>
        )}

        {/* ---------- CIMA: Claude en Acción ---------- */}
        <Abs x={CIMA.x} y={CIMA.y + 120} style={{transform: `translate(-50%,-50%) scale(${t >= w.cima - 0.15 ? pop(t, w.cima - 0.15, 0.35) : 0.92})`, opacity: t >= w.cima - 0.15 ? 1 : 0.35}}>
          <div style={{width: 880, borderRadius: 40, background: 'linear-gradient(180deg, #1f1b18, #121010)', border: `2px solid ${t >= w.cima - 0.15 ? C.naranja : C.borde}`, padding: '44px 46px', boxSizing: 'border-box', boxShadow: '0 40px 100px rgba(0,0,0,0.65)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
              <div style={{width: 120, height: 120, borderRadius: 32, background: C.naranja, display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={78} ficha={false} color="#fff" /></div>
              <div>
                <div style={{fontFamily: F.pesada, fontSize: 64, color: C.tinta, lineHeight: 1}}>CLAUDE</div>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: C.naranja, lineHeight: 1}}>en Acción</div>
              </div>
            </div>
            <div style={{marginTop: 28, display: 'flex', alignItems: 'center', gap: 18, opacity: t01(f, (w.comunidad - 0.1) * fps, w.comunidad * fps + 5)}}>
              <div style={{width: 66, height: 44, borderRadius: 6, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}><div style={{flex: 1, background: '#74acdf'}} /><div style={{flex: 1, background: '#fff'}} /><div style={{flex: 1, background: '#74acdf'}} /></div>
              <span style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta}}>COMUNIDAD DE IA · ARGENTINA</span>
            </div>
            {t >= w.prompt - 0.1 && (
              <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 16}}>
                {[['1 PROMPT NUEVO', 'cada semana', w.prompt], ['DEMOS REALES', 'robots trabajando', w.demos], ['EL CAMINO', 'escalón por escalón', w.camino]].map(([a, b, t0]) => {
                  const k = t01(f, ((t0 as number) - 0.1) * fps, (t0 as number) * fps + 6);
                  return (
                    <div key={a as string} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 24px', borderRadius: 22, background: C.superficie2, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
                      <div style={{width: 50, height: 50, borderRadius: 14, background: 'rgba(61,220,132,0.15)', color: C.verde, display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 32}}>✓</div>
                      <span style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta}}>{a as string}</span>
                      <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 38, color: C.suave}}>{b as string}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Abs>
        <Abs x={CIMA.x + 250} y={CIMA.y - 330}><Sello t={t} t0={w.primera} texto="LA PRIMERA" color={C.naranja} size={66} giro={7} /></Abs>
        <Abs x={CIMA.x - 250} y={CIMA.y - 330}><Sello t={t} t0={w.gratis} texto="GRATIS" color={C.verde} size={96} giro={-8} /></Abs>
        {/* camino que sube */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          <polyline points={camino.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.naranja} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - kCam)} opacity={t >= w.subir ? 1 : 0} />
        </svg>

        {/* ---------- CTA ---------- */}
        {t >= w.comenta - 0.8 && (
          <div style={{position: 'absolute', left: CTA.x, top: CTA.y}}>
            <Abs x={0} y={-330}><div style={{fontFamily: F.pesada, fontSize: 80, color: C.suave, opacity: t01(f, (w.comenta - 0.1) * fps, w.comenta * fps + 4)}}>COMENTÁ</div></Abs>
            <Abs x={0} y={-160}><Tipo t={t} t0={w.comu - 0.05} texto="COMUNIDAD" size={150} color={C.naranja} /></Abs>
            <Abs x={0} y={60}><Comentario t={t} t0={w.comu} palabra="COMUNIDAD" enviar={enviar} /></Abs>
            <Abs x={0} y={330} style={{display: 'flex', flexWrap: 'wrap', gap: 14, width: 860, justifyContent: 'center'}}>
              {['Lu', 'Fede', 'Caro', 'Nico', 'Sofi', 'Juan', 'Meli', 'Tomi'].map((n, i) => {
                const k = t >= w.agregamos + i * 0.09 ? pop(t, w.agregamos + i * 0.09, 0.22) : 0;
                return <div key={n} style={{transform: `scale(${k})`, padding: '12px 24px', borderRadius: 40, background: C.superficie2, fontFamily: F.ui, fontWeight: 700, fontSize: 32, color: C.tinta}}>+ {n}</div>;
              })}
            </Abs>
            <Abs x={0} y={520}><Sello t={t} t0={w.agregamos} texto="TE AGREGAMOS" color={C.verde} size={84} giro={-4} /></Abs>
          </div>
        )}
      </Mundo>
      {/* flash del cuadro 0 */}
      <AbsoluteFill style={{background: '#fff', opacity: 0.75 * (1 - t01(f, 0, 6)), pointerEvents: 'none'}} />
      <Subs palabras={timeline.palabras} resaltar={['Claude', 'noventa', 'bajo', 'Google', 'rol', 'contexto', 'Robots', 'millones', 'negocio', 'horas', 'Acción', 'comunidad', 'Gratis', 'COMUNIDAD']} top={1560} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile(timeline.audio)} />
    </AbsoluteFill>
  );
};
