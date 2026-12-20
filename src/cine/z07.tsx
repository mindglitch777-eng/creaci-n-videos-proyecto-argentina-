import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Contador, Sello, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Chip, CtaZ, Estallido, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z07 "Si Claude te dice que llegaste al límite, el problema sos vos": cartel LÍMITE aplasta al usuario →
// dedo que te acusa → chat eterno → robot cargando una mochila de mensajes → batería a 0 → tijera: un chat por
// tarea → proyecto con datos fijos → barra de uso que baja.
const Barra: React.FC<{k: number; w?: number; color?: string}> = ({k, w = 760, color}) => (
  <div style={{width: w, height: 70, borderRadius: 35, background: '#2a2522', border: '4px solid rgba(255,255,255,0.15)', overflow: 'hidden', position: 'relative'}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${k * 100}%`, background: color ?? (k > 0.8 ? '#ff4a3d' : k > 0.5 ? '#ffc83d' : '#3ddc84'), borderRadius: 35}} />
    <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 36, color: '#fff', textShadow: '0 2px 0 rgba(0,0,0,0.5)'}}>USO {Math.round(k * 100)}%</div>
  </div>
);

const Msg: React.FC<{i: number; w?: number}> = ({i, w = 560}) => (
  <div style={{width: w, height: 64, borderRadius: 18, background: i % 2 ? '#f4efe6' : '#ffe3d3', display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', boxSizing: 'border-box', alignSelf: i % 2 ? 'flex-start' : 'flex-end'}}>
    <div style={{height: 12, flex: 1, borderRadius: 6, background: '#cfc6b8'}} />
  </div>
);

export const Z07: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    claude: W('Claude', 'gancho'), limite: W('límite,'), problema: W('problema'), vos: W('vos.', 'gancho'),
    t1: W('Estás'), eterna: W('eterna.'),
    t2: W('Cada'), carga: W('carga'), anterior: W('anterior.'),
    t3: W('Por'), acaba: W('acaba'), rato: W('rato.'),
    t4: W('Solución:'), chat: W('chat'), tarea: W('tarea.'),
    t5: W('Y', 't5'), proyecto: W('proyecto'), fijos: W('fijos.'),
    t6: W('Mismo'), rinde: W('rinde'), mas: W('más.'),
    cta: W('Comentá', 'cta'),
  };
  const caeK = t01(f, 0, w.limite * fps, (x) => x * x);
  const aplastado = t >= w.limite;
  const nMsgs = Math.round(lerp(1, 847, t01(f, w.t1 * fps, w.eterna * fps + 10)));
  const mochila = Math.max(0, Math.min(12, Math.floor((t - w.t2) / 0.18)));

  const planos: Plano[] = [
    {t0: 0, color: '#ff4a3d', foco: '50% 55%', punch: [[w.limite, 1.08, 540, 1000], [w.vos, 1.2, 540, 820]], el: (
      <>
        <Rayos t={t} op={0.12} />
        {t < w.problema - 0.1 ? (
          <>
            {/* cartel gigante cayendo/aplastando */}
            <div style={{position: 'absolute', left: 540, top: 1260 - (aplastado ? 0 : 1)}}>
              <div style={{position: 'absolute', left: -170, top: -270 * (aplastado ? 0.35 : 1)}}><div style={{transform: `scaleY(${aplastado ? 0.35 : 1})`, transformOrigin: '50% 100%'}}><Comerciante tipo="novato" pose={aplastado ? 'desesperado' : 'quieto'} cara="asustado" objeto="celular" size={340} desfase={2} /></div></div>
            </div>
            <Abs x={540} y={lerp(420, 1060, caeK)} style={{transform: `translate(-50%,-50%) rotate(${aplastado ? -2 : -6 + caeK * 4}deg)`}}>
              <div style={{width: 920, padding: '40px 30px', borderRadius: 30, background: '#ff4a3d', border: '14px solid #fff', boxSizing: 'border-box', textAlign: 'center', boxShadow: '0 40px 100px rgba(0,0,0,0.6)'}}>
                <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}><Logo marca="claude" size={90} /><span style={{fontFamily: F.pesada, fontSize: 60, color: '#fff'}}>⚠</span></div>
                <div style={{fontFamily: F.pesada, fontSize: 112, color: '#fff', lineHeight: 0.95, marginTop: 12}}>LÍMITE<br />ALCANZADO</div>
              </div>
            </Abs>
            <Abs x={540} y={1100}><Estallido t={t} t0={w.limite} color="#fff" r={520} n={24} /></Abs>
          </>
        ) : (
          <>
            <Abs x={540} y={300}><Tipo t={t} t0={w.problema - 0.1} texto="EL PROBLEMA" size={130} /></Abs>
            <Abs x={540} y={470}><Tipo t={t} t0={w.vos - 0.1} texto="SOS VOS" size={190} color="#ffd23d" /></Abs>
            {/* dedo acusador hacia cámara */}
            <Abs x={540} y={950} style={{transform: `translate(-50%,-50%) scale(${t >= w.vos - 0.1 ? 0.6 + 0.6 * pop(t, w.vos - 0.1, 0.3) : 0.6})`}}>
              <svg width={520} height={520} viewBox="0 0 200 200">
                <circle cx={100} cy={100} r={96} fill="#ffd23d" />
                <rect x={40} y={60} width={120} height={100} rx={40} fill="#e0b48a" stroke="#1a1714" strokeWidth={5} />
                {[70, 100, 130].map((x) => <path key={x} d={`M${x} 62 Q${x} 80 ${x} 95`} stroke="#b88a62" strokeWidth={4} fill="none" />)}
                <circle cx={100} cy={112} r={36} fill="#f0c9a0" stroke="#1a1714" strokeWidth={5} />
                <ellipse cx={100} cy={104} rx={18} ry={14} fill="#fbe3cf" stroke="#b88a62" strokeWidth={3} />
              </svg>
            </Abs>
          </>
        )}
      </>
    )},
    {t0: w.t1, color: '#74acdf', punch: [[w.eterna, 1.1, 540, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t1} texto="UN SOLO CHAT" size={120} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.eterna - 0.15} texto="ETERNO" size={140} color="#74acdf" /></Abs>
        <div style={{position: 'absolute', left: 240, top: 500, width: 600, height: 1000, overflow: 'hidden', borderRadius: 30, background: '#14202c', border: '6px solid #74acdf'}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 14, padding: 20, transform: `translateY(${-((t - w.t1) * 900)}px)`}}>
            {Array.from({length: 60}).map((_, i) => <Msg key={i} i={i} w={420} />)}
          </div>
        </div>
        <Abs x={830} y={620}><div style={{padding: '14px 24px', borderRadius: 20, background: '#ff4a3d', fontFamily: F.pesada, fontSize: 44, color: '#fff', transform: 'rotate(6deg)'}}>{nMsgs.toLocaleString('es-AR')} msjs</div></Abs>
      </>
    )},
    {t0: w.t2, color: '#ffc83d', punch: [[w.carga, 1.06], [w.anterior, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={250}><Tipo t={t} t0={w.carga - 0.15} texto="CARGA TODO" size={130} color="#ffc83d" /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.anterior - 0.15} texto="lo anterior" size={100} serif /></Abs>
        {/* robot con mochila que crece */}
        <div style={{position: 'absolute', left: 300, top: 870 + mochila * 8, transform: `rotate(${mochila * 1.6}deg)`}}><Robot size={420} pose="brazos-abiertos" emocion={mochila > 6 ? 'triste' : 'sorpresa'} desfase={4} /></div>
        {Array.from({length: mochila}).map((_, i) => <div key={i} style={{position: 'absolute', left: 340 + Math.sin(i * 2.3) * 30, top: 860 - i * 38 + mochila * 8, width: 340, height: 34, borderRadius: 10, background: i % 2 ? '#f4efe6' : '#ffe3d3', border: '3px solid #cfc6b8', transform: `rotate(${Math.sin(i * 1.7) * 6}deg)`}} />)}
        {mochila > 8 && [0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 470 + i * 140, top: 960 + ((t * 300 + i * 40) % 80), width: 18, height: 28, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#74acdf'}} />)}
      </>
    )},
    {t0: w.t3, color: '#ff4a3d', punch: [[w.rato, 1.12]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.acaba - 0.1} texto="SE TE ACABA" size={130} /></Abs>
        {/* batería */}
        {(() => {
          const k = 1 - t01(f, w.t3 * fps, (w.rato + 0.2) * fps, (x) => x);
          return (
            <Abs x={540} y={760}>
              <div style={{position: 'relative', width: 640, height: 320, borderRadius: 40, border: '18px solid #f4efe6', boxSizing: 'border-box', padding: 18}}>
                <div style={{position: 'absolute', right: -60, top: 90, width: 40, height: 110, borderRadius: 10, background: '#f4efe6'}} />
                <div style={{height: '100%', width: `${k * 100}%`, borderRadius: 18, background: k > 0.5 ? C.verde : k > 0.2 ? '#ffc83d' : '#ff4a3d'}} />
                <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 110, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,0.5)'}}>{Math.round(k * 100)}%</div>
              </div>
            </Abs>
          );
        })()}
        <Abs x={540} y={1120}><Tipo t={t} t0={w.rato - 0.1} texto="en un rato" size={110} serif color="#ff8a7a" /></Abs>
      </>
    )},
    {t0: w.t4, color: '#3ddc84', punch: [[w.tarea, 1.08]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t4} texto="SOLUCIÓN" size={130} color={C.verde} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.chat - 0.1} texto="un chat por tarea" size={96} serif /></Abs>
        {/* tijera corta la cinta en 3 chats */}
        {t < w.tarea - 0.2 ? (
          <Abs x={540} y={850}>
            <div style={{display: 'flex', gap: 4}}>{Array.from({length: 9}).map((_, i) => <div key={i} style={{width: 100, height: 220, background: i % 2 ? '#f4efe6' : '#ffe3d3', borderRadius: 8}} />)}</div>
            {[1, 2].map((c) => <div key={c} style={{position: 'absolute', left: c * 312 - 6, top: -40, width: 12, height: 300 * t01(f, (w.t4 + c * 0.3) * fps, (w.t4 + c * 0.3 + 0.2) * fps), background: '#ff4a3d', borderRadius: 6}} />)}
          </Abs>
        ) : (
          ['GUIONES', 'VENTAS', 'IDEAS'].map((n, i) => (
            <Abs key={n} x={200 + i * 340} y={860} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.tarea - 0.2 + i * 0.1, 0.3)}) rotate(${(i - 1) * 4}deg)`}}>
              <div style={{width: 300, height: 400, borderRadius: 26, background: '#f4efe6', padding: 20, boxSizing: 'border-box', borderTop: `18px solid ${['#74acdf', '#3ddc84', '#ffc83d'][i]}`}}>
                <div style={{fontFamily: F.pesada, fontSize: 40, color: '#1a1714'}}>{n}</div>
                {[0, 1, 2].map((j) => <div key={j} style={{height: 40, borderRadius: 12, background: j % 2 ? '#e3dccf' : '#ffe3d3', marginTop: 18}} />)}
              </div>
            </Abs>
          ))
        )}
      </>
    )},
    {t0: w.t5, color: '#74acdf', punch: [[w.proyecto, 1.05], [w.fijos, 1.1, 540, 950]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.proyecto - 0.15} texto="UN PROYECTO" size={110} color="#74acdf" /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.fijos - 0.2} texto="con tus datos fijos" size={90} serif /></Abs>
        {/* carpeta */}
        <Abs x={540} y={930} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.proyecto, 0.3)})`}}>
          <div style={{position: 'relative', width: 860, height: 640}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 330, height: 90, borderRadius: '24px 24px 0 0', background: '#4a7ab0'}} />
            <div style={{position: 'absolute', left: 0, top: 60, right: 0, bottom: 0, borderRadius: '0 30px 30px 30px', background: '#5a8ac0', padding: 40, boxSizing: 'border-box'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Logo marca="claude" size={70} /><span style={{fontFamily: F.pesada, fontSize: 46, color: '#fff'}}>PROYECTO: MI NEGOCIO</span></div>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 34}}>
                {['QUIÉN SOY', 'MI PÚBLICO', 'MI TONO', 'MIS PRECIOS'].map((d, i) => (
                  <div key={d} style={{padding: '20px 26px', borderRadius: 18, background: '#f4efe6', fontFamily: F.pesada, fontSize: 38, color: '#1a1714', transform: `scale(${t >= w.proyecto + 0.3 + i * 0.12 ? pop(t, w.proyecto + 0.3 + i * 0.12, 0.25) : 0})`}}>📌 {d}</div>
                ))}
              </div>
            </div>
          </div>
        </Abs>
        <Abs x={540} y={1340}><Sello t={t} t0={w.fijos} texto="FIJOS" color={C.verde} size={90} giro={-5} /></Abs>
      </>
    )},
    {t0: w.t6, color: '#3ddc84', punch: [[w.rinde, 1.06], [w.mas, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t6} texto="MISMO PLAN" size={120} /></Abs>
        <Abs x={540} y={560}><Barra k={lerp(1, 0.3, t01(f, w.rinde * fps, (w.mas + 0.4) * fps))} w={860} /></Abs>
        <div style={{position: 'absolute', left: 330, top: 680}}><Robot size={420} pose="festeja" emocion="feliz" desfase={3} /></div>
        <Abs x={540} y={1240}><Chip t={t} t0={w.mas - 0.1} texto="RINDE MUCHÍSIMO MÁS" color={C.verde} size={56} /></Abs>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.limite, w.vos, w.eterna, w.anterior, w.rato, w.tarea, w.fijos, w.mas];
  const sfx: Sfx[] = [
    {f: w.limite * fps, s: 'sub', v: 0.8}, {f: w.limite * fps, s: 'flash', v: 0.4},
    ...rafaga(w.t1, 18, 0.08, 'tic', 0.2),
    ...rafaga(w.t2 + 0.1, 12, 0.18, 'pop', 0.25),
    ...rafaga(w.t3, 6, 0.25, 'tic', 0.3),
    ...rafaga(w.t4 + 0.2, 6, 0.15, 'tecla', 0.35), ...[0, 1, 2].map((i) => ({f: (w.tarea - 0.2 + i * 0.1) * fps, s: 'pop', v: 0.45})),
    ...rafaga(w.proyecto + 0.3, 4, 0.12, 'pop', 0.4),
    {f: w.mas * fps, s: 'ding', v: 0.45},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['Claude', 'límite', 'vos', 'eterna', 'anterior', 'acaba', 'chat', 'tarea', 'proyecto', 'fijos', 'más', 'COMUNIDAD']} />;
};
