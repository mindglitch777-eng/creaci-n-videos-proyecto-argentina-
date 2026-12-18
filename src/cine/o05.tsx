import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tachar, Tarjeta, Tipo, pop, type Llave, type PropsTL} from './kit2';
import {Cta, Esqueleto, Notif, ctaLlaves, ctaSfx, ctaW, useCtx} from './ocomun';
import {Logo} from '../fx/Logo';

// o05 "La bolsa": mesa de análisis. Claude lee, arma la tabla de riesgos y avisa; no adivina ni pone la plata.
const Z = {chart: [0, 0], lee: [1400, 0], riesgo: [2800, 0], futuro: [0, 2300], alerta: [2800, 2300], info: [1400, 2300], cta: [4200, 0]} as const;
const P = (z: keyof typeof Z, x: number, y: number) => [Z[z][0] + x, Z[z][1] + y] as const;

const VELAS = Array.from({length: 22}).map((_, i) => {
  const base = 520 - i * 14 + Math.sin(i * 1.3) * 60;
  const up = Math.sin(i * 2.1) > -0.3;
  return {x: 60 + i * 44, o: base + (up ? 30 : -30), c: base + (up ? -30 : 30), h: base - 70, l: base + 70, up};
});

export const O05: React.FC<PropsTL> = ({timeline}) => {
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const c = useCtx(timeline);
  const {t, f, fps, W} = c;
  const w = {
    claude: W('Claude', 'gancho'), bolsa: W('bolsa'), pero: W('Pero'), nadie: W('nadie'), esto: W('esto.'),
    empresa: W('empresa,'), minuto: W('minuto'), balances: W('balances,'), noticias: W('noticias'), analistas: W('analistas.'),
    tabla: W('tabla'), riesgos: W('riesgos'), ver: W('ver.'),
    avisa: W('avisa'), cambia: W('cambia'), trabajas: W('trabajás.'),
    lo: W('Lo', 'pero'), adivina: W('adivina'), futuro: W('futuro.'), plata: W('plata'), pones: W('ponés'),
    ventaja: W('ventaja'), invierta: W('invierta'), decidas: W('decidas'), info: W('información.'),
  };
  const cw = ctaW(W, 'MERCADO', false);
  const K: Llave[] = [
    [0, ...P('chart', 540, 760), 0.95], [w.bolsa, ...P('chart', 540, 900), 1.05, 2], [w.nadie, ...P('chart', 540, 1180), 1.25, -2],
    [w.empresa, ...P('lee', 540, 500), 1.15], [w.minuto, ...P('lee', 820, 520), 1.4, 2], [w.balances, ...P('lee', 540, 1000), 0.95], [w.analistas, ...P('lee', 760, 1080), 1.3, -2],
    [w.tabla, ...P('riesgo', 540, 900), 0.95], [w.riesgos, ...P('riesgo', 540, 980), 1.15, 2],
    [w.avisa, ...P('alerta', 540, 900), 1.0], [w.trabajas, ...P('alerta', 540, 1050), 1.2, -2],
    [w.lo, ...P('futuro', 540, 700), 1.05], [w.futuro, ...P('futuro', 620, 760), 1.1, 2], [w.plata, ...P('futuro', 540, 1250), 1.15, -2],
    [w.ventaja, ...P('info', 540, 500), 1.0], [w.decidas, ...P('info', 540, 1000), 0.95, 2], [w.info, ...P('info', 540, 1050), 1.1],
    ...ctaLlaves(Z.cta, cw),
  ];
  const golpes = [w.nadie, w.minuto, w.riesgos, w.cambia, w.futuro, w.pones, w.invierta, cw.palabra];
  const sfx: Sfx[] = [{f: 0, s: 'sub', v: 0.7}];
  for (let i = 0; i < 22; i++) sfx.push({f: (0.1 + i * 0.07) * fps, s: 'tic', v: 0.18});
  [w.balances, w.noticias, w.analistas].forEach((x) => sfx.push({f: x * fps, s: 'pop', v: 0.45}));
  for (let i = 0; i < 4; i++) sfx.push({f: (w.riesgos + 0.2 + i * 0.15) * fps, s: 'pop', v: 0.35});
  sfx.push({f: w.avisa * fps, s: 'ding', v: 0.5}, {f: w.decidas * fps, s: 'riser', v: 0.3}, ...ctaSfx(cw, fps, 'MERCADO'));

  const reloj = Math.round(lerp(0, 60, t01(f, w.minuto * fps, (w.minuto + 0.8) * fps)));
  const riesgos = [['Mucha deuda', C.rojo], ['Depende de un solo cliente', C.rojo], ['Margen en baja', C.naranja], ['Juicio pendiente', C.naranja]] as const;
  const mostrar = t01(f, w.ver * fps - 4, w.ver * fps + 8);
  return (
    <Esqueleto tl={timeline} K={K} golpes={golpes} sfx={sfx} resaltar={['Claude', 'bolsa', 'minuto', 'balances', 'noticias', 'analistas', 'riesgos', 'avisa', 'futuro', 'vos.', 'información', 'MERCADO']}>
      {/* gráfico de velas que se dibuja */}
      <Abs x={540} y={330}><Tipo t={t} t0={0} texto="LA BOLSA" size={150} /></Abs>
      <Abs x={Z.chart[0] + 540} y={900}>
        <Tarjeta w={1000} h={640} style={{background: '#12110f'}}>
          <svg width={1000} height={640}>
            {[160, 320, 480].map((y) => <line key={y} x1={0} x2={1000} y1={y} y2={y} stroke="rgba(244,239,230,0.06)" strokeWidth={2} />)}
            {VELAS.map((v, i) => { const on = t >= 0.1 + i * 0.07; const col = v.up ? C.verde : C.rojo; return on ? <g key={i}><line x1={v.x} x2={v.x} y1={v.h} y2={v.l} stroke={col} strokeWidth={4} /><rect x={v.x - 14} y={Math.min(v.o, v.c)} width={28} height={Math.abs(v.o - v.c)} fill={col} rx={3} /></g> : null; })}
          </svg>
          <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'center', gap: 16, opacity: t >= w.claude ? 1 : 0}}><Logo marca="claude" size={66} /><span style={{fontFamily: F.pesada, fontSize: 36, color: C.naranja}}>ANALIZANDO…</span></div>
        </Tarjeta>
      </Abs>
      <Abs x={540} y={1340}><Sello t={t} t0={w.nadie} texto="LO QUE NADIE TE CUENTA" color={C.naranja} size={62} giro={-4} /></Abs>

      {/* lee todo en un minuto */}
      <Abs x={Z.lee[0] + 400} y={500} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.empresa - 0.1)})`}}>
        <Tarjeta w={520} h={220} style={{padding: 30, display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{width: 120, height: 120, borderRadius: 26, background: C.superficie2, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 64, color: C.tinta}}>E</div>
          <div><div style={{fontFamily: F.pesada, fontSize: 46, color: C.tinta}}>EMPRESA</div><div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 30, color: C.suave}}>la que elijas</div></div>
        </Tarjeta>
      </Abs>
      <Abs x={Z.lee[0] + 860} y={520} style={{opacity: t >= w.minuto - 0.1 ? 1 : 0, textAlign: 'center'}}>
        <div style={{width: 260, height: 260, borderRadius: 130, border: `10px solid ${C.naranja}`, display: 'grid', placeItems: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 110, color: C.tinta}}>{reloj < 60 ? `0:${String(reloj).padStart(2, '0')}` : '1:00'}</div>
      </Abs>
      {[['BALANCES', w.balances], ['NOTICIAS', w.noticias], ['ANALISTAS', w.analistas]].map(([l, t0], i) => {
        const scan = t01(f, ((t0 as number) + 0.1) * fps, ((t0 as number) + 0.6) * fps);
        return (
          <Abs key={l as string} x={Z.lee[0] + 210 + i * 330} y={1060} style={{transform: `translate(-50%,-50%) scale(${pop(t, (t0 as number) - 0.05)}) rotate(${(i - 1) * 3}deg)`}}>
            <Tarjeta w={300} h={380} style={{padding: 26}}>
              <div style={{fontFamily: F.pesada, fontSize: 34, color: C.tinta}}>{l as string}</div>
              {Array.from({length: 7}).map((_, j) => <div key={j} style={{marginTop: 18, height: 14, borderRadius: 7, width: `${60 + ((j * 37) % 40)}%`, background: 'rgba(244,239,230,0.18)'}} />)}
              <div style={{position: 'absolute', left: 0, right: 0, top: `${scan * 100}%`, height: 6, background: C.naranja, opacity: scan > 0 && scan < 1 ? 1 : 0}} />
              {scan >= 1 && <div style={{position: 'absolute', right: 20, top: 18, fontSize: 44, color: C.verde}}>✓</div>}
            </Tarjeta>
          </Abs>
        );
      })}

      {/* tabla de riesgos */}
      <Abs x={Z.riesgo[0] + 540} y={330}><Tipo t={t} t0={w.tabla - 0.05} texto="RIESGOS" size={150} color={C.rojo} /></Abs>
      <Abs x={Z.riesgo[0] + 540} y={960} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.tabla)})`}}>
        <Tarjeta w={940} h={620} style={{padding: 40}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 26}}><Logo marca="claude" size={56} /><span style={{fontFamily: F.pesada, fontSize: 38, color: C.tinta}}>LO QUE NO IBAS A VER</span></div>
          {riesgos.map(([r, col], i) => {
            const k = t01(f, (w.riesgos + 0.2 + i * 0.15) * fps, (w.riesgos + 0.4 + i * 0.15) * fps);
            return (
              <div key={r} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '22px 10px', borderTop: `1px solid ${C.borde}`, opacity: 0.25 + 0.75 * k, filter: `blur(${(1 - Math.max(k, mostrar)) * 8}px)`}}>
                <div style={{width: 34, height: 34, borderRadius: 17, background: col}} />
                <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 40, color: C.tinta}}>{r}</div>
              </div>
            );
          })}
        </Tarjeta>
      </Abs>

      {/* te avisa mientras trabajás */}
      <Abs x={Z.alerta[0] + 540} y={Z.alerta[1] + 1050} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.avisa - 0.15)})`}}>
        <div style={{width: 820, height: 500, borderRadius: '30px 30px 8px 8px', background: '#1a1816', border: `14px solid #2a2724`, boxSizing: 'border-box', padding: 34}}>
          {Array.from({length: 8}).map((_, j) => <div key={j} style={{marginTop: 16, height: 16, borderRadius: 8, width: `${40 + ((j * 29) % 55)}%`, background: 'rgba(244,239,230,0.15)'}} />)}
        </div>
        <div style={{width: 960, height: 40, marginLeft: -70, borderRadius: '0 0 30px 30px', background: '#2a2724'}} />
        <div style={{textAlign: 'center', marginTop: 20, fontFamily: F.pesada, fontSize: 46, color: C.suave}}>VOS, TRABAJANDO</div>
      </Abs>
      <Abs x={Z.alerta[0] + 540} y={Z.alerta[1] + 600}><Notif t={t} t0={w.cambia - 0.1} titulo="Claude · ahora" texto="Algo cambió en la empresa que seguís. Te dejo el resumen." w={880} /></Abs>

      {/* lo que no hace */}
      <Abs x={Z.futuro[0] + 540} y={Z.futuro[1] + 260}><Tipo t={t} t0={w.lo - 0.05} texto="LO QUE NO HACE" size={110} /></Abs>
      <Abs x={Z.futuro[0] + 540} y={Z.futuro[1] + 720}>
        <div style={{position: 'relative', width: 980, height: 420}}>
          <svg width={980} height={420} style={{position: 'absolute'}}>
            <polyline points="0,330 120,300 240,320 360,250 480,270 560,220" fill="none" stroke={C.tinta} strokeWidth={8} />
            <path d="M560 220 C 680 120, 760 360, 980 60" fill="none" stroke={C.suave} strokeWidth={6} strokeDasharray="14 14" opacity={t >= w.adivina - 0.2 ? 1 : 0} />
            <path d="M560 220 C 680 320, 800 100, 980 380" fill="none" stroke={C.suave} strokeWidth={6} strokeDasharray="14 14" opacity={t >= w.adivina - 0.2 ? 1 : 0} />
          </svg>
          <div style={{position: 'absolute', left: 700, top: 100, fontFamily: F.serif, fontStyle: 'italic', fontSize: 200, color: C.naranja, opacity: t >= w.adivina ? 1 : 0}}>?</div>
          <div style={{position: 'absolute', left: 600, top: 0, width: 380, height: 420}}><Tachar t={t} t0={w.futuro} w={380} h={420} /></div>
        </div>
      </Abs>
      <Abs x={Z.futuro[0] + 540} y={Z.futuro[1] + 1250} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.plata - 0.1)})`}}>
        <div style={{width: 640, height: 300, borderRadius: 24, background: '#1d3a2a', border: '6px solid #3ddc84', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 170, color: C.verde}}>$</div>
          <div style={{fontFamily: F.pesada, fontSize: 70, color: C.tinta}}>TU PLATA</div>
        </div>
      </Abs>
      <Abs x={Z.futuro[0] + 700} y={Z.futuro[1] + 1100}><Sello t={t} t0={w.pones} texto="LA PONÉS VOS" color={C.naranja} size={64} giro={-6} /></Abs>

      {/* la ventaja: decidir con toda la información */}
      <Abs x={Z.info[0] + 540} y={Z.info[1] + 480} style={{position: 'absolute'}}>
        <div style={{position: 'relative', padding: '20px 40px', fontFamily: F.pesada, fontSize: 84, color: C.tinta, whiteSpace: 'nowrap', opacity: t01(f, (w.ventaja - 0.1) * fps, w.ventaja * fps + 4)}}>CLAUDE INVIERTE<div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.invierta} w={820} h={130} /></div></div>
      </Abs>
      <Abs x={Z.info[0] + 540} y={Z.info[1] + 760}><Tipo t={t} t0={w.decidas - 0.05} texto="VOS DECIDÍS" size={140} color={C.naranja} /></Abs>
      <Abs x={Z.info[0] + 540} y={Z.info[1] + 1100} style={{display: 'flex', gap: 24}}>
        {['Balances', 'Noticias', 'Riesgos'].map((x, i) => (
          <div key={x} style={{transform: `scale(${pop(t, w.decidas + 0.2 + i * 0.12)})`}}>
            <Tarjeta w={280} h={200} style={{display: 'grid', placeItems: 'center', border: `2px solid ${C.verde}`}}><div style={{textAlign: 'center', fontFamily: F.pesada, fontSize: 40, color: C.tinta}}><div style={{color: C.verde, fontSize: 56}}>✓</div>{x}</div></Tarjeta>
          </div>
        ))}
      </Abs>
      <Cta c={c} o={Z.cta} w={cw} palabra="MERCADO" />
    </Esqueleto>
  );
};
