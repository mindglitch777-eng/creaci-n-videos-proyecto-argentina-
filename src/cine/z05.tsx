import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Tipeo} from './ocomun';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {AppClaude, Chip, CtaZ, Estallido, Globo, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z05 "3 cosas que Claude hace y nadie te dice": caja fuerte de 3 candados → cinta policial ILEGAL/GRATIS →
// memoria (interruptor), foto de un contrato explicado en criollo, escribe igual que vos → nadie lo nota.
const Candado: React.FC<{abierto: number; color: string; n: string}> = ({abierto, color, n}) => (
  <div style={{position: 'relative', width: 200, height: 250}}>
    <div style={{position: 'absolute', left: 40, top: -abierto * 60, width: 120, height: 130, borderRadius: '60px 60px 0 0', border: `22px solid #c9ccd1`, borderBottom: 'none', boxSizing: 'border-box', transform: `rotate(${abierto * -25}deg)`, transformOrigin: '90% 100%'}} />
    <div style={{position: 'absolute', left: 0, top: 110, width: 200, height: 140, borderRadius: 24, background: color, display: 'grid', placeItems: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 100, color: '#0b0a09'}}>{n}</div>
  </div>
);

const Contador3: React.FC<{n: number; color: string}> = ({n, color}) => (
  <Abs x={540} y={180}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 120, color, lineHeight: 1}}>{n}<span style={{color: C.suave}}>/3</span></div></Abs>
);

export const Z05: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    claude0: W('Claude', 'gancho'), nadie0: W('nadie', 'gancho'),
    t1: W('La', 't1'), ilegal: W('ilegal'), gratis: W('gratis.'),
    t2: W('Uno:'), acuerda: W('acuerda'), memoria: W('memoria.'),
    t3: W('Dos:'), foto: W('foto'), papel: W('papel'), criollo: W('criollo.'),
    t4: W('Tres:', 't4'), textos: W('textos'), igual: W('igual'),
    t5: W('Nadie', 't5'), claude5: W('Claude.', 't5'),
    cta: W('Comentá', 'cta'),
  };
  const sirena = Math.floor(t * 6) % 2;

  const planos: Plano[] = [
    {t0: 0, color: '#ffc83d', punch: [[w.nadie0, 1.1, 540, 950]], el: (
      <>
        <Rayos t={t} op={0.12} cy={950} color="#ffe08a" />
        <Abs x={540} y={260} style={{textAlign: 'center', transform: `translate(-50%,-50%) scale(${1 + 0.2 * Math.exp(-t * 9)})`}}>
          <div style={{fontFamily: F.pesada, fontSize: 150, lineHeight: 0.95, color: C.tinta, textShadow: '0 10px 0 rgba(0,0,0,0.55)'}}><span style={{fontFamily: F.serif, fontStyle: 'italic', color: '#ffc83d', fontSize: 190}}>3</span> COSAS</div>
          <div style={{fontFamily: F.pesada, fontSize: 92, color: '#ffc83d', textShadow: '0 8px 0 rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>QUE NADIE TE DICE</div>
        </Abs>
        {/* caja fuerte */}
        <Abs x={540} y={950}>
          <div style={{width: 860, height: 600, borderRadius: 40, background: 'linear-gradient(180deg, #4a4f57, #2c3036)', border: '14px solid #6a7079', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-around', alignItems: 'center', boxShadow: '0 40px 100px rgba(0,0,0,0.6)'}}>
            {[0, 1, 2].map((i) => <div key={i} style={{transform: `rotate(${Math.sin(t * 14 + i) * (t < 0.5 ? 6 : 1)}deg)`}}><Candado abierto={0} color={['#74acdf', '#ff7a3d', '#ffc83d'][i]} n={String(i + 1)} /></div>)}
          </div>
        </Abs>
        <div style={{position: 'absolute', left: 720, top: 1120}}><Robot size={260} pose="senala" emocion="enfocado" desfase={2} /></div>
        <Abs x={540} y={1360}><Chip t={t} t0={w.claude0} texto="CLAUDE" color="#ff7a3d" size={50} /></Abs>
      </>
    )},
    {t0: w.t1, color: '#ff4a3d', foco: sirena ? '20% 20%' : '80% 20%', punch: [[w.ilegal, 1.08], [w.gratis, 1.15, 540, 900]], el: (
      <>
        <div style={{position: 'absolute', left: sirena ? 0 : 540, top: 0, width: 540, height: 1920, background: sirena ? 'rgba(255,74,61,0.18)' : 'rgba(116,172,223,0.18)'}} />
        <Abs x={540} y={260}><Tipo t={t} t0={w.t1} texto="LA TERCERA ES" size={110} /></Abs>
        <Abs x={540} y={880} style={{transform: `translate(-50%,-50%) scale(${1.6 + 0.08 * Math.sin(t * 10)})`}}><Candado abierto={0} color="#ffc83d" n="3" /></Abs>
        {/* cinta policial */}
        {[[-14, 640], [12, 1120]].map(([r, y], i) => (
          <div key={i} style={{position: 'absolute', left: -100, top: y as number, width: 1300, height: 110, background: 'repeating-linear-gradient(135deg, #ffd23d 0 60px, #111 60px 90px)', transform: `rotate(${r}deg) translateX(${(1 - t01(f, (w.ilegal - 0.1 + i * 0.1) * fps, (w.ilegal + 0.2 + i * 0.1) * fps)) * (i ? 1300 : -1300)}px)`, display: 'grid', placeItems: 'center'}}>
            <div style={{fontFamily: F.pesada, fontSize: 70, color: '#111', background: '#ffd23d', padding: '0 30px'}}>{i ? 'GRATIS' : 'ILEGAL'}</div>
          </div>
        ))}
        <Abs x={540} y={1360}><Sello t={t} t0={w.gratis} texto="ES GRATIS" color={C.verde} size={110} giro={-6} /></Abs>
      </>
    )},
    {t0: w.t2, color: '#74acdf', punch: [[w.memoria, 1.1, 540, 1000]], el: (
      <>
        <Contador3 n={1} color="#74acdf" />
        <Abs x={540} y={330}><Tipo t={t} t0={w.acuerda - 0.1} texto="SE ACUERDA DE VOS" size={82} color="#74acdf" /></Abs>
        <div style={{position: 'absolute', left: 80, top: 480}}><Robot size={320} pose="saluda" emocion="feliz" color="#74acdf" desfase={3} /></div>
        {/* interruptor memoria */}
        <Abs x={720} y={600} style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{fontFamily: F.pesada, fontSize: 48, color: C.tinta}}>MEMORIA</div>
          {(() => { const k = t01(f, w.memoria * fps, w.memoria * fps + 5); return (
            <div style={{width: 170, height: 92, borderRadius: 46, background: k > 0.5 ? C.verde : '#4a4540', position: 'relative'}}><div style={{position: 'absolute', top: 8, left: lerp(8, 86, k), width: 76, height: 76, borderRadius: 38, background: '#fff'}} /></div>
          ); })()}
        </Abs>
        <Abs x={540} y={1050} style={{transform: 'translate(-50%,-50%)'}}>
          <AppClaude w={860} h={420}>
            <Globo t={t} t0={w.memoria + 0.2} texto={<Tipeo t={t} t0={w.memoria + 0.25} vel={0.025} texto="¡Hola Martín! ¿Seguimos con los videos de tu canal de cocina?" />} w={760} color="#fff" size={38} />
          </AppClaude>
        </Abs>
      </>
    )},
    {t0: w.t3, color: '#ff7a3d', punch: [[w.foto, 1.1, 340, 800], [w.criollo, 1.08, 700, 900]], el: (
      <>
        <Contador3 n={2} color="#ff7a3d" />
        <Abs x={540} y={330}><Tipo t={t} t0={w.foto - 0.15} texto="FOTO A UN PAPEL" size={86} color="#ff7a3d" /></Abs>
        <Abs x={320} y={820} style={{transform: 'translate(-50%,-50%) rotate(-5deg)'}}>
          <div style={{position: 'relative', width: 420, height: 540, borderRadius: 12, background: '#f4efe6', padding: 30, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,0.55)'}}>
            <div style={{fontFamily: F.pesada, fontSize: 34, color: '#1a1714'}}>CONTRATO DE ALQUILER</div>
            {Array.from({length: 11}).map((_, i) => <div key={i} style={{height: 9, width: `${60 + ((i * 37) % 40)}%`, borderRadius: 5, background: '#cfc6b8', marginTop: 16}} />)}
            <div style={{position: 'absolute', inset: -20, background: '#fff', opacity: t >= w.foto ? 1 - t01(f, w.foto * fps, w.foto * fps + 7) : 0}} />
            {t >= w.foto - 0.2 && [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <div key={i} style={{position: 'absolute', left: a ? undefined : -18, right: a ? -18 : undefined, top: b ? undefined : -18, bottom: b ? -18 : undefined, width: 70, height: 70, borderLeft: a ? 'none' : '9px solid #ff7a3d', borderRight: a ? '9px solid #ff7a3d' : 'none', borderTop: b ? 'none' : '9px solid #ff7a3d', borderBottom: b ? '9px solid #ff7a3d' : 'none'}} />)}
          </div>
        </Abs>
        <Abs x={760} y={1020}><Globo t={t} t0={w.papel + 0.1} texto={<><b>En criollo:</b> te aumentan cada 3 meses y si te vas antes del año, pagás multa.</>} lado="der" w={480} color="#fff" size={34} /></Abs>
        <Abs x={760} y={1290}><Sello t={t} t0={w.criollo} texto="EN CRIOLLO" color="#ff7a3d" size={70} giro={5} /></Abs>
      </>
    )},
    {t0: w.t4, color: '#3ddc84', punch: [[w.igual, 1.1, 540, 900]], el: (
      <>
        <Contador3 n={3} color={C.verde} />
        <Abs x={540} y={330}><Tipo t={t} t0={w.textos - 0.1} texto="ESCRIBE COMO VOS" size={84} color={C.verde} /></Abs>
        {/* tus textos entran al robot */}
        {[0, 1, 2, 3].map((i) => {
          const k = t01(f, (w.textos + i * 0.12) * fps, (w.textos + 0.5 + i * 0.12) * fps);
          return <div key={i} style={{position: 'absolute', left: lerp(60, 450, k), top: lerp(470 + i * 70, 620, k), width: 200, height: 60, borderRadius: 10, background: '#f4efe6', opacity: 1 - k * 0.9, transform: `rotate(${(i - 1.5) * 8}deg) scale(${1 - k * 0.6})`}} />;
        })}
        <div style={{position: 'absolute', left: 400, top: 460}}><Robot size={280} pose="trabaja" emocion="enfocado" desfase={4} /></div>
        {[['VOS', '#74acdf'], ['CLAUDE', '#ff7a3d']].map(([who, c], i) => (
          <Abs key={who} x={280 + i * 520} y={1050} style={{transform: `translate(-50%,-50%) rotate(${i ? 3 : -3}deg) scale(${t >= w.igual - 0.1 + i * 0.15 ? pop(t, w.igual - 0.1 + i * 0.15, 0.3) : 0})`}}>
            <div style={{width: 440, padding: 26, borderRadius: 20, background: '#fff', borderTop: `14px solid ${c}`, boxSizing: 'border-box'}}>
              <div style={{fontFamily: F.pesada, fontSize: 32, color: c}}>{who}</div>
              <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, color: '#1a1714', lineHeight: 1.15}}>“Bueno gente, hoy les traigo algo que me voló la cabeza…”</div>
            </div>
          </Abs>
        ))}
        <Abs x={540} y={1050}><div style={{fontFamily: F.pesada, fontSize: 90, color: C.verde, transform: `scale(${t >= w.igual + 0.3 ? pop(t, w.igual + 0.3, 0.3) : 0})`}}>=</div></Abs>
      </>
    )},
    {t0: w.t5, color: '#ffc83d', punch: [[w.claude5, 1.12]], el: (
      <>
        <Abs x={540} y={280}><Tipo t={t} t0={w.t5} texto="NADIE LO NOTA" size={124} color="#ffc83d" /></Abs>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 60 + i * 320, top: 560}}><Comerciante tipo={i === 1 ? 'pro' : 'novato'} pose="quieto" cara="confundido" size={320} desfase={i * 5} /></div>)}
        {[0, 1, 2].map((i) => <Abs key={i} x={210 + i * 320} y={520}><div style={{fontFamily: F.pesada, fontSize: 90, color: '#ffc83d', transform: `rotate(${Math.sin(t * 5 + i) * 15}deg)`}}>?</div></Abs>)}
        <Abs x={540} y={1100}><div style={{transform: `scale(${pop(t, w.claude5, 0.3)})`}}><Logo marca="claude" size={170} /></div></Abs>
        <Abs x={540} y={1100}><Estallido t={t} t0={w.claude5} color="#ffc83d" /></Abs>
        <Abs x={540} y={1320}><Sello t={t} t0={w.claude5 + 0.2} texto="INDETECTABLE" color={C.verde} size={84} giro={-5} /></Abs>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.nadie0, w.ilegal, w.gratis, w.t2, w.memoria, w.t3, w.foto, w.criollo, w.t4, w.igual, w.claude5];
  const sfx: Sfx[] = [
    ...rafaga(0.05, 6, 0.08, 'tic', 0.3),
    ...rafaga(w.t1, 10, 0.17, 'tic', 0.18), {f: w.ilegal * fps, s: 'sub', v: 0.6},
    {f: w.memoria * fps, s: 'pop', v: 0.5}, ...rafaga(w.memoria + 0.25, 14, 0.05, 'tecla', 0.22),
    {f: w.foto * fps, s: 'flash', v: 0.5},
    ...rafaga(w.textos, 4, 0.12, 'whoosh', 0.2), {f: (w.igual + 0.3) * fps, s: 'ding', v: 0.45},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['Tres', 'Claude', 'nadie', 'ilegal', 'gratis', 'memoria', 'foto', 'criollo', 'igual', 'COMUNIDAD']} />;
};
