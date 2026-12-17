import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, conTramos, FiltroMovimiento, Grano, PistaSfx, Subs, inOut, lerp, resorte, t01, temblor, type Palabra, type Sfx} from './base';
import {Logo} from '../fx/Logo';

// e01 — "Tengo 16 empleados robot" (fábrica real del usuario, sin datos que identifiquen el canal).
// Mundo continuo: un EDIFICIO de 5 pisos (ojos, cerebro, fábrica, salida, guardianes).
// Las 16 credenciales del gancho vuelan a sus escritorios (morph) y la cámara baja piso por piso.

type Timeline = {audio: string; tramos: {id: string; inicioMs: number; finMs: number}[]; palabras: Palabra[]};
export type E01Props = {timeline: Timeline | null};
export const metadataE01: CalculateMetadataFunction<E01Props> = async () => {
  const res = await fetch(staticFile('voz/e01-empleados-robot/timeline.json'));
  const timeline = conTramos((await res.json()) as Timeline);
  return {durationInFrames: Math.ceil(((timeline.tramos[timeline.tramos.length - 1].finMs + 400) / 1000) * 30), props: {timeline}};
};

const mono = "'JetBrains Mono', monospace";
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type Ag = {nombre: string; hace: string};
const PISOS: {id: string; titulo: string; verbo: string; ags: Ag[]}[] = [
  {id: 'ojos', titulo: 'Ojos', verbo: 'miran el mundo', ags: [{nombre: 'Detector de olas', hace: 'qué sube hoy'}, {nombre: 'Investigación', hace: 'mercado y recetas'}, {nombre: 'Medición', hace: 'vistas y retención'}]},
  {id: 'cerebro', titulo: 'Cerebro', verbo: 'decide', ags: [{nombre: 'Cerebro', hace: 'arma la grilla'}, {nombre: 'Gerente IA', hace: 'decide lo chico'}, {nombre: 'Ingeniero IA', hace: 'crea formatos'}]},
  {id: 'fabrica', titulo: 'Fábrica', verbo: 'hace', ags: [{nombre: 'Fábrica diaria', hace: '6 videos por día'}, {nombre: 'Inspector', hace: 'busca defectos'}, {nombre: 'Originalidad', hace: 'nada de plantilla'}, {nombre: 'Prototipos', hace: 'muestras nuevas'}]},
  {id: 'salida', titulo: 'Salida', verbo: 'publica', ags: [{nombre: 'Publicación', hace: 'sube y programa'}, {nombre: 'Reserva', hace: '12 de emergencia'}, {nombre: 'YouTube', hace: 'el canal'}]},
  {id: 'guardianes', titulo: 'Guardianes', verbo: 'cuidan', ags: [{nombre: 'Vigilancia', hace: 'relanza y avisa'}, {nombre: 'Prueba de humo', hace: 'prueba antes'}, {nombre: 'Vigía IA', hace: 'lo que falló'}]},
];
const PISO_H = 210;
const PISO_Y = (i: number) => i * (PISO_H + 24);
const ANCHO = 960;
const credenciales = PISOS.flatMap((p, i) => p.ags.map((a, j) => ({piso: i, j, n: p.ags.length, ...a})));

const Escritorio: React.FC<{a: Ag; activo: boolean; on: number; w: number}> = ({a, activo, on, w}) => (
  <div style={{width: w, height: 130, borderRadius: 18, background: activo ? C.superficie2 : C.superficie, border: `1px solid ${activo ? 'rgba(255,122,61,0.6)' : C.borde}`, padding: '14px 16px', boxSizing: 'border-box', position: 'relative'}}>
    <div style={{position: 'absolute', right: 12, top: 12, width: 14, height: 14, borderRadius: 7, background: on > 0.5 ? C.verde : '#4a443e'}} />
    <div style={{fontFamily: F.pesada, fontSize: 25, color: C.tinta, lineHeight: 1.05, paddingRight: 16}}>{a.nombre}</div>
    <div style={{fontFamily: mono, fontSize: 18, color: activo ? C.naranja : C.suave, marginTop: 8}}>{a.hace}</div>
  </div>
);

export const E01: React.FC<E01Props> = ({timeline}) => {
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

  const g = T('gancho');
  const sueldo = W('sueldo', 'gancho');
  const volar = t01(f, g.b - 6, g.b + 18, inOut);
  const piso = PISOS.findIndex((p) => f >= T(p.id).a && f < T(p.id).b);
  const yo = T('yo'), res = T('resultado'), kit = T('kit'), cie = T('cierre');

  // Cámara: edificio entero -> piso por piso -> edificio entero (resultado)
  type K = {f: number; y: number; s: number};
  const keys: K[] = useMemo(() => {
    const k: K[] = [{f: 0, y: 330, s: 0.78}, {f: g.b + 14, y: 330, s: 0.78}];
    PISOS.forEach((p, i) => {
      const a = T(p.id).a;
      k.push({f: a, y: k[k.length - 1].y, s: k[k.length - 1].s}, {f: a + 12, y: 300 - PISO_Y(i), s: 1});
    });
    k.push({f: yo.a, y: k[k.length - 1].y, s: 1}, {f: yo.a + 14, y: 330, s: 0.78});
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);
  const cam = (x: number) => {
    const i = keys.findIndex((k) => k.f > x);
    if (i === -1) return keys[keys.length - 1];
    if (i === 0) return keys[0];
    const A = keys[i - 1], B = keys[i];
    const k = inOut(Math.min(1, Math.max(0, (x - A.f) / Math.max(1, B.f - A.f))));
    return {y: lerp(A.y, B.y, k), s: lerp(A.s, B.s, k)};
  };
  const c0 = cam(f), c1 = cam(f - 1);
  const vel = Math.abs(c0.y - c1.y);
  const left = 540 - (ANCHO * c0.s) / 2;
  const sh = temblor(f, [sueldo + 2, ...PISOS.map((p) => T(p.id).a + 12), W('Apruebo', 'yo') + 2, W('vistas', 'resultado'), W('Kit', 'kit') + 6], 14);

  const edificioOn = volar;
  const enKit = f >= kit.a;
  const salidaEdificio = t01(f, kit.a, kit.a + 14, inOut);

  // posición de una credencial en el gancho (grilla 4x4) y en su escritorio
  const enGrilla = (i: number) => ({x: 120 + (i % 4) * 220, y: 760 + Math.floor(i / 4) * 150, w: 180, h: 120});
  const enEdificio = (c: (typeof credenciales)[number]) => {
    const w = (ANCHO - 60 - (c.n - 1) * 14) / c.n;
    return {x: left + (30 + c.j * (w + 14)) * c0.s, y: c0.y + (PISO_Y(c.piso) + 62) * c0.s, w: w * c0.s, h: 130 * c0.s};
  };

  // detalle literal debajo del piso enfocado (zona 560–1240)
  const det = (() => {
    if (piso === 0) {
      const t = T('ojos');
      const k = t01(f, W('detecta', 'ojos'), W('detecta', 'ojos') + 30);
      const pts = Array.from({length: 12}).map((_, i) => `${40 + i * 75},${300 - (i * i * 1.6 + Math.sin(i) * 14) * k}`).join(' ');
      const mide = t01(f, W('mide', 'ojos'), t.b);
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 600}}>
          <svg width={960} height={330}><polyline points={pts} fill="none" stroke={C.naranja} strokeWidth={7} strokeLinejoin="round" /></svg>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 56, color: C.tinta, marginTop: -10}}>lo que <span style={{color: C.naranja}}>sube hoy</span></div>
          <div style={{marginTop: 26, height: 22, borderRadius: 11, background: C.superficie2}}><div style={{width: `${mide * 78}%`, height: '100%', borderRadius: 11, background: C.tinta}} /></div>
          <div style={{fontFamily: mono, fontSize: 24, color: C.suave, marginTop: 10, opacity: mide}}>% visto de cada video · medido</div>
        </div>
      );
    }
    if (piso === 1) {
      const n = t01(f, W('midió', 'cerebro'), T('cerebro').b - 6, (x) => 1 - (1 - x) ** 3);
      const barras = [0.92, 0.85, 0.74, 0.7, 0.55, 0.52];
      const k = t01(f, W('grilla', 'cerebro') - 4, W('grilla', 'cerebro') + 20);
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 600}}>
          {barras.map((b, i) => <div key={i} style={{height: 34, marginBottom: 14, borderRadius: 8, background: i === 0 ? C.naranja : C.superficie2, width: `${b * 100 * t01(k, i * 0.08, 0.5 + i * 0.08)}%`}} />)}
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 30, opacity: t01(f, W('midió', 'cerebro') - 4, W('midió', 'cerebro') + 4)}}>
            <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 190, color: C.tinta, lineHeight: 1}}>{Math.round(n * 276)}</div>
            <div style={{fontFamily: F.pesada, fontSize: 40, color: C.naranja}}>VIDEOS<br />MEDIDOS</div>
          </div>
        </div>
      );
    }
    if (piso === 2) {
      const t = T('fabrica');
      const insp = W('inspector', 'fabrica'), orig = W('plantilla', 'fabrica');
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 610}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14}}>
            {Array.from({length: 6}).map((_, i) => {
              const k = resorte(f, fps, t.a + 14 + i * 5, 320, 18);
              const ok = resorte(f, fps, insp + 4 + i * 4, 420, 16);
              return (
                <div key={i} style={{height: 250, borderRadius: 14, background: `linear-gradient(180deg, ${C.superficie2}, #2a2420)`, border: `1px solid ${C.borde}`, transform: `translateY(${(1 - k) * 200}px)`, opacity: k, position: 'relative'}}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: C.suave}}>{i + 1}</div>
                  <div style={{position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontFamily: F.pesada, fontSize: 44, color: C.verde, transform: `scale(${ok})`}}>✓</div>
                </div>
              );
            })}
          </div>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 56, color: C.tinta, marginTop: 30}}>6 videos <span style={{color: C.naranja}}>por día</span></div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 20, opacity: t01(f, orig - 8, orig)}}>
            <div style={{fontFamily: F.pesada, fontSize: 34, color: C.tinta}}>ORIGINALIDAD</div>
            <div style={{flex: 1, height: 22, borderRadius: 11, background: C.superficie2}}><div style={{width: `${75 * t01(f, orig - 4, orig + 16)}%`, height: '100%', borderRadius: 11, background: C.verde}} /></div>
            <div style={{fontFamily: mono, fontSize: 32, color: C.tinta}}>75/100</div>
          </div>
        </div>
      );
    }
    if (piso === 3) {
      const t = T('salida');
      const res12 = W('doce', 'salida');
      const dias = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 610}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10}}>
            {dias.map((d, i) => (
              <div key={i} style={{textAlign: 'center'}}>
                <div style={{fontFamily: mono, fontSize: 24, color: C.suave, marginBottom: 8}}>{d}</div>
                {[0, 1, 2].map((s) => {
                  const k = resorte(f, fps, t.a + 10 + (i * 3 + s) * 1.2, 380, 18);
                  return <div key={s} style={{height: 46, marginBottom: 8, borderRadius: 8, background: k > 0.01 ? C.naranja : 'transparent', border: '1px dashed rgba(244,239,230,0.2)', transform: `scale(${0.5 + 0.5 * k})`}} />;
                })}
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 30}}>
            <div style={{position: 'relative', width: 200, height: 150}}>
              {Array.from({length: 12}).map((_, i) => {
                const k = resorte(f, fps, res12 + i * 1.5, 400, 18);
                return <div key={i} style={{position: 'absolute', left: 20, bottom: i * 9, width: 160, height: 40, borderRadius: 8, background: i % 2 ? '#3a332d' : C.superficie2, border: `1px solid ${C.borde}`, opacity: k, transform: `translateY(${(1 - k) * -120}px)`}} />;
              })}
            </div>
            <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 56, color: C.tinta, opacity: t01(f, res12, res12 + 8)}}><span style={{color: C.naranja}}>12</span> de reserva</div>
          </div>
        </div>
      );
    }
    if (piso === 4) {
      const t = T('guardianes');
      return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 640, display: 'flex', justifyContent: 'space-around'}}>
          {[0, 1, 2].map((i) => {
            const k = resorte(f, fps, t.a + 10 + i * 6, 260, 16);
            const alerta = i === 1 && f > t.a + 30 && f < t.a + 46;
            return (
              <svg key={i} width={220} height={260} viewBox="0 0 100 118" style={{transform: `scale(${k})`}}>
                <path d="M50 4 L92 20 V58 C92 86 72 104 50 114 C28 104 8 86 8 58 V20 Z" fill={C.superficie2} stroke={alerta ? '#ffb347' : C.verde} strokeWidth={4} />
                <circle cx={50} cy={58} r={12} fill={alerta ? '#ffb347' : C.verde} />
              </svg>
            );
          })}
        </div>
      );
    }
    return null;
  })();

  // Yo: celular con "Aprobar"
  const enYo = f >= yo.a && f < res.a + 4;
  const aprueba = W('Apruebo', 'yo');
  const celK = resorte(f, fps, yo.a + 6, 220, 20);
  // Resultado: todas las luces + contador
  const enRes = f >= res.a && f < kit.a + 10;
  const cuenta = t01(f, W('setenta', 'resultado'), W('vistas', 'resultado') + 6, (x) => 1 - (1 - x) ** 3);

  // Cierre
  const enCierre = f >= cie.a - 2;
  const palabra = 'FABRICA';
  const tipeoC = W('Comentá', 'cierre') + 4;
  const letrasC = Math.max(0, Math.min(palabra.length, Math.floor((f - tipeoC) / 2.4)));
  const enviarC = W('FABRICA', 'cierre') + 10;
  const publicado = resorte(f, fps, enviarC + 2, 240, 18);
  const comu = W('sumo', 'cierre');
  const lugares = W('primeros', 'cierre');
  const desc = resorte(f, fps, W('descuento', 'cierre'), 420, 13);

  const sfx: Sfx[] = useMemo(() => {
    const L: Sfx[] = [{f: W('dieciséis', 'gancho') - 1, s: 'golpe', v: 0.6}];
    for (let i = 0; i < 16; i++) L.push({f: W('empleados', 'gancho') + i * 1.2, s: 'tic', v: 0.25});
    L.push({f: sueldo, s: 'golpe', v: 0.6}, {f: g.b - 6, s: 'whoosh', v: 0.5}, {f: g.b + 16, s: 'sub', v: 0.4});
    PISOS.forEach((p) => L.push({f: T(p.id).a - 2, s: 'whoosh', v: 0.4}, {f: T(p.id).a + 12, s: 'pop', v: 0.35}));
    L.push({f: W('midió', 'cerebro'), s: 'riser', v: 0.3});
    for (let i = 0; i < 6; i++) L.push({f: T('fabrica').a + 14 + i * 5, s: 'pop', v: 0.3}, {f: W('inspector', 'fabrica') + 4 + i * 4, s: 'tic', v: 0.3});
    L.push({f: W('doce', 'salida'), s: 'whoosh', v: 0.3}, {f: T('guardianes').a + 30, s: 'tic', v: 0.4});
    L.push({f: yo.a - 2, s: 'whoosh', v: 0.4}, {f: aprueba + 2, s: 'pop', v: 0.5}, {f: aprueba + 4, s: 'ding', v: 0.35});
    L.push({f: W('setenta', 'resultado'), s: 'riser', v: 0.35}, {f: W('vistas', 'resultado'), s: 'golpe', v: 0.6});
    L.push({f: kit.a, s: 'whoosh', v: 0.45}, {f: W('Kit', 'kit') + 6, s: 'golpe', v: 0.6}, {f: W('Kit', 'kit') + 6, s: 'sub', v: 0.5});
    L.push({f: cie.a - 2, s: 'whoosh', v: 0.45});
    for (let i = 0; i < palabra.length; i++) L.push({f: tipeoC + i * 2.4, s: 'tecla', v: 0.35});
    L.push({f: enviarC, s: 'pop', v: 0.45}, {f: comu, s: 'whoosh', v: 0.3}, {f: W('descuento', 'cierre'), s: 'golpe', v: 0.6});
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 30%, #1a1612 0%, ${C.fondo} 70%)`, overflow: 'hidden'}}>
      <FiltroMovimiento id="mbe" y={Math.min(24, vel * 0.35)} />
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, opacity: enCierre ? 1 - t01(f, cie.a - 2, cie.a + 10) : 1}}>
        {/* gancho */}
        {f < g.b + 10 && (() => {
          const k16 = t01(f, W('dieciséis', 'gancho') - 1, W('dieciséis', 'gancho') + 8);
          const kEmp = t01(f, W('empleados', 'gancho') - 1, W('empleados', 'gancho') + 8);
          const sello = resorte(f, fps, sueldo, 420, 13);
          const sale = t01(f, g.b - 6, g.b + 6, inOut);
          return (
            <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', opacity: 1 - sale, zIndex: 8}}>
              <div style={{overflow: 'hidden', height: 360}}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 400, lineHeight: 0.9, color: C.naranja, transform: `translateY(${(1 - k16) * 110}%)`}}>16</div></div>
              <div style={{overflow: 'hidden', height: 130, marginTop: -20}}><div style={{fontFamily: F.pesada, fontSize: 112, color: C.tinta, letterSpacing: -2, transform: `translateY(${(1 - kEmp) * 110}%)`}}>EMPLEADOS</div></div>
              <div style={{overflow: 'hidden', height: 130}}><div style={{fontFamily: F.pesada, fontSize: 112, color: C.tinta, letterSpacing: -2, transform: `translateY(${(1 - t01(f, W('robot', 'gancho') - 1, W('robot', 'gancho') + 8)) * 110}%)`}}>ROBOT</div></div>
              <div style={{position: 'absolute', left: '50%', top: 640, transform: `translate(-50%,0) scale(${0.3 + 0.7 * sello}) rotate(-8deg)`, opacity: sello, fontFamily: F.pesada, fontSize: 76, color: C.rojo, border: `7px solid ${C.rojo}`, borderRadius: 16, padding: '6px 26px', background: 'rgba(11,10,9,0.8)', whiteSpace: 'nowrap', zIndex: 9}}>SUELDO: $0</div>
            </div>
          );
        })()}

        {/* edificio */}
        <div style={{position: 'absolute', left, top: c0.y, width: ANCHO, transform: `scale(${c0.s})`, transformOrigin: '0 0', filter: vel > 1 ? 'url(#mbe)' : undefined, opacity: edificioOn * (1 - salidaEdificio)}}>
          {PISOS.map((p, i) => {
            const foco = piso === i || enRes;
            const top = c0.y + PISO_Y(i) * c0.s;
            const oculto = piso >= 0 && piso !== i && top > 520;
            return (
              <div key={p.id} style={{position: 'absolute', left: 0, top: PISO_Y(i), width: ANCHO, height: PISO_H, borderRadius: 26, border: `1px solid ${foco ? 'rgba(255,122,61,0.45)' : C.borde}`, background: 'rgba(255,255,255,0.015)', opacity: oculto ? 0 : piso >= 0 && !foco ? 0.3 : 1}}>
                <div style={{position: 'absolute', left: 30, top: 14, display: 'flex', alignItems: 'baseline', gap: 14}}>
                  <div style={{fontFamily: F.pesada, fontSize: 30, color: foco ? C.naranja : C.tinta, letterSpacing: 2}}>{p.titulo.toUpperCase()}</div>
                  <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 32, color: C.suave}}>· {p.verbo}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* credenciales: de la grilla del gancho a su escritorio */}
        {f >= W('empleados', 'gancho') - 2 && f < kit.a + 16 && credenciales.map((c, i) => {
          const aparece = resorte(f, fps, W('empleados', 'gancho') + i * 1.2, 380, 18);
          const A = enGrilla(i), B = enEdificio(c);
          const k = t01(volar, i * 0.02, 0.7 + i * 0.02);
          const x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), w = lerp(A.w, B.w, k);
          const activo = piso === c.piso || enRes;
          const topB = B.y;
          const oculto = k >= 1 && piso >= 0 && piso !== c.piso && topB > 520;
          const on = enRes ? 1 : piso >= c.piso || f > yo.a ? 1 : 0;
          if (k < 1) {
            return (
              <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: lerp(A.h, B.h, k), borderRadius: 16, background: C.superficie2, border: `1px solid ${C.borde}`, opacity: aparece * (1 - salidaEdificio), transform: `scale(${0.6 + 0.4 * aparece})`, display: 'grid', placeItems: 'center', zIndex: 6}}>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: lerp(64, 30, k), color: C.tinta}}>{i + 1}</div>
              </div>
            );
          }
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, width: (B.w / c0.s), transform: `scale(${c0.s})`, transformOrigin: '0 0', opacity: (oculto ? 0 : piso >= 0 && piso !== c.piso ? 0.3 : 1) * (1 - salidaEdificio), zIndex: 6, filter: vel > 1 ? 'url(#mbe)' : undefined}}>
              <Escritorio a={c} activo={activo && !enRes} on={on} w={B.w / c0.s} />
            </div>
          );
        })}

        {/* detalle literal del piso enfocado */}
        {piso >= 0 && (() => {
          const t = T(PISOS[piso].id);
          const k = t01(f, t.a + 10, t.a + 20) * (1 - t01(f, t.b - 6, t.b + 2));
          return <div style={{opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>{det}</div>;
        })()}

        {/* yo: el CEO desde el celular */}
        {enYo && (
          <div style={{position: 'absolute', left: 540 - 170, top: lerp(1950, 380, celK) , width: 340, height: 640, borderRadius: 50, background: '#1a1816', padding: 14, boxSizing: 'border-box', boxShadow: '0 50px 120px rgba(0,0,0,0.75), inset 0 0 0 2px rgba(255,255,255,0.08)', zIndex: 12, opacity: 1 - t01(f, res.a - 4, res.a + 4)}}>
            <div style={{width: '100%', height: '100%', borderRadius: 38, background: C.superficie, padding: 24, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 16}}>
              <div style={{fontFamily: F.pesada, fontSize: 30, color: C.tinta, marginTop: 30}}>VOS · CEO</div>
              <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 24, color: C.suave}}>El Ingeniero propone un formato nuevo</div>
              <div style={{marginTop: 'auto', fontFamily: F.pesada, fontSize: 36, textAlign: 'center', padding: '20px 0', borderRadius: 999, background: f >= aprueba + 2 ? C.verde : C.naranja, color: '#111', transform: `scale(${f >= aprueba && f < aprueba + 5 ? 0.9 : 1})`}}>{f >= aprueba + 2 ? 'APROBADO ✓' : 'APROBAR'}</div>
            </div>
          </div>
        )}

        {/* resultado */}
        {enRes && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', zIndex: 12, opacity: t01(f, res.a + 4, res.a + 12) * (1 - salidaEdificio)}}>
            <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, background: C.tinta, borderRadius: 26, padding: '20px 34px', boxShadow: '0 40px 100px rgba(0,0,0,0.7)'}}>
              <Logo marca="youtube" size={80} />
              <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 110, color: '#111', lineHeight: 1}}>{miles(cuenta * 75000)}</div>
              <div style={{fontFamily: F.pesada, fontSize: 30, color: '#111', textAlign: 'left'}}>VISTAS<br />POR DÍA</div>
            </div>
          </div>
        )}

        {/* kit */}
        {f >= kit.a && f < cie.a + 4 && (() => {
          const k = resorte(f, fps, kit.a + 10, 200, 20);
          const tapa = resorte(f, fps, W('Kit', 'kit') + 6, 400, 16);
          const neg = resorte(f, fps, W('negocio', 'kit', 1), 260, 18);
          return (
            <>
              <div style={{position: 'absolute', left: 540 - 260, top: lerp(1950, 420, k), width: 520, zIndex: 13}}>
                <div style={{height: 80, background: '#d8602b', transform: `perspective(600px) rotateX(${lerp(-70, 55, tapa)}deg)`, transformOrigin: '50% 100%', borderRadius: '10px 10px 0 0'}} />
                <div style={{height: 230, background: C.naranja, borderRadius: '0 0 18px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#111', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
                  <div style={{fontFamily: F.pesada, fontSize: 70, lineHeight: 1}}>KIT</div>
                  <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 32, letterSpacing: 2}}>NEGOCIO EN MARCHA</div>
                </div>
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 66, color: C.tinta, opacity: neg}}>para <span style={{color: C.naranja}}>tu negocio</span></div>
            </>
          );
        })()}
      </AbsoluteFill>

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

      <Subs palabras={tl.palabras} ocultarHasta={(g.b / fps) * 1000} resaltar={['Claude', 'Kit', 'FABRICA', 'cerebro', 'fábrica', 'doce', 'guardianes', 'celular', 'vistas', 'seis']} top={1290} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile('voz/e01-empleados-robot/voz.wav')} />
    </AbsoluteFill>
  );
};
