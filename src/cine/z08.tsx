import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Contador, Sello, Tachar, Telefono, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Chip, Confeti, CtaZ, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z08 "Mientras dormías, Claude hizo tu trabajo de toda la semana": cuarto a oscuras, vos durmiendo y el robot
// a mil tachando LUN–DOM → 03:00 → 4 sellos LISTO → el que lo hace a mano → 2,8M → no soy programador → un botón, una vez.
const DIAS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

const Cama: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'relative', width: 560, height: 260}}>
    <div style={{position: 'absolute', left: 0, top: 90, width: 560, height: 130, borderRadius: 24, background: '#3d5a7a'}} />
    <div style={{position: 'absolute', left: -10, top: 20, width: 40, height: 220, borderRadius: 12, background: '#5a3a1b'}} />
    <div style={{position: 'absolute', left: 30, top: 50, width: 150, height: 90, borderRadius: 45, background: '#f4efe6'}} />
    <div style={{position: 'absolute', left: 70, top: 20 + Math.sin(t * 2) * 3, width: 100, height: 100, borderRadius: 50, background: '#e0b48a'}} />
    <div style={{position: 'absolute', left: 80, top: 50, width: 30, height: 6, borderRadius: 3, background: '#3a2414'}} />
    <div style={{position: 'absolute', left: 140, top: 60 + Math.sin(t * 2) * 4, width: 420, height: 110, borderRadius: 36, background: '#ff7a3d'}} />
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 170 + i * 46, top: -40 - i * 46 - ((t * 36) % 36), fontFamily: F.pesada, fontSize: 46 + i * 14, color: '#f4efe6', opacity: 0.85}}>Z</div>)}
  </div>
);

export const Z08: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    claude: W('Claude', 'gancho'), semana: W('semana.'),
    t1: W('Tres', 't1'),
    idea: W('Idea:'), guion: W('Guion:'), titulo: W('Título:'), video: W('Video:'), listo4: W('listo.', 't2', 2),
    t3: W('¿Cuántas'), horas: W('horas'), mano: W('mano?'),
    t4: W('Así'), millones: W('millones'),
    t5: W('No', 't5'), programador: W('programador.'),
    t6: W('Armé'), sistema: W('sistema', 't6'), vez: W('vez.'),
    cta: W('Comentá', 'cta'),
  };
  const items = [['IDEA', w.idea, '#74acdf'], ['GUION', w.guion, '#ff7a3d'], ['TÍTULO', w.titulo, '#ffc83d'], ['VIDEO', w.video, '#3ddc84']] as const;
  const nItem = items.filter((x) => t >= x[1] - 0.05).length;

  const planos: Plano[] = [
    {t0: 0, color: '#1c3550', foco: '70% 50%', punch: [[w.claude, 1.06, 700, 900], [w.semana, 1.1, 540, 700]], el: (
      <>
        <Rayos t={t} op={0.07} color="#74acdf" />
        <div style={{position: 'absolute', left: 880, top: 520, width: 140, height: 140, borderRadius: 70, background: '#f4efe6', boxShadow: '-34px 0 0 0 #13233a inset'}} />
        <Abs x={540} y={210} style={{transform: `translate(-50%,-50%) scale(${1 + 0.18 * Math.exp(-t * 9)})`, textAlign: 'center'}}>
          <div style={{fontFamily: F.pesada, fontSize: 120, color: '#74acdf', lineHeight: 0.95, textShadow: '0 10px 0 rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>MIENTRAS</div>
          <div style={{fontFamily: F.pesada, fontSize: 140, color: C.tinta, lineHeight: 0.95, textShadow: '0 10px 0 rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>DORMÍAS…</div>
        </Abs>
        {/* semana que se tacha */}
        <Abs x={540} y={520} style={{display: 'flex', gap: 10}}>
          {DIAS.map((d, i) => {
            const on = t >= 0.4 + i * ((w.semana - 0.4) / 7);
            return <div key={d} style={{position: 'relative', width: 120, height: 120, borderRadius: 18, background: on ? '#3ddc84' : '#2a3a4a', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 34, color: on ? '#0b0a09' : '#9ab'}}>{on ? '✓' : d}</div>;
          })}
        </Abs>
        <div style={{position: 'absolute', left: 30, top: 1030}}><Cama t={t} /></div>
        {/* escritorio con robot a mil */}
        <div style={{position: 'absolute', left: 600, top: 1060, width: 440, height: 24, borderRadius: 8, background: '#8a5a2b'}} />
        <div style={{position: 'absolute', left: 640, top: 760}}><Robot size={300} pose="trabaja" emocion="enfocado" desfase={3} /></div>
        <div style={{position: 'absolute', left: 860, top: 930, width: 160, height: 120, borderRadius: 12, background: '#0e1a28', border: '6px solid #3d3935', overflow: 'hidden'}}>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{height: 10, margin: '12px 10px', borderRadius: 5, background: '#74acdf', width: `${30 + ((t * 300 + i * 40) % 70)}%`}} />)}
        </div>
        <Abs x={760} y={720}><Chip t={t} t0={w.claude} texto="CLAUDE" color="#ff7a3d" size={42} /></Abs>
      </>
    )},
    {t0: w.t1, color: '#ff4a3d', punch: [[w.t1 + 0.3, 1.12]], el: (
      <>
        <Abs x={540} y={760}>
          <div style={{padding: '40px 60px', borderRadius: 40, background: '#120807', border: '10px solid #3a1a18', fontFamily: F.pesada, fontSize: 280, color: '#ff4a3d', letterSpacing: 8, textShadow: '0 0 0 #ff4a3d', opacity: Math.floor(t * 4) % 2 ? 1 : 0.85}}>03:00</div>
        </Abs>
        <Abs x={540} y={1080}><Tipo t={t} t0={w.t1 + 0.1} texto="de la mañana" size={110} serif /></Abs>
      </>
    )},
    {t0: w.idea - 0.1, color: items[Math.max(0, nItem - 1)][2], punch: items.map((x, i) => [x[1], 1 + (i % 2) * 0.05] as [number, number]), el: (
      <>
        <Abs x={540} y={200}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 110, color: C.tinta}}>{Math.max(1, nItem)}<span style={{color: C.suave}}>/4</span></div></Abs>
        {items.map(([l, t0, c], i) => (
          <Abs key={l} x={540} y={420 + i * 250} style={{transform: `translate(-50%,-50%) scale(${t >= t0 - 0.05 ? pop(t, t0 - 0.05, 0.28) : 0})`}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 880, padding: '26px 36px', borderRadius: 30, background: '#14110f', border: `5px solid ${c}`, boxSizing: 'border-box'}}>
              <span style={{fontFamily: F.pesada, fontSize: 80, color: c}}>{l}</span>
              <span style={{fontFamily: F.pesada, fontSize: 44, color: '#0b0a09', background: C.verde, padding: '10px 22px', borderRadius: 16, transform: `rotate(-6deg) scale(${t >= t0 + 0.35 ? pop(t, t0 + 0.35, 0.2) : 0})`}}>✓ LISTO</span>
            </div>
          </Abs>
        ))}
        <div style={{position: 'absolute', left: 780, top: 1180, transform: `scale(${pop(t, w.idea, 0.3)})`}}><Robot size={200} pose="festeja" emocion="feliz" desfase={2} /></div>
      </>
    )},
    {t0: w.t3, color: '#ffc83d', punch: [[w.horas, 1.06], [w.mano, 1.12, 400, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t3} texto="¿CUÁNTAS HORAS" size={92} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.mano - 0.2} texto="a mano?" size={110} serif color="#ffc83d" /></Abs>
        <div style={{position: 'absolute', left: 100, top: 700}}><Comerciante tipo="novato" pose="escribe" cara="cansado" objeto="libreta" size={460} desfase={1} /></div>
        {Array.from({length: 7}).map((_, i) => <div key={i} style={{position: 'absolute', left: 600 + (i % 2) * 20, top: 1100 - i * 46, width: 300, height: 40, borderRadius: 6, background: '#f4efe6', border: '3px solid #cfc6b8', transform: `rotate(${(i % 3) - 1}deg)`}} />)}
        <Abs x={760} y={640} style={{textAlign: 'center'}}>
          <Contador t={t} t0={w.horas - 0.1} t1={w.mano + 0.5} b={20} size={180} color="#ff4a3d" sufijo=" h" />
          <div style={{fontFamily: F.pesada, fontSize: 40, color: C.suave}}>POR SEMANA</div>
        </Abs>
      </>
    )},
    {t0: w.t4, color: '#3ddc84', punch: [[w.millones, 1.1, 700, 700]], el: (
      <>
        <Abs x={300} y={820} style={{transform: `translate(-50%,-50%) rotate(-5deg) scale(${pop(t, w.t4, 0.3)})`}}><Telefono w={380} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
        <Abs x={740} y={600} style={{textAlign: 'center'}}>
          <Contador t={t} t0={w.millones - 0.3} t1={w.millones + 0.8} b={2798400} size={110} color={C.verde} />
          <div style={{fontFamily: F.pesada, fontSize: 64, color: C.tinta}}>VISTAS</div>
        </Abs>
        <Abs x={740} y={880}><Sello t={t} t0={w.millones + 0.5} texto="REAL" color={C.verde} size={90} giro={-6} /></Abs>
        <Confeti t={t} t0={w.millones + 0.2} n={24} />
      </>
    )},
    {t0: w.t5, color: '#74acdf', punch: [[w.programador, 1.1]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t5} texto="NO SOY" size={140} /></Abs>
        <Abs x={540} y={420}><Tipo t={t} t0={w.programador - 0.15} texto="PROGRAMADOR" size={120} color="#74acdf" /></Abs>
        <Abs x={740} y={860}>
          <div style={{position: 'relative', width: 420, height: 320, borderRadius: 20, background: '#0e1a28', border: '8px solid #3d3935', padding: 24, boxSizing: 'border-box', fontFamily: 'monospace', fontSize: 26, color: '#3ddc84', lineHeight: 1.5}}>
            {'function x() {\n  return 0;\n}\nconst a = [];'.split('\n').map((l) => <div key={l}>{l}</div>)}
            <Tachar t={t} t0={w.programador + 0.1} w={420} h={320} />
          </div>
        </Abs>
        <div style={{position: 'absolute', left: 60, top: 700}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="mate" size={440} desfase={4} /></div>
      </>
    )},
    {t0: w.t6, color: '#ff7a3d', punch: [[w.sistema, 1.05], [w.vez, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t6} texto="LO ARMÉ" size={130} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.vez - 0.2} texto="UNA SOLA VEZ" size={110} color="#ffc83d" /></Abs>
        {/* botón gigante que se aprieta */}
        {(() => {
          const ap = t >= w.vez - 0.1 ? Math.max(0, 1 - (t - w.vez + 0.1) / 0.2) : 0;
          return (
            <Abs x={540} y={820}>
              <div style={{width: 420, height: 140, borderRadius: 30, background: '#3d3935', position: 'relative'}}>
                <div style={{position: 'absolute', left: 50, right: 50, top: -80 + ap * 50, height: 150, borderRadius: '80px 80px 30px 30px', background: '#ff4a3d', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 40, color: '#fff'}}>ENCENDER</div>
              </div>
            </Abs>
          );
        })()}
        {t >= w.vez && [0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 40 + i * 250, top: 980, transform: `scale(${pop(t, w.vez + i * 0.1, 0.3)})`}}><Robot size={220} pose="trabaja" emocion="feliz" desfase={i * 6} /></div>)}
        <Abs x={540} y={1340}><Chip t={t} t0={w.vez + 0.4} texto="Y TRABAJA SOLO ∞" color={C.verde} size={50} /></Abs>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.claude, w.semana, w.t1, ...items.map((x) => x[1] + 0.35), w.mano, w.millones, w.programador, w.vez];
  const sfx: Sfx[] = [
    ...DIAS.map((_, i) => ({f: Math.round((0.4 + i * ((w.semana - 0.4) / 7)) * fps), s: 'pop', v: 0.3})),
    ...rafaga(0.2, 20, 0.06, 'tecla', 0.15),
    ...rafaga(w.t1, 4, 0.25, 'tic', 0.5),
    ...items.map((x) => ({f: Math.round(x[1] * fps), s: 'whoosh', v: 0.3})),
    ...rafaga(w.horas, 10, 0.08, 'tic', 0.25),
    ...rafaga(w.millones - 0.3, 14, 0.07, 'tic', 0.22), {f: (w.millones + 0.5) * fps, s: 'ding', v: 0.4},
    {f: (w.vez - 0.1) * fps, s: 'sub', v: 0.6}, ...rafaga(w.vez, 4, 0.1, 'pop', 0.4),
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['dormías', 'Claude', 'semana', 'mañana', 'listo', 'horas', 'mano', 'millones', 'programador', 'sistema', 'vez', 'COMUNIDAD']} />;
};
