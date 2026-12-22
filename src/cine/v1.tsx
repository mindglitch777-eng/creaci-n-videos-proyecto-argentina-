import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, inOut, lerp, outExpo, type Sfx} from './base';
import {Abs, Contador, Tachar, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Confeti, ZVideo, rafaga, useZ, type Plano} from './zcomun';
import {CtaV, Papel, ctaVSfx} from './vcomun';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';

// V1 "Pedile esto a la IA antes de las doce". Molde: sello.edit DhLqKKjBalJ (1,7 M): hoja clara, reloj 23:59,
// cinco casilleros con "?" que se van abriendo, el pedido se tipea en grande, sube, y abajo aparece el resultado.
const TINTA = '#1a1714', HOJA = '#f1ebdf';
const COL = ['#ff7a3d', '#3ddc84', '#ff4a3d', '#ffc83d', '#74acdf'];
const ROT = ['TU RESUMEN DEL AÑO', 'LO QUE NO FESTEJASTE', 'LA QUE DUELE', 'LO QUE DEJÁS EN 2026', 'CARTA DE TU YO DE 2027'];
const ap = (t: number, a: number, d = 0.35) => (t < a ? 0 : outExpo(Math.min(1, (t - a) / d)));
const caja: React.CSSProperties = {border: `6px solid ${TINTA}`, boxShadow: `12px 12px 0 ${TINTA}`, boxSizing: 'border-box'};

// Hoja clara de arriba; la franja oscura de abajo queda para los subtítulos
const Hoja: React.FC<{color?: string}> = ({color = HOJA}) => (
  <div style={{position: 'absolute', left: -300, right: -300, top: -400, height: 1900, background: color, borderBottom: `10px solid ${TINTA}`, backgroundImage: 'radial-gradient(rgba(26,23,20,0.10) 2px, transparent 2.5px)', backgroundSize: '46px 46px'}} />
);

const Bonete: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{overflow: 'visible'}}>
    <path d="M50 12 L88 108 Q50 122 12 108 Z" fill="#ff4a3d" stroke={TINTA} strokeWidth={5} /><path d="M38 44 L64 50 M27 72 L76 82" stroke="#ffc83d" strokeWidth={9} /><circle cx={50} cy={11} r={12} fill="#ffc83d" stroke={TINTA} strokeWidth={4} />
  </svg>
);
const Fiestero: React.FC<{size: number; pose?: React.ComponentProps<typeof Robot>['pose']; emocion?: React.ComponentProps<typeof Robot>['emocion']}> = ({size, pose = 'flota', emocion = 'normal'}) => (
  <div style={{position: 'relative', width: size}}><Robot size={size} pose={pose} emocion={emocion} /></div>
);

const RelojFin: React.FC<{t: number; doce: number}> = ({t, doce}) => {
  const r = 310, seg = 300 + Math.floor(t * 4) * 6, tic = Math.sin((t * 4 % 1) * 20) * Math.exp(-(t * 4 % 1) * 9) * 3;
  const late = 1 + 0.07 * Math.exp(-Math.max(0, t - doce) * 6) * (t >= doce ? 1 : 0);
  return (
    <div style={{position: 'relative', width: 2 * r, height: 2 * r, transform: `scale(${late})`}}>
      <svg width={2 * r} height={2 * r} style={{overflow: 'visible'}}>
        <circle cx={r + 12} cy={r + 14} r={r} fill={TINTA} /><circle cx={r} cy={r} r={r - 8} fill="#fff" stroke={TINTA} strokeWidth={18} />
        {Array.from({length: 60}).map((_, i) => <line key={i} x1={r} y1={34} x2={r} y2={i % 5 ? 50 : 80} stroke={TINTA} strokeWidth={i % 5 ? 4 : 12} transform={`rotate(${i * 6} ${r} ${r})`} />)}
        <line x1={r} y1={r} x2={r} y2={r - 150} stroke={TINTA} strokeWidth={24} strokeLinecap="round" transform={`rotate(-0.5 ${r} ${r})`} />
        <line x1={r} y1={r} x2={r} y2={r - 232} stroke={TINTA} strokeWidth={15} strokeLinecap="round" transform={`rotate(-6 ${r} ${r})`} />
        <line x1={r} y1={r + 50} x2={r} y2={r - 240} stroke="#ff4a3d" strokeWidth={7} strokeLinecap="round" transform={`rotate(${seg + tic} ${r} ${r})`} />
        <circle cx={r} cy={r} r={20} fill="#ff4a3d" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontFamily: F.pesada, fontSize: 92, color: TINTA}}>23:59</div>
    </div>
  );
};

// Los cinco casilleros: el mismo objeto todo el video (arranca abajo del título y sube)
const Casilleros: React.FC<{t: number; c: number[]; fin: number; duele: number}> = ({t, c, fin, duele}) => {
  if (t >= fin) return null;
  const k = t < c[0] ? 0 : inOut(Math.min(1, (t - c[0]) / 0.35));
  let act = -1; c.forEach((x, i) => { if (t >= x) act = i; });
  return (
    <div style={{position: 'absolute', left: 540, top: lerp(585, 130, k), transform: 'translate(-50%,-50%)', display: 'flex', gap: 24}}>
      {c.map((x, i) => {
        const ab = t >= x, d = i === 2 && t >= duele && t < c[0];
        return <div key={i} style={{...caja, boxShadow: `7px 7px 0 ${TINTA}`, width: 118, height: 118, borderRadius: 24, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 68, color: ab || d ? '#fff' : TINTA, background: ab ? COL[i] : d ? C.rojo : '#fff', textShadow: ab ? `3px 3px 0 ${TINTA}` : undefined, transform: `scale(${ab ? pop(t, x, 0.25) * (i === act ? 1.12 : 0.94) : d ? 1.2 : 1}) rotate(${d ? Math.sin(t * 45) * 6 : 0}deg)`}}>{ab ? i + 1 : '?'}</div>;
      })}
    </div>
  );
};

// Pedido que se tipea en grande en el centro y después sube para dejar lugar al resultado
const Pedido: React.FC<{t: number; t0: number; t1: number; sube: number; i: number; texto: string; oscuro?: boolean}> = ({t, t0, t1, sube, i, texto, oscuro}) => {
  const n = Math.floor(texto.length * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  const k = t < sube ? 0 : inOut(Math.min(1, (t - sube) / 0.3));
  return (
    <>
      <Abs x={540} y={285} style={{transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${pop(t, t0 - 0.3, 0.25)})`}}>
        <div style={{...caja, boxShadow: 'none', background: oscuro ? C.rojo : TINTA, color: '#fff', fontFamily: F.pesada, fontSize: 56, padding: '12px 32px', borderRadius: 18, whiteSpace: 'nowrap'}}>{ROT[i]}</div>
      </Abs>
      <Abs x={540} y={lerp(680, 505, k)} style={{transform: `translate(-50%,-50%) scale(${lerp(1.0, 0.82, k) * pop(t, t0 - 0.25, 0.25)})`}}>
        <div style={{...caja, width: 940, minHeight: lerp(480, 270, k), background: '#fff', borderRadius: 44, padding: '38px 46px', boxShadow: `14px 14px 0 ${COL[i]}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: 1 - k, height: lerp(74, 0, k), overflow: 'hidden', marginBottom: lerp(22, 0, k)}}><Logo marca="claude" size={62} /><span style={{fontFamily: F.ui, fontWeight: 800, fontSize: 40, color: '#8d8578'}}>Escribile esto</span></div>
          <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: lerp(76, 57, k), lineHeight: 1.18, color: TINTA, letterSpacing: -1.5}}>{texto.slice(0, n)}{n < texto.length && <span style={{color: COL[i]}}>▌</span>}</div>
        </div>
      </Abs>
      {k < 1 && <div style={{position: 'absolute', left: 385, top: 1035 + k * 900}}>
        <Robot size={310} pose="trabaja" emocion={i === 2 ? 'sorpresa' : 'enfocado'} /><div style={{position: 'absolute', left: 100, top: -88, transform: 'rotate(-6deg)'}}><Bonete size={110} /></div>
      </div>}
    </>
  );
};
const Ej: React.FC<{color?: string}> = ({color = '#8d8578'}) => <Abs x={540} y={1452}><span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 44, color, whiteSpace: 'nowrap'}}>ejemplo de respuesta</span></Abs>;

const Medalla: React.FC<{n: number}> = ({n}) => (
  <svg width={260} height={360} viewBox="0 0 260 360"><path d="M60 0 L130 170 L200 0" fill="none" stroke={TINTA} strokeWidth={62} /><path d="M60 0 L130 170 L200 0" fill="none" stroke={['#74acdf', '#ff7a3d', '#3ddc84'][n]} strokeWidth={48} /><circle cx={130} cy={235} r={104} fill="#ffc83d" stroke={TINTA} strokeWidth={10} /><circle cx={130} cy={235} r={78} fill="#ffe08a" stroke="#d99a10" strokeWidth={7} /><path d="M130 178 l17 37 40 5 -30 27 8 40 -35 -20 -35 20 8 -40 -30 -27 40 -5z" fill="#d9880b" /></svg>
);

export const V1: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, W, fps} = z;
  const c = [W('Uno', 'p1'), W('Dos', 'p2'), W('Tres', 'p3'), W('Cuatro', 'p4'), W('Y', 'p5')].map((x) => x - 0.08);
  const w = {
    doce: W('doce', 'gancho'), tercera: W('tercera', 'gancho'), duele: W('duele', 'gancho'),
    saca: W('Te', 'p1'), temas: W('temas', 'p1'), manias: W('manías', 'p1'), mes: W('mes', 'p1'),
    llevar: W('Te', 'p2'), sorpresa: W('sorpresa', 'p2'),
    excusa: W('excusa', 'p3'), ano3: W('año', 'p3'),
    v27: W('veintisiete', 'p4'), solo: W('Solo', 'p4'), si: W('si', 'p4'), cumplis: W('cumplís', 'p4'),
    v28: W('veintisiete', 'p5'), guarda: W('Guardala', 'p5'), lee: W('leela', 'p5'),
    ojo: W('Ojo', 'ojo'), activada: W('activada', 'ojo'), contale: W('contale', 'ojo'),
    manda: W('Mandáselo', 'manda'), promesas: W('promesas', 'manda'), abandona: W('abandona', 'manda'), cta: W('Comentá', 'cta'), cinco: W('cinco', 'cta'),
  };
  const en = (a: number, d = 0.3) => pop(t, a, d);

  const planos: Plano[] = [
    {t0: 0, color: '#ff7a3d', punch: [[w.tercera, 1.03, 540, 700]], el: (
      <>
        <Hoja />
        <Abs x={540} y={280} style={{transform: `translate(-50%,-50%) scale(${1 + 0.16 * Math.exp(-t * 9)}) rotate(-1.5deg)`}}>
          <div style={{...caja, background: '#fff', borderRadius: 36, padding: '30px 40px', textAlign: 'center', fontFamily: F.pesada, letterSpacing: -3, lineHeight: 1, whiteSpace: 'nowrap', color: TINTA}}>
            <div style={{fontSize: 78}}>PEDILE ESTO A LA IA</div><div style={{fontSize: 78, marginTop: 8}}>ANTES DE LAS</div>
            <div style={{fontSize: 176, color: '#fff', background: C.rojo, borderRadius: 24, marginTop: 14, padding: '4px 20px 12px'}}>DOCE</div>
          </div>
        </Abs>
        <Abs x={540} y={1010}><RelojFin t={t} doce={w.doce} /></Abs>
        <div style={{position: 'absolute', left: 20, top: 1130}}><Fiestero size={300} pose="senala" emocion="sorpresa" /></div>
        <div style={{position: 'absolute', left: 116, top: 1050 + Math.sin(z.f / 9) * 8, transform: 'rotate(-6deg)'}}><Bonete size={110} /></div>
        <Abs x={690} y={1385}><div style={{...caja, boxShadow: `9px 9px 0 ${TINTA}`, background: C.rojo, color: '#fff', borderRadius: 22, padding: '8px 30px 14px', fontFamily: F.pesada, fontSize: 88, whiteSpace: 'nowrap', transform: `rotate(-4deg) scale(${en(w.tercera, 0.2)})`}}>LA 3ª DUELE</div></Abs>
      </>
    )},
    {t0: c[0], color: COL[0], el: (
      <>
        <Hoja />
        <Pedido t={t} t0={c[0] + 0.3} t1={w.saca - 0.3} sube={w.saca - 0.15} i={0} texto="Haceme el resumen de mi 2026 con todo lo que sabés de mí." />
        {([['TU TEMA', 'DEL AÑO', 'Cambiar de laburo', '#ff7a3d', w.temas - 0.35], ['TU MANÍA', 'DEL AÑO', 'Preguntar todo dos veces', '#74acdf', w.manias], ['TU MES', 'MÁS RARO', 'Agosto', '#ffc83d', w.mes]] as const).map(([a, b, x, col, t0], i) => {
          const sig = [w.manias, w.mes, 99][i], q = ap(t, t0 - 0.15), at = ap(t, sig - 0.15);
          return <Abs key={a} x={lerp(540, i === 0 ? 330 : 440, at)} y={1035 + (1 - q) * 1500} style={{transform: `translate(-50%,-50%) rotate(${lerp([3, -2, 2][i], [-10, -5][i] ?? 0, at)}deg) scale(${lerp(1, 0.86, at)})`}}>
            <div style={{...caja, width: 560, height: 730, borderRadius: 40, background: col, color: TINTA, padding: 40, position: 'relative', overflow: 'hidden'}}>
              <div style={{display: 'flex', gap: 8}}>{[0, 1, 2].map((j) => <div key={j} style={{flex: 1, height: 10, borderRadius: 5, background: j <= i ? TINTA : 'rgba(26,23,20,0.25)'}} />)}</div>
              <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 56, marginTop: 24}}>mi 2026</div>
              <div style={{fontFamily: F.pesada, fontSize: 82, lineHeight: 0.98, letterSpacing: -2}}>{a}<br />{b}</div>
              <div style={{position: 'absolute', left: 40, right: 40, bottom: 48, background: '#fff', borderRadius: 26, border: `5px solid ${TINTA}`, padding: '26px 28px', fontFamily: F.pesada, fontSize: x.length > 10 ? 58 : 92, lineHeight: 1.05}}>{x}</div>
            </div>
          </Abs>;
        })}
        {t > w.temas && <Ej />}
      </>
    )},
    {t0: c[1], color: COL[1], el: (
      <>
        <Hoja />
        <Pedido t={t} t0={c[1] + 0.3} t1={w.llevar - 0.5} sube={w.llevar - 0.25} i={1} texto="Decime 3 cosas que logré este año y no festejé." />
        {['Dijiste que no', 'Terminaste algo', 'Pediste ayuda'].map((x, i) => {
          const a = w.llevar - 0.1 + i * 0.28, q = en(a, 0.4);
          return <Abs key={x} x={200 + i * 340} y={980 - (1 - q) * 700} style={{textAlign: 'center', transform: `translate(-50%,-50%) rotate(${Math.sin((t - a) * 7) * 7 * Math.exp(-Math.max(0, t - a) * 1.6)}deg)`, opacity: t > a ? 1 : 0}}>
            <Medalla n={i} /><div style={{...caja, boxShadow: `6px 6px 0 ${TINTA}`, marginTop: 16, background: '#fff', borderRadius: 18, width: 310, padding: '16px 10px', fontFamily: F.pesada, fontSize: 42, lineHeight: 1.05, color: TINTA}}>{x}</div>
          </Abs>;
        })}
        <Confeti t={t} t0={w.sorpresa - 0.1} n={44} />
        {t > w.llevar && <Ej />}
      </>
    )},
    {t0: c[2], color: COL[2], foco: '50% 60%', punch: [[w.excusa, 1.03, 540, 950]], el: (
      <>
        <Hoja color="#2a0f0c" />
        <Pedido t={t} t0={c[2] + 0.35} t1={w.excusa + 0.1} sube={w.excusa + 0.2} i={2} oscuro texto="Decime sin filtro qué excusa repetí más este año." />
        {t > w.excusa + 0.2 && <>
          {Array.from({length: 7}).map((_, i) => <Abs key={i} x={540 + (i - 3) * 26} y={990 - i * 12} style={{transform: `translate(-50%,-50%) rotate(${(i - 3) * 3.5}deg) translateY(${(1 - ap(t, w.excusa + 0.25 + i * 0.07, 0.25)) * 800}px)`}}>
            <div style={{...caja, width: 640, height: 520, borderRadius: 26, background: HOJA, overflow: 'hidden'}}><div style={{background: C.rojo, height: 110, borderBottom: `6px solid ${TINTA}`, display: 'grid', placeItems: 'center', fontFamily: F.pesada, color: '#fff', fontSize: 66}}>LUNES</div>
              <div style={{textAlign: 'center', color: TINTA, fontFamily: F.pesada, fontSize: 90, lineHeight: 1.0, letterSpacing: -3, marginTop: 66}}>«El lunes<br />arranco»</div></div></Abs>)}
          <Abs x={540} y={1350} style={{transform: `translate(-50%,-50%) scale(${en(w.ano3 - 0.1)})`}}><div style={{...caja, boxShadow: 'none', background: C.rojo, borderRadius: 24, padding: '4px 36px 10px', whiteSpace: 'nowrap', color: '#fff', fontFamily: F.pesada, fontSize: 84}}><Contador t={t} t0={w.ano3 - 0.1} t1={w.ano3 + 0.7} b={31} size={104} color="#fff" /> VECES</div></Abs>
          <Ej color="rgba(244,239,230,0.65)" />
        </>}
      </>
    )},
    {t0: c[3], color: COL[3], el: (
      <>
        <Hoja />
        <Pedido t={t} t0={c[3] + 0.3} t1={w.v27 - 0.1} sube={w.v27 + 0.15} i={3} texto="¿Qué 3 cosas tengo que dejar de hacer en 2027?" />
        {['El celu en la cama', 'Anotarte y no ir', 'Cursos sin abrir'].map((x, i) => {
          const a = w.v27 + 0.25 + i * 0.16, cr = [w.solo + 0.15, w.si, w.cumplis - 0.35][i];
          return <Abs key={x} x={540 + (1 - ap(t, a)) * 1100} y={800 + i * 220}>
            <div style={{...caja, position: 'relative', width: 920, height: 180, borderRadius: 30, background: t >= cr ? '#ffd9d3' : '#fff', display: 'flex', alignItems: 'center', gap: 34, padding: '0 34px', color: TINTA}}>
              <div style={{position: 'relative', width: 112, height: 112, flex: 'none', borderRadius: 60, background: COL[3], border: `6px solid ${TINTA}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 64}}>{i + 1}<div style={{position: 'absolute', left: 0, top: 0}}><Tachar t={t} t0={cr} w={100} h={100} /></div></div>
              <div style={{position: 'relative', fontFamily: F.pesada, fontSize: 66, letterSpacing: -2, whiteSpace: 'nowrap'}}>{x}<div style={{position: 'absolute', left: -10, top: '50%', height: 14, borderRadius: 7, background: C.rojo, width: `${ap(t, cr + 0.08, 0.3) * 103}%`}} /></div>
            </div></Abs>;
        })}
        {t > w.v27 + 0.4 && <Ej />}
      </>
    )},
    {t0: c[4], color: COL[4], el: (() => {
      const m = t < w.guarda ? 0 : inOut(Math.min(1, (t - w.guarda) / 0.4)), s0 = w.v28 - 0.6;
      return <>
        <Hoja />
        <Pedido t={t} t0={c[4] + 0.35} t1={s0 - 0.1} sube={s0} i={4} texto="Escribime una carta de mi yo de diciembre de 2027." />
        <Abs x={540} y={1120 + (1 - ap(t, s0 + 0.05)) * 1500}>
          <div style={{position: 'relative', width: 820, height: 500}}>
            <svg width={820} height={500} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><rect x={5} y={5} width={810} height={490} rx={24} fill="#3f79ad" stroke={TINTA} strokeWidth={10} />{m < 1 && <path d="M10 20 L410 -210 L810 20" fill="#5b95c9" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />}</svg>
            <div style={{position: 'absolute', left: 60, top: lerp(-240, 30, m), width: 700, height: 420, background: '#fffaf0', border: `6px solid ${TINTA}`, borderRadius: 14, boxSizing: 'border-box', padding: '30px 40px', color: TINTA, fontFamily: F.serif, fontStyle: 'italic', fontSize: 56, lineHeight: 1.12}}>Querido yo de 2026:<br />al final lo hiciste.<br />No fue un lunes.</div>
            <svg width={820} height={500} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><path d="M10 40 L410 320 L810 40 V470 a24 24 0 0 1 -24 24 H34 a24 24 0 0 1 -24 -24Z" fill="#74acdf" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />{m >= 1 && <path d="M10 26 L410 330 L810 26 Z" fill="#8fc0ee" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />}</svg>
          </div>
        </Abs>
        <Abs x={540} y={1190} style={{transform: `translate(-50%,-50%) rotate(-5deg) scale(${en(w.lee, 0.2)})`}}><div style={{...caja, background: C.rojo, color: '#fff', borderRadius: 20, padding: '20px 34px', textAlign: 'center', fontFamily: F.pesada, whiteSpace: 'nowrap', lineHeight: 1.05}}><div style={{fontSize: 56}}>NO ABRIR HASTA EL</div><div style={{fontSize: 108}}>31·12·2027</div></div></Abs>
      </>;
    })()},
    {t0: w.ojo - 0.08, color: '#ffc83d', el: (() => {
      const on = t >= w.activada - 0.15, k = ap(t, w.activada - 0.15, 0.25), n = ap(t, w.contale - 0.3);
      return <>
        <Hoja color="#ffc83d" />
        <Abs x={540} y={390}><Tipo t={t} t0={w.ojo - 0.05} texto="OJO" size={270} color={TINTA} /></Abs>
        <Abs x={540} y={720} style={{transform: `translate(-50%,-50%) scale(${en(w.ojo + 0.2)})`}}><div style={{...caja, width: 900, height: 230, borderRadius: 40, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 46px', color: TINTA}}><div><div style={{fontFamily: F.pesada, fontSize: 84}}>Memoria</div><div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 46, color: on ? '#1c9a55' : '#8d8578'}}>{on ? 'activada' : 'apagada'}</div></div>
          <div style={{width: 230, height: 126, borderRadius: 63, border: `6px solid ${TINTA}`, background: on ? C.verde : '#cfc6b8', position: 'relative', boxSizing: 'border-box'}}><div style={{position: 'absolute', top: 8, left: lerp(8, 112, k), width: 98, height: 98, borderRadius: 50, background: '#fff', border: `5px solid ${TINTA}`, boxSizing: 'border-box'}} /></div></div></Abs>
        <Abs x={590} y={1150 + (1 - n) * 1500} style={{transform: 'translate(-50%,-50%) rotate(2deg)'}}><Papel w={760} style={{...caja, borderRadius: 24}}><div style={{fontFamily: F.pesada, fontSize: 64}}>Así fue mi año:</div>{['Me mudé en marzo', 'Cambié de laburo', 'Agosto, para olvidar'].map((x, i) => <div key={x} style={{fontSize: 52, marginTop: 20, opacity: t > w.contale + 0.1 + i * 0.3 ? 1 : 0}}>• {x}</div>)}</Papel></Abs>
        <div style={{position: 'absolute', left: 0, top: 1190}}><Robot size={260} pose="saluda" emocion={on ? 'feliz' : 'normal'} /></div>
      </>;
    })()},
    {t0: w.manda - 0.08, color: '#3ddc84', el: (() => {
      const feb = t >= w.abandona - 0.2;
      return <>
        <Hoja />
        <Abs x={540} y={220}><Tipo t={t} t0={w.manda - 0.05} texto="MANDÁSELO" size={140} color={TINTA} /></Abs>
        <Abs x={540} y={370}><Tipo t={t} t0={w.manda + 0.35} texto="a ese que ya sabés" size={104} serif color="#d9480f" /></Abs>
        <Abs x={540} y={920}><div style={{...caja, position: 'relative', width: 880, height: 860, borderRadius: 40, background: '#fff', color: TINTA, overflow: 'hidden'}}>
          <div style={{height: 170, background: feb ? C.rojo : C.verde, borderBottom: `6px solid ${TINTA}`, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 118}}>{feb ? 'FEBRERO' : 'ENERO'}</div>
          {['Gimnasio', 'Inglés', 'Ahorrar'].map((x, i) => { const a = w.promesas - 0.3 + i * 0.14, cr = w.abandona - 0.1 + i * 0.14;
            return <div key={x} style={{display: 'flex', alignItems: 'center', gap: 34, height: 205, padding: '0 50px', opacity: t > a ? 1 : 0, transform: t > cr ? `rotate(${ap(t, cr) * [4, -5, 7][i]}deg) translateY(${ap(t, cr) * 14}px)` : undefined}}><div style={{width: 120, height: 120, borderRadius: 26, border: `7px solid ${TINTA}`, background: t > cr ? C.rojo : C.verde, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 86, boxSizing: 'border-box'}}>{t > cr ? '✗' : '✓'}</div><div style={{fontFamily: F.pesada, fontSize: 100, letterSpacing: -3, color: t > cr ? '#a59c8e' : TINTA}}>{x}</div></div>; })}
        </div></Abs>
      </>;
    })()},
    {t0: w.cta - 0.08, color: '#ff7a3d', el: (
      <CtaV z={z} palabra="RESUMEN" regalo="TE LLEGAN LOS 5" tRegalo={w.cinco - 0.25}>
        <Papel w={860} style={{fontSize: 48, padding: '34px 40px', borderBottomLeftRadius: 6}}>{ROT.map((x, i) => <div key={x} style={{display: 'flex', gap: 22, alignItems: 'center', margin: '13px 0', fontFamily: F.pesada, fontSize: 44, whiteSpace: 'nowrap'}}><span style={{width: 66, height: 66, borderRadius: 16, background: COL[i], display: 'grid', placeItems: 'center'}}>{i + 1}</span>{x}</div>)}</Papel>
      </CtaV>
    )},
  ];
  const golpes = [w.tercera, w.sorpresa, w.excusa + 0.3, w.cumplis - 0.35, w.lee, w.activada - 0.15, w.abandona];
  const tecleo = (a: number, b: number) => rafaga(a, Math.floor((b - a) / 0.11), 0.11, 'tecla', 0.22);
  const sfx: Sfx[] = [
    ...rafaga(0.25, 14, 0.25, 'tic', 0.4), ...c.map((x) => ({f: x * fps, s: 'ding', v: 0.35})),
    ...tecleo(c[0] + 0.3, w.saca - 0.4), ...tecleo(c[1] + 0.3, w.llevar - 0.5), ...tecleo(c[2] + 0.35, w.excusa), ...tecleo(c[3] + 0.3, w.v27 - 0.1), ...tecleo(c[4] + 0.35, w.v28 - 0.7),
    ...[w.temas, w.manias, w.mes].map((x) => ({f: (x - 0.1) * fps, s: 'pop', v: 0.5})), ...rafaga(w.llevar, 3, 0.28, 'pop', 0.45), ...rafaga(w.ano3 - 0.1, 9, 0.08, 'tic', 0.35),
    {f: (w.solo + 0.15) * fps, s: 'golpe', v: 0.35}, {f: w.si * fps, s: 'golpe', v: 0.35}, {f: w.guarda * fps, s: 'whoosh', v: 0.4}, ...rafaga(w.contale + 0.1, 3, 0.3, 'tecla', 0.4),
    ...rafaga(w.promesas - 0.3, 3, 0.14, 'pop', 0.4), ...ctaVSfx(z, 'RESUMEN', w.cinco - 0.25),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} encima={<Casilleros t={t} c={c} fin={w.ojo - 0.08} duele={w.tercera} />} resaltar={['doce', 'tercera', 'duele', 'resumen', 'festejé', 'sorpresa', 'excusa', 'dejar', 'carta', 'Ojo', 'memoria', 'Mandáselo', 'febrero']} />;
};

export const V1Portada: React.FC = () => (
  <AbsoluteFill style={{background: HOJA, color: TINTA, fontFamily: F.pesada}}>
    <Hoja /><div style={{position: 'absolute', left: 0, right: 0, top: 1500, bottom: 0, background: TINTA}} />
    <Abs x={540} y={460} style={{transform: 'translate(-50%,-50%) rotate(-1.5deg)'}}><div style={{...caja, background: '#fff', borderRadius: 36, padding: '30px 40px', textAlign: 'center', letterSpacing: -3, lineHeight: 1, whiteSpace: 'nowrap'}}><div style={{fontSize: 78}}>PEDILE ESTO A LA IA</div><div style={{fontSize: 78, marginTop: 8}}>ANTES DE LAS</div><div style={{fontSize: 190, color: '#fff', background: C.rojo, borderRadius: 24, marginTop: 14, paddingBottom: 12}}>DOCE</div></div></Abs>
    <Abs x={540} y={1040}><RelojFin t={0} doce={99} /></Abs>
    <Abs x={540} y={1420} style={{transform: 'translate(-50%,-50%) rotate(-3deg)'}}><div style={{...caja, background: C.rojo, color: '#fff', borderRadius: 24, padding: '10px 34px 16px', fontSize: 100, whiteSpace: 'nowrap'}}>LA 3ª DUELE</div></Abs>
  </AbsoluteFill>
);
