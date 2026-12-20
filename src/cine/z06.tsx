import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tachar, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Bandera} from './y03';
import {Chip, Confeti, CtaZ, Gancho, Globo, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z06 "En un año vas a odiar no haber empezado hoy": calendario que vuela y el tipo agarrándose la cabeza →
// el tren de la IA (locomotora de Claude) se va → gente común arriba → resultados → vos en el andén → saltás al último vagón.
const Tren: React.FC<{x: number; y: number; t: number; vagones?: number; gente?: boolean}> = ({x, y, t, vagones = 3, gente}) => (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-end', gap: 16}}>
    {Array.from({length: vagones}).map((_, i) => (
      <div key={i} style={{width: 420, height: 250, borderRadius: 26, background: ['#74acdf', '#ffc83d', '#3ddc84', '#ff4a3d'][i % 4], position: 'relative', boxShadow: 'inset 0 -24px 0 rgba(0,0,0,0.25)'}}>
        {[0, 1, 2].map((j) => (
          <div key={j} style={{position: 'absolute', left: 30 + j * 128, top: 34, width: 104, height: 100, borderRadius: 14, background: '#1a2a3a', overflow: 'hidden'}}>
            {gente && <div style={{position: 'absolute', left: 22, top: 22 + Math.sin(t * 8 + i + j) * 4, width: 60, height: 60, borderRadius: 30, background: ['#e0b48a', '#c98f62', '#f0c9a0'][(i + j) % 3]}} />}
            {gente && <div style={{position: 'absolute', left: 12, top: 76, width: 80, height: 40, borderRadius: '40px 40px 0 0', background: ['#ff7a3d', '#74acdf', '#fff'][(i * 2 + j) % 3]}} />}
          </div>
        ))}
        {[60, 300].map((wx) => <div key={wx} style={{position: 'absolute', left: wx, bottom: -40, width: 70, height: 70, borderRadius: 35, background: '#2a2724', border: '10px solid #6a737d', transform: `rotate(${t * 900}deg)`}} />)}
      </div>
    ))}
    <div style={{width: 460, height: 330, position: 'relative'}}>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 380, height: 260, borderRadius: '26px 120px 26px 26px', background: '#ff7a3d', boxShadow: 'inset 0 -24px 0 rgba(0,0,0,0.25)'}} />
      <div style={{position: 'absolute', left: 40, top: 10, width: 120, height: 130, borderRadius: 16, background: '#d96a33'}} />
      <div style={{position: 'absolute', left: 170, top: 110, width: 150, height: 150, borderRadius: 40, background: '#f4efe6', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={110} ficha={false} color="#ff7a3d" /></div>
      {[60, 260].map((wx) => <div key={wx} style={{position: 'absolute', left: wx, bottom: -44, width: 86, height: 86, borderRadius: 43, background: '#2a2724', border: '12px solid #6a737d', transform: `rotate(${t * 900}deg)`}} />)}
      {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 60 - ((t * 300 + i * 80) % 240), top: -40 - ((t * 200 + i * 60) % 160), width: 90 + i * 20, height: 90 + i * 20, borderRadius: '50%', background: 'rgba(244,239,230,0.35)'}} />)}
    </div>
  </div>
);

const Anden: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1200, height: 30, background: '#6a737d'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1230, height: 300, background: '#2a2522'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1236, height: 16, background: 'repeating-linear-gradient(90deg, #ffd23d 0 60px, #111 60px 120px)'}} />
  </>
);

export const Z06: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    odiar: W('odiar'), hoy: W('hoy.'),
    t1: W('El', 't1'), tren: W('tren'), salio: W('salió.'),
    t2: W('¿Sabés'), arriba: W('arriba?'), comun: W('común.'),
    t3: W('Sin', 't3'), compu: W('computadora.'),
    t4: W('Le', 't4'), claude: W('Claude', 't4'), ellos: W('ellos.'),
    t5: W('Contenido'), consultas: W('consultas'), horas: W('horas'),
    t6: W('¿Y', 't6'), anden: W('andén.'),
    t7: W('Todavía'), subir: W('subir.'),
    cta: W('Comentá', 'cta'),
  };
  const anio = t < w.hoy ? 2026 : 2027;

  const planos: Plano[] = [
    {t0: 0, color: '#ff4a3d', punch: [[w.odiar, 1.1, 540, 950]], el: (
      <>
        <Rayos t={t} op={0.12} />
        <Gancho t={t} lineas={[['EN UN AÑO', '#f4efe6'], ['VAS A ODIAR', '#ff4a3d'], ['NO EMPEZAR HOY', '#ffc83d']]} size={118} y={90} />
        {/* hojas de calendario volando */}
        {Array.from({length: 10}).map((_, i) => {
          const tt = (t * 2.2 + i * 0.37) % 1;
          return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(i * 2.1) * 120 + tt * Math.cos(i * 2.1) * 520, top: 900 - tt * 500 + tt * tt * 600, width: 130, height: 150, borderRadius: 10, background: '#f4efe6', transform: `rotate(${tt * 400 + i * 30}deg)`, opacity: 1 - tt, borderTop: '28px solid #ff4a3d', boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 56, color: '#1a1714'}}>{(i * 7) % 28 + 1}</div>;
        })}
        <Abs x={760} y={760} style={{transform: `translate(-50%,-50%) rotate(6deg) scale(${1 + 0.1 * Math.exp(-(((t - w.hoy) * 8) ** 2))})`}}>
          <div style={{width: 300, height: 320, borderRadius: 20, background: '#f4efe6', borderTop: '70px solid #ff4a3d', boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 110, color: '#1a1714', boxShadow: '0 30px 70px rgba(0,0,0,0.5)'}}>{anio}</div>
        </Abs>
        <div style={{position: 'absolute', left: 100, top: 720}}><Comerciante tipo="novato" pose="desesperado" cara="asustado" size={560} desfase={2} /></div>
      </>
    )},
    {t0: w.t1, color: '#ff7a3d', punch: [[w.salio, 1.06, 540, 1000]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.tren - 0.1} texto="EL TREN DE LA IA" size={96} color="#ffc83d" /></Abs>
        <Abs x={540} y={410}><Tipo t={t} t0={w.salio - 0.1} texto="ya salió" size={110} serif /></Abs>
        <Anden />
        <Tren x={lerp(520, -1500, t01(f, (w.t1 + 0.2) * fps, (w.salio + 1.2) * fps, (x) => x * x))} y={870} t={t} />
        {/* cartel */}
        <Abs x={190} y={640}><div style={{padding: '14px 24px', borderRadius: 12, background: '#1c3550', border: '4px solid #f4efe6', fontFamily: F.pesada, fontSize: 36, color: '#f4efe6'}}>ANDÉN 2026</div></Abs>
      </>
    )},
    {t0: w.t2, color: '#3ddc84', punch: [[w.comun, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t2} texto="¿QUIÉN VA ARRIBA?" size={88} /></Abs>
        <div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(1.5)', transformOrigin: '0 0'}}><Tren x={-180 - (t - w.t2) * 90} y={420} t={t} gente vagones={2} /></div>
        <Abs x={540} y={1260}><Tipo t={t} t0={w.comun - 0.15} texto="GENTE COMÚN" size={130} color={C.verde} /></Abs>
      </>
    )},
    {t0: w.t3, color: '#74acdf', punch: [[w.compu, 1.1]], el: (
      <>
        {[['</>', 'SIN PROGRAMAR', w.t3], ['💻', 'SIN COMPUTADORA', w.compu - 0.1]].map(([ic, l, t0], i) => (
          <React.Fragment key={l as string}>
            <Abs x={540} y={420 + i * 520} style={{transform: `translate(-50%,-50%) scale(${t >= (t0 as number) ? pop(t, t0 as number, 0.3) : 0})`}}>
              <div style={{position: 'relative', width: 320, height: 320, borderRadius: 60, background: '#14202c', border: '6px solid #74acdf', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 130, color: '#74acdf'}}>
                {i === 0 ? '</>' : <div style={{width: 200, height: 130, borderRadius: 12, border: '16px solid #74acdf', boxSizing: 'border-box', position: 'relative'}}><div style={{position: 'absolute', left: -40, right: -40, bottom: -46, height: 20, borderRadius: 8, background: '#74acdf'}} /></div>}
                <Tachar t={t} t0={(t0 as number) + 0.2} w={320} h={320} />
              </div>
            </Abs>
            <Abs x={540} y={640 + i * 520}><Tipo t={t} t0={(t0 as number) + 0.1} texto={l as string} size={80} /></Abs>
          </React.Fragment>
        ))}
      </>
    )},
    {t0: w.t4, color: '#ffc83d', punch: [[w.claude, 1.08], [w.ellos, 1.12, 700, 900]], el: (
      <>
        <div style={{position: 'absolute', left: 60, top: 640}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="celular" size={460} desfase={2} /></div>
        <Abs x={330} y={500}><Globo t={t} t0={w.t4 + 0.1} texto="Claude, hacelo vos." w={420} size={40} /></Abs>
        <div style={{position: 'absolute', left: 560, top: 640, transform: `scale(${t >= w.claude ? pop(t, w.claude, 0.3) : 0})`}}><Robot size={400} pose={t >= w.ellos ? 'trabaja' : 'saluda'} emocion="feliz" desfase={4} /></div>
        <Abs x={780} y={560}><Globo t={t} t0={w.ellos} texto="¡Dale, jefe!" lado="der" w={320} color="#ff7a3d" tinta="#0b0a09" size={44} /></Abs>
        <Abs x={540} y={260}><Tipo t={t} t0={w.claude - 0.1} texto="TRABAJÁ POR MÍ" size={92} color="#ffc83d" /></Abs>
      </>
    )},
    {t0: w.t5, color: '#3ddc84', punch: [[w.consultas, 1.04], [w.horas, 1.1, 540, 1050]], el: (
      <>
        {[['CONTENIDO', 'todos los días', w.t5, '#74acdf'], ['CONSULTAS', 'contestadas ✓✓', w.consultas, '#3ddc84'], ['HORAS', 'libres', w.horas, '#ffc83d']].map(([a, b, t0, c], i) => (
          <Abs key={a as string} x={540} y={330 + i * 330} style={{transform: `translate(-50%,-50%) scale(${t >= (t0 as number) - 0.05 ? pop(t, (t0 as number) - 0.05, 0.28) : 0}) rotate(${(i - 1) * 2}deg)`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30, width: 900, padding: '30px 36px', borderRadius: 34, background: '#14110f', border: `5px solid ${c as string}`, boxSizing: 'border-box'}}>
              <div style={{width: 130, height: 130, borderRadius: 32, background: c as string, display: 'grid', placeItems: 'center'}}>
                {i === 0 && <Logo marca="instagram" size={90} />}{i === 1 && <Logo marca="whatsapp" size={90} />}{i === 2 && <div style={{fontFamily: F.pesada, fontSize: 70, color: '#0b0a09'}}>☀</div>}
              </div>
              <div><div style={{fontFamily: F.pesada, fontSize: 64, color: c as string}}>{a as string}</div><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 48, color: C.tinta}}>{b as string}</div></div>
            </div>
          </Abs>
        ))}
      </>
    )},
    {t0: w.t6, color: '#4a5560', foco: '50% 20%', punch: [[w.anden, 1.12, 540, 1000]], el: (
      <>
        <Abs x={540} y={330}><Tipo t={t} t0={w.t6} texto="¿Y VOS?" size={220} color="#ff4a3d" /></Abs>
        <Anden />
        <Tren x={-1500 - (t - w.t6) * 400} y={870} t={t} vagones={2} />
        <div style={{position: 'absolute', left: 330, top: 760}}><Comerciante tipo="novato" pose="quieto" cara="cansado" size={440} desfase={3} /></div>
        <div style={{position: 'absolute', left: 650, top: 1080, width: 140, height: 110, borderRadius: 14, background: '#8a5a2b', border: '6px solid #5a3a1b'}} />
        {/* lluvia */}
        {Array.from({length: 30}).map((_, i) => <div key={i} style={{position: 'absolute', left: (i * 97) % 1080, top: ((t * 1600 + i * 211) % 1700) - 100, width: 4, height: 60, background: 'rgba(200,220,255,0.35)', transform: 'rotate(12deg)'}} />)}
      </>
    )},
    {t0: w.t7, color: '#74acdf', punch: [[w.subir, 1.08]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t7} texto="TODAVÍA ESTÁS" size={100} /></Abs>
        <Abs x={540} y={380}><Tipo t={t} t0={w.t7 + 0.25} texto="A TIEMPO" size={140} color="#74acdf" /></Abs>
        <Anden />
        <Tren x={-200 - (t - w.t7) * 240} y={870} t={t} vagones={1} gente />
        {(() => {
          const k = t01(f, (w.subir - 0.3) * fps, (w.subir + 0.2) * fps);
          return (
            <div style={{position: 'absolute', left: lerp(760, 260 - (t - w.t7) * 240, k), top: lerp(760, 640, k) - Math.sin(k * Math.PI) * 260}}>
              <div style={{position: 'absolute', left: -60, top: -170, transform: 'rotate(-8deg)'}}><Bandera w={300} t={t} /></div>
              <Comerciante tipo="pro" pose={k > 0.95 ? 'festeja' : 'corre'} cara="feliz" size={400} velocidad={1.6} desfase={5} />
            </div>
          );
        })()}
        <Abs x={540} y={1380}><Sello t={t} t0={w.subir + 0.1} texto="ADENTRO" color={C.verde} size={100} giro={-5} /></Abs>
        <Confeti t={t} t0={w.subir + 0.1} n={26} />
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.odiar, w.hoy, w.salio, w.comun, w.t3, w.compu, w.claude, w.ellos, w.consultas, w.horas, w.t6, w.subir];
  const sfx: Sfx[] = [
    ...rafaga(0.05, 10, 0.2, 'whoosh', 0.18),
    {f: (w.t1 + 0.2) * fps, s: 'riser', v: 0.4}, ...rafaga(w.t1 + 0.4, 8, 0.25, 'tic', 0.25),
    {f: w.salio * fps, s: 'whoosh', v: 0.5},
    {f: w.ellos * fps, s: 'pop', v: 0.5},
    ...[w.t5, w.consultas, w.horas].map((x) => ({f: x * fps, s: 'ding', v: 0.35})),
    {f: w.t6 * fps, s: 'sub', v: 0.6},
    {f: (w.subir - 0.3) * fps, s: 'riser', v: 0.4}, {f: (w.subir + 0.2) * fps, s: 'flash', v: 0.4},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['año', 'odiar', 'hoy', 'tren', 'común', 'programar', 'computadora', 'Claude', 'horas', 'andén', 'subir', 'COMUNIDAD']} />;
};
