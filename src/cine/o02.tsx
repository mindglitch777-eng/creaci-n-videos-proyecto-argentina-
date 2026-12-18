import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Mini, Sello, Tachar, Tarjeta, Telefono, Tipo, pop, type Llave, type PropsTL} from './kit2';
import {Cta, Esqueleto, Tipeo, ctaLlaves, ctaSfx, ctaW, useCtx} from './ocomun';
import {Logo} from '../fx/Logo';

// o02 "No publiques": línea de control. El video pasa por 5 puestos de revisión de Claude, de izquierda a derecha.
const X = (i: number) => i * 1400;
const CTA = [X(6), 0] as const;

const Cabecera: React.FC<{i: number; t: number; t0: number; titulo: string}> = ({i, t, t0, titulo}) => (
  <>
    <Abs x={X(i) + 540} y={170} style={{display: 'flex', gap: 22}}>
      {[1, 2, 3, 4, 5].map((n) => <div key={n} style={{width: 70, height: 70, borderRadius: 35, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 34, background: n < i ? C.verde : n === i ? C.naranja : 'transparent', border: n > i ? `3px dashed ${C.borde}` : 'none', color: n <= i ? '#111' : C.suave}}>{n < i ? '✓' : n}</div>)}
    </Abs>
    <Abs x={X(i) + 540} y={400} style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 230, color: C.naranja, lineHeight: 1, transform: `scale(${pop(t, t0 - 0.1)})`}}>{i}</div>
      <Tipo t={t} t0={t0} texto={titulo} size={titulo.length > 9 ? 76 : 130} />
    </Abs>
  </>
);

export const O02: React.FC<PropsTL> = ({timeline}) => {
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const c = useCtx(timeline);
  const {t, f, fps, W} = c;
  const w = {
    no: W('No', 'gancho'), publiques: W('publiques'), video: W('video', 'gancho'), claude: W('Claude.', 'gancho'),
    uno: W('Uno:'), gancho: W('gancho.'), dice: W('dice', 'uno'), primer: W('primer'), queda: W('queda'), va: W('va.'),
    dos: W('Dos:'), texto: W('texto.'), tapan: W('tapan'), nadie2: W('nadie', 'dos'), lee: W('lee.'),
    tres: W('Tres:'), clave: W('clave.'), sin: W('Sin'), comenta: W('comentá', 'tres'), trae: W('trae'), nadie3: W('nadie.', 'tres'),
    cuatro: W('Cuatro:'), desc: W('descripción.'), explicas: W('explicás'), muestra: W('muestra'), correcta: W('correcta.'),
    cinco: W('cinco:'), largo: W('largo.'), sobra: W('sobra'), segundo: W('segundo,'), cortar: W('cortar.'),
  };
  const cw = ctaW(W, 'REVISAR', true);
  const K: Llave[] = [
    [0, 540, 700, 1.25], [w.publiques, 540, 900, 0.85, -2], [w.claude, 540, 820, 1.05, 2],
    [w.uno, X(1) + 540, 420, 1.1], [w.dice, X(1) + 540, 880, 0.95], [w.queda, X(1) + 400, 1000, 1.2, -2], [w.va, X(1) + 700, 1000, 1.2, 2],
    [w.dos, X(2) + 540, 420, 1.1], [w.texto, X(2) + 540, 900, 0.9], [w.tapan, X(2) + 600, 1150, 1.45, -2], [w.lee, X(2) + 540, 950, 1.0],
    [w.tres, X(3) + 540, 420, 1.1], [w.sin, X(3) + 540, 820, 1.2], [w.trae, X(3) + 540, 1050, 1.1, 2],
    [w.cuatro, X(4) + 540, 420, 1.1], [w.explicas, X(4) + 540, 760, 1.2, -2], [w.muestra, X(4) + 540, 1050, 0.95],
    [w.cinco - 0.2, X(5) + 540, 420, 1.1], [w.sobra, X(5) + 540, 860, 1.15, 2], [w.cortar, X(5) + 540, 900, 1.35, -2],
    ...ctaLlaves(CTA, cw),
  ];
  const golpes = [w.publiques, w.claude, w.va, w.tapan, w.nadie3, w.correcta, w.cortar, cw.palabra];
  const sfx: Sfx[] = [{f: 0, s: 'sub', v: 0.7}, {f: w.claude * fps, s: 'riser', v: 0.3}];
  [w.uno, w.dos, w.tres, w.cuatro, w.cinco].forEach((x) => sfx.push({f: x * fps, s: 'ding', v: 0.35}));
  for (let i = 0; i < 10; i++) sfx.push({f: (w.queda + i * 0.05) * fps, s: 'tic', v: 0.22});
  for (let i = 0; i < 16; i++) sfx.push({f: (w.comenta + i * 0.05) * fps, s: 'tecla', v: 0.25});
  for (let i = 0; i < 22; i++) sfx.push({f: (w.explicas + i * 0.045) * fps, s: 'tecla', v: 0.22});
  sfx.push({f: w.lee * fps, s: 'pop', v: 0.45}, {f: w.sobra * fps, s: 'pop', v: 0.45}, ...ctaSfx(cw, fps, 'REVISAR'));

  const scan = t01(f, w.claude * fps, (w.claude + 0.9) * fps);
  const textoAbajo = t < w.lee;
  return (
    <Esqueleto tl={timeline} K={K} golpes={golpes} sfx={sfx} resaltar={['Claude', 'Claude.', 'gancho', 'texto', 'clave', 'descripción', 'largo', 'Kit', 'REVISAR', 'nadie']}>
      {/* gancho: el botón publicar, tachado; Claude escanea */}
      <Abs x={540} y={330}><Tipo t={t} t0={w.no - 0.02} texto="NO PUBLIQUES" size={118} color={C.rojo} /></Abs>
      <Abs x={540} y={800} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.video - 0.15, 0.3)})`}}>
        <Telefono w={420}>
          <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}><Mini w={300} tono={2} /></div>
          <div style={{position: 'absolute', left: 0, right: 0, top: `${scan * 100}%`, height: 8, background: C.naranja, opacity: scan > 0 && scan < 1 ? 1 : 0}} />
          {scan >= 1 && <div style={{position: 'absolute', inset: 0, background: 'rgba(11,10,9,0.55)', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={150} /></div>}
        </Telefono>
      </Abs>
      <Abs x={540} y={1250} style={{position: 'absolute'}}>
        <div style={{position: 'relative', padding: '28px 90px', borderRadius: 60, background: C.naranja, fontFamily: F.pesada, fontSize: 64, color: '#fff'}}>PUBLICAR<div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.publiques} w={480} h={130} /></div></div>
      </Abs>

      {/* 1 gancho: primer segundo, se queda o se va */}
      <Cabecera i={1} t={t} t0={w.uno} titulo="GANCHO" />
      <Abs x={X(1) + 540} y={720} style={{width: 900}}>
        <div style={{display: 'flex', height: 70, borderRadius: 16, overflow: 'hidden', border: `2px solid ${C.borde}`}}>
          {Array.from({length: 10}).map((_, i) => <div key={i} style={{flex: 1, borderRight: `2px solid ${C.fondo}`, background: i === 0 && t >= w.primer ? C.naranja : C.superficie2}} />)}
        </div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 54, color: C.naranja, marginTop: 10, opacity: t >= w.primer ? 1 : 0}}>el primer segundo</div>
      </Abs>
      {Array.from({length: 24}).map((_, i) => {
        const queda = i % 3 !== 0;
        const sale = !queda && t >= w.va;
        const k = sale ? t01(f, (w.va + (i % 5) * 0.04) * fps, (w.va + 0.4 + (i % 5) * 0.04) * fps) : 0;
        const on = t >= w.dice + i * 0.02;
        return <div key={i} style={{position: 'absolute', left: X(1) + 160 + (i % 8) * 105 + k * 900, top: 960 + Math.floor(i / 8) * 105 - k * 200, width: 70, height: 70, borderRadius: 35, background: t >= w.queda ? (queda ? C.verde : C.rojo) : C.tinta, opacity: on ? 1 - k : 0}} />;
      })}
      <Abs x={X(1) + 300} y={1300}><Sello t={t} t0={w.queda} texto="SE QUEDA" color={C.verde} size={58} giro={-4} /></Abs>
      <Abs x={X(1) + 790} y={1300}><Sello t={t} t0={w.va} texto="SE VA" color={C.rojo} size={58} giro={5} /></Abs>

      {/* 2 texto tapado por los botones */}
      <Cabecera i={2} t={t} t0={w.dos} titulo="TEXTO" />
      <Abs x={X(2) + 540} y={1000} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.texto - 0.1, 0.3)})`}}>
        <Telefono w={440}>
          <div style={{position: 'absolute', inset: 0, background: '#2a2420'}} />
          {['♥', '💬', '➤'].map((s, i) => <div key={i} style={{position: 'absolute', right: 18, bottom: 230 - i * 80, width: 62, height: 62, borderRadius: 31, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center', fontSize: 30, color: '#fff'}}>{s}</div>)}
          <div style={{position: 'absolute', left: 18, right: 18, bottom: 30, height: 70, borderRadius: 10, background: 'rgba(255,255,255,0.12)'}} />
          <div style={{position: 'absolute', left: 40, width: 330, top: lerp(745, 390, t01(f, w.lee * fps, w.lee * fps + 8)), padding: '12px 0', textAlign: 'center', fontFamily: F.pesada, fontSize: 40, color: '#fff', background: textoAbajo ? 'rgba(255,74,61,0.35)' : 'rgba(61,220,132,0.25)', borderRadius: 12}}>MIRÁ ESTO</div>
        </Telefono>
      </Abs>
      <Abs x={X(2) + 790} y={1150}><Sello t={t} t0={w.tapan} texto="TAPADO" color={C.rojo} size={60} giro={8} /></Abs>
      <Abs x={X(2) + 760} y={720}><Sello t={t} t0={w.lee + 0.25} texto="✓ SE LEE" color={C.verde} size={56} giro={-6} /></Abs>

      {/* 3 palabra clave */}
      <Cabecera i={3} t={t} t0={w.tres} titulo="PALABRA CLAVE" />
      <Abs x={X(3) + 540} y={800} style={{opacity: t01(f, (w.sin - 0.1) * fps, w.sin * fps + 4)}}>
        <Tarjeta w={880} h={150} style={{display: 'flex', alignItems: 'center', padding: '0 40px', gap: 20}}>
          <span style={{fontFamily: F.ui, fontWeight: 700, fontSize: 48, color: C.suave}}>Comentá</span>
          <span style={{fontFamily: F.pesada, fontSize: 52, color: C.naranja, borderBottom: `4px dashed ${C.naranja}`, minWidth: 260}}><Tipeo t={t} t0={w.comenta} texto="  ?   " /></span>
        </Tarjeta>
      </Abs>
      <Abs x={X(3) + 540} y={1080} style={{opacity: t01(f, (w.trae - 0.1) * fps, w.trae * fps + 4)}}>
        <Tarjeta w={700} h={230} style={{display: 'grid', placeItems: 'center'}}>
          <div style={{textAlign: 'center'}}><div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 40, color: C.suave}}>MENSAJES NUEVOS</div><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 120, color: C.tinta, lineHeight: 1}}>0</div></div>
        </Tarjeta>
      </Abs>
      <Abs x={X(3) + 760} y={1200}><Sello t={t} t0={w.nadie3} texto="NADIE" color={C.rojo} size={80} giro={-8} /></Abs>

      {/* 4 descripción */}
      <Cabecera i={4} t={t} t0={w.cuatro} titulo="DESCRIPCIÓN" />
      <Abs x={X(4) + 540} y={760} style={{opacity: t01(f, (w.desc - 0.1) * fps, w.desc * fps + 4)}}>
        <Tarjeta w={900} h={210} style={{padding: '26px 36px'}}>
          <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 28, color: C.suave}}>DESCRIPCIÓN</div>
          <div style={{marginTop: 10, fontFamily: F.ui, fontWeight: 600, fontSize: 40, color: C.tinta, lineHeight: 1.3}}><Tipeo t={t} t0={w.explicas} texto="Este video trata de cómo usar Claude para tu negocio" vel={0.035} /></div>
        </Tarjeta>
      </Abs>
      {Array.from({length: 30}).map((_, i) => {
        const bien = [3, 7, 8, 12, 13, 14, 18, 19, 23].includes(i);
        const k = t01(f, w.correcta * fps, w.correcta * fps + 8);
        return <div key={i} style={{position: 'absolute', left: X(4) + 150 + (i % 6) * 150, top: 970 + Math.floor(i / 6) * 70, width: 46, height: 46, borderRadius: 23, background: bien && t >= w.correcta ? C.naranja : C.tinta, opacity: t >= w.muestra + i * 0.015 ? (bien ? 1 : 1 - 0.8 * k) : 0, transform: `scale(${bien ? 1 + 0.3 * k : 1})`}} />;
      })}

      {/* 5 largo: sobra un segundo, se corta */}
      <Cabecera i={5} t={t} t0={w.cinco} titulo="LARGO" />
      <Abs x={X(5) + 540} y={880} style={{display: 'flex', gap: 10}}>
        {Array.from({length: 8}).map((_, i) => {
          const malo = i === 5;
          const k = t01(f, (w.cortar + 0.15) * fps, (w.cortar + 0.45) * fps);
          if (malo && k >= 1) return null;
          return <div key={i} style={{width: malo ? lerp(96, 0, k) : 96, height: 170, borderRadius: 14, background: malo && t >= w.sobra ? C.rojo : ['#3a332c', '#2f3a34', '#3a2f3a', '#39382a'][i % 4], border: `2px solid ${C.borde}`, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 30, color: '#fff', overflow: 'hidden', transform: malo && t >= w.cortar ? `translateY(${k * 120}px) rotate(${k * 20}deg)` : undefined}}>{malo && t >= w.sobra ? '+1s' : ''}</div>;
        })}
      </Abs>
      <Abs x={X(5) + 540 + 2.5 * 106 - 50} y={720} style={{fontSize: 110, opacity: t >= w.segundo ? 1 : 0, transform: `translate(-50%,-50%) rotate(${t >= w.cortar ? -40 : 0}deg)`}}>✂</Abs>
      <Abs x={X(5) + 540} y={1120}><Sello t={t} t0={w.cortar + 0.3} texto="LISTO PARA PUBLICAR" color={C.verde} size={58} giro={-3} /></Abs>
      <Cta c={c} o={CTA} w={cw} palabra="REVISAR" />
    </Esqueleto>
  );
};
