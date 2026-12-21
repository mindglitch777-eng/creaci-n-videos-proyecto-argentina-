import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, inOut, lerp, outExpo, type Sfx} from './base';
import {Abs, Sello, Tachar, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Chip, Estallido, Rayos, ZVideo, rafaga, useZ, type Plano} from './zcomun';
import {Circulo, Codigo, CtaV, Papel, ctaVSfx} from './vcomun';
import {Robot} from '../fx/Robot';

// V3 "Diez códigos trampa para Claude". Molde: rayosoress DfzhmUzDCUX (5,5 M): candado que se abre → grilla de
// 10 cápsulas → un mini ejemplo animado por código → lista completa quieta → "Comentá X".
export const COD = ['/verdad', '/humano', '/sinvueltas', '/diablo', '/probabilidad', '/letrachica', '/simulá', '/pasoapaso', '/porqué', '/entrevistame'];
const COL = ['#ff4a3d', '#ffc83d', '#74acdf', '#ff7a3d', '#3ddc84', '#ff4a3d', '#74acdf', '#ffc83d', '#ff7a3d', '#3ddc84'];

const Candado: React.FC<{t: number; abre: number}> = ({t, abre}) => {
  const k = t < abre ? 0 : outExpo(Math.min(1, (t - abre) / 0.3));
  const tiembla = t < abre ? Math.sin(t * 90) * 7 : 0;
  return (
    <svg width={520} height={640} viewBox="0 0 520 640" style={{overflow: 'visible', transform: `translateX(${tiembla}px)`}}>
      <g transform={`translate(0 ${-k * 90}) rotate(${k * 28} 400 300)`}>
        <path d="M130 320 V190 a130 130 0 0 1 260 0 V320" fill="none" stroke="#d9d2c6" strokeWidth={58} />
        <path d="M118 310 V190 a142 142 0 0 1 60 -116" fill="none" stroke="#fff" strokeWidth={10} opacity={0.6} />
      </g>
      <rect x={50} y={290} width={420} height={330} rx={46} fill={C.naranja} />
      <rect x={50} y={290} width={420} height={70} rx={40} fill="#ffa070" />
      <rect x={50} y={560} width={420} height={60} rx={40} fill="#c9501b" />
      <circle cx={260} cy={430} r={46} fill="#1a0f08" /><path d="M260 440 l-26 110 h52 z" fill="#1a0f08" />
    </svg>
  );
};

const Cab: React.FC<{t: number; t0: number; i: number; circ?: number}> = ({t, t0, i, circ}) => (
  <>
    <Abs x={540} y={130} style={{display: 'flex', gap: 10}}>
      {COD.map((_, j) => <div key={j} style={{width: 78, height: 14, borderRadius: 7, background: j <= i ? COL[i] : 'rgba(244,239,230,0.2)'}} />)}
    </Abs>
    <Abs x={540} y={225}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, color: C.tinta, whiteSpace: 'nowrap'}}>{i + 1}<span style={{color: C.suave}}>/10</span></div></Abs>
    <Abs x={540} y={390} style={{transform: `translate(-50%,-50%) scale(${pop(t, t0, 0.25)})`}}>
      <Codigo texto={COD[i]} size={COD[i].length > 11 ? 96 : 118} color={COL[i]} />
      {circ !== undefined && <Circulo t={t} t0={circ} w={800} h={270} color="#fff" />}
    </Abs>
  </>
);

export const V3: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, W, fps} = z;
  const NUM = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'diez'];
  const c = NUM.map((n, i) => W(n, `c${i + 1}`) - (i === 9 ? 0.15 : 0.05));
  const w = {
    trampa: W('trampa', 'gancho'), intro: W('No', 'intro'), ordenes: W('órdenes'), cambian: W('cambian'),
    amable: W('amable'), falla: W('falla'), hasta: W('Hasta', 'c1'), retirar: W('retirar'), razon: W('razón', 'c1'),
    persona: W('persona'), folleto: W('folleto.'), importante: W('importante'), cero: W('cero'),
    aplaudirte: W('aplaudirte'), ataca: W('ataca'), lados: W('lados.'),
    preguntas: W('preguntás', 'c5'), porc: W('porcentaje'), razones: W('razones.'),
    contrato: W('contrato'), marca: W('marca'), cinco: W('cinco', 'c7'), futuros: W('futuros.'),
    piensa: W('piensa'), solida: W('sólida.'), repre: W('repregunta'), real: W('real.', 'c9'),
    haceP: W('preguntas', 'c10'), medida: W('medida.'),
    guarda: W('Guardalo'), amigo: W('amigo'), meta: W('Este', 'meta'), claudeM: W('Claude.', 'meta'), cta: W('Comentá', 'cta'), diez: W('diez', 'cta'),
  };
  const en = (t0: number, d = 0.3) => pop(t, t0, d);
  const abre = w.trampa;

  const planos: Plano[] = [
    {t0: 0, color: '#ff7a3d', foco: '50% 50%', punch: [[abre, 1.05, 540, 500]], el: (
      <>
        <Rayos t={t} color="#ffc83d" op={t > abre ? 0.4 : 0.12} cy={960} />
        <Abs x={540} y={300} style={{transform: `translate(-50%,-50%) scale(${1 + 0.18 * Math.exp(-t * 9)})`, textAlign: 'center', fontFamily: F.pesada, lineHeight: 0.92, letterSpacing: -4, textShadow: '0 12px 0 rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>
          <div style={{fontSize: 138, color: C.tinta}}>10 CÓDIGOS</div><div style={{fontSize: 196, color: '#ffc83d'}}>TRAMPA</div>
        </Abs>
        <Abs x={540} y={940}><Candado t={t} abre={abre} /></Abs>
        <Abs x={540} y={900}><Estallido t={t} t0={abre} r={620} n={26} /></Abs>
        <Abs x={540} y={1400}><div style={{fontFamily: F.pesada, fontSize: 76, color: C.tinta, whiteSpace: 'nowrap'}}>PARA CLAUDE</div></Abs>
      </>
    )},
    {t0: w.intro - 0.05, color: '#74acdf', punch: [[w.ordenes, 1.03]], el: (
      <>
        <Abs x={540} y={230}><Tipo t={t} t0={w.intro} texto="ESCRIBÍS UNA PALABRA" size={66} /></Abs>
        {COD.map((x, i) => {
          const t0 = w.intro + 0.1 + i * 0.13, foco = t >= w.cambian;
          return <Abs key={x} x={i % 2 ? 790 : 290} y={420 + Math.floor(i / 2) * 200} style={{transform: `translate(-50%,-50%) scale(${en(t0, 0.25) * (foco && i === 0 ? 1.25 : 1)})`, opacity: foco && i ? 0.3 : 1, zIndex: i ? 0 : 3}}>
            <Codigo texto={x} size={52} color={COL[i]} lleno={foco && i === 0} />{i === 0 && <Circulo t={t} t0={w.cambian} w={440} h={190} color="#fff" />}
          </Abs>;
        })}
      </>
    )},
    {t0: c[0], color: COL[0], punch: [[w.falla, 1.08, 540, 1000]], el: (() => {
      const off = t >= w.amable, k = off ? outExpo(Math.min(1, (t - w.amable) / 0.25)) : 0;
      return <>
        <Cab t={t} t0={c[0]} i={0} />
        <Abs x={540} y={680}><Papel w={900} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 64, padding: '34px 46px'}}>
          Amabilidad
          <div style={{width: 210, height: 108, borderRadius: 54, background: off ? '#b9b1a4' : C.verde, position: 'relative'}}><div style={{position: 'absolute', top: 10, left: lerp(112, 10, k), width: 88, height: 88, borderRadius: 44, background: '#fff'}} /></div>
        </Papel></Abs>
        <Abs x={540} y={1080}><Papel w={900} style={{background: off ? C.rojo : '#f4efe6', color: off ? '#fff' : '#1a1714'}}>
          <div style={{fontFamily: F.pesada, fontSize: 62, lineHeight: 1.05}}>{off ? 'Tu plan tiene 2 fallas.' : '¡Tu plan es genial!'}</div>
          {['No sabés a quién le vendés', 'Gastás antes de cobrar'].map((x, i) => <div key={x} style={{marginTop: 26, fontSize: 48, opacity: t >= w.falla + i * 0.25 ? 1 : 0}}>✗ {x}</div>)}
        </Papel></Abs>
      </>;
    })()},
    {t0: w.hasta - 0.05, color: '#74acdf', punch: [[w.retirar, 1.08]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.hasta} texto="ChatGPT, abril de 2025" size={92} serif /></Abs>
        {['¡Tenés toda la razón!', '¡Qué idea brillante!', '¡Sos un genio!', '¡No cambies nada!'].map((x, i) => (
          <Abs key={x} x={i % 2 ? 620 : 460} y={470 + i * 200} style={{transform: `translate(-50%,-50%) scale(${en(w.hasta + 0.15 + i * 0.2)})`}}><Papel w={760} style={{padding: '34px 44px', fontSize: 58, fontWeight: 800}}>{x}</Papel></Abs>
        ))}
        <Abs x={540} y={790}><Sello t={t} t0={w.retirar} texto="RETIRADA" color={C.rojo} size={132} giro={-10} /></Abs>
      </>
    )},
    {t0: c[1], color: COL[1], punch: [[w.persona, 1.05, 700, 900], [w.folleto, 1.05, 300, 900]], el: (
      <>
        <Cab t={t} t0={c[1]} i={1} />
        <Abs x={270} y={960} style={{transform: `translate(-50%,-50%) rotate(-4deg)`}}>
          <div style={{position: 'relative', width: 420, height: 600, background: '#e6ded0', borderRadius: 12, padding: 34, boxSizing: 'border-box', fontFamily: 'Georgia,serif', fontSize: 38, color: '#6b6358'}}>
            Estimado usuario:{Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 13, borderRadius: 6, background: '#c4bbab', marginTop: 28, width: `${70 + (i * 37) % 30}%`}} />)}
            <Tachar t={t} t0={w.folleto} w={420} h={600} />
          </div>
        </Abs>
        <Abs x={770} y={860} style={{transform: `translate(-50%,-50%) scale(${en(w.persona)})`}}><Papel w={520} style={{fontSize: 52, borderBottomRightRadius: 6}}>Mirá, te lo digo como amigo: arrancá por lo más simple.</Papel></Abs>
        <div style={{position: 'absolute', left: 660, top: 1130, transform: `scale(${en(w.persona + 0.1)})`}}><Robot size={300} pose="saluda" emocion="feliz" /></div>
      </>
    )},
    {t0: c[2], color: COL[2], punch: [[w.importante, 1.05, 540, 900]], el: (() => {
      const k = t < w.importante ? 0 : inOut(Math.min(1, (t - w.importante) / 0.45));
      return <>
        <Cab t={t} t0={c[2]} i={2} />
        <Abs x={540} y={910}><Papel w={860} style={{height: lerp(760, 270, k), overflow: 'hidden', padding: 50}}>
          {k > 0.6 ? <div style={{fontFamily: F.pesada, fontSize: 66, lineHeight: 1.15}}>Vendé los martes.<br />Subí 10% el precio.</div>
            : Array.from({length: 12}).map((_, i) => <div key={i} style={{height: 26, borderRadius: 13, marginBottom: 30, width: `${65 + (i * 41) % 35}%`, background: i === 3 || i === 8 ? '#ff7a3d' : '#d3cabb', opacity: i === 3 || i === 8 ? 1 : 1 - k}} />)}
        </Papel></Abs>
        <Abs x={540} y={1330}><Sello t={t} t0={w.cero} texto="0% RELLENO" color={C.verde} size={110} giro={-4} /></Abs>
      </>;
    })()},
    {t0: c[3], color: COL[3], punch: [[w.ataca, 1.1, 540, 950]], el: (() => {
      const roto = t >= w.ataca;
      return <>
        <Cab t={t} t0={c[3]} i={3} />
        <Abs x={540} y={960} style={{transform: `translate(-50%,-50%) translateX(${roto ? Math.sin(t * 60) * 5 : 0}px)`}}>
          <svg width={360} height={480} viewBox="0 0 360 480" style={{overflow: 'visible'}}>
            <path d="M180 20 a150 150 0 0 1 90 270 q-24 24 -24 60 h-132 q0 -36 -24 -60 a150 150 0 0 1 90 -270z" fill={roto ? '#5b5348' : '#ffd23d'} />
            <rect x={116} y={362} width={128} height={30} rx={12} fill="#b9b1a4" /><rect x={128} y={404} width={104} height={28} rx={12} fill="#8d8578" />
            {roto && <path d="M190 24 l-44 96 60 42 -50 80 40 48" fill="none" stroke="#0b0a09" strokeWidth={12} />}
          </svg>
        </Abs>
        {(roto ? ['¿Y si falla?', 'Costos', 'Competencia', 'Riesgo'] : ['¡Bravo!', '¡Genial!', '¡10 de 10!', '¡Me encanta!']).map((x, i) => (
          <Abs key={x} x={i % 2 ? 830 : 250} y={i < 2 ? 700 : 1230}><Chip t={t} t0={roto ? w.ataca + i * ((w.lados - w.ataca) / 4) : c[3] + 0.25 + i * 0.12} texto={x} color={roto ? C.rojo : C.verde} size={52} /></Abs>
        ))}
      </>;
    })()},
    {t0: c[4], color: COL[4], punch: [[w.porc, 1.06, 540, 900]], el: (() => {
      const k = t < w.porc - 0.1 ? 0 : outExpo(Math.min(1, (t - w.porc + 0.1) / 0.8)) * 0.68;
      return <>
        <Cab t={t} t0={c[4]} i={4} />
        <Abs x={540} y={580}><Tipo t={t} t0={w.preguntas} texto="¿Funcionará mi idea?" size={92} serif /></Abs>
        <Abs x={540} y={910}>
          <svg width={500} height={500}><circle cx={250} cy={250} r={205} fill="none" stroke="rgba(244,239,230,0.15)" strokeWidth={54} /><circle cx={250} cy={250} r={205} fill="none" stroke={C.verde} strokeWidth={54} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} transform="rotate(-90 250 250)" opacity={k ? 1 : 0} /></svg>
          <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 140, color: C.tinta}}>{Math.round(k * 100)}%</div>
        </Abs>
        {[['+ hay demanda', C.verde, 290], ['+ buen precio', C.verde, 790], ['– mucha competencia', C.rojo, 540]].map(([x, col, px], i) => <Abs key={x as string} x={px as number} y={i < 2 ? 1250 : 1390}><Chip t={t} t0={w.razones - 0.3 + i * 0.2} texto={x as string} color={col as string} size={46} /></Abs>)}
      </>;
    })()},
    {t0: c[5], color: COL[5], punch: [[w.marca, 1.12, 540, 1080]], el: (() => {
      const k = t < w.contrato ? 0 : inOut(Math.min(1, (t - w.contrato) / Math.max(0.4, w.marca - w.contrato + 0.2)));
      return <>
        <Cab t={t} t0={c[5]} i={5} />
        <Abs x={540} y={980} style={{transform: `translate(-50%,-50%) translateY(${(1 - en(c[5] + 0.2)) * 700}px)`}}>
          <div style={{position: 'relative', width: 780, height: 880, background: '#f4efe6', borderRadius: 14, padding: 54, boxSizing: 'border-box'}}>
            <div style={{fontFamily: F.pesada, fontSize: 84, color: '#1a1714'}}>CONTRATO</div>
            {Array.from({length: 5}).map((_, i) => <div key={i} style={{height: 18, borderRadius: 9, background: '#cfc6b8', marginTop: 26, width: `${72 + (i * 31) % 28}%`}} />)}
            {['Se renueva solo cada año', 'Multa si te vas antes', 'Pueden subir el precio'].map((x, i) => {
              const on = t >= w.marca + i * 0.28;
              return <div key={x} style={{marginTop: 30, padding: '10px 16px', marginLeft: -16, fontFamily: F.ui, fontWeight: 800, fontSize: on ? 50 : 24, color: on ? '#fff' : '#8d8578', background: on ? C.rojo : 'transparent', borderRadius: 12, width: 'fit-content'}}>{x}</div>;
            })}
          </div>
        </Abs>
        <Abs x={lerp(860, 800, k)} y={lerp(760, 1200, k)}><svg width={340} height={340}><circle cx={140} cy={140} r={106} fill="rgba(116,172,223,0.22)" stroke="#1a1714" strokeWidth={26} /><line x1={218} y1={218} x2={312} y2={312} stroke="#1a1714" strokeWidth={42} strokeLinecap="round" /></svg></Abs>
      </>;
    })()},
    {t0: c[6], color: COL[6], punch: [[w.futuros, 1.06, 540, 1050]], el: (() => {
      const a = w.cinco - 0.4, k = t < a ? 0 : inOut(Math.min(1, (t - a) / 0.9));
      return <>
        <Cab t={t} t0={c[6]} i={6} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={120} y1={700} x2={960} y2={700} stroke="rgba(244,239,230,0.25)" strokeWidth={16} strokeLinecap="round" />
          <line x1={120} y1={700} x2={120 + 840 * k} y2={700} stroke="#74acdf" strokeWidth={16} strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><circle cx={120 + i * 168} cy={700} r={20} fill={k * 5 >= i ? '#74acdf' : '#3a4450'} /><text x={120 + i * 168} y={640} textAnchor="middle" fontFamily={F.pesada} fontSize={i ? 54 : 44} fill={C.tinta}>{i ? i : 'HOY'}</text></g>)}
          <circle cx={120 + 840 * k} cy={700} r={34} fill="#fff" />
          {[220, 540, 860].map((x, i) => { const q = t < w.futuros - 0.5 + i * 0.15 ? 0 : outExpo(Math.min(1, (t - w.futuros + 0.5 - i * 0.15) / 0.35)); return <path key={x} d={`M960 734 C 960 880, ${x} 820, ${x} 970`} fill="none" stroke={[C.verde, '#ffc83d', C.rojo][i]} strokeWidth={14} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q} opacity={q ? 1 : 0} />; })}
        </svg>
        {[['A', 'Crecés', C.verde], ['B', 'Seguís igual', '#ffc83d'], ['C', 'Te fundís', C.rojo]].map(([l, x, col], i) => (
          <Abs key={l} x={220 + i * 320} y={1160} style={{transform: `translate(-50%,-50%) scale(${en(w.futuros - 0.25 + i * 0.15)})`}}>
            <div style={{width: 296, height: 360, borderRadius: 34, background: col, color: '#0b0a09', textAlign: 'center', padding: '34px 12px', boxSizing: 'border-box'}}><div style={{fontFamily: F.pesada, fontSize: 150, lineHeight: 1}}>{l}</div><div style={{fontFamily: F.ui, fontWeight: 850, fontSize: 48, marginTop: 22, lineHeight: 1.1}}>{x}</div></div>
          </Abs>
        ))}
      </>;
    })()},
    {t0: c[7], color: COL[7], punch: [[w.solida, 1.03]], el: (() => {
      const n = Math.min(4, Math.max(0, Math.floor((t - w.piensa + 0.1) / Math.max(0.28, (w.solida - w.piensa) / 4.4)) + 1));
      return <>
        <Cab t={t} t0={c[7]} i={7} />
        {[1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 70 + (i - 1) * 240, top: 1420 - i * 150, width: 220, height: i * 150, borderRadius: 18, background: n >= i ? '#ffc83d' : '#3b3422', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 110, color: n >= i ? '#1a1407' : '#6b6140'}}>{i}</div>)}
        <div style={{position: 'absolute', left: 50 + (Math.max(1, n) - 1) * 240, top: 1420 - Math.max(1, n) * 150 - 270}}><Robot size={250} pose={n === 4 ? "festeja" : "flota"} emocion={n === 4 ? 'feliz' : 'enfocado'} /></div>
        <Abs x={370} y={720}><Sello t={t} t0={w.solida} texto="SÓLIDA ✓" color={C.verde} size={96} giro={-5} /></Abs>
      </>;
    })()},
    {t0: c[8], color: COL[8], punch: [[w.repre, 1.05, 540, 960], [w.real, 1.16, 540, 960]], el: (() => {
      const P = ['No vendo', '¿Por qué?', '¿Por qué?', 'No contesto\na tiempo'], n = t >= w.real - 0.15 ? 4 : t < w.repre ? 1 : t < w.repre + 0.55 ? 2 : 3;
      return <>
        <Cab t={t} t0={c[8]} i={8} />
        {[860, 680, 500, 350].map((r, i) => <Abs key={r} x={540} y={960} style={{transform: `translate(-50%,-50%) scale(${1 + 0.02 * Math.sin(t * 6 + i)})`}}><div style={{width: r, height: r, borderRadius: r, background: n > i ? ['#5a2c14', '#93441b', '#d05e27', '#fff'][i] : '#1d1410', border: `6px solid ${n > i ? C.naranja : '#3a2a20'}`, boxSizing: 'border-box'}} /></Abs>)}
        <Abs x={540} y={960} style={{transform: `translate(-50%,-50%) scale(${1 + 0.25 * Math.exp(-(t % 10 - (n === 4 ? w.real - 0.15 : 0) % 10) * 8 * (n === 4 ? 1 : 9))})`}}><div style={{fontFamily: F.pesada, fontSize: n === 4 ? 46 : 70, color: n === 4 ? '#b3260f' : '#fff', textAlign: 'center', whiteSpace: 'pre', lineHeight: 1.05}}>{P[n - 1]}</div></Abs>
      </>;
    })()},
    {t0: c[9], color: COL[9], punch: [[w.haceP, 1.05], [w.medida, 1.08, 540, 1100]], el: (
      <>
        <Cab t={t} t0={c[9]} i={9} />
        {t < w.medida - 0.6 ? ['¿Cuánto tiempo tenés?', '¿Qué ya probaste?', '¿Cuál es tu meta?'].map((x, i) => <Abs key={x} x={600} y={650 + i * 210} style={{transform: `translate(-50%,-50%) scale(${en(w.haceP - 0.3 + i * 0.3)})`}}><Papel w={780} style={{padding: '36px 44px', fontSize: 58, fontWeight: 800, borderBottomLeftRadius: 6}}>{x}</Papel></Abs>)
          : <Abs x={540} y={940} style={{transform: `translate(-50%,-50%) scale(${en(w.medida - 0.6)})`}}><Papel w={860}><div style={{fontFamily: F.pesada, fontSize: 70}}>Tu plan, a medida</div>{['Lun: 30 min, elegís el tema', 'Mié: 45 min, lo armás', 'Vie: 20 min, lo publicás'].map((x) => <div key={x} style={{marginTop: 28, fontSize: 50}}>✓ {x}</div>)}</Papel></Abs>}
        <div style={{position: 'absolute', left: 20, top: 1200}}><Robot size={270} pose="saluda" emocion="feliz" /></div>
      </>
    )},
    {t0: w.guarda - 0.1, color: '#3ddc84', el: (
      <>
        <Abs x={540} y={190}><Tipo t={t} t0={w.guarda - 0.1} texto="GUARDALO" size={150} color={C.verde} /></Abs>
        {COD.map((x, i) => <Abs key={x} x={540} y={350 + i * 114} style={{transform: `translate(-50%,-50%) translateX(${(1 - outExpo(Math.min(1, Math.max(0, (t - w.guarda + 0.1 - i * 0.03) / 0.3)))) * 700}px)`}}>
          <div style={{width: 900, height: 98, borderRadius: 24, background: '#14110f', border: `3px solid ${COL[i]}`, display: 'flex', alignItems: 'center', gap: 28, padding: '0 30px', boxSizing: 'border-box', fontFamily: F.pesada, fontSize: 58}}><span style={{width: 80, color: C.suave}}>{i + 1}</span><span style={{flex: 1, color: COL[i]}}>{x}</span><span style={{color: C.verde}}>✓</span></div>
        </Abs>)}
      </>
    )},
    {t0: w.meta - 0.1, color: '#ff7a3d', punch: [[w.claudeM, 1.1]], el: (
      <>
        <Abs x={540} y={300}><Tipo t={t} t0={w.meta} texto="ESTE VIDEO" size={140} /></Abs>
        <Abs x={540} y={460}><Tipo t={t} t0={w.claudeM - 0.3} texto="lo hizo Claude" size={140} serif color={C.naranja} /></Abs>
        <div style={{position: 'absolute', left: 290, top: 640}}><Robot size={500} pose="festeja" emocion="feliz" /></div>
      </>
    )},
    {t0: w.cta - 0.1, color: '#ff7a3d', el: (
      <CtaV z={z} palabra="CÓDIGOS" regalo="TE LLEGAN LOS 10" tRegalo={w.diez - 0.2}>
        <Papel w={800} style={{fontSize: 46, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 20px', borderBottomLeftRadius: 6}}>{COD.map((x) => <span key={x} style={{color: '#c9501b', fontWeight: 850}}>{x}</span>)}</Papel>
      </CtaV>
    )},
  ];
  const golpes = [abre, w.falla, w.retirar, w.folleto, w.cero, w.ataca, w.porc, w.marca, w.futuros, w.solida, w.real, w.medida, w.claudeM];
  const sfx: Sfx[] = [
    {f: abre * fps, s: 'ding', v: 0.5}, ...rafaga(w.intro + 0.1, 10, 0.13, 'pop', 0.3), ...c.map((x) => ({f: x * fps, s: 'pop', v: 0.45})),
    {f: w.amable * fps, s: 'tic', v: 0.6}, ...rafaga(w.hasta + 0.15, 4, 0.2, 'pop', 0.35), ...rafaga(w.porc - 0.1, 9, 0.08, 'tic', 0.3),
    ...rafaga(w.marca, 3, 0.28, 'tecla', 0.5), ...rafaga(w.guarda, 10, 0.04, 'tic', 0.25), ...ctaVSfx(z, 'CÓDIGOS', w.diez - 0.2),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['trampa', 'Claude', 'verdad', 'humano', 'vueltas', 'diablo', 'probabilidad', 'chica', 'simulá', 'paso', 'qué', 'entrevistame', 'Guardalo', 'CÓDIGOS']} />;
};

// Portada (la imagen que se elige al subirlo)
export const V3Portada: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #7a2a16 0%, #2a100a 50%, #0b0a09 100%)', fontFamily: F.pesada, textAlign: 'center', color: C.tinta, letterSpacing: -3}}>
    <div style={{position: 'absolute', top: 330, left: 0, right: 0, fontSize: 112, lineHeight: 1}}>ESCRIBÍ ESTO<br />Y CLAUDE DEJA<br />DE <span style={{color: '#ffc83d'}}>ADULARTE</span></div>
    <Abs x={540} y={890}><Codigo texto="/verdad" size={150} color="#ff7a3d" /><Circulo t={9} t0={0} w={860} h={330} /></Abs>
    <Abs x={540} y={1230}><Papel w={800} style={{background: C.rojo, color: '#fff', fontFamily: F.pesada, fontSize: 56, whiteSpace: 'nowrap', textAlign: 'center', letterSpacing: -1}}>Tu plan tiene 2 fallas.</Papel></Abs>
    <div style={{position: 'absolute', top: 1390, left: 0, right: 0, fontSize: 104, color: '#ffc83d'}}>Y HAY 9 MÁS</div>
  </AbsoluteFill>
);
