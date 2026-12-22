import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, inOut, lerp, outExpo, type Sfx} from './base';
import {Abs, Sello, Tachar, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Chip, Estallido, ZVideo, rafaga, useZ, type Plano} from './zcomun';
import {Circulo, CtaV, Papel, ctaVSfx} from './vcomun';

// V2 "Cinco códigos para tus fotos". Molde: cuentadato DhJxbiRsLwA (8,3 M): polaroid DIBUJADA con antes y después,
// cápsula con el código, barrido de luz, "la mejor es la última", sumar dos códigos, grilla final para guardar.
// Las fotos son ilustraciones propias: muestran la idea, no simulan un resultado real.
const LIMA = '#d6f53c', NEGRO = '#14130f';
export const CODF = ['/identity lock', '/studio quality', '/upscale', '/cleanup', '/pose only'];
const ap = (t: number, a: number, d = 0.35) => (t < a ? 0 : outExpo(Math.min(1, (t - a) / d)));
const ease = (t: number, a: number, d: number) => (t < a ? 0 : inOut(Math.min(1, (t - a) / d)));

type Quien = 'mica' | 'leo' | 'nona' | 'tomi' | 'juli';
const Q: Record<Quien, {piel: string; sombra: string; pelo: string; ropa: string; largo?: boolean; barba?: boolean; lentes?: boolean; rodete?: boolean}> = {
  mica: {piel: '#e9b48c', sombra: '#d2946a', pelo: '#5a3018', ropa: '#e8613a', largo: true},
  leo: {piel: '#c98d62', sombra: '#ab7048', pelo: '#221a16', ropa: '#3d6fb0', barba: true},
  nona: {piel: '#f0c7a6', sombra: '#d8a481', pelo: '#cfcac2', ropa: '#7a4f9a', lentes: true, rodete: true},
  tomi: {piel: '#efc09a', sombra: '#d49c74', pelo: '#b8742c', ropa: '#2f9a68'},
  juli: {piel: '#a96c45', sombra: '#8b5434', pelo: '#1d1411', ropa: '#f0b429', largo: true},
};

// Busto ilustrado (640x640). `mal` = defectos del "antes"; `otra` = cara cambiada (cuando la IA se pasa)
const Persona: React.FC<{q: Quien; mal?: boolean; otra?: boolean; saluda?: number; auris?: boolean}> = ({q, mal, otra, saluda, auris}) => {
  const p = Q[q];
  const ox = otra ? 1.35 : 1;
  return (
    <g>
      {p.largo && <path d={mal ? 'M182 250 C160 70 480 70 458 250 L500 470 L455 450 L470 520 L420 470 Q320 520 215 470 L165 530 L182 450 L138 480 Z' : 'M184 250 C168 82 472 82 456 250 C452 340 490 420 468 510 Q320 545 172 510 C150 420 188 340 184 250 Z'} fill={p.pelo} />}
      {p.rodete && <circle cx={320} cy={112} r={52} fill={p.pelo} />}
      <path d="M272 360 h96 v100 q-48 50 -96 0 z" fill={p.sombra} />
      <path d="M70 660 C78 520 190 480 268 448 Q320 505 372 448 C450 480 562 520 570 660 Z" fill={p.ropa} />
      <path d="M268 448 Q320 505 372 448 L386 456 Q320 532 254 456 Z" fill="rgba(0,0,0,0.22)" />
      {saluda !== undefined && <g transform={`rotate(${saluda} 520 560)`}>
        <path d="M505 610 L560 430" stroke={p.ropa} strokeWidth={76} strokeLinecap="round" /><path d="M560 430 L572 372" stroke={p.piel} strokeWidth={46} strokeLinecap="round" />
        <circle cx={576} cy={345} r={38} fill={p.piel} />{[-34, -12, 11, 34].map((a) => <path key={a} d="M576 330 V270" stroke={p.piel} strokeWidth={19} strokeLinecap="round" transform={`rotate(${a} 576 345)`} />)}
      </g>}
      <ellipse cx={212} cy={285} rx={20} ry={30} fill={p.sombra} /><ellipse cx={428} cy={285} rx={20} ry={30} fill={p.sombra} />
      <path d={otra ? 'M205 250 C205 110 435 110 435 250 C440 350 385 430 320 430 C255 430 200 350 205 250Z' : 'M214 250 C214 110 426 110 426 250 C426 340 385 412 320 412 C255 412 214 340 214 250Z'} fill={p.piel} />
      <path d="M320 135 C400 135 426 190 426 250 C426 340 385 412 320 412 C390 370 400 220 320 135Z" fill={p.sombra} opacity={0.35} />
      {p.barba && <path d="M214 280 C216 370 262 424 320 424 C378 424 424 370 426 280 C410 330 380 330 320 326 C260 330 230 330 214 280Z" fill={p.pelo} />}
      <path d={p.largo ? 'M206 268 C190 100 450 100 434 268 C418 205 385 180 345 172 C315 218 235 212 206 268Z' : p.rodete ? 'M206 262 C190 110 450 110 434 262 C420 196 380 176 320 174 C260 176 220 196 206 262Z' : mal ? 'M204 262 C176 90 240 120 262 88 C290 120 330 70 350 98 C400 82 470 110 436 262 C426 206 402 186 320 192 C248 186 214 206 204 262Z' : 'M206 262 C190 96 280 96 330 100 C420 92 452 150 434 262 C426 206 402 186 320 188 C248 186 214 206 206 262Z'} fill={p.pelo} />
      {[276, 364].map((x) => <g key={x}>
        {mal && <path d={`M${x - 24} 300 q24 20 48 0`} fill="none" stroke="#7a5470" strokeWidth={8} opacity={0.55} strokeLinecap="round" />}
        <ellipse cx={x} cy={277} rx={21 * ox} ry={(mal ? 11 : 17) * ox} fill="#fff" /><circle cx={x + 2} cy={277} r={(mal ? 9 : 11) * ox} fill={otra ? '#2f8fd6' : '#2a1a12'} /><circle cx={x + 6} cy={272} r={4} fill="#fff" />
        <path d={otra ? `M${x - 28} ${x < 320 ? 226 : 240} L${x + 28} ${x < 320 ? 240 : 226}` : `M${x - 26} 244 Q${x} 230 ${x + 26} 244`} fill="none" stroke={p.rodete ? '#a39d94' : p.pelo} strokeWidth={otra ? 16 : 10} strokeLinecap="round" /></g>)}
      <path d="M318 285 q-16 42 -2 46 q10 4 18 -2" fill="none" stroke={p.sombra} strokeWidth={8} strokeLinecap="round" />
      {mal ? <path d="M290 366 Q320 362 350 366" fill="none" stroke="#8a3b30" strokeWidth={9} strokeLinecap="round" /> : <path d={otra ? 'M262 348 Q320 420 378 348 Z' : 'M280 354 Q320 396 360 354 Z'} fill="#fff" stroke="#8a3b30" strokeWidth={7} strokeLinejoin="round" />}
      {p.lentes && <g fill="none" stroke="#3b332c" strokeWidth={8}><circle cx={274} cy={280} r={40} /><circle cx={366} cy={280} r={40} /><path d="M314 278 h12" /></g>}
      {mal && q === 'mica' && [[250, 325], [262, 344], [385, 320], [340, 205], [300, 218]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={8} fill="#cf4a3a" opacity={0.8} />)}
      {auris && <g><path d="M200 280 C190 70 450 70 440 280" fill="none" stroke="#f4efe6" strokeWidth={22} /><rect x={176} y={250} width={48} height={84} rx={22} fill={C.rojo} /><rect x={416} y={250} width={48} height={84} rx={22} fill={C.rojo} /></g>}
    </g>
  );
};

// Los cachivaches del fondo; cada uno sale volando con su propio k
const LIO: [number, number, React.ReactNode][] = [
  [95, 470, <g key="a"><rect x={-85} y={-70} width={170} height={150} fill="#b98247" /><path d="M-85 -70 h170 M0 -70 v55" stroke="#8a5c2c" strokeWidth={12} /></g>],
  [85, 300, <g key="b"><rect x={-60} y={-58} width={130} height={110} fill="#c9955a" /><path d="M-60 -20 h130" stroke="#8a5c2c" strokeWidth={9} /></g>],
  [545, 170, <g key="c"><path d="M-60 -40 L0 -70 L60 -40 L40 110 H-40Z" fill="#c94f7c" /><path d="M0 -70 v-30 q26 -8 18 -28" fill="none" stroke="#554" strokeWidth={8} /></g>],
  [120, 110, <g key="d" transform="rotate(-11)"><rect x={-65} y={-50} width={130} height={100} fill="#fff" stroke="#5a4632" strokeWidth={12} /><path d="M-50 35 l35 -45 25 25 20 -18 22 38z" fill="#5da271" /></g>],
  [560, 430, <g key="e"><rect x={-60} y={-20} width={120} height={36} fill="#3f79ad" /><rect x={-50} y={-56} width={110} height={36} fill="#d9480f" /><rect x={-66} y={16} width={130} height={36} fill="#7a4f9a" /></g>],
];

type Foto = {q: Quien; fondo: string; mal?: boolean; oscuro?: number; viejo?: number; lio?: (i: number) => number; luces?: boolean; otra?: boolean; saluda?: number; auris?: boolean};
const Imagen: React.FC<Foto & {id: string}> = ({q, fondo, mal, oscuro = 0, viejo = 0, lio, luces, otra, saluda, auris, id}) => (
  <svg width="100%" height="100%" viewBox="0 0 640 640" style={{position: 'absolute', inset: 0, filter: viejo ? `blur(${viejo * 13}px) sepia(${viejo * 0.8}) contrast(${1 - viejo * 0.35})` : undefined}}>
    <defs><radialGradient id={`l${id}`} cx="35%" cy="22%" r="90%"><stop offset="0" stopColor="#fff" stopOpacity={0.6} /><stop offset="0.6" stopColor="#fff" stopOpacity={0} /></radialGradient></defs>
    <rect width={640} height={640} fill={fondo} />
    {luces && <rect width={640} height={640} fill={`url(#l${id})`} />}
    {lio && LIO.map(([x, y, el], i) => { const k = lio(i); return k >= 1 ? null : <g key={i} transform={`translate(${x + (x < 320 ? -1 : 1) * k * 200} ${y - k * 60}) rotate(${k * 200}) scale(${1 - k})`}>{el}</g>; })}
    <Persona q={q} mal={mal} otra={otra} saluda={saluda} auris={auris} />
    {luces && <path d="M150 0 L330 0 L250 640 L-60 640Z" fill="#fff" opacity={0.10} />}
    {oscuro > 0 && <><rect width={640} height={640} fill="#0d0b1c" opacity={0.62 * oscuro} />{Array.from({length: 120}).map((_, i) => <rect key={i} x={(i * 137.5) % 640} y={(i * 91.3 * 3) % 640} width={6} height={6} fill={i % 2 ? '#c9b8ff' : '#6a6f55'} opacity={0.35 * oscuro} />)}</>}
  </svg>
);

// Polaroid con antes debajo y después encima, revelado por una línea de luz (k: 0 = antes, 1 = después)
const Polaroid: React.FC<{w: number; antes: React.ReactNode; despues?: React.ReactNode; k?: number; giro?: number; pie?: string; etiqueta?: boolean; children?: React.ReactNode}> = ({w, antes, despues, k = 0, giro = -2, pie, etiqueta = true, children}) => {
  const m = w * 0.045, s = w - 2 * m;
  return (
    <div style={{position: 'relative', width: w, height: s + m + w * 0.17, background: '#fbf8f0', borderRadius: w * 0.02, transform: `rotate(${giro}deg)`, boxShadow: '0 40px 90px rgba(0,0,0,0.6)'}}>
      <div style={{position: 'absolute', left: m, top: m, width: s, height: s, overflow: 'hidden', background: '#333'}}>
        {antes}
        {despues && k > 0 && <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`}}>{despues}</div>}
        {despues && k > 0 && k < 1 && <div style={{position: 'absolute', top: -20, bottom: -20, left: `${k * 100}%`, width: w * 0.014, marginLeft: -w * 0.007, background: LIMA, boxShadow: `0 0 ${w * 0.05}px ${LIMA}`}} />}
        {children}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: w * 0.17, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: w * 0.082, letterSpacing: -1, color: pie || !etiqueta ? NEGRO : k > 0.5 ? '#2a7a1c' : '#8d8578', whiteSpace: 'nowrap'}}>{pie ?? (etiqueta ? (k > 0.5 ? 'DESPUÉS' : 'ANTES') : '')}</div>
    </div>
  );
};

const Cap: React.FC<{texto: string; n?: number; size?: number; lleno?: boolean}> = ({texto, n, size = 84, lleno}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.3, whiteSpace: 'nowrap', fontFamily: F.pesada, fontSize: size}}>
    {n !== undefined && <span style={{color: LIMA, fontSize: size * 1.7, lineHeight: 1}}>{n}</span>}
    <span style={{background: lleno ? LIMA : '#fff', color: NEGRO, borderRadius: size * 0.4, borderBottomLeftRadius: size * 0.08, padding: `${size * 0.2}px ${size * 0.42}px ${size * 0.26}px`, letterSpacing: -1.5, boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>{texto || '\u00a0'}</span>
  </div>
);
const Cand: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120"><path d="M26 56 V36 a24 24 0 0 1 48 0 V56" fill="none" stroke={NEGRO} strokeWidth={22} /><path d="M26 56 V36 a24 24 0 0 1 48 0 V56" fill="none" stroke="#fff" strokeWidth={11} /><rect x={10} y={52} width={80} height={62} rx={14} fill={LIMA} stroke={NEGRO} strokeWidth={6} /><circle cx={50} cy={80} r={9} fill={NEGRO} /></svg>
);
const Chispas: React.FC<{t: number; t0: number}> = ({t, t0}) => <>{[[90, 640], [985, 720], [120, 1290], [970, 1250]].map(([x, y], i) => <Abs key={i} x={x} y={y} style={{transform: `translate(-50%,-50%) scale(${t < t0 ? 0 : 0.7 + 0.35 * Math.sin((t - t0) * 7 + i * 1.7)})`}}><svg width={100} height={100} viewBox="-50 -50 100 100"><path d="M0 -48 Q6 -6 48 0 Q6 6 0 48 Q-6 6 -48 0 Q-6 -6 0 -48Z" fill={LIMA} /></svg></Abs>)}</>;

export const V2: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, W, fps} = z;
  const w = {
    barra: W('barra', 'gancho'), arregla: W('arregla', 'gancho'), sin: W('sin', 'gancho'), cara: W('cara', 'gancho'),
    no: W('No', 'intro'), palabra: W('palabra', 'intro'), hay: W('hay', 'intro'),
    c2: W('Código', 'c2'), b2: W('barra', 'c2'), luz: W('Luz', 'c2'), nitido: W('nítido', 'c2'), profe: W('profesional', 'c2'),
    c3: W('Tres', 'c3'), b3: W('barra', 'c3'), esa: W('Esa', 'c3'), vuelve: W('vuelve', 'c3'), nit3: W('nítida', 'c3'),
    pero: W('Pero', 're'), ultima: W('última', 're'),
    c4: W('Cuatro', 'c4'), b4: W('barra', 'c4'), saca: W('Saca', 'c4'), solo: W('solo', 'c4'),
    c5: W('Y', 'c5'), nadie: W('nadie', 'c5'), b5: W('barra', 'c5'), cambia: W('Cambia', 'c5'), cara5: W('cara', 'c5'),
    sumar: W('Y', 'combo'), clean: W('cleanup', 'combo'), studio: W('studio', 'combo'), dos: W('dos', 'combo'),
    eso: W('Eso', 'ojo'), mira: W('mirá', 'ojo'), veces: W('veces', 'ojo'),
    guarda: W('Cinco', 'guarda'), ni: W('ni', 'guarda'), guardalo: W('Guardalo', 'guarda'), cta: W('Comentá', 'cta'), cinco: W('cinco', 'cta'),
  };
  const en = (a: number, d = 0.3) => pop(t, a, d);
  const tip = (s: string, a: number, d = 0.7) => s.slice(0, Math.max(0, Math.min(s.length, Math.ceil(((t - a) / d) * s.length))));
  const cab = (i: number, t0: number, b: number) => <Abs x={540} y={230} style={{transform: `translate(-50%,-50%) scale(${en(t0)})`}}><Cap n={i + 1} texto={tip(CODF[i], b)} size={i === 1 ? 88 : 98} /></Abs>;
  const Y = 850, PW = 860;

  const planos: Plano[] = [
    {t0: 0, color: LIMA, foco: '50% 55%', punch: [[w.sin, 1.05, 540, 1000]], el: (() => {
      const k = t < 0.55 ? 0.5 : t < w.arregla - 0.1 ? lerp(0.5, 0, ease(t, 0.55, 0.4)) : ease(t, w.arregla - 0.1, 0.55);
      const fijo = t >= w.sin;
      return <>
        <Abs x={540} y={215} style={{transform: `translate(-50%,-50%) scale(${1 + 0.16 * Math.exp(-t * 9)})`, textAlign: 'center', fontFamily: F.pesada, letterSpacing: -4, lineHeight: 0.98, whiteSpace: 'nowrap'}}><div style={{fontSize: 102, color: C.tinta}}>5 CÓDIGOS PARA</div><div style={{fontSize: 146, color: LIMA}}>TUS FOTOS</div></Abs>
        <Abs x={540} y={455}><Cap n={1} texto={t < 0.55 ? CODF[0] : tip(CODF[0], w.barra, 0.9)} size={76} /></Abs>
        <Abs x={540} y={1000}><Polaroid w={830} k={k} antes={<Imagen id="a" q="mica" fondo="#8f8a72" mal oscuro={0.35} />} despues={<Imagen id="b" q="mica" fondo="#f2c9a0" luces />}>
          {fijo && <svg width="100%" height="100%" viewBox="0 0 640 640" style={{position: 'absolute', inset: 0}}><path d="M214 250 C214 110 426 110 426 250 C426 340 385 412 320 412 C255 412 214 340 214 250Z" fill="none" stroke={LIMA} strokeWidth={9} strokeDasharray="22 14" strokeDashoffset={-t * 50} /></svg>}
        </Polaroid></Abs>
        <Abs x={850} y={760} style={{transform: `translate(-50%,-50%) scale(${en(w.sin)})`}}><Cand size={200} /></Abs>
        <Chispas t={t} t0={w.arregla + 0.3} />
      </>;
    })()},
    {t0: w.no - 0.08, color: '#ff4a3d', el: (() => {
      const p = t >= w.palabra - 0.2, c5 = t >= w.hay - 0.1;
      return <>
        {!p && <><Abs x={540} y={330}><Tipo t={t} t0={w.no} texto="NO ES UN BOTÓN" size={94} /></Abs>
          <Abs x={540} y={900} style={{transform: `translate(-50%,-50%) scale(${en(w.no)})`}}><div style={{position: 'relative', width: 560, height: 560}}><div style={{position: 'absolute', inset: 0, borderRadius: 280, background: '#4a453e'}} /><div style={{position: 'absolute', inset: 50, borderRadius: 240, background: '#a87c12'}} /><div style={{position: 'absolute', left: 50, top: 20, width: 460, height: 460, borderRadius: 230, background: '#ffc83d', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 74, color: NEGRO}}>SECRETO</div><Tachar t={t} t0={w.no + 0.55} w={560} h={560} /></div></Abs></>}
        {p && <><Abs x={540} y={330}><Tipo t={t} t0={w.palabra - 0.1} texto={c5 ? 'Y HAY CINCO' : 'ES UNA PALABRA'} size={94} color={LIMA} /></Abs>
          {CODF.map((x, i) => (i === 0 || c5) && <Abs key={x} x={540} y={c5 ? 560 + i * 195 : 850} style={{transform: `translate(-50%,-50%) scale(${i ? en(w.hay - 0.1 + i * 0.07) : en(w.palabra - 0.15) * (c5 ? 1 : 1.25)})`}}><Cap texto={x} size={82} lleno={i === 0} /></Abs>)}</>}
      </>;
    })()},
    {t0: w.c2 - 0.08, color: '#8ab8ff', punch: [[w.nitido, 1.05, 540, 780]], el: (() => {
      const k = ease(t, w.luz - 0.15, 0.6), l = ap(t, w.luz - 0.15);
      return <>
        {cab(1, w.c2, w.b2)}
        <Abs x={540} y={Y} style={{transform: `translate(-50%,-50%) scale(${en(w.c2 + 0.1)})`}}><Polaroid w={PW} giro={2} k={k} antes={<Imagen id="c" q="leo" fondo="#5b5a52" mal oscuro={1} />} despues={<Imagen id="d" q="leo" fondo="#b9d3f5" luces />} /></Abs>
        {[0, 1].map((i) => <Abs key={i} x={i ? 1000 + (1 - l) * 400 : 80 - (1 - l) * 400} y={560} style={{transform: `translate(-50%,-50%) scaleX(${i ? -1 : 1})`}}><svg width={280} height={420} viewBox="0 0 280 420"><path d="M90 170 V410 M40 410 L90 330 L140 410" stroke="#d9d2c6" strokeWidth={14} fill="none" strokeLinecap="round" /><rect x={20} y={40} width={150} height={170} rx={20} fill="#2b2824" stroke="#d9d2c6" strokeWidth={8} transform="rotate(12 95 125)" /><path d="M172 60 L280 20 V280 L150 220Z" fill="#fff6c8" opacity={0.75} /></svg></Abs>)}
        <Abs x={540} y={1400}><Chip t={t} t0={w.profe - 0.2} texto="FOTO DE PROFESIONAL" color={LIMA} size={58} /></Abs>
      </>;
    })()},
    {t0: w.c3 - 0.08, color: '#ffc83d', punch: [[w.nit3, 1.05, 540, 780]], el: (() => {
      const k = ease(t, w.vuelve - 0.1, 0.7);
      return <>
        {cab(2, w.c3, w.b3)}
        <Abs x={540} y={Y} style={{transform: `translate(-50%,-50%) scale(${en(w.c3 + 0.1)})`}}><Polaroid w={PW} giro={-3} k={k} antes={<><Imagen id="e" q="nona" fondo="#a08a6a" viejo={1} /><svg width="100%" height="100%" viewBox="0 0 640 640" style={{position: 'absolute', inset: 0}}><path d="M60 0 L140 240 L110 400 M520 640 L470 420 L500 300 M0 520 L180 500" stroke="#efe3cc" strokeWidth={6} fill="none" opacity={0.7} /><text x={420} y={600} fontFamily="monospace" fontWeight={700} fontSize={44} fill="#ff8a2a">14 7 '98</text></svg></>} despues={<Imagen id="f" q="nona" fondo="#cfe3c2" luces />} /></Abs>
        <Abs x={880} y={500}><Sello t={t} t0={w.nit3 - 0.15} texto="HD" color={LIMA} size={130} giro={8} /></Abs>
        <Chispas t={t} t0={w.nit3} />
      </>;
    })()},
    {t0: w.pero - 0.08, color: LIMA, punch: [[w.ultima, 1.06, 540, 900]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.pero} texto="LA MEJOR" size={150} /></Abs><Abs x={540} y={440}><Tipo t={t} t0={w.ultima - 0.25} texto="es la última" size={150} serif color={LIMA} /></Abs>
        {[0, 1, 2].map((i) => <Abs key={i} x={540} y={980} style={{transform: `translate(-50%,-50%) rotate(${(i - 2) * 7 * en(w.pero + 0.1) + (i === 2 ? Math.sin(t * 22) * 2 : 0)}deg)`}}><Polaroid w={640} giro={0} pie={i === 2 ? '5' : ''} antes={<div style={{position: 'absolute', inset: 0, background: '#1f1d19', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 420, color: LIMA}}>{i === 2 ? '?' : ''}</div>} /></Abs>)}
      </>
    )},
    {t0: w.c4 - 0.08, color: '#ff7a3d', punch: [[w.solo, 1.05, 540, 800]], el: (() => {
      const sale = (i: number) => ease(t, w.saca + 0.55 + i * 0.16, 0.3), limpio = t > w.solo - 0.35;
      const s = PW * 0.91 / 640;
      return <>
        {cab(3, w.c4, w.b4)}
        <Abs x={540} y={Y} style={{transform: `translate(-50%,-50%) scale(${en(w.c4 + 0.1)})`}}><Polaroid w={PW} giro={0} pie={limpio ? 'DESPUÉS' : 'ANTES'} antes={<Imagen id="g" q="tomi" fondo={limpio ? '#f3efe6' : '#b7a88e'} lio={sale} luces={limpio} />}>
          {t > w.saca - 0.1 && LIO.map(([x, y], i) => sale(i) < 0.2 && <div key={i} style={{position: 'absolute', left: x * s, top: y * s, width: 0, height: 0}}><Circulo t={t} t0={w.saca - 0.1 + i * 0.08} w={280} h={250} color={LIMA} /></div>)}
        </Polaroid></Abs>
        <Abs x={540} y={1400}><Chip t={t} t0={w.solo - 0.2} texto="CHAU LÍO" color={LIMA} size={64} /></Abs>
      </>;
    })()},
    {t0: w.c5 - 0.08, color: '#c08aff', punch: [[w.cara5, 1.06, 540, 740]], el: (() => {
      const antesT = t < w.b5 - 0.2, k = t >= w.cambia;
      return <>
        {antesT ? <><Abs x={540} y={230}><Tipo t={t} t0={w.c5} texto="LA QUINTA" size={150} /></Abs><Abs x={540} y={1400}><Chip t={t} t0={w.nadie - 0.25} texto="CASI NADIE LA CONOCE" color="#c08aff" size={58} /></Abs></> : cab(4, w.b5 - 0.2, w.b5)}
        <Abs x={540} y={Y} style={{transform: `translate(-50%,-50%) scale(${en(w.c5 + 0.1) * (1 + 0.09 * Math.exp(-Math.max(0, t - w.cambia) * 9) * (k ? 1 : 0))})`}}><Polaroid w={PW} giro={-2} pie={antesT ? '?' : k ? 'DESPUÉS' : 'ANTES'} antes={<Imagen id="h" q="juli" fondo={k ? '#ffb3c7' : '#8fb3c9'} luces={k} saluda={k ? Math.sin((t - w.cambia) * 13) * 13 - 6 : undefined} auris={k} />}>
          {antesT && <div style={{position: 'absolute', inset: 0, background: '#1f1d19', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 480, color: '#c08aff'}}>?</div>}
          {t >= w.cara5 - 0.1 && <svg width="100%" height="100%" viewBox="0 0 640 640" style={{position: 'absolute', inset: 0}}><path d="M214 250 C214 110 426 110 426 250 C426 340 385 412 320 412 C255 412 214 340 214 250Z" fill="none" stroke={LIMA} strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={-t * 50} /></svg>}
        </Polaroid></Abs>
        <Abs x={230} y={620} style={{transform: `translate(-50%,-50%) scale(${en(w.cara5 - 0.1)})`}}><Cand size={190} /></Abs>
        <Abs x={540} y={740}><Estallido t={t} t0={w.cambia} r={560} n={22} color={LIMA} /></Abs>
      </>;
    })()},
    {t0: w.sumar - 0.08, color: '#3ddc84', el: (() => {
      const a = ease(t, w.clean + 0.1, 0.4), b = ease(t, w.studio + 0.2, 0.5);
      return <>
        <Abs x={540} y={210}><Tipo t={t} t0={w.sumar} texto="SE PUEDEN SUMAR" size={88} /></Abs>
        <Abs x={540} y={390} style={{transform: `translate(-50%,-50%) translateX(${(1 - ap(t, w.clean - 0.2)) * -900}px)`}}><Cap texto="/cleanup" size={76} lleno /></Abs>
        <Abs x={540} y={545} style={{transform: `translate(-50%,-50%) translateX(${(1 - ap(t, w.studio - 0.2)) * 900}px)`}}><Cap texto="/studio quality" size={76} lleno /></Abs>
        <Abs x={540} y={1060}><Polaroid w={720} giro={1} k={b} pie={b > 0.5 ? 'DESPUÉS' : 'ANTES'} antes={<Imagen id="i" q="tomi" fondo={a > 0.6 ? '#8d8878' : '#8a7c62'} mal oscuro={0.8} lio={() => a} />} despues={<Imagen id="j" q="tomi" fondo="#cdeed9" luces />} /></Abs>
        <Chispas t={t} t0={w.dos} />
      </>;
    })()},
    {t0: w.eso - 0.08, color: '#ff4a3d', punch: [[w.veces, 1.04, 760, 820]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.eso} texto="MIRÁ LA CARA" size={112} /></Abs><Abs x={540} y={400}><Tipo t={t} t0={w.mira} texto="antes de subirla" size={110} serif color={LIMA} /></Abs>
        <Abs x={285} y={850} style={{transform: `translate(-50%,-50%) scale(${en(w.eso + 0.1)})`}}><Polaroid w={480} giro={-4} pie="VOS" antes={<Imagen id="k" q="leo" fondo="#b9d3f5" luces />} /></Abs>
        <Abs x={795} y={900} style={{transform: `translate(-50%,-50%) scale(${en(w.mira + 0.55)})`}}><Polaroid w={480} giro={5} pie="¿Y ESTE?" antes={<Imagen id="l" q="leo" otra fondo="#b9d3f5" luces />} /></Abs>
        <Abs x={795} y={870}><Circulo t={t} t0={w.veces - 0.1} w={400} h={430} /></Abs>
        <Abs x={540} y={1340}><Sello t={t} t0={w.veces + 0.35} texto="SE LE FUE LA MANO" color={C.rojo} size={78} giro={-3} /></Abs>
      </>
    )},
    {t0: w.guarda - 0.08, color: LIMA, el: (
      <>
        <Abs x={540} y={170}><Tipo t={t} t0={w.guardalo - 0.1 > t ? w.guarda : w.guardalo - 0.1} texto={t < w.guardalo - 0.1 ? '5 CÓDIGOS' : 'GUARDALO'} size={150} color={LIMA} /></Abs>
        {([['mica', '#f2c9a0'], ['leo', '#b9d3f5'], ['nona', '#cfe3c2'], ['tomi', '#f3efe6'], ['juli', '#ffb3c7']] as [Quien, string][]).map(([q, f], i) => {
          const x = i < 3 ? 195 + i * 345 : 367 + (i - 3) * 345, y = i < 3 ? 560 : 1100, a = w.guarda + 0.05 + i * 0.14;
          return <React.Fragment key={q}><Abs x={x} y={y} style={{transform: `translate(-50%,-50%) scale(${en(a)})`}}><Polaroid w={325} giro={[-2, 1, 2, -1, 2][i]} pie={String(i + 1)} antes={<Imagen id={`m${i}`} q={q} fondo={f} luces saluda={i === 4 ? 0 : undefined} auris={i === 4} />} /></Abs>
            <Abs x={x} y={y + 235} style={{transform: `translate(-50%,-50%) scale(${en(a + 0.1)})`}}><Cap texto={CODF[i]} size={37} lleno /></Abs></React.Fragment>;
        })}
      </>
    )},
    {t0: w.cta - 0.08, color: '#8ab8ff', el: (
      <CtaV z={z} palabra="FOTO" regalo="TE LLEGAN LOS 5" tRegalo={w.cinco - 0.2} color={LIMA}>
        <Papel w={820} style={{padding: '30px 40px', borderBottomLeftRadius: 6}}>{CODF.map((x, i) => <div key={x} style={{display: 'flex', gap: 26, alignItems: 'center', margin: '14px 0', fontFamily: F.pesada, fontSize: 56}}><span style={{width: 74, height: 74, borderRadius: 18, background: LIMA, display: 'grid', placeItems: 'center'}}>{i + 1}</span>{x}</div>)}</Papel>
      </CtaV>
    )},
  ];
  const golpes = [w.sin, w.no + 0.6, w.luz, w.nit3 - 0.1, w.ultima, w.solo - 0.3, w.cambia, w.dos, w.veces + 0.4, w.guardalo];
  const tecla = (a: number, d: number, n: number) => rafaga(a, n, d / n, 'tecla', 0.3);
  const sfx: Sfx[] = [
    ...tecla(w.barra, 0.9, 13), ...tecla(w.b2, 0.7, 12), ...tecla(w.b3, 0.7, 8), ...tecla(w.b4, 0.7, 8), ...tecla(w.b5, 0.7, 9),
    {f: (w.arregla - 0.1) * fps, s: 'whoosh', v: 0.5}, {f: (w.arregla + 0.45) * fps, s: 'ding', v: 0.45}, ...rafaga(w.hay - 0.1, 5, 0.07, 'pop', 0.35),
    {f: (w.luz - 0.15) * fps, s: 'flash', v: 0.35}, {f: (w.vuelve - 0.1) * fps, s: 'whoosh', v: 0.5}, {f: w.nit3 * fps, s: 'ding', v: 0.45}, {f: w.pero * fps, s: 'riser', v: 0.35},
    ...rafaga(w.saca - 0.1, 5, 0.08, 'tic', 0.4), ...rafaga(w.saca + 0.55, 5, 0.16, 'pop', 0.5), {f: w.cara5 * fps, s: 'ding', v: 0.45},
    {f: (w.clean - 0.2) * fps, s: 'whoosh', v: 0.4}, {f: (w.studio - 0.2) * fps, s: 'whoosh', v: 0.4}, ...rafaga(w.guarda + 0.05, 5, 0.14, 'pop', 0.4), ...ctaVSfx(z, 'FOTO', w.cinco - 0.2),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['identity', 'lock', 'studio', 'quality', 'upscale', 'cleanup', 'pose', 'only', 'cinco', 'última', 'Guardalo', 'FOTO']} />;
};

export const V2Portada: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 58%, #4a5514 0%, #1b1d10 55%, #0b0a09 100%)', fontFamily: F.pesada, textAlign: 'center', letterSpacing: -4, lineHeight: 1}}>
    <Abs x={540} y={440} style={{whiteSpace: 'nowrap'}}><div style={{fontSize: 102, color: C.tinta}}>5 CÓDIGOS PARA</div><div style={{fontSize: 146, color: LIMA}}>TUS FOTOS</div></Abs>
    <Abs x={540} y={680}><Cap n={1} texto={CODF[0]} size={78} /></Abs>
    <Abs x={540} y={1160}><Polaroid w={760} k={0.5} giro={-2} pie="MISMA CARA" antes={<Imagen id="a" q="mica" fondo="#8f8a72" mal oscuro={0.35} />} despues={<Imagen id="b" q="mica" fondo="#f2c9a0" luces />} /></Abs>
  </AbsoluteFill>
);
