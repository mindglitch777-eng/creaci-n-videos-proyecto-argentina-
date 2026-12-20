import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Chip, CtaZ, Estallido, Globo, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z10 "Este prompt debería estar prohibido": carpeta CLASIFICADA encadenada → robot con corbata (empleado) →
// 3 pasos que arman el prompt → entrevista → sastre que mide "a medida" → prompt completo para captura.
const LINEAS = [
  'Sos un experto en [lo tuyo].',
  'Trabajás para mí: mi objetivo es [tu objetivo].',
  'Antes de responder, haceme las preguntas que necesites.',
];

const Corbata: React.FC<{k: number}> = ({k}) => (
  <svg width={80} height={160} viewBox="0 0 80 160" style={{transform: `scaleY(${k})`, transformOrigin: '50% 0'}}>
    <polygon points="25,0 55,0 48,22 32,22" fill="#ff4a3d" />
    <polygon points="32,22 48,22 62,120 40,158 18,120" fill="#ff4a3d" />
    <line x1={26} y1={60} x2={56} y2={50} stroke="#c9302a" strokeWidth={6} /><line x1={22} y1={95} x2={60} y2={85} stroke="#c9302a" strokeWidth={6} />
  </svg>
);

export const Z10: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    prohibido: W('prohibido.'),
    t1: W('Convierte'), claude: W('Claude', 't1'), empleado: W('empleado.'),
    t2: W('Paso', 't2'), experto: W('experto'),
    t3: W('Paso', 't3'), trabaja: W('trabaja.'), objetivo: W('objetivo.'),
    t4: W('Paso', 't4'), preguntas: W('preguntas'), responder: W('responder.'),
    t5: W('Ahora'), entrevista: W('entrevista.'),
    t6: W('Y', 't6'), medida: W('medida.'),
    t7: W('El', 't7'), semana: W('semana:'),
    cta: W('Comentá', 'cta'),
  };
  const pasos = [w.t2, w.t3, w.t4];
  const paso = pasos.filter((x) => t >= x - 0.05).length;
  const lineaOn = [w.experto, w.trabaja, w.preguntas];

  const Prompt: React.FC<{hasta: number; grande?: boolean}> = ({hasta, grande}) => (
    <div style={{width: grande ? 940 : 900, padding: grande ? 44 : 34, borderRadius: 30, background: '#f4efe6', boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', borderLeft: '16px solid #ff7a3d'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18}}><Logo marca="claude" size={56} /><span style={{fontFamily: F.pesada, fontSize: 34, color: '#1a1714'}}>PROMPT EMPLEADO</span></div>
      {LINEAS.map((l, i) => (
        <div key={i} style={{display: 'flex', gap: 16, alignItems: 'baseline', marginTop: 14, opacity: i < hasta ? 1 : 0.15}}>
          <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: grande ? 56 : 48, color: '#ff7a3d'}}>{i + 1}</span>
          <span style={{fontFamily: F.ui, fontWeight: 650, fontSize: grande ? 42 : 36, color: '#1a1714', lineHeight: 1.25}}>{l}</span>
        </div>
      ))}
    </div>
  );

  const planos: Plano[] = [
    {t0: 0, color: '#ff4a3d', punch: [[w.prohibido, 1.12, 540, 950]], el: (
      <>
        <Rayos t={t} op={0.12} />
        <Abs x={540} y={210} style={{transform: `translate(-50%,-50%) scale(${1 + 0.18 * Math.exp(-t * 9)})`, textAlign: 'center'}}>
          <div style={{fontFamily: F.pesada, fontSize: 96, color: C.tinta, lineHeight: 0.95, textShadow: '0 10px 0 rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>ESTE PROMPT</div>
          <div style={{fontFamily: F.pesada, fontSize: 96, color: '#ff4a3d', lineHeight: 0.95, textShadow: '0 10px 0 rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>ESTÁ PROHIBIDO</div>
        </Abs>
        {/* carpeta clasificada con cadenas */}
        <Abs x={540} y={920} style={{transform: `translate(-50%,-50%) rotate(-4deg) scale(${1 + 0.04 * Math.sin(t * 12) * Math.exp(-t)})`}}>
          <div style={{position: 'relative', width: 760, height: 560}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 300, height: 80, borderRadius: '20px 20px 0 0', background: '#c9a46a'}} />
            <div style={{position: 'absolute', left: 0, top: 50, right: 0, bottom: 0, borderRadius: '0 26px 26px 26px', background: '#d9b47a', display: 'grid', placeItems: 'center'}}>
              <div style={{fontFamily: F.pesada, fontSize: 64, color: '#5a3a1b', letterSpacing: 6}}>TOP SECRET</div>
            </div>
            {[-22, 22].map((r) => <div key={r} style={{position: 'absolute', left: -60, right: -60, top: 270, height: 50, background: 'repeating-linear-gradient(90deg, #9aa3ad 0 40px, #6a737d 40px 48px)', borderRadius: 25, transform: `rotate(${r}deg)`}} />)}
            <div style={{position: 'absolute', left: 320, top: 240, width: 120, height: 120, borderRadius: 20, background: '#ffc83d', border: '8px solid #8a6a1f'}} />
          </div>
        </Abs>
        <Abs x={540} y={1000}><Sello t={t} t0={w.prohibido} texto="CLASIFICADO" color={C.rojo} size={120} giro={-10} /></Abs>
        <Abs x={540} y={950}><Estallido t={t} t0={w.prohibido} color="#ff4a3d" /></Abs>
      </>
    )},
    {t0: w.t1, color: '#ff7a3d', punch: [[w.empleado, 1.1, 540, 850]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.claude - 0.1} texto="CLAUDE" size={150} color="#ff7a3d" /></Abs>
        <Abs x={540} y={400}><Tipo t={t} t0={w.empleado - 0.2} texto="tu empleado" size={120} serif /></Abs>
        <div style={{position: 'absolute', left: 290, top: 560}}><Robot size={500} pose="saluda" emocion="feliz" desfase={2} /></div>
        <div style={{position: 'absolute', left: 500, top: 900}}><Corbata k={t01(f, w.t1 * fps, (w.t1 + 0.4) * fps)} /></div>
        <Abs x={760} y={1150} style={{transform: `translate(-50%,-50%) rotate(8deg) scale(${t >= w.empleado ? pop(t, w.empleado, 0.3) : 0})`}}>
          <div style={{width: 260, padding: 18, borderRadius: 16, background: '#fff', border: '4px solid #1a1714', textAlign: 'center'}}><div style={{fontFamily: F.pesada, fontSize: 26, color: '#ff7a3d'}}>EMPLEADO</div><div style={{fontFamily: F.pesada, fontSize: 34, color: '#1a1714'}}>DEL MES</div></div>
        </Abs>
        <Abs x={300} y={640}><Globo t={t} t0={w.empleado + 0.3} texto="¿Arrancamos, jefe?" w={380} size={40} /></Abs>
      </>
    )},
    {t0: w.t2, color: ['#74acdf', '#ffc83d', '#3ddc84'][Math.max(0, paso - 1)], punch: pasos.map((x, i) => [x, 1 + (i % 2) * 0.04] as [number, number]), el: (
      <>
        <Abs x={540} y={190}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 110, color: C.tinta}}>{Math.max(1, paso)}<span style={{color: C.suave}}>/3</span></div></Abs>
        <Abs x={540} y={330}><Tipo key={paso} t={t} t0={pasos[Math.max(0, paso - 1)]} texto={['QUIÉN ES', 'PARA QUIÉN TRABAJA', 'QUE TE PREGUNTE'][Math.max(0, paso - 1)]} size={76} color={['#74acdf', '#ffc83d', '#3ddc84'][Math.max(0, paso - 1)]} dur={0.2} /></Abs>
        <Abs x={540} y={640}><Prompt hasta={lineaOn.filter((x) => t >= x).length} /></Abs>
        {/* visual literal de cada paso */}
        <div style={{position: 'absolute', left: 120, top: 930}}><Robot size={320} pose={paso === 3 ? 'brazos-abiertos' : 'senala'} emocion={paso === 3 ? 'sorpresa' : 'enfocado'} desfase={4} /></div>
        {paso === 1 && <Abs x={720} y={1110}><Chip t={t} t0={w.experto} texto="🎓 EXPERTO" color="#74acdf" size={54} /></Abs>}
        {paso === 2 && (
          <Abs x={720} y={1110} style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{fontFamily: F.pesada, fontSize: 70, color: '#ffc83d'}}>→</div>
            <div style={{transform: 'scale(0.8)'}}><Comerciante tipo="pro" pose="quieto" cara="canchero" size={220} desfase={3} /></div>
            <div style={{transform: `scale(${t >= w.objetivo ? pop(t, w.objetivo, 0.3) : 0})`}}>
              <svg width={130} height={130}>{[60, 42, 24].map((r, i) => <circle key={r} cx={65} cy={65} r={r} fill={i % 2 ? '#f4efe6' : '#ff4a3d'} />)}</svg>
            </div>
          </Abs>
        )}
        {paso === 3 && ['?', '?', '?'].map((q, i) => <Abs key={i} x={560 + i * 140} y={1060 - Math.abs(Math.sin(t * 4 + i)) * 50}><div style={{fontFamily: F.pesada, fontSize: 120 + i * 20, color: C.verde, transform: `scale(${pop(t, w.preguntas + i * 0.12, 0.25)})`}}>?</div></Abs>)}
      </>
    )},
    {t0: w.t5, color: '#74acdf', punch: [[w.entrevista, 1.1, 540, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t5} texto="NO TE CONTESTA" size={88} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.entrevista - 0.2} texto="TE ENTREVISTA" size={100} color="#74acdf" /></Abs>
        <div style={{position: 'absolute', left: 80, top: 1180, width: 920, height: 30, borderRadius: 10, background: '#8a5a2b'}} />
        <div style={{position: 'absolute', left: 80, top: 760}}><Robot size={380} pose="trabaja" emocion="enfocado" desfase={1} /></div>
        <div style={{position: 'absolute', left: 620, top: 780}}><Comerciante tipo="pro" pose="quieto" cara="feliz" size={400} desfase={5} /></div>
        <Abs x={330} y={600}><Globo t={t} t0={w.t5 + 0.3} texto="¿A quién le vendés?" w={400} size={36} /></Abs>
        <Abs x={330} y={720}><Globo t={t} t0={w.entrevista} texto="¿Qué tono usás?" w={360} size={36} color="#ffe3d3" /></Abs>
      </>
    )},
    {t0: w.t6, color: '#3ddc84', punch: [[w.medida, 1.1, 540, 900]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t6} texto="TODO" size={150} /></Abs>
        <Abs x={540} y={420}><Tipo t={t} t0={w.medida - 0.2} texto="A MEDIDA" size={150} color={C.verde} /></Abs>
        <Abs x={540} y={900} style={{transform: 'translate(-50%,-50%) rotate(-3deg)'}}>
          <div style={{position: 'relative', width: 520, height: 600, borderRadius: 20, background: '#f4efe6', padding: 34, boxSizing: 'border-box'}}>
            {Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 14, width: `${55 + ((i * 41) % 40)}%`, borderRadius: 7, background: i === 0 ? '#3ddc84' : '#cfc6b8', marginTop: 22}} />)}
            {/* cinta métrica */}
            <div style={{position: 'absolute', left: -60, top: 260, width: lerp(0, 640, t01(f, w.t6 * fps, (w.medida + 0.2) * fps)), height: 64, background: 'repeating-linear-gradient(90deg, #ffd23d 0 18px, #1a1714 18px 21px)', borderRadius: 6, transform: 'rotate(8deg)'}} />
          </div>
        </Abs>
        <div style={{position: 'absolute', left: 740, top: 1000}}><Robot size={240} pose="festeja" emocion="feliz" desfase={7} /></div>
      </>
    )},
    {t0: w.t7, color: '#ff7a3d', punch: [[w.semana, 1.04]], el: (
      <>
        <Abs x={540} y={230}><Tipo t={t} t0={w.t7} texto="CAPTURALO" size={130} color="#ff7a3d" /></Abs>
        <Abs x={540} y={720} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.t7, 0.3)})`}}><Prompt hasta={3} grande /></Abs>
        <Abs x={540} y={1180}><Chip t={t} t0={w.semana - 0.1} texto="+1 NUEVO CADA SEMANA" color="#ffc83d" size={50} /></Abs>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.prohibido, w.empleado, ...pasos, ...lineaOn, w.entrevista, w.medida, w.t7];
  const sfx: Sfx[] = [
    {f: 0, s: 'golpe', v: 0.6}, ...rafaga(0.2, 5, 0.25, 'tic', 0.2), {f: w.prohibido * fps, s: 'sub', v: 0.7},
    {f: w.t1 * fps, s: 'whoosh', v: 0.3}, {f: (w.empleado + 0.3) * fps, s: 'pop', v: 0.5},
    ...lineaOn.flatMap((x) => rafaga(x, 10, 0.04, 'tecla', 0.25)),
    {f: w.entrevista * fps, s: 'pop', v: 0.45},
    ...rafaga(w.t6, 8, 0.12, 'tic', 0.2), {f: w.medida * fps, s: 'ding', v: 0.4},
    {f: w.t7 * fps, s: 'flash', v: 0.4},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['prompt', 'prohibido', 'Claude', 'empleado', 'experto', 'objetivo', 'preguntas', 'entrevista', 'medida', 'semana', 'COMUNIDAD']} />;
};
