import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Contador, Sello, Telefono, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Celu} from './y03';
import {Chip, Confeti, CtaZ, Estallido, Gancho, Rayos, Reloj, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z03 "Claude acaba de matar a la computadora": robot de Claude revienta una notebook a martillazos →
// lápida de la PC + 2,8M en el celu → el que espera la PC con telarañas → 5 robots saliendo del celular.
const Notebook: React.FC<{w: number; roto: number}> = ({w, roto}) => (
  <div style={{position: 'relative', width: w, height: w * 0.72}}>
    <div style={{position: 'absolute', left: w * 0.08, right: w * 0.08, top: 0, height: w * 0.58, borderRadius: 18, background: '#2a2724', border: '10px solid #3d3935', boxSizing: 'border-box', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: roto > 0 ? '#0a0a0a' : 'linear-gradient(135deg, #1c3550, #0e1a28)'}} />
      {roto > 0 && (
        <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none" style={{position: 'absolute', inset: 0}}>
          {[[50, 35, 5, 2], [50, 35, 95, 8], [50, 35, 20, 68], [50, 35, 88, 62], [50, 35, 2, 40], [50, 35, 60, 0], [50, 35, 98, 36]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={lerp(a, c, Math.min(1, roto * 1.5))} y2={lerp(b, d, Math.min(1, roto * 1.5))} stroke="#fff" strokeWidth={0.8} />)}
          <circle cx={50} cy={35} r={4 * Math.min(1, roto * 2)} fill="none" stroke="#fff" strokeWidth={0.6} />
        </svg>
      )}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.58, height: w * 0.07, borderRadius: '0 0 20px 20px', background: '#4a4540'}} />
  </div>
);

const Martillo: React.FC<{ang: number}> = ({ang}) => (
  <div style={{width: 60, height: 360, position: 'relative', transformOrigin: '50% 100%', transform: `rotate(${ang}deg)`}}>
    <div style={{position: 'absolute', left: 18, top: 80, width: 24, height: 280, borderRadius: 12, background: '#8a5a2b'}} />
    <div style={{position: 'absolute', left: -60, top: 0, width: 180, height: 100, borderRadius: 16, background: '#9aa3ad', border: '6px solid #5f6770'}} />
  </div>
);

const ACC = [['BUSCA LA IDEA', '#74acdf', 'escribe.'], ['ESCRIBE', '#ff7a3d', 'titula.'], ['TITULA', '#ffc83d', 'edita.'], ['EDITA', '#3ddc84', 'publica.'], ['PUBLICA', '#ff4a3d', '']] as const;

export const Z03: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    matar: W('matar'), compu: W('computadora.'),
    t1: W('Casi'), millones: W('millones'), celular1: W('celular.', 't1'),
    t2: W('¿Seguís'), pc: W('PC'), empezar: W('empezar?'),
    t3: W('Yo'), tengo: W('tengo.'),
    t4: W('Cinco'), celular4: W('celular.', 't4'),
    uno: W('Uno'), escribe: W('escribe.'), titula: W('titula.'), edita: W('edita.'), publica: W('publica.'),
    t6: W('Mientras'), dormis: W('dormís,'), trabajan: W('trabajan.'),
    cta: W('Comentá', 'cta'),
  };
  // martillazos: arriba → golpe en "matar" y en "computadora"
  const golpeA = w.matar, golpeB = w.compu;
  const ang = t < golpeA ? lerp(-20, -110, Math.min(1, t / Math.max(0.3, golpeA))) : t < golpeA + 0.12 ? lerp(-110, 20, (t - golpeA) / 0.12) : t < golpeB - 0.15 ? lerp(20, -110, Math.min(1, (t - golpeA - 0.12) / 0.3)) : t < golpeB ? lerp(-110, 20, (t - golpeB + 0.15) / 0.15) : 20;
  const roto = t >= golpeA ? (t >= golpeB ? 1 : 0.45) : 0;
  const pasos = [w.uno, w.escribe, w.titula, w.edita, w.publica];
  const paso = pasos.filter((x) => t >= x - 0.05).length - 1;

  const planos: Plano[] = [
    {t0: 0, color: '#ff4a3d', foco: '50% 65%', punch: [[golpeA, 1.08, 540, 1000], [golpeB, 1.18, 540, 1050]], el: (
      <>
        <Rayos t={t} color="#ffd23d" op={0.13} cy={1050} />
        <Gancho t={t} lineas={[['CLAUDE MATÓ', '#f4efe6'], ['A LA COMPU', '#ff4a3d']]} size={140} y={110} />
        <Abs x={540} y={1120}><Notebook w={660} roto={roto} /></Abs>
        <div style={{position: 'absolute', left: 620, top: 560}}><Robot size={330} pose="brazos-abiertos" emocion={t >= golpeB ? 'feliz' : 'enfocado'} desfase={1} /></div>
        <div style={{position: 'absolute', left: 600, top: 430}}><Martillo ang={ang} /></div>
        <Abs x={540} y={1080}><Estallido t={t} t0={golpeA} color="#ffd23d" r={300} /></Abs>
        <Abs x={540} y={1080}><Estallido t={t} t0={golpeB} color="#fff" r={500} n={26} /></Abs>
      </>
    )},
    {t0: w.t1, color: '#3ddc84', punch: [[w.millones, 1.08, 700, 700]], el: (
      <>
        {/* lápida de la PC */}
        <Abs x={250} y={1020} style={{transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(t, w.t1, 0.3)})`}}>
          <div style={{width: 360, height: 440, borderRadius: '180px 180px 18px 18px', background: '#5a5550', border: '10px solid #3d3935', display: 'grid', placeItems: 'center', textAlign: 'center', boxSizing: 'border-box'}}>
            <div><div style={{fontFamily: F.pesada, fontSize: 56, color: '#2a2724'}}>Q.E.P.D.</div><div style={{fontFamily: F.pesada, fontSize: 46, color: '#1a1714', marginTop: 10}}>LA PC</div><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, color: '#2a2724'}}>1981 – 2026</div></div>
          </div>
        </Abs>
        <Abs x={740} y={760} style={{transform: `translate(-50%,-50%) rotate(5deg) scale(${pop(t, w.t1 + 0.1, 0.3)})`}}><Telefono w={360} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
        <Abs x={540} y={280} style={{textAlign: 'center'}}>
          <Contador t={t} t0={w.t1} t1={w.millones + 0.6} b={2798400} size={140} color={C.verde} />
          <div style={{fontFamily: F.pesada, fontSize: 62, color: C.tinta}}>VISTAS</div>
        </Abs>
        <Abs x={740} y={1280}><Chip t={t} t0={w.celular1 - 0.1} texto="SOLO CON EL CELU" color="#ff7a3d" size={44} /></Abs>
        <Confeti t={t} t0={w.millones} n={22} />
      </>
    )},
    {t0: w.t2, color: '#74acdf', punch: [[w.empezar, 1.1, 540, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t2} texto="¿SEGUÍS ESPERANDO" size={86} /></Abs>
        <Abs x={540} y={370}><Tipo t={t} t0={w.pc - 0.1} texto="UNA PC?" size={130} color="#74acdf" /></Abs>
        {/* vidriera con la PC cara */}
        <Abs x={700} y={830}>
          <div style={{width: 520, height: 470, borderRadius: 20, background: 'rgba(116,172,223,0.12)', border: '8px solid #4a6a8a', display: 'grid', placeItems: 'center', position: 'relative'}}>
            <div style={{transform: 'scale(0.6)'}}><Notebook w={500} roto={0} /></div>
            <div style={{position: 'absolute', top: 24, right: 24, padding: '10px 18px', borderRadius: 12, background: '#ff4a3d', fontFamily: F.pesada, fontSize: 34, color: '#fff', transform: `rotate(6deg) scale(${pop(t, w.pc, 0.3)})`}}>$ 2.000.000</div>
          </div>
        </Abs>
        <div style={{position: 'absolute', left: 30, top: 720}}><Comerciante tipo="novato" pose="quieto" cara="cansado" size={420} desfase={6} /></div>
        <Abs x={200} y={640}><Reloj t={t} size={170} hora={9} vel={18} /></Abs>
        {/* telarañas */}
        <svg width={300} height={300} style={{position: 'absolute', left: 0, top: 560, opacity: t01(f, w.t2 * fps, w.empezar * fps)}}>
          {[60, 120, 180, 240].map((r) => <path key={r} d={`M0 ${r} Q ${r * 0.5} ${r * 0.5} ${r} 0`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />)}
          {[0, 25, 50, 75].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos(a / 57.3) * 300} y2={Math.sin(a / 57.3) * 300} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />)}
        </svg>
      </>
    )},
    {t0: w.t3, color: '#ff7a3d', punch: [[w.tengo, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={330}><Tipo t={t} t0={w.t3} texto="YO NO TENGO" size={118} color="#ff7a3d" /></Abs>
        <div style={{position: 'absolute', left: 240, top: 620}}><Comerciante tipo="pro" pose="relax" cara="canchero" objeto="celular" size={600} desfase={2} /></div>
        <Abs x={830} y={760} style={{transform: `translate(-50%,-50%) rotate(-8deg) scale(${t >= w.tengo ? pop(t, w.tengo, 0.3) : 0})`}}>
          <div style={{position: 'relative'}}><div style={{transform: 'scale(0.55)'}}><Notebook w={420} roto={0} /></div><svg width={240} height={180} style={{position: 'absolute', left: 0, top: 0}}><line x1={10} y1={10} x2={230} y2={170} stroke={C.rojo} strokeWidth={18} strokeLinecap="round" /><line x1={230} y1={10} x2={10} y2={170} stroke={C.rojo} strokeWidth={18} strokeLinecap="round" /></svg></div>
        </Abs>
      </>
    )},
    {t0: w.t4, color: '#ffc83d', punch: [[w.celular4, 1.08, 540, 1000]], el: (
      <>
        <Abs x={540} y={250}><Tipo t={t} t0={w.t4} texto="5 ROBOTS" size={170} color="#ffc83d" /></Abs>
        <Abs x={540} y={410}><Tipo t={t} t0={w.t4 + 0.25} texto="de Claude, en el celu" size={90} serif /></Abs>
        <Abs x={540} y={1080}><Celu w={300} borde="#ffc83d"><div style={{position: 'absolute', inset: 0, background: '#f4efe6', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={140} /></div></Celu></Abs>
        {[0, 1, 2, 3, 4].map((i) => {
          const k = t01(f, (w.t4 + 0.3 + i * 0.12) * fps, (w.t4 + 0.7 + i * 0.12) * fps);
          const a = (-150 + i * 30) / 57.3;
          return <div key={i} style={{position: 'absolute', left: 540 - 90 + Math.cos(a) * 400 * k, top: 1000 - 90 + Math.sin(a) * 380 * k, transform: `scale(${0.3 + 0.7 * k})`}}><Robot size={180} pose="saluda" emocion="feliz" desfase={i * 9} /></div>;
        })}
      </>
    )},
    {t0: w.uno, color: ACC[Math.max(0, paso)][1], punch: pasos.map((x, i) => [x, 1 + (i % 2) * 0.06, 540, 800] as [number, number, number, number]), el: (
      <>
        <Abs x={540} y={210}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 100, color: C.tinta}}>{Math.max(1, paso + 1)}<span style={{color: C.suave}}>/5</span></div></Abs>
        <Abs x={540} y={360}><Tipo key={paso} t={t} t0={pasos[Math.max(0, paso)]} texto={ACC[Math.max(0, paso)][0]} size={120} color={ACC[Math.max(0, paso)][1]} dur={0.2} /></Abs>
        <div style={{position: 'absolute', left: 300, top: 520}}><Robot size={480} pose="trabaja" emocion="enfocado" color={ACC[Math.max(0, paso)][1]} desfase={paso * 5} /></div>
        {/* objeto de cada paso */}
        <Abs x={540} y={1160} style={{transform: `translate(-50%,-50%) scale(${pop(t, pasos[Math.max(0, paso)], 0.3)})`}}>
          {paso <= 0 && <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 60, color: '#0b0a09', padding: '20px 34px', borderRadius: 24, background: '#74acdf'}}>“¿Por qué nadie habla de esto?”</div>}
          {paso === 1 && <div style={{width: 620, padding: 26, borderRadius: 20, background: '#fff'}}>{[0.9, 0.75, 0.85, 0.6].map((x, i) => <div key={i} style={{height: 18, width: `${Math.min(x, (t - w.escribe) * 2.5 - i * 0.3) * 100}%`, borderRadius: 9, background: '#ff7a3d', marginBottom: 16}} />)}</div>}
          {paso === 2 && <div style={{fontFamily: F.pesada, fontSize: 64, color: '#0b0a09', padding: '20px 34px', borderRadius: 24, background: '#ffc83d', whiteSpace: 'nowrap'}}>LO QUE NADIE TE DICE</div>}
          {paso === 3 && <div style={{display: 'flex', gap: 12}}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: 110, height: 180, borderRadius: 14, background: ['#1c3550', '#3d2a1c', '#1c3d2a', '#3d1c2a', '#2a2a3d'][i], border: '4px solid #3ddc84', transform: `translateY(${Math.sin(t * 8 + i) * 10}px)`}} />)}</div>}
          {paso === 4 && <div style={{display: 'flex', gap: 30}}>{['instagram', 'tiktok', 'youtube'].map((m, i) => <div key={m} style={{transform: `scale(${pop(t, w.publica + i * 0.1, 0.25)})`}}><Logo marca={m} size={150} /></div>)}</div>}
        </Abs>
      </>
    )},
    {t0: w.t6, color: '#1c3550', foco: '50% 30%', punch: [[w.trabajan, 1.1]], el: (
      <>
        {/* luna */}
        <div style={{position: 'absolute', left: 760, top: 140, width: 180, height: 180, borderRadius: 90, background: '#f4efe6', boxShadow: '-40px 0 0 0 #1c3550 inset'}} />
        <Abs x={540} y={330}><Tipo t={t} t0={w.t6} texto="VOS DORMÍS" size={130} color="#74acdf" /></Abs>
        {/* cama */}
        <div style={{position: 'absolute', left: 80, top: 700, width: 480, height: 200}}>
          <div style={{position: 'absolute', left: 0, top: 60, width: 480, height: 110, borderRadius: 20, background: '#3d5a7a'}} />
          <div style={{position: 'absolute', left: 20, top: 30, width: 130, height: 80, borderRadius: 40, background: '#f4efe6'}} />
          <div style={{position: 'absolute', left: 60, top: 0, width: 90, height: 90, borderRadius: 45, background: '#e0b48a'}} />
          <div style={{position: 'absolute', left: 120, top: 40, width: 360, height: 90, borderRadius: 30, background: '#ff7a3d'}} />
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 150 + i * 50, top: -60 - i * 50 - ((t * 40) % 40), fontFamily: F.pesada, fontSize: 50 + i * 14, color: '#f4efe6', opacity: 0.8}}>Z</div>)}
        </div>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 560 + (i % 2) * 220, top: 640 + Math.floor(i / 2) * 260 + (i === 2 ? 0 : 0), transform: `scale(${pop(t, w.dormis + i * 0.1, 0.3)})`}}><Robot size={220} pose="trabaja" emocion="enfocado" desfase={i * 7} /></div>)}
        <Abs x={540} y={1060}><Tipo t={t} t0={w.trabajan - 0.1} texto="ELLOS TRABAJAN" size={96} color="#ffc83d" /></Abs>
        <Abs x={540} y={1240}><Sello t={t} t0={w.trabajan + 0.4} texto="24/7" color={C.verde} size={90} giro={-6} /></Abs>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [golpeA, golpeB, w.millones, w.empezar, w.tengo, w.celular4, ...pasos, w.trabajan];
  const sfx: Sfx[] = [
    {f: golpeA * fps, s: 'flash', v: 0.4}, {f: golpeB * fps, s: 'flash', v: 0.5}, {f: golpeB * fps, s: 'sub', v: 0.6},
    ...rafaga(w.t1, 16, 0.07, 'tic', 0.22), {f: w.millones * fps, s: 'ding', v: 0.4},
    ...rafaga(w.t2, 8, 0.25, 'tic', 0.2),
    ...[0, 1, 2, 3, 4].map((i) => ({f: (w.t4 + 0.3 + i * 0.12) * fps, s: 'pop', v: 0.4})),
    ...rafaga(w.publica, 3, 0.1, 'pop', 0.45),
    {f: (w.cta - 0.6) * fps, s: 'riser', v: 0.3},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['Claude', 'matar', 'computadora', 'millones', 'celular', 'PC', 'tengo', 'Cinco', 'robots', 'publica', 'dormís', 'trabajan', 'COMUNIDAD']} />;
};
