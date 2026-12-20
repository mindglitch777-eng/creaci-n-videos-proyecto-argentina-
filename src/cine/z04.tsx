import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Chip, Confeti, CtaZ, Estallido, Gancho, Globo, Rayos, Reloj, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z04 "Si todavía usás ChatGPT para esto…": horas tiradas a la basura → ring Claude vs ChatGPT, 3 rounds con
// K.O. literal → honestidad (ChatGPT gana en imágenes) → cinturón de campeón.
const VERDE_GPT = '#10a37f';

const Ring: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 40, top: 560, width: 1000, height: 760}}>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: '#2a2522', transform: 'perspective(600px) rotateX(40deg)', borderTop: '8px solid #f4efe6'}} />
    {[0.18, 0.36, 0.54].map((y, i) => <div key={i} style={{position: 'absolute', left: 30, right: 30, top: `${y * 100}%`, height: 10, borderRadius: 5, background: ['#ff4a3d', '#f4efe6', '#74acdf'][i]}} />)}
    <div style={{position: 'absolute', left: 10, top: 60, width: 30, height: 640, borderRadius: 8, background: '#9aa3ad'}} />
    <div style={{position: 'absolute', right: 10, top: 60, width: 30, height: 640, borderRadius: 8, background: '#9aa3ad'}} />
    {children}
  </div>
);

const Round: React.FC<{t: number; t0: number; n: string; tarea: string; color: string}> = ({t, t0, n, tarea, color}) => (
  <>
    <Abs x={540} y={200}><div style={{fontFamily: F.pesada, fontSize: 60, color: C.suave, letterSpacing: 6, transform: `scale(${pop(t, t0, 0.25)})`}}>ROUND</div></Abs>
    <Abs x={540} y={330}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 200, color, lineHeight: 0.8, transform: `scale(${pop(t, t0 + 0.05, 0.3)})`}}>{n}</div></Abs>
    <Abs x={540} y={500}><Tipo t={t} t0={t0 + 0.4} texto={tarea} size={70} /></Abs>
  </>
);

// pelea: Claude (izq) le pega a ChatGPT (der) en tKO
const Pelea: React.FC<{t: number; tKO: number; y?: number}> = ({t, tKO, y = 820}) => {
  const ko = t >= tKO;
  const golpe = ko ? Math.max(0, 1 - (t - tKO) / 0.25) : 0;
  const cae = ko ? t01(t * 30, tKO * 30, tKO * 30 + 10) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 150 + golpe * 120, top: y}}><Robot size={300} pose={ko ? 'festeja' : 'senala'} emocion={ko ? 'feliz' : 'enfocado'} desfase={1} /></div>
      <div style={{position: 'absolute', left: 620 + cae * 120, top: y + cae * 150, transform: `rotate(${cae * 80}deg)`, transformOrigin: '50% 90%'}}><Robot size={300} pose="flota" emocion={ko ? 'triste' : 'normal'} color={VERDE_GPT} desfase={6} /></div>
      <Abs x={315} y={y + 330}><div style={{padding: '6px 18px', borderRadius: 12, background: '#ff7a3d', fontFamily: F.pesada, fontSize: 30, color: '#0b0a09'}}>CLAUDE</div></Abs>
      <Abs x={780} y={y + 330 + cae * 120} style={{opacity: 1 - cae * 0.6}}><div style={{padding: '6px 18px', borderRadius: 12, background: VERDE_GPT, fontFamily: F.pesada, fontSize: 30, color: '#fff'}}>ChatGPT</div></Abs>
      <Abs x={640} y={y + 120}><Estallido t={t} t0={tKO} color="#ffd23d" r={260} /></Abs>
    </>
  );
};

export const Z04: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    chatgpt: W('ChatGPT', 'gancho'), horas: W('horas'), basura: W('basura.'),
    t1: W('Claude', 't1'), contra: W('contra'), tres: W('Tres'),
    t2: W('Round', 't2'), humano: W('humano.'), nocaut: W('nocaut.'),
    t3: W('Round', 't3'), archivo: W('archivo'), claude3: W('Claude.', 't3'),
    t4: W('Round', 't4'), sistema: W('sistema'), solo: W('solo.'), claude4: W('Claude.', 't4'),
    t5: W('¿Y', 't5'), imagenes: W('imágenes.'),
    t6: W('Para', 't6'), campeon: W('campeón'), otro: W('otro.'),
    cta: W('Comentá', 'cta'),
  };

  const planos: Plano[] = [
    {t0: 0, color: '#ff4a3d', foco: '50% 70%', punch: [[w.horas, 1.08, 540, 1100], [w.basura, 1.16, 540, 1150]], el: (
      <>
        <Rayos t={t} op={0.1} cy={1150} />
        <Gancho t={t} lineas={[['DEJÁ DE USAR', '#f4efe6'], ['CHATGPT', VERDE_GPT]]} size={140} y={100} />
        {/* tacho de basura con relojes cayendo */}
        <div style={{position: 'absolute', left: 340, top: 1000, width: 400, height: 420}}>
          <div style={{position: 'absolute', left: -20, top: -30, width: 440, height: 50, borderRadius: 14, background: '#6a737d', transform: `rotate(${-24 + Math.sin(t * 10) * 3}deg)`, transformOrigin: '0 100%'}} />
          <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)', background: 'repeating-linear-gradient(90deg, #8a939d 0 40px, #6a737d 40px 80px)'}} />
        </div>
        {Array.from({length: 8}).map((_, i) => {
          const t0 = 0.1 + i * 0.4, k = (t - t0) / 0.7;
          if (k < 0 || k > 1) return null;
          return <div key={i} style={{position: 'absolute', left: lerp(i % 2 ? 900 : 120, 470, k), top: lerp(560, 1000, k) - Math.sin(k * Math.PI) * 220, transform: `rotate(${k * 400}deg)`}}><Reloj t={t} size={140} hora={i} vel={12} /></div>;
        })}
        <Abs x={540} y={760}><Tipo t={t} t0={w.horas - 0.1} texto="HORAS" size={150} color="#ffd23d" /></Abs>
        <Abs x={540} y={900}><Tipo t={t} t0={w.basura - 0.1} texto="a la basura" size={90} serif /></Abs>
      </>
    )},
    {t0: w.t1, color: '#ffc83d', punch: [[w.tres, 1.08]], el: (
      <>
        <Ring />
        <div style={{position: 'absolute', left: 90, top: 740, transform: `translateX(${(1 - t01(f, w.t1 * fps, w.t1 * fps + 8)) * -500}px)`}}><Robot size={340} pose="senala" emocion="enfocado" desfase={1} /></div>
        <div style={{position: 'absolute', left: 650, top: 740, transform: `translateX(${(1 - t01(f, w.contra * fps, w.contra * fps + 8)) * 500}px)`}}><Robot size={340} pose="senala" emocion="enfocado" color={VERDE_GPT} desfase={6} /></div>
        <Abs x={260} y={260}><div style={{transform: `scale(${pop(t, w.t1, 0.3)})`}}><Logo marca="claude" size={150} /></div></Abs>
        <Abs x={820} y={260}><div style={{transform: `scale(${pop(t, w.contra + 0.2, 0.3)})`, width: 150, height: 150, borderRadius: 36, background: VERDE_GPT, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 50, color: '#fff'}}>GPT</div></Abs>
        <Abs x={540} y={260}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 150, color: '#ffc83d', transform: `scale(${pop(t, w.contra, 0.3)})`}}>vs</div></Abs>
        <Abs x={540} y={480}><Tipo t={t} t0={w.tres - 0.05} texto="3 ROUNDS" size={120} /></Abs>
      </>
    )},
    {t0: w.t2, color: '#74acdf', punch: [[w.nocaut, 1.12, 640, 900]], el: (
      <>
        <Round t={t} t0={w.t2} n="1" tarea="ESCRIBIR COMO HUMANO" color="#74acdf" />
        {t < w.nocaut - 0.4 ? (
          <>
            <Abs x={300} y={820}><Globo t={t} t0={w.t2 + 0.6} texto="“En el vertiginoso mundo actual, es crucial…”" w={440} color="#d6f2ea" size={32} /></Abs>
            <Abs x={780} y={1000}><Globo t={t} t0={w.t2 + 1.1} texto="“Che, te lo cuento corto: hacé esto.”" lado="der" w={440} color="#ffe3d3" size={32} /></Abs>
            <Abs x={300} y={1040}><Chip t={t} t0={w.t2 + 0.9} texto="ROBOT" color={VERDE_GPT} size={34} /></Abs>
            <Abs x={780} y={1180}><Chip t={t} t0={w.t2 + 1.4} texto="HUMANO" color="#ff7a3d" size={34} /></Abs>
          </>
        ) : <Pelea t={t} tKO={w.nocaut} />}
        <Abs x={540} y={1340}><Sello t={t} t0={w.nocaut + 0.2} texto="K.O." color={C.rojo} size={130} giro={-8} /></Abs>
      </>
    )},
    {t0: w.t3, color: '#ff7a3d', punch: [[w.archivo, 1.05], [w.claude3, 1.12, 540, 900]], el: (
      <>
        <Round t={t} t0={w.t3} n="2" tarea="ARCHIVO LARGUÍSIMO" color="#ff7a3d" />
        {/* pila de hojas que cae y Claude se la come */}
        {Array.from({length: 14}).map((_, i) => {
          const come = t >= w.claude3 ? t01(f, (w.claude3 + i * 0.02) * fps, (w.claude3 + 0.3 + i * 0.02) * fps) : 0;
          return <div key={i} style={{position: 'absolute', left: lerp(560 + (i % 3) * 30, 300, come), top: lerp(Math.min(1150 - i * 26, 600 + Math.max(0, t - w.archivo - i * 0.03) * 2400), 960, come), width: 300, height: 60, borderRadius: 6, background: '#f4efe6', border: '2px solid #cfc6b8', transform: `rotate(${(i % 2 ? 3 : -2) + come * 90}deg) scale(${1 - come})`}} />;
        })}
        <Abs x={760} y={630}><Chip t={t} t0={w.archivo} texto="300 PÁGINAS" color="#f4efe6" size={40} /></Abs>
        <div style={{position: 'absolute', left: 150, top: 820}}><Robot size={300} pose={t >= w.claude3 ? 'festeja' : 'brazos-abiertos'} emocion={t >= w.claude3 ? 'feliz' : 'sorpresa'} desfase={2} /></div>
        <div style={{position: 'absolute', left: 760, top: 1020, transform: 'rotate(70deg)', opacity: 0.7}}><Robot size={200} pose="flota" emocion="triste" color={VERDE_GPT} desfase={5} /></div>
        <Abs x={540} y={1340}><Sello t={t} t0={w.claude3 + 0.2} texto="CLAUDE" color="#ff7a3d" size={110} giro={6} /></Abs>
      </>
    )},
    {t0: w.t4, color: '#3ddc84', punch: [[w.sistema, 1.06], [w.claude4, 1.12]], el: (
      <>
        <Round t={t} t0={w.t4} n="3" tarea="SISTEMA AUTOMÁTICO" color={C.verde} />
        {/* cadena de robots pasando la tarea */}
        {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 40 + i * 250, top: 760, transform: `scale(${pop(t, w.t4 + 0.5 + i * 0.12, 0.3)})`}}><Robot size={230} pose="trabaja" emocion="enfocado" desfase={i * 8} /></div>)}
        {t >= w.sistema && <div style={{position: 'absolute', left: 120 + (((t - w.sistema) * 500) % 800), top: 720, width: 70, height: 70, borderRadius: 14, background: '#ffc83d', transform: `rotate(${t * 200}deg)`}} />}
        <Abs x={540} y={1100}><Chip t={t} t0={w.solo} texto="SOLO ✓" color={C.verde} size={60} /></Abs>
        <Abs x={540} y={1340}><Sello t={t} t0={w.claude4 + 0.1} texto="3 – 0" color="#ff7a3d" size={130} giro={-5} /></Abs>
      </>
    )},
    {t0: w.t5, color: VERDE_GPT, punch: [[w.imagenes, 1.1]], el: (
      <>
        <Abs x={540} y={250}><Tipo t={t} t0={w.t5} texto="¿Y EN QUÉ GANA?" size={90} /></Abs>
        <div style={{position: 'absolute', left: 130, top: 640}}><Robot size={340} pose="senala" emocion="feliz" color={VERDE_GPT} desfase={6} /></div>
        {/* lienzo */}
        <Abs x={760} y={820} style={{transform: `translate(-50%,-50%) rotate(4deg) scale(${t >= w.imagenes - 0.1 ? pop(t, w.imagenes - 0.1, 0.3) : 0})`}}>
          <div style={{width: 380, height: 300, borderRadius: 12, border: '14px solid #8a5a2b', background: 'linear-gradient(180deg, #74acdf 0 55%, #3ddc84 55%)', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 230, top: 30, width: 80, height: 80, borderRadius: 40, background: '#ffc83d'}} />
            <div style={{position: 'absolute', left: 40, top: 90, width: 0, height: 0, borderLeft: '90px solid transparent', borderRight: '90px solid transparent', borderBottom: '110px solid #5a6a7a'}} />
          </div>
        </Abs>
        <Abs x={540} y={1180}><Tipo t={t} t0={w.imagenes - 0.05} texto="EN IMÁGENES" size={120} color="#d6f2ea" /></Abs>
      </>
    )},
    {t0: w.t6, color: '#ffc83d', punch: [[w.campeon, 1.1, 540, 800]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t6} texto="PARA TODO LO DEMÁS" size={84} /></Abs>
        <div style={{position: 'absolute', left: 340, top: 470}}><Robot size={400} pose="festeja" emocion="feliz" desfase={3} /></div>
        {/* cinturón */}
        <Abs x={540} y={1000} style={{transform: `translate(-50%,-50%) scale(${t >= w.campeon - 0.1 ? pop(t, w.campeon - 0.1, 0.3) : 0})`}}>
          <div style={{width: 760, height: 160, borderRadius: 30, background: '#2a1f0e', border: '8px solid #c9a23f', display: 'grid', placeItems: 'center', position: 'relative'}}>
            <div style={{width: 260, height: 220, borderRadius: 40, background: 'linear-gradient(135deg, #ffe08a, #c9a23f)', border: '8px solid #8a6a1f', display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={130} /></div>
          </div>
        </Abs>
        <Abs x={540} y={1260}><Tipo t={t} t0={w.campeon} texto="EL CAMPEÓN ES OTRO" size={76} color="#ffc83d" /></Abs>
        <Confeti t={t} t0={w.campeon} />
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.chatgpt, w.basura, w.contra, w.tres, w.t2, w.nocaut, w.t3, w.claude3, w.t4, w.claude4, w.imagenes, w.campeon];
  const sfx: Sfx[] = [
    ...rafaga(0.4, 8, 0.4, 'whoosh', 0.2),
    {f: w.t1 * fps, s: 'ding', v: 0.5}, {f: w.t2 * fps, s: 'ding', v: 0.5}, {f: w.t3 * fps, s: 'ding', v: 0.5}, {f: w.t4 * fps, s: 'ding', v: 0.5},
    {f: w.nocaut * fps, s: 'sub', v: 0.6}, {f: w.claude3 * fps, s: 'sub', v: 0.5}, {f: w.claude4 * fps, s: 'sub', v: 0.5},
    ...rafaga(w.archivo, 10, 0.04, 'tic', 0.25),
    {f: (w.campeon - 0.5) * fps, s: 'riser', v: 0.4}, {f: w.campeon * fps, s: 'flash', v: 0.4},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['ChatGPT', 'horas', 'basura', 'Claude', 'Tres', 'nocaut', 'imágenes', 'campeón', 'COMUNIDAD']} />;
};
