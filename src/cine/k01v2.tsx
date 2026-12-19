import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, conTramos, FiltroMovimiento, Grano, PistaSfx, Subs, inOut, lerp, resorte, t01, temblor, type Palabra, type Sfx} from './base';
import {Logo} from '../fx/Logo';

// k01 v2 — "Claude acaba de matar a la computadora" en estilo CINE.
// Un objeto que no se corta nunca: el MONITOR se transforma (morph) en el CELULAR, y ese celular es el mundo:
// adentro aparecen las vistas reales, después se va arriba y de él baja el camino de los agentes hasta YouTube.

type Timeline = {audio: string; tramos: {id: string; inicioMs: number; finMs: number}[]; palabras: Palabra[]};
export type K01Props = {timeline: Timeline | null};

export const metadataK01: CalculateMetadataFunction<K01Props> = async () => {
  const res = await fetch(staticFile('voz/k01-mato-la-compu/timeline.json'));
  const timeline = conTramos((await res.json()) as Timeline);
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + 400;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {timeline}};
};

const mono = "'JetBrains Mono', monospace";
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
type R = {x: number; y: number; w: number; h: number; r: number};
const mezclar = (a: R, b: R, k: number): R => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r, b.r, k)});

const MONITOR: R = {x: 110, y: 470, w: 860, h: 520, r: 18};
const CEL: R = {x: 300, y: 230, w: 480, h: 980, r: 70};
const CEL_IZQ: R = {x: 70, y: 700, w: 250, h: 510, r: 38};
const CEL_ARRIBA: R = {x: 430, y: 150, w: 220, h: 300, r: 34};

const AGENTES = [
  {id: 'r1', n: 1, nombre: 'INVESTIGA', clave: 'investiga'},
  {id: 'r2', n: 2, nombre: 'ESCRIBE', clave: 'escribe'},
  {id: 'r3', n: 3, nombre: 'PONE LA VOZ', clave: 'voz'},
  {id: 'r4', n: 4, nombre: 'ANIMA', clave: 'anima'},
];
const NODO_Y = (n: number) => 480 + (n - 1) * 160;

// Mini escena literal de cada agente (a la derecha del nodo, 400 x 110).
const Mini: React.FC<{n: number; f: number; desde: number}> = ({n, f, desde}) => {
  const d = f - desde;
  if (n === 1) {
    return (
      <div style={{display: 'flex', gap: 10}}>
        {['13.900x', '343x', '185x'].map((t, i) => {
          const k = t01(d, 4 + i * 5, 14 + i * 5);
          return <div key={i} style={{fontFamily: mono, fontWeight: 700, fontSize: 26, padding: '10px 14px', borderRadius: 12, background: i === 0 ? C.naranja : C.superficie2, color: i === 0 ? '#111' : C.tinta, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{t}</div>;
        })}
      </div>
    );
  }
  if (n === 2) {
    const txt = 'Gancho: "Nadie te dice esto…"';
    const l = Math.floor(Math.max(0, Math.min(txt.length, (d - 4) * 1.4)));
    return <div style={{fontFamily: mono, fontSize: 24, color: C.tinta, width: 400}}>{txt.slice(0, l)}{l < txt.length && Math.floor(f / 5) % 2 ? '|' : ''}</div>;
  }
  if (n === 3) {
    return (
      <div style={{display: 'flex', gap: 6, alignItems: 'center', height: 90}}>
        {Array.from({length: 22}).map((_, i) => {
          const h = 10 + Math.abs(Math.sin((f + i * 7) / 3.2) * Math.cos(i * 1.7)) * 70 * t01(d, 2, 10);
          return <div key={i} style={{width: 10, height: h, borderRadius: 5, background: i % 4 ? C.tinta : C.naranja}} />;
        })}
      </div>
    );
  }
  return (
    <div style={{display: 'flex', gap: 8, padding: '10px 0', borderTop: '6px dotted rgba(244,239,230,0.35)', borderBottom: '6px dotted rgba(244,239,230,0.35)', width: 400, overflow: 'hidden'}}>
      {Array.from({length: 7}).map((_, i) => (
        <div key={i} style={{flex: 'none', width: 70, height: 60, borderRadius: 6, background: `linear-gradient(135deg, ${i % 2 ? C.naranja : '#3a332d'}, ${C.superficie2})`, transform: `translateX(${-((d * 3) % 78)}px)`}} />
      ))}
    </div>
  );
};

export const K01v2: React.FC<K01Props> = ({timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tl = timeline!;
  const fr = (ms: number) => (ms / 1000) * fps;
  const T = (id: string) => {
    const t = tl.tramos.find((x) => x.id === id)!;
    return {a: fr(t.inicioMs), b: fr(t.finMs)};
  };
  const limpio = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  const W = (texto: string, tramo: string, n = 0) => {
    const ps = tl.palabras.filter((p) => p.tramo === tramo && limpio(p.text) === limpio(texto));
    const p = ps[Math.min(n, ps.length - 1)];
    return p ? fr(p.startMs) : T(tramo).a;
  };

  // ---- tiempos clave
  const compu = W('computadora', 'gancho');
  const morph = t01(f, compu + 10, compu + 26, inOut);
  const vistas = T('vistas');
  const cuenta = t01(f, W('Dos', 'vistas'), W('vistas', 'vistas'), (x) => 1 - (1 - x) ** 3);
  const celular = W('celular', 'vistas');
  const prueba = T('prueba');
  const capA = W('Son', 'prueba');
  const capB = W('otro', 'prueba');
  const pico = W('semana', 'prueba');
  const sinpc = T('sinpc');
  const yoNo = W('Yo', 'sinpc');
  const orden = T('orden');
  const ordenW = W('orden', 'orden');
  const yt = T('yt');
  const kit = T('kit');
  const kitW = W('Kit', 'kit');
  const negocio = W('negocio', 'kit', 1);
  const cie = T('cierre');

  // ---- geometría del objeto principal (monitor -> celular -> izquierda -> arriba -> centro)
  const aIzq = t01(f, sinpc.a, sinpc.a + 14, inOut);
  const deIzq = t01(f, yoNo + 4, yoNo + 18, inOut);
  const aArriba = t01(f, orden.a - 4, orden.a + 12, inOut);
  const alKit = t01(f, kit.a, kit.a + 16, inOut);
  let geo = mezclar(MONITOR, CEL, morph);
  if (f >= sinpc.a && f < orden.a - 4) geo = mezclar(mezclar(CEL, CEL_IZQ, aIzq), CEL, deIzq);
  if (f >= orden.a - 4) geo = mezclar(mezclar(CEL, CEL_ARRIBA, aArriba), {x: 390, y: 560, w: 300, h: 600, r: 44}, alKit);
  const g1 = mezclar(MONITOR, CEL, t01(f - 1, compu + 10, compu + 26, inOut));
  const vel = Math.abs(geo.y - g1.y) + Math.abs(geo.w - g1.w) * 0.3;

  const tacha = t01(f, compu - 2, compu + 8);
  const golpes = [compu + 4, celular, pico, yoNo, ...AGENTES.map((a) => T(a.id).a + 4), kitW + 6];
  const sh = temblor(f, golpes, 16);

  // ---- gancho tipográfico
  const gWords = [
    {t: 'CLAUDE', w: W('Claude', 'gancho'), size: 150, color: C.naranja},
    {t: 'ACABA DE MATAR', w: W('acaba', 'gancho'), size: 92},
    {t: 'A LA', w: W('a', 'gancho'), size: 92},
  ];
  const gSale = t01(f, vistas.a - 6, vistas.a + 6, inOut);

  // ---- camino de agentes
  const enFlujo = f >= orden.a - 4 && f < kit.a + 14;
  const camino = t01(f, ordenW, yt.a + 10, (x) => x);
  const ytK = resorte(f, fps, yt.a + 2, 220, 20);
  const ytCuenta = t01(f, yt.a + 6, yt.b, (x) => 1 - (1 - x) ** 3);

  // ---- cierre
  const enCierre = f >= cie.a - 2;
  const palabra = 'CELULAR';
  const tipeoC = W('Comentá', 'cierre') + 4;
  const letrasC = Math.max(0, Math.min(palabra.length, Math.floor((f - tipeoC) / 2.4)));
  const enviarC = W('CELULAR', 'cierre') + 10;
  const publicado = resorte(f, fps, enviarC + 2, 240, 18);
  const comu = W('sumo', 'cierre');
  const lugares = W('primeros', 'cierre');
  const desc = resorte(f, fps, W('descuento', 'cierre'), 420, 13);
  const salida = enCierre ? t01(f, cie.a - 2, cie.a + 10, inOut) : 0;

  const sfx: Sfx[] = useMemo(() => {
    const L: Sfx[] = [];
    gWords.forEach((x) => L.push({f: x.w - 1, s: 'pop', v: 0.35}));
    L.push({f: compu - 2, s: 'golpe', v: 0.7}, {f: compu + 10, s: 'whoosh', v: 0.5}, {f: compu + 26, s: 'sub', v: 0.5});
    L.push({f: W('Dos', 'vistas'), s: 'riser', v: 0.3}, {f: W('vistas', 'vistas'), s: 'golpe', v: 0.55}, {f: celular, s: 'pop', v: 0.45});
    L.push({f: capA, s: 'whoosh', v: 0.4}, {f: capB, s: 'whoosh', v: 0.4}, {f: pico, s: 'golpe', v: 0.5});
    L.push({f: sinpc.a, s: 'whoosh', v: 0.4}, {f: yoNo, s: 'golpe', v: 0.6}, {f: yoNo + 4, s: 'whoosh', v: 0.4});
    L.push({f: orden.a - 4, s: 'whoosh', v: 0.45}, {f: ordenW, s: 'pop', v: 0.45});
    AGENTES.forEach((a) => L.push({f: T(a.id).a + 2, s: 'pop', v: 0.45}, {f: T(a.id).a + 4, s: 'tic', v: 0.35}));
    for (let i = 0; i < 10; i++) L.push({f: T('r2').a + 6 + i * 3, s: 'tecla', v: 0.2});
    L.push({f: yt.a + 2, s: 'whoosh', v: 0.4}, {f: yt.b - 4, s: 'ding', v: 0.4});
    L.push({f: kit.a, s: 'whoosh', v: 0.45}, {f: kitW + 6, s: 'golpe', v: 0.6}, {f: kitW + 6, s: 'sub', v: 0.5}, {f: negocio, s: 'pop', v: 0.4});
    L.push({f: cie.a - 2, s: 'whoosh', v: 0.45});
    for (let i = 0; i < palabra.length; i++) L.push({f: tipeoC + i * 2.4, s: 'tecla', v: 0.35});
    L.push({f: enviarC, s: 'pop', v: 0.45}, {f: comu, s: 'whoosh', v: 0.3}, {f: W('descuento', 'cierre'), s: 'golpe', v: 0.6});
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);

  // ---- contenido de la pantalla según el momento
  const esMonitor = morph < 0.5;
  const pantalla = (() => {
    if (f < vistas.a - 2) {
      // escritorio de la compu (antes de morir)
      return (
        <AbsoluteFill style={{background: '#1d2a44', filter: `grayscale(${tacha})`}}>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: 30 + (i % 3) * 90, top: 30 + Math.floor(i / 3) * 90, width: 60, height: 60, borderRadius: 10, background: 'rgba(255,255,255,0.18)'}} />)}
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 36, background: 'rgba(0,0,0,0.45)'}} />
        </AbsoluteFill>
      );
    }
    if (f < prueba.a) {
      const k = resorte(f, fps, celular, 300, 16);
      return (
        <AbsoluteFill style={{background: C.superficie, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
          <Logo marca="youtube" size={110} />
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 106, color: C.tinta, lineHeight: 1, marginTop: 20}}>{miles(cuenta * 2798400)}</div>
          <div style={{fontFamily: F.ui, fontWeight: 700, letterSpacing: 6, fontSize: 24, color: C.suave}}>VISTAS</div>
          <div style={{marginTop: 50, fontFamily: F.pesada, fontSize: 40, color: '#111', background: C.naranja, padding: '12px 24px', borderRadius: 14, transform: `scale(${k}) rotate(${-4 * k}deg)`, opacity: k}}>SOLO CON EL CELULAR</div>
        </AbsoluteFill>
      );
    }
    if (f < sinpc.a + 10) {
      const b = t01(f, capB, capB + 12, inOut);
      const zoom = t01(f, pico - 6, pico + 10, inOut);
      return (
        <AbsoluteFill style={{background: '#000'}}>
          <Img src={staticFile('pruebas/canal-a-vistas-totales.jpg')} style={{position: 'absolute', width: '100%', top: 0, transform: `translateX(${-b * 100}%)`}} />
          <div style={{position: 'absolute', left: 12, right: 12, top: 300 * (CEL.w / 480) + 30, height: 50, border: `4px solid ${C.naranja}`, borderRadius: 10, opacity: t01(f, W('meses', 'prueba') - 6, W('meses', 'prueba')) * (1 - b), transform: `translateX(${-b * 100}%)`}} />
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - b) * 100}%)`}}>
            <Img src={staticFile('pruebas/canal-b-resumen.jpg')} style={{position: 'absolute', width: '100%', top: 0, transform: `scale(${1 + zoom * 1.2})`, transformOrigin: '85% 22%'}} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 52, color: C.tinta, textShadow: '0 4px 20px #000', opacity: b}}>{zoom > 0.5 ? 'en una semana' : 'canal 2'}</div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 52, color: C.tinta, textShadow: '0 4px 20px #000', opacity: (1 - b) * t01(f, capA + 6, capA + 14)}}>canal 1 · desde el 25/10</div>
        </AbsoluteFill>
      );
    }
    if (f < kit.a) {
      const m = resorte(f, fps, ordenW, 300, 18);
      return (
        <AbsoluteFill style={{background: C.superficie, padding: 18, paddingTop: 48}}>
          <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 20, color: C.suave, marginBottom: 10}}>Claude</div>
          <div style={{marginLeft: 'auto', width: 'fit-content', fontFamily: F.ui, fontWeight: 600, fontSize: 24, color: '#111', background: C.naranja, padding: '10px 14px', borderRadius: 16, borderBottomRightRadius: 4, opacity: m, transform: `translateY(${(1 - m) * 40}px)`}}>Hacé el video de hoy</div>
        </AbsoluteFill>
      );
    }
    return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, #3a2416, ${C.superficie})`}} />;
  })();

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 30%, #1a1612 0%, ${C.fondo} 70%)`, overflow: 'hidden'}}>
      <FiltroMovimiento id="mbk" y={Math.min(24, vel * 0.3)} />
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, opacity: 1 - salida}}>
        {/* gancho: tipografía que sube desde una máscara, arriba del monitor */}
        {f < vistas.a + 8 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - gSale, transform: `translateY(${-gSale * 120}px)`}}>
            {gWords.map((x, i) => {
              const k = t01(f, x.w - 1, x.w + 8);
              return (
                <div key={i} style={{overflow: 'hidden', height: x.size * 1.08}}>
                  <div style={{fontFamily: F.pesada, fontSize: x.size, lineHeight: 1.04, color: x.color ?? C.tinta, letterSpacing: -2, transform: `translateY(${(1 - k) * 110}%)`}}>{x.t}</div>
                </div>
              );
            })}
          </div>
        )}
        {/* "computadora" en serif tachada, debajo del monitor */}
        {f >= compu - 3 && f < vistas.a + 8 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', opacity: (1 - gSale) * t01(f, compu - 3, compu + 4)}}>
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 150, color: C.tinta, position: 'relative'}}>
              computadora
              <span style={{position: 'absolute', left: -10, right: -10, top: '55%', height: 10, background: C.rojo, transform: `scaleX(${tacha})`, transformOrigin: '0 50%'}} />
            </span>
          </div>
        )}

        {/* pie del monitor y teclado (se van con el morph) */}
        {morph < 1 && (
          <>
            <div style={{position: 'absolute', left: 540 - 60, top: MONITOR.y + MONITOR.h, width: 120, height: 80, background: '#2c2824', opacity: 1 - morph * 2}} />
            <div style={{position: 'absolute', left: 540 - 180, top: MONITOR.y + MONITOR.h + 76, width: 360, height: 18, borderRadius: 9, background: '#2c2824', opacity: 1 - morph * 2}} />
          </>
        )}

        {/* camino de agentes */}
        {enFlujo && (
          <>
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              <path d={`M540 450 L540 ${NODO_Y(4) + 300}`} stroke={C.naranja} strokeWidth={6} strokeDasharray="1 18" strokeLinecap="round" fill="none" pathLength={1} style={{strokeDasharray: `${camino} 1`}} opacity={1 - alKit} />
            </svg>
            {AGENTES.map((a) => {
              const t = T(a.id);
              const k = resorte(f, fps, t.a + 2, 260, 20);
              const activo = f >= t.a && f < t.b + 6;
              const hecho = f >= t.b + 6;
              const meter = t01(alKit, 0.2 + a.n * 0.1, 0.6 + a.n * 0.1);
              return (
                <div key={a.id} style={{position: 'absolute', left: 60, right: 60, top: lerp(NODO_Y(a.n), 860, meter), height: 140, borderRadius: 26, background: C.superficie, border: `1px solid ${activo ? 'rgba(255,122,61,0.6)' : C.borde}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', boxSizing: 'border-box', opacity: k * (1 - meter), transform: `translateX(${(1 - k) * (a.n % 2 ? -200 : 200)}px) scale(${1 - meter * 0.5})`, boxShadow: '0 20px 50px rgba(0,0,0,0.45)'}}>
                  <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 96, color: activo ? C.naranja : C.tinta, width: 60, lineHeight: 1}}>{a.n}</div>
                  <div style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta, width: 300}}>{a.nombre}{hecho && <span style={{color: C.verde}}> ✓</span>}</div>
                  <div style={{opacity: activo || hecho ? 1 : 0}}><Mini n={a.n} f={f} desde={t.a} /></div>
                </div>
              );
            })}
            {f >= yt.a && (
              <div style={{position: 'absolute', left: 60, right: 60, top: NODO_Y(4) + 160, height: 140, borderRadius: 26, background: C.tinta, color: '#111', display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', boxSizing: 'border-box', opacity: ytK * (1 - alKit), transform: `scale(${0.8 + 0.2 * ytK})`}}>
                <Logo marca="youtube" size={90} />
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 84, flex: 1}}>{miles(ytCuenta * 2798400)}</div>
                <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 26}}>vos solo<br />revisás ✓</div>
              </div>
            )}
          </>
        )}

        {/* el objeto: monitor / celular */}
        <div style={{position: 'absolute', left: geo.x, top: geo.y, width: geo.w, height: geo.h, borderRadius: geo.r, background: esMonitor ? '#2c2824' : '#1a1816', padding: esMonitor ? 16 : Math.max(8, geo.w * 0.035), boxSizing: 'border-box', boxShadow: '0 50px 120px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.08)', filter: vel > 2 ? 'url(#mbk)' : undefined, zIndex: 5}}>
          <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: Math.max(8, geo.r * 0.8), overflow: 'hidden', background: '#000'}}>
            {pantalla}
            {!esMonitor && <div style={{position: 'absolute', left: '50%', top: 10, width: geo.w * 0.24, height: geo.w * 0.06, marginLeft: -geo.w * 0.12, borderRadius: 40, background: '#000'}} />}
          </div>
          {/* tachadura roja del monitor */}
          {f >= compu - 2 && morph < 0.4 && (
            <svg width={geo.w} height={geo.h} style={{position: 'absolute', inset: 0}}>
              <line x1={20} y1={20} x2={20 + (geo.w - 40) * tacha} y2={20 + (geo.h - 40) * tacha} stroke={C.rojo} strokeWidth={16} strokeLinecap="round" />
            </svg>
          )}
        </div>

        {/* sinpc: notebook tachada que cae */}
        {f >= sinpc.a && f < orden.a && (() => {
          const k = resorte(f, fps, sinpc.a + 4, 200, 20);
          const cae = t01(f, yoNo + 2, yoNo + 16, inOut);
          const raya = t01(f, yoNo - 6, yoNo + 2);
          return (
            <>
              <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 68, color: C.tinta, opacity: k * (1 - cae)}}>“Necesitás una computadora”</div>
              <div style={{position: 'absolute', left: 360, top: 360, width: 640, opacity: k * (1 - cae), transform: `perspective(1200px) rotateX(${cae * 70}deg) translateY(${cae * 300}px)`, transformOrigin: '50% 100%'}}>
                <div style={{height: 380, borderRadius: 18, background: '#2c2824', padding: 14}}><div style={{width: '100%', height: '100%', borderRadius: 8, background: '#1d2a44'}} /></div>
                <div style={{height: 26, margin: '0 -40px', borderRadius: '0 0 18px 18px', background: '#3a3530'}} />
                <svg width={640} height={420} style={{position: 'absolute', inset: 0}}>
                  <line x1={30} y1={30} x2={30 + 580 * raya} y2={30 + 360 * raya} stroke={C.rojo} strokeWidth={18} strokeLinecap="round" />
                </svg>
              </div>
              <div style={{position: 'absolute', left: 360, top: 900, fontFamily: F.pesada, fontSize: 96, color: C.tinta, opacity: t01(f, yoNo - 2, yoNo + 6) * (1 - t01(f, orden.a - 10, orden.a))}}>YO <span style={{fontFamily: F.serif, fontStyle: 'italic', color: C.naranja}}>no tengo.</span></div>
            </>
          );
        })()}

        {/* kit: caja que se abre y absorbe a los agentes */}
        {f >= kit.a && f < cie.a + 4 && (() => {
          const k = resorte(f, fps, kit.a + 10, 200, 20);
          const tapa = resorte(f, fps, kitW + 6, 400, 16);
          const neg = resorte(f, fps, negocio, 260, 18);
          return (
            <>
              <div style={{position: 'absolute', left: 540 - 260, top: lerp(1950, 300, k), width: 520, zIndex: 8}}>
                <div style={{height: 80, background: '#d8602b', transform: `perspective(600px) rotateX(${lerp(-70, 55, tapa)}deg)`, transformOrigin: '50% 100%', borderRadius: '10px 10px 0 0'}} />
                <div style={{height: 220, background: C.naranja, borderRadius: '0 0 18px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#111', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
                  <div style={{fontFamily: F.pesada, fontSize: 70, lineHeight: 1}}>KIT</div>
                  <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 32, letterSpacing: 2}}>NEGOCIO EN MARCHA</div>
                </div>
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: C.tinta, opacity: neg, transform: `translateY(${(1 - neg) * 40}px)`}}>para <span style={{color: C.naranja}}>tu negocio</span>, desde el celular</div>
            </>
          );
        })()}
      </AbsoluteFill>

      {/* cierre */}
      {enCierre && (
        <AbsoluteFill style={{zIndex: 20}}>
          {(() => {
            const k = resorte(f, fps, cie.a, 200, 20);
            return (
              <div style={{position: 'absolute', left: 70, right: 70, top: 300, transform: `translateY(${(1 - k) * 300}px)`, opacity: k}}>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: C.tinta, textAlign: 'center', marginBottom: 30}}>Comentá la palabra</div>
                {publicado > 0.01 && (
                  <div style={{display: 'flex', gap: 20, alignItems: 'center', marginBottom: 26, opacity: publicado, transform: `translateY(${(1 - publicado) * 60}px)`}}>
                    <div style={{width: 76, height: 76, borderRadius: '50%', background: '#3a332d', display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 800, color: C.tinta, fontSize: 30}}>VOS</div>
                    <div style={{fontFamily: F.pesada, fontSize: 64, color: C.naranja, flex: 1}}>{palabra}</div>
                    <div style={{fontSize: 44, color: C.rojo}}>♥</div>
                  </div>
                )}
                <div style={{display: 'flex', alignItems: 'center', gap: 18, background: C.superficie, border: `2px solid ${f >= tipeoC ? C.naranja : C.borde}`, borderRadius: 999, padding: '22px 30px'}}>
                  <div style={{fontFamily: F.ui, fontSize: 40, fontWeight: 700, color: letrasC ? C.tinta : C.suave, flex: 1}}>{letrasC && f < enviarC ? palabra.slice(0, letrasC) : 'Agregá un comentario…'}</div>
                  <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 34, color: '#111', background: C.naranja, borderRadius: 999, padding: '12px 26px'}}>Publicar</div>
                </div>
              </div>
            );
          })()}
          {f >= comu && (
            <div style={{position: 'absolute', left: 130, right: 130, top: 760, opacity: t01(f, comu, comu + 8)}}>
              <div style={{fontFamily: F.ui, fontWeight: 700, letterSpacing: 5, fontSize: 28, color: C.suave, textAlign: 'center', marginBottom: 22}}>COMUNIDAD · PRIMEROS 30</div>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 18}}>
                {Array.from({length: 30}).map((_, i) => {
                  const on = resorte(f, fps, lugares + i * 0.8, 400, 18);
                  return <div key={i} style={{aspectRatio: '1', borderRadius: '50%', border: '2px dashed rgba(244,239,230,0.2)', background: on > 0.01 ? (i === 0 ? C.naranja : '#3a332d') : 'transparent', transform: `scale(${0.4 + 0.6 * on})`}} />;
                })}
              </div>
              <div style={{position: 'absolute', left: '50%', top: 170, transform: `translate(-50%, 0) scale(${0.3 + 0.7 * desc}) rotate(-8deg)`, opacity: desc, fontFamily: F.pesada, fontSize: 66, color: C.naranja, background: C.fondo, border: `7px solid ${C.naranja}`, borderRadius: 18, padding: '10px 26px', whiteSpace: 'nowrap'}}>DESCUENTO EN EL KIT</div>
            </div>
          )}
        </AbsoluteFill>
      )}

      <Subs palabras={tl.palabras} ocultarHasta={(T('gancho').b / fps) * 1000} resaltar={['Claude', 'celular', 'YouTube', 'Kit', 'CELULAR', 'computadora', 'semana', 'viral', 'guion', 'voz', 'anima']} top={1290} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile('voz/k01-mato-la-compu/voz.wav')} />
    </AbsoluteFill>
  );
};
// interpolate se usa en tiempos del contador
void interpolate;
