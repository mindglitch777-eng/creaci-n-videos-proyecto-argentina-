import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, inOut, lerp, outExpo, type Sfx} from './base';
import {Abs, Contador, Sello, Tachar, Telefono, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {Confeti, ZVideo, rafaga, useZ, type Plano} from './zcomun';
import {CtaV, Papel, Ventana, ctaVSfx} from './vcomun';

// V4 "Mi Claude labura de madrugada". Molde: davidmadrazo.ia DfpHUNFiKke (2 M): pieza a oscuras con el celular a las
// 03:55 → aviso "turno de madrugada" → el sistema por dentro, pantalla por pantalla → "este video salió de ahí" → CTA.
// Números reales del usuario: 276 videos medidos, 125 revisados en 7 días, 2.798.400 vistas. El canal nunca se nombra.

const Pieza: React.FC<{t: number; aviso: number; children?: React.ReactNode}> = ({t, aviso, children}) => {
  const on = t >= aviso;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0c1524 0%,#111b2c 62%,#0a0f18 62%)'}} />
      {/* ventana con luna y luz que entra */}
      <div style={{position: 'absolute', left: 70, top: 480, width: 330, height: 400, background: '#1c3560', border: '18px solid #2a2320', boxSizing: 'border-box', overflow: 'hidden'}}>
        <svg width={294} height={364}><mask id="luna"><rect width={294} height={364} fill="#000" /><circle cx={150} cy={130} r={62} fill="#fff" /><circle cx={180} cy={112} r={56} fill="#000" /></mask><rect width={294} height={364} fill="#fff3cf" mask="url(#luna)" /><rect x={0} y={270} width={90} height={94} fill="#0f1d36" /><rect x={100} y={230} width={70} height={134} fill="#0f1d36" /><rect x={180} y={290} width={114} height={74} fill="#0f1d36" />{[[20, 290], [118, 254], [140, 290], [210, 310]].map(([x, y]) => <rect key={x} x={x} y={y} width={12} height={16} fill="#ffc83d" />)}</svg>
        <div style={{position: 'absolute', left: 138, top: 0, width: 18, height: 364, background: '#2a2320'}} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><polygon points="90,880 380,880 760,1420 300,1420" fill="#74acdf" opacity={0.09} /></svg>
      {/* escritorio */}
      <div style={{position: 'absolute', left: 0, top: 1190, width: 1080, height: 46, background: '#6b4526'}} />
      <div style={{position: 'absolute', left: 0, top: 1236, width: 1080, height: 700, background: 'linear-gradient(180deg,#3a2415,#170e08)'}} />
      {/* celular apoyado */}
      <div style={{position: 'absolute', left: 560, top: 560, transform: 'rotate(3deg)', filter: on ? 'drop-shadow(0 0 70px rgba(116,172,223,0.45))' : undefined}}>
        <Telefono w={300}>
          <div style={{position: 'absolute', inset: 0, background: on ? '#16294a' : '#080b12', textAlign: 'center'}}>
            <div style={{marginTop: 70, fontFamily: F.ui, fontWeight: 600, fontSize: 24, color: C.suave}}>martes</div>
            <div style={{fontFamily: F.pesada, fontSize: 80, color: C.tinta, letterSpacing: -3}}>03:55</div>
            <div style={{margin: '30px 14px', padding: '16px 14px', borderRadius: 20, background: '#f4efe6', color: '#1a1714', textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center', fontFamily: F.ui, transform: `scale(${pop(t, aviso, 0.3)})`}}>
              <Logo marca="claude" size={52} /><div style={{fontWeight: 850, fontSize: 24, lineHeight: 1.1}}>Claude<br /><span style={{fontWeight: 600, fontSize: 21}}>Empezó el turno</span></div>
            </div>
          </div>
        </Telefono>
      </div>
      {children}
    </>
  );
};

// Fila de video con barra de vistas
const Tira: React.FC<{w: number; k: number; col: string; sube?: boolean; tono: string}> = ({w, k, col, sube, tono}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 24, height: 130}}>
    <div style={{width: 84, height: 118, borderRadius: 14, background: tono, display: 'grid', placeItems: 'center'}}><div style={{borderLeft: '26px solid #fff', borderTop: '16px solid transparent', borderBottom: '16px solid transparent'}} /></div>
    <div style={{width: w * k, height: 56, borderRadius: 16, background: col}} />
    {sube && <span style={{fontFamily: F.pesada, fontSize: 60, color: C.verde}}>▲</span>}
  </div>
);
const TONOS = ['#7a3b2a', '#2a5a7a', '#6a5a1c', '#3a6a45', '#5a3a6a'];

export const V4: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const Rot: React.FC<{t: number; t0: number; n: number; texto: string; color: string}> = ({t, t0, n, texto, color}) => (
  <>
    <Abs x={540} y={170}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 80, color: C.suave, whiteSpace: 'nowrap'}}>robot {n} de 5</div></Abs>
    <Abs x={540} y={280}><Tipo t={t} t0={t0} texto={texto} size={118} color={color} /></Abs>
  </>
);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, W, fps} = z;
  const w = {
    madrugada: W('madrugada'), duermo: W('duermo.'), mira: W('mirá', 'gancho'),
    r1: W('Primero,'), busca: W('buscar'), explota: W('explotando'),
    r2: W('Otro', 'r2'), numeros: W('números'), decide: W('decide'), manana: W('mañana.'),
    r3: W('Un', 'r3'), fabrica: W('fabrica'), r4: W('Otro', 'r4'), revisa: W('revisa,'), rechaza: W('rechaza'), mal: W('mal.'),
    r5: W('Y', 'r5'), programa: W('programa'), sube: W('sube'),
    yo: W('¿Y', 'yo'), apruebo: W('Apruebo'), cel: W('celular.'),
    loco: W('Porque'), no: W('no', 'loco'), compu: W('computadora.'),
    prueba: W('Con'), casi: W('casi'), millones: W('millones'),
    meta: W('Y', 'meta'), este: W('este', 'meta'), claude: W('Claude.', 'meta'), cta: W('Comentá', 'cta'), dentro: W('dentro.'),
  };
  const en = (t0: number, d = 0.3) => pop(t, t0, d);
  const k = (a: number, d: number) => (t < a ? 0 : inOut(Math.min(1, (t - a) / d)));
  const camina = Math.min(1, t / Math.max(1, w.duermo));

  const planos: Plano[] = [
    {t0: 0, color: '#1c3560', punch: [[w.madrugada, 1.05, 700, 800], [w.mira, 1.55, 710, 900]], el: (
      <Pieza t={t} aviso={0.35}>
        <div style={{position: 'absolute', left: lerp(60, 250, camina), top: 890}}><Robot size={290} pose="trabaja" emocion="enfocado" /></div>
        <Abs x={540} y={260} style={{transform: `translate(-50%,-50%) scale(${1 + 0.16 * Math.exp(-t * 9)})`, textAlign: 'center', whiteSpace: 'nowrap', textShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
          <div style={{fontFamily: F.pesada, fontSize: 122, lineHeight: 1, letterSpacing: -4, color: C.tinta}}>MI CLAUDE</div>
          <div style={{fontFamily: F.pesada, fontSize: 142, lineHeight: 1, letterSpacing: -4, color: C.naranja}}>TRABAJA</div>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 112, lineHeight: 0.95, color: C.tinta}}>mientras duermo</div>
        </Abs>
      </Pieza>
    )},
    {t0: w.r1 - 0.05, color: '#ff4a3d', punch: [[w.explota, 1.1, 540, 900]], el: (() => {
      const sc = k(w.r1, w.explota - w.r1) * 620;
      return <>
        <Rot t={t} t0={w.r1} n={1} texto="BUSCA" color="#ff7a6d" />
        <Abs x={540} y={880}><Ventana titulo="YouTube · qué explota hoy" w={960} h={960} color="#ff7a6d">
          <div style={{position: 'absolute', left: 36, right: 36, top: 24 - (t < w.explota ? sc % 150 : 0)}}>
            {Array.from({length: 7}).map((_, i) => {
              const gana = t >= w.explota && i === 2;
              return <div key={i} style={{height: 150, opacity: t >= w.explota && !gana ? 0.25 : 1, transformOrigin: '0 50%', transform: gana ? `scale(${lerp(1, 1.06, en(w.explota))})` : undefined}}><Tira w={700} k={gana ? lerp(0.3, 0.86, Math.min(1, en(w.explota, 0.4))) : 0.12 + ((i * 37) % 23) / 100} col={gana ? C.rojo : '#5b5348'} sube={gana} tono={TONOS[i % 5]} /></div>;
            })}
          </div>
        </Ventana></Abs>
        <div style={{position: 'absolute', left: 740, top: 1130}}><Robot size={290} pose="senala" emocion={t >= w.explota ? 'sorpresa' : 'enfocado'} mirarX={-1} /></div>
      </>;
    })()},
    {t0: w.r2 - 0.05, color: '#74acdf', punch: [[w.numeros, 1.04], [w.decide, 1.05]], el: (() => {
      const H = [0.3, 0.52, 0.22, 0.95, 0.4, 0.7, 0.28];
      const el = t >= w.decide;
      return <>
        <Rot t={t} t0={w.r2} n={2} texto="DECIDE" color="#74acdf" />
        <Abs x={540} y={820}><Ventana titulo="Medición de mis videos" w={960} h={820} color="#74acdf">
          <div style={{position: 'absolute', left: 40, top: 20, display: 'flex', alignItems: 'baseline', gap: 20}}><Contador t={t} t0={w.numeros - 0.4} t1={w.numeros + 0.5} b={276} size={120} color={C.tinta} /><span style={{fontFamily: F.ui, fontWeight: 750, fontSize: 46, color: C.suave}}>videos medidos</span></div>
          {H.map((h, i) => { const a = outExpo(Math.min(1, Math.max(0, (t - w.r2 - 0.2 - i * 0.06) / 0.4))); return <div key={i} style={{position: 'absolute', left: 50 + i * 126, bottom: 36, width: 98, height: 500 * h * a, borderRadius: 16, background: el && i === 3 ? C.verde : '#3f6486'}} />; })}
        </Ventana></Abs>
        <Abs x={540} y={1360} style={{transform: `translate(-50%,-50%) scale(${en(w.decide)})`}}><Papel w={800} style={{padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 24, fontFamily: F.pesada, fontSize: 50, whiteSpace: 'nowrap'}}><span style={{color: '#1d8a4d'}}>✓</span>Mañana: más de estos</Papel></Abs>
      </>;
    })()},
    {t0: w.r3 - 0.05, color: '#ffc83d', punch: [[w.fabrica, 1.08, 540, 950]], el: (
      <>
        <Rot t={t} t0={w.r3} n={3} texto="FABRICA" color="#ffc83d" />
        <div style={{position: 'absolute', left: 320, top: 440}}><Robot size={440} pose="trabaja" emocion="enfocado" /></div>
        <div style={{position: 'absolute', left: -40, top: 1210, width: 1160, height: 60, borderRadius: 30, background: '#3a342e', border: '6px solid #57503f'}} />
        {Array.from({length: 7}).map((_, i) => { const x = ((t * 640 + i * 240) % 1680) - 300, listo = x > 420; return <div key={i} style={{position: 'absolute', left: x, top: 930, width: 170, height: 270, borderRadius: 24, background: listo ? TONOS[i % 5] : 'transparent', border: listo ? '6px solid #f4efe6' : '6px dashed rgba(244,239,230,0.5)', boxSizing: 'border-box', display: 'grid', placeItems: 'center'}}>{listo && <div style={{borderLeft: '56px solid #fff', borderTop: '34px solid transparent', borderBottom: '34px solid transparent', marginLeft: 12}} />}</div>; })}
      </>
    )},
    {t0: w.r4 - 0.05, color: '#ff7a3d', punch: [[w.rechaza, 1.1, 540, 900]], el: (() => {
      const cae = t < w.rechaza ? 0 : Math.min(1, (t - w.rechaza) / 0.55);
      return <>
        <Rot t={t} t0={w.r4} n={4} texto="REVISA" color="#ff7a3d" />
        {[0, 1, 2].map((i) => {
          const mal = i === 1, rev = t >= w.revisa - 0.2 + i * 0.16;
          return <div key={i} style={{position: 'absolute', left: 60 + i * 330, top: 560, width: 300, height: 520, borderRadius: 36, background: TONOS[i], border: `10px solid ${!rev ? '#57503f' : mal ? C.rojo : C.verde}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', transform: mal ? `translateY(${cae * cae * 900}px) rotate(${cae * 50}deg)` : undefined, zIndex: mal ? 3 : 0, opacity: mal ? 1 - cae ** 4 : 1}}>
            <span style={{fontFamily: F.pesada, fontSize: 200, color: mal ? C.rojo : '#fff', transform: `scale(${en(w.revisa - 0.2 + i * 0.16)})`}}>{mal ? '✗' : '✓'}</span>
          </div>;
        })}
        <Abs x={540} y={820}><Sello t={t} t0={w.rechaza + 0.12} texto="RECHAZADO" color={C.rojo} size={102} giro={-9} /></Abs>
        <Abs x={540} y={1330} style={{transform: `translate(-50%,-50%) scale(${en(w.mal - 0.35)})`, whiteSpace: 'nowrap', fontFamily: F.pesada, fontSize: 58, color: C.tinta}}>125 revisados <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 74, color: C.naranja}}>en 7 días</span></Abs>
      </>;
    })()},
    {t0: w.r5 - 0.05, color: '#3ddc84', punch: [[w.sube, 1.08, 540, 900]], el: (
      <>
        <Rot t={t} t0={w.r5} n={5} texto="PUBLICA" color={C.verde} />
        <Abs x={540} y={860}><Ventana titulo="Agenda" w={960} h={880} color={C.verde}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 22, padding: 34}}>
            {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM', 'LUN'].map((d, i) => { const a = w.programa - 0.2 + i * 0.1; return <div key={i} style={{height: 350, borderRadius: 24, background: '#26211d', textAlign: 'center', paddingTop: 18, boxSizing: 'border-box', fontFamily: F.pesada, fontSize: 42, color: C.suave}}>{d}<div style={{margin: '18px auto 0', width: 144, height: 226, borderRadius: 20, background: TONOS[i % 5], display: 'grid', placeItems: 'center', transform: `scale(${en(a, 0.25)})`}}><span style={{fontSize: 80, color: '#fff'}}>{t >= w.sube ? '▲' : ''}</span></div></div>; })}
          </div>
        </Ventana></Abs>
        <Abs x={540} y={1390} style={{display: 'flex', alignItems: 'center', gap: 24, transform: `translate(-50%,-50%) scale(${en(w.sube)})`}}><Logo marca="youtube" size={110} /><span style={{fontFamily: F.pesada, fontSize: 84, color: C.tinta}}>SUBIDO</span></Abs>
      </>
    )},
    {t0: w.yo - 0.05, color: '#74acdf', punch: [[w.apruebo, 1.04]], el: (() => {
      const ok = t >= w.cel - 0.25;
      return <>
        <Abs x={540} y={210}><Tipo t={t} t0={w.yo} texto="¿Y YO?" size={190} color="#74acdf" /></Abs>
        <Abs x={540} y={900}><Telefono w={510}>
          <div style={{position: 'absolute', inset: 0, background: '#f4efe6', padding: 34, boxSizing: 'border-box', fontFamily: F.pesada, color: '#1a1714'}}>
            <div style={{fontSize: 50, marginTop: 34, lineHeight: 1.05}}>Video nuevo listo</div>
            <div style={{margin: '30px auto', width: 300, height: 440, borderRadius: 30, background: TONOS[1], display: 'grid', placeItems: 'center'}}><div style={{borderLeft: '90px solid #fff', borderTop: '56px solid transparent', borderBottom: '56px solid transparent', marginLeft: 20}} /></div>
            <div style={{borderRadius: 30, background: ok ? '#1d8a4d' : C.naranja, color: '#fff', fontSize: 52, textAlign: 'center', padding: '32px 0', transform: `scale(${ok ? en(w.cel - 0.25) : 1 + 0.03 * Math.sin(t * 14)})`}}>{ok ? 'APROBADO ✓' : 'APROBAR'}</div>
          </div>
        </Telefono></Abs>
      </>;
    })()},
    {t0: w.loco - 0.05, color: '#ff4a3d', punch: [[w.no, 1.05], [w.compu, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={220}><Tipo t={t} t0={w.loco} texto="lo más loco" size={150} serif /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.no} texto="NO TENGO PC" size={118} color="#ff7a6d" /></Abs>
        <Abs x={540} y={900}><div style={{position: 'relative', width: 820, height: 620}}>
          <div style={{position: 'absolute', left: 90, top: 0, width: 640, height: 430, borderRadius: 30, background: '#0e1a28', border: '20px solid #8d8578', boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 0, top: 430, width: 820, height: 70, borderRadius: '0 0 50px 50px', background: '#b9b1a4'}} />
          <Tachar t={t} t0={w.compu} w={820} h={520} />
        </div></Abs>
      </>
    )},
    {t0: w.prueba - 0.05, color: '#3ddc84', punch: [[w.millones, 1.06, 540, 700]], el: (
      <>
        <Abs x={540} y={210}><Contador t={t} t0={w.casi - 0.1} t1={w.millones + 0.5} b={2798400} size={158} color={C.verde} /></Abs>
        <Abs x={540} y={340}><div style={{fontFamily: F.pesada, fontSize: 84, color: C.tinta}}>VISTAS</div></Abs>
        <Abs x={540} y={960} style={{transform: `translate(-50%,-50%) rotate(-3deg) scale(${en(w.prueba)})`}}><Telefono w={470} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
        <Confeti t={t} t0={w.millones} n={26} />
      </>
    )},
    {t0: w.meta - 0.05, color: '#ff7a3d', punch: [[w.claude, 1.08]], el: (() => {
      const q = Math.min(1, en(w.este, 0.4));
      return <>
        <Abs x={540} y={210}><Tipo t={t} t0={w.meta} texto="ESTE VIDEO" size={140} /></Abs>
        <Abs x={540} y={360}><Tipo t={t} t0={w.claude - 0.25} texto="también lo hizo Claude" size={104} serif color={C.naranja} /></Abs>
        {/* el propio video, achicado adentro de la ventana donde se arma */}
        <Abs x={540} y={960}><Ventana titulo="Este video · armado" w={960} h={980}>
          <div style={{position: 'absolute', left: 285, top: 24, width: 390, height: 693, borderRadius: 26, overflow: 'hidden', transform: `scale(${lerp(1.5, 1, q)})`}}><div style={{width: 1080, height: 1920, position: 'relative', transform: 'scale(0.3611)', transformOrigin: '0 0'}}><Pieza t={9} aviso={0}><div style={{position: 'absolute', left: 250, top: 890}}><Robot size={290} pose="trabaja" /></div><Abs x={540} y={260} style={{fontFamily: F.pesada, fontSize: 130, color: C.tinta, textAlign: 'center', lineHeight: 1, whiteSpace: 'nowrap'}}>MI CLAUDE<br /><span style={{color: C.naranja}}>TRABAJA</span></Abs></Pieza></div></div>
          {['#74acdf', '#ff7a3d', '#3ddc84'].map((c, j) => <div key={c} style={{position: 'absolute', left: 30, top: 746 + j * 48, height: 36, width: 900, display: 'flex', gap: 8}}>{[0.2, 0.32, 0.16, 0.3].map((a, i) => <div key={i} style={{width: 890 * ((a + j * 0.03 * (i % 2 ? 1 : -1))), background: c, borderRadius: 8, opacity: 0.85}} />)}</div>)}
          <div style={{position: 'absolute', left: 30 + 900 * k(w.meta, w.cta - w.meta), top: 734, width: 8, height: 152, background: '#fff'}} />
        </Ventana></Abs>
      </>;
    })()},
    {t0: w.cta - 0.1, color: '#ff7a3d', el: (
      <CtaV z={z} palabra="ROBOTS" regalo="TE LO MUESTRO POR DENTRO" tRegalo={w.dentro - 0.5}>
        <div style={{display: 'flex', gap: 0}}>{['BUSCA', 'DECIDE', 'FABRICA', 'REVISA', 'PUBLICA'].map((n, i) => <div key={n} style={{width: 200, textAlign: 'center', transform: `scale(${en(w.dentro - 0.5 + i * 0.07)})`}}><Robot size={190} pose="festeja" emocion="feliz" desfase={i * 7} /><div style={{fontFamily: F.pesada, fontSize: 34, color: C.tinta, marginTop: 10}}>{n}</div></div>)}</div>
      </CtaV>
    )},
  ];
  const golpes = [w.madrugada, w.explota, w.decide, w.rechaza + 0.12, w.sube, w.cel - 0.25, w.compu, w.millones, w.claude];
  const sfx: Sfx[] = [
    {f: 0.35 * fps, s: 'ding', v: 0.5}, ...rafaga(0.6, 14, 0.09, 'tecla', 0.2), ...rafaga(w.r1, 12, 0.1, 'tic', 0.2),
    ...rafaga(w.numeros - 0.4, 10, 0.08, 'tic', 0.28), {f: w.decide * fps, s: 'ding', v: 0.4}, ...rafaga(w.r3 + 0.1, 5, 0.25, 'pop', 0.35),
    ...rafaga(w.revisa - 0.2, 3, 0.16, 'pop', 0.45), ...rafaga(w.programa - 0.2, 8, 0.1, 'pop', 0.3), {f: (w.cel - 0.25) * fps, s: 'ding', v: 0.5},
    ...rafaga(w.casi, 12, 0.07, 'tic', 0.25), ...ctaVSfx(z, 'ROBOTS', w.dentro - 0.5),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['Claude', 'madrugada', 'duermo', 'explotando', 'números', 'decide', 'fabrica', 'rechaza', 'sube', 'Apruebo', 'celular', 'computadora', 'millones', 'ROBOTS']} />;
};

export const V4Portada: React.FC = () => (
  <AbsoluteFill style={{background: '#0b0a09'}}>
    <Pieza t={9} aviso={0}><div style={{position: 'absolute', left: 230, top: 890}}><Robot size={310} pose="trabaja" emocion="enfocado" /></div></Pieza>
    <Abs x={540} y={350} style={{textAlign: 'center', whiteSpace: 'nowrap', textShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
      <div style={{fontFamily: F.pesada, fontSize: 118, lineHeight: 1, letterSpacing: -4, color: C.tinta}}>MI CLAUDE</div>
      <div style={{fontFamily: F.pesada, fontSize: 142, lineHeight: 1, letterSpacing: -4, color: C.naranja}}>TRABAJA</div>
    </Abs>
    <Abs x={540} y={1370} style={{whiteSpace: 'nowrap', fontFamily: F.serif, fontStyle: 'italic', fontSize: 150, color: '#ffc83d', textShadow: '0 8px 0 rgba(0,0,0,0.6)'}}>mientras duermo</Abs>
  </AbsoluteFill>
);
