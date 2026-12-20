import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tachar, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Chip, CtaZ, Estallido, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z09 "Tu sobrino de 14 años ya usa la IA mejor que vos": pibe con 3 robots vs vos con calculadora → el pibe
// te salta por arriba → resume/explica/videos → vos a mano → no hace falta saber más → camino corto en el laberinto.
const Calculadora: React.FC<{s?: number}> = ({s = 1}) => (
  <div style={{width: 120 * s, height: 170 * s, borderRadius: 16 * s, background: '#3d3935', padding: 10 * s, boxSizing: 'border-box'}}>
    <div style={{height: 40 * s, borderRadius: 6 * s, background: '#9fc29f', marginBottom: 8 * s}} />
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 * s}}>{Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 22 * s, borderRadius: 4 * s, background: '#6a737d'}} />)}</div>
  </div>
);

export const Z09: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    catorce: W('catorce'), mejor: W('mejor'), vos0: W('vos.', 'gancho'),
    t1: W('Y', 't1'), arriba: W('arriba.'),
    t2: W('Él'), claude: W('Claude', 't2'), resuma: W('resuma,'), explique: W('explique,'), videos: W('videos.'),
    t3: W('¿Y', 't3'), mano: W('mano.'),
    t4: W('No', 't4'), mas: W('más.'),
    t5: W('Necesitás', 't5'), corto: W('corto.'),
    cta: W('Comentá', 'cta'),
  };
  const salto = t01(f, (w.arriba - 0.5) * fps, (w.arriba + 0.1) * fps);

  const planos: Plano[] = [
    {t0: 0, color: '#ffc83d', punch: [[w.mejor, 1.08, 540, 950], [w.vos0, 1.14, 780, 950]], el: (
      <>
        <Rayos t={t} op={0.1} />
        <Abs x={540} y={240} style={{transform: `translate(-50%,-50%) scale(${1 + 0.18 * Math.exp(-t * 9)})`, textAlign: 'center'}}>
          <div style={{fontFamily: F.pesada, fontSize: 86, color: C.tinta, lineHeight: 0.95, textShadow: '0 10px 0 rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>TU SOBRINO DE <span style={{fontFamily: F.serif, fontStyle: 'italic', color: '#ffc83d', fontSize: 130}}>14</span></div>
          <div style={{fontFamily: F.pesada, fontSize: 120, color: '#ffc83d', lineHeight: 0.95, textShadow: '0 10px 0 rgba(0,0,0,0.55)'}}>YA TE GANA</div>
        </Abs>
        <div style={{position: 'absolute', left: 540, top: 430, width: 6, height: 1050, background: 'rgba(255,255,255,0.25)'}} />
        {/* pibe con robots */}
        <div style={{position: 'absolute', left: 60, top: 800}}><Comerciante tipo="pro" pose="festeja" cara="canchero" objeto="celular" size={380} desfase={2} /></div>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 20 + i * 160, top: 520 + Math.sin(t * 4 + i) * 16}}><Robot size={160} pose="saluda" emocion="feliz" desfase={i * 7} /></div>)}
        <Abs x={270} y={1260}><Chip t={t} t0={w.catorce - 0.05} texto="14 AÑOS" color="#74acdf" size={42} /></Abs>
        {/* vos con calculadora */}
        <div style={{position: 'absolute', left: 600, top: 760}}><Comerciante tipo="novato" pose="desesperado" cara="asustado" size={400} desfase={5} /></div>
        <div style={{position: 'absolute', left: 840, top: 640, transform: `rotate(${Math.sin(t * 8) * 8}deg)`}}><Calculadora /></div>
        <Abs x={810} y={1260}><Chip t={t} t0={w.vos0 - 0.05} texto="VOS" color="#ff4a3d" size={42} /></Abs>
      </>
    )},
    {t0: w.t1, color: '#ff4a3d', punch: [[w.arriba, 1.1, 540, 900]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t1} texto="TE PASA" size={150} /></Abs>
        <Abs x={540} y={410}><Tipo t={t} t0={w.arriba - 0.15} texto="POR ARRIBA" size={130} color="#ffd23d" /></Abs>
        <div style={{position: 'absolute', left: 380, top: 820, transform: `scaleY(${1 - 0.15 * Math.sin(salto * Math.PI)})`, transformOrigin: '50% 100%'}}><Comerciante tipo="novato" pose="quieto" cara="asustado" size={420} desfase={5} /></div>
        <div style={{position: 'absolute', left: lerp(-40, 760, salto), top: lerp(880, 880, salto) - Math.sin(salto * Math.PI) * 520}}>
          <div style={{transform: `rotate(${salto * 360}deg)`}}><Comerciante tipo="pro" pose={salto > 0 && salto < 1 ? 'festeja' : 'corre'} cara="canchero" size={300} desfase={2} /></div>
        </div>
        <Abs x={580} y={820}><Estallido t={t} t0={w.arriba} color="#ffd23d" r={300} /></Abs>
      </>
    )},
    {t0: w.t2, color: '#3ddc84', punch: [[w.resuma, 1.04, 540, 600], [w.explique, 1.04, 540, 900], [w.videos, 1.04, 540, 1200]], el: (
      <>
        <Abs x={540} y={200} style={{display: 'flex', alignItems: 'center', gap: 20}}><div style={{transform: `scale(${pop(t, w.claude - 0.05, 0.3)})`}}><Logo marca="claude" size={110} /></div><Tipo t={t} t0={w.t2} texto="LE PIDE A CLAUDE" size={84} /></Abs>
        {[['QUE RESUMA', w.resuma, '#74acdf'], ['QUE EXPLIQUE', w.explique, '#ffc83d'], ['QUE HAGA VIDEOS', w.videos, '#ff7a3d']].map(([l, t0, c], i) => (
          <Abs key={l as string} x={540} y={480 + i * 320} style={{transform: `translate(-50%,-50%) scale(${t >= (t0 as number) - 0.05 ? pop(t, (t0 as number) - 0.05, 0.28) : 0})`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30, width: 900, padding: '26px 30px', borderRadius: 30, background: '#14110f', border: `5px solid ${c as string}`, boxSizing: 'border-box'}}>
              <div style={{width: 200, height: 160, borderRadius: 20, background: c as string, display: 'grid', placeItems: 'center', flexShrink: 0}}>
                {i === 0 && <div style={{display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 50, height: 100, background: '#f4efe6', borderRadius: 6}} /><div style={{fontFamily: F.pesada, fontSize: 40, color: '#0b0a09'}}>→</div><div style={{width: 50, height: 40, background: '#f4efe6', borderRadius: 6}} /></div>}
                {i === 1 && <svg width={140} height={120}><circle cx={30} cy={60} r={20} fill="#0b0a09" /><circle cx={110} cy={25} r={18} fill="#0b0a09" /><circle cx={110} cy={95} r={18} fill="#0b0a09" /><line x1={30} y1={60} x2={110} y2={25} stroke="#0b0a09" strokeWidth={6} /><line x1={30} y1={60} x2={110} y2={95} stroke="#0b0a09" strokeWidth={6} /></svg>}
                {i === 2 && <div style={{display: 'flex', gap: 10}}>{['tiktok', 'youtube'].map((m) => <Logo key={m} marca={m} size={70} />)}</div>}
              </div>
              <div style={{fontFamily: F.pesada, fontSize: 56, color: c as string}}>{l as string}</div>
            </div>
          </Abs>
        ))}
      </>
    )},
    {t0: w.t3, color: '#ff7a3d', punch: [[w.mano, 1.12, 540, 950]], el: (
      <>
        <Abs x={540} y={250}><Tipo t={t} t0={w.t3} texto="¿Y VOS?" size={190} color="#ff7a3d" /></Abs>
        <div style={{position: 'absolute', left: 120, top: 640}}><Comerciante tipo="novato" pose="escribe" cara="cansado" objeto="libreta" size={460} desfase={1} /></div>
        <div style={{position: 'absolute', left: 640, top: 800, transform: 'rotate(-8deg)'}}><Calculadora s={1.5} /></div>
        {Array.from({length: 6}).map((_, i) => <div key={i} style={{position: 'absolute', left: 600 + (i % 2) * 30, top: 1180 - i * 40, width: 320, height: 34, borderRadius: 6, background: '#f4efe6', border: '3px solid #cfc6b8'}} />)}
        <Abs x={540} y={1340}><Sello t={t} t0={w.mano} texto="TODO A MANO" color={C.rojo} size={100} giro={-6} /></Abs>
      </>
    )},
    {t0: w.t4, color: '#74acdf', punch: [[w.mas, 1.1]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t4} texto="NO NECESITÁS" size={120} /></Abs>
        <Abs x={540} y={410}><Tipo t={t} t0={w.mas - 0.15} texto="SABER MÁS" size={140} color="#74acdf" /></Abs>
        <Abs x={540} y={880}>
          <div style={{position: 'relative', width: 560, height: 520}}>
            {['CURSO 1', 'CURSO 2', 'MANUAL', 'TUTORIAL', 'MÓDULO 47'].map((b, i) => <div key={b} style={{position: 'absolute', left: 40 + (i % 2) * 30, bottom: i * 96, width: 480, height: 86, borderRadius: 10, background: ['#74acdf', '#ff7a3d', '#ffc83d', '#3ddc84', '#ff4a3d'][i], display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 40, color: '#0b0a09', transform: `rotate(${(i % 3) - 1 + (t >= w.mas ? (t - w.mas) * 60 * (i % 2 ? 1 : -1) : 0)}deg) translateY(${t >= w.mas ? (t - w.mas) ** 2 * 3000 : 0}px)`}}>{b}</div>)}
            <Tachar t={t} t0={w.mas - 0.05} w={560} h={520} />
          </div>
        </Abs>
      </>
    )},
    {t0: w.t5, color: '#3ddc84', punch: [[w.corto, 1.1, 540, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t5} texto="EL CAMINO" size={130} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.corto - 0.15} texto="CORTO" size={160} color={C.verde} /></Abs>
        {/* laberinto: camino largo gris y camino corto verde */}
        <svg width={1080} height={900} style={{position: 'absolute', left: 0, top: 520}}>
          <path d="M140 820 L140 100 L940 100 L940 700 L300 700 L300 260 L780 260 L780 540 L460 540" fill="none" stroke="rgba(244,239,230,0.25)" strokeWidth={40} strokeLinejoin="round" strokeDasharray="1 0" />
          <path d="M140 820 L940 820" fill="none" stroke={C.verde} strokeWidth={46} strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800 * (1 - t01(f, (w.t5 + 0.6) * fps, (w.corto + 0.4) * fps))} />
          <circle cx={940} cy={820} r={56} fill="#ffc83d" />
        </svg>
        <div style={{position: 'absolute', left: lerp(40, 820, t01(f, (w.t5 + 0.6) * fps, (w.corto + 0.4) * fps)), top: 1080}}><Comerciante tipo="pro" pose="corre" cara="feliz" size={220} desfase={3} /></div>
        <div style={{position: 'absolute', left: 860, top: 1180}}><Robot size={160} pose="senala" emocion="feliz" desfase={6} /></div>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.catorce, w.vos0, w.arriba, w.resuma, w.explique, w.videos, w.mano, w.mas, w.corto];
  const sfx: Sfx[] = [
    ...rafaga(0.1, 6, 0.3, 'pop', 0.2),
    {f: (w.arriba - 0.5) * fps, s: 'riser', v: 0.35}, {f: w.arriba * fps, s: 'flash', v: 0.35},
    ...[w.resuma, w.explique, w.videos].map((x) => ({f: x * fps, s: 'pop', v: 0.5})),
    ...rafaga(w.t3 + 0.3, 10, 0.12, 'tecla', 0.25),
    {f: w.mas * fps, s: 'whoosh', v: 0.5},
    {f: (w.t5 + 0.6) * fps, s: 'riser', v: 0.3}, {f: (w.corto + 0.4) * fps, s: 'ding', v: 0.45},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['sobrino', 'catorce', 'vos', 'arriba', 'Claude', 'videos', 'mano', 'más', 'corto', 'COMUNIDAD']} />;
};
