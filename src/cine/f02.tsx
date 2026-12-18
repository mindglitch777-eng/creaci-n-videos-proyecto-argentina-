import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Grano, PistaSfx, Subs, lerp, t01, temblor, type Sfx} from './base';
import {Abs, Comentario, Contador, Kit, Mini, Mundo, Puesto, Sello, Tachar, Tarjeta, Telefono, Tendencia, Tipo, Zona, buscador, camara, pop, type Llave, type PropsTL} from './kit2';
import {Logo} from '../fx/Logo';

// f02 "Mientras dormías": la noche en que Claude analiza 276 videos. Mundo = el organigrama de la fábrica de
// noche; la cámara salta de puesto en puesto. Pruebas reales tapadas (canal B) en public/pruebas.

const Z = {noche: [0, 0], real: [1400, 0], org: [0, 2300], insp: [1400, 2300], chat: [2800, 2300], puesto: [2800, 0], cta: [4200, 0]} as const;
const P = (z: keyof typeof Z, x: number, y: number) => [Z[z][0] + x, Z[z][1] + y] as const;
// captura canal B (resumen) en un teléfono de 520 a la izquierda; canal A a la derecha
const TEL_W = 470, ESC = (TEL_W * 0.93) / 1080, TB = {cx: 330, cy: 860};
const captB = (x: number, y: number) => P('real', TB.cx - TEL_W / 2 + TEL_W * 0.035 + x * ESC, TB.cy - (TEL_W * 2.18) / 2 + TEL_W * 0.035 + y * ESC);
const NODOS = [{x: 200, rot: 'DETECTOR'}, {x: 540, rot: 'MEDIDOR'}, {x: 880, rot: 'CEREBRO'}];

export const F02: React.FC<PropsTL> = ({timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  const W = buscador(timeline);
  const w = {
    claude: W('Claude', 'gancho'), n276: W('276'), decidio: W('decidió'), manana: W('mañana'),
    no: W('No', 'real'), truco: W('truco'), canal: W('canal'), numeros: W('números'), reales: W('reales'),
    tiene: W('Tiene'), robot: W('robot', 'puestos'), explota: W('explotando'), otro: W('otro', 'puestos'), funciono: W('funcionó'), cerebro: W('cerebro'), grilla: W('grilla'), semana: W('semana'),
    hay: W('Hay'), n125: W('125'), dias: W('días'), si: W('Si'), noesta: W('no', 'inspector', 0), sale: W('sale'),
    y: W('Y', 'vos'), claude2: W('Claude', 'vos'), dame: W('dame'),
    la: W('La', 'puesto'), herr: W('herramienta'), es: W('Es', 'puesto', 1), puesto: W('puesto', 'puesto'), trabajo: W('trabajo'),
    comu: W('comunidad', 'cta'), plano: W('plano'), kit: W('Kit', 'cta'), comenta: W('Comentá', 'cta'), robots: W('ROBOTS', 'cta'), gratis: W('Gratis', 'cta'),
    fin: timeline.tramos[timeline.tramos.length - 1].finMs / 1000,
  };
  const enviar = w.robots + 0.65;

  const K: Llave[] = [
    [0, ...P('noche', 540, 340), 1.35], [w.claude, ...P('noche', 540, 640), 1.2, -2], [w.n276, ...P('noche', 540, 960), 1.0], [w.decidio, ...P('noche', 540, 1240), 1.25, 2],
    [w.no, ...P('real', 540, 260), 1.3], [w.canal, ...P('real', 540, 860), 0.85], [w.numeros, ...captB(180, 534), 2.3, -2], [w.reales + 0.3, ...P('real', 760, 860), 0.95],
    [w.tiene, ...P('org', 540, 640), 0.85], [w.robot, ...P('org', NODOS[0].x, 820), 1.5], [w.explota, ...P('org', NODOS[0].x, 1160), 2.0, -2],
    [w.otro, ...P('org', NODOS[1].x, 820), 1.5], [w.funciono, ...P('org', NODOS[1].x, 1160), 2.0, 2], [w.cerebro, ...P('org', NODOS[2].x, 820), 1.5], [w.grilla, ...P('org', NODOS[2].x, 1160), 2.0, -2], [w.semana, ...P('org', 540, 800), 0.82],
    [w.hay, ...P('insp', 540, 330), 1.3], [w.n125, ...P('insp', 540, 700), 1.3, 2], [w.dias, ...P('insp', 540, 820), 0.9], [w.si, ...P('insp', 540, 1150), 1.35], [w.sale, ...P('insp', 540, 1260), 1.05, 3],
    [w.y, ...P('chat', 540, 860), 0.95], [w.claude2, ...P('chat', 540, 1180), 1.25], [w.dame, ...P('chat', 540, 1200), 1.55, -1],
    [w.la, ...P('puesto', 540, 420), 1.2], [w.herr, ...P('puesto', 540, 420), 1.45, 2], [w.es, ...P('puesto', 540, 950), 1.0], [w.trabajo, ...P('puesto', 540, 950), 1.18, -2],
    [w.comu, ...P('cta', 540, 760), 0.95], [w.plano, ...P('cta', 540, 760), 1.15, 2], [w.kit - 0.1, ...P('cta', 540, 880), 1.0], [w.comenta, ...P('cta', 540, 1100), 1.25, -2], [w.gratis, ...P('cta', 540, 860), 0.88],
  ];
  const cam = camara(t, K);
  const golpes = [w.n276, w.truco, w.manana, w.semana, w.n125, w.noesta, w.sale, w.herr, w.trabajo, w.kit, w.gratis].map((x) => Math.round(x * fps));
  const sh = temblor(f, golpes, 20);

  const sfx: Sfx[] = useMemo(() => {
    const L: Sfx[] = [];
    K.slice(1).forEach((k) => L.push({f: k[0] * fps - 3, s: 'whoosh', v: 0.32}));
    golpes.forEach((g) => L.push({f: g, s: 'golpe', v: 0.55}));
    L.push({f: 0, s: 'sub', v: 0.7}, {f: w.claude * fps, s: 'ding', v: 0.4});
    for (let i = 0; i < 14; i++) L.push({f: (w.n276 + i * 0.06) * fps, s: 'tic', v: 0.28});
    L.push({f: w.canal * fps, s: 'pop', v: 0.4}, {f: w.numeros * fps, s: 'pop', v: 0.4});
    [w.robot, w.otro, w.cerebro].forEach((x) => L.push({f: x * fps, s: 'pop', v: 0.5}));
    for (let i = 0; i < 7; i++) L.push({f: (w.grilla + i * 0.07) * fps, s: 'tic', v: 0.3});
    for (let i = 0; i < 10; i++) L.push({f: (w.n125 + i * 0.07) * fps, s: 'tic', v: 0.28});
    for (let i = 0; i < 22; i++) L.push({f: (w.dame + i * 0.045) * fps, s: 'tecla', v: 0.3});
    L.push({f: w.es * fps, s: 'whoosh', v: 0.4}, {f: w.puesto * fps, s: 'pop', v: 0.45});
    L.push({f: (w.comu - 1) * fps, s: 'riser', v: 0.35}, {f: w.plano * fps, s: 'flash', v: 0.3});
    for (let i = 0; i < 6; i++) L.push({f: (w.robots + i * 0.08) * fps, s: 'tecla', v: 0.4});
    L.push({f: enviar * fps, s: 'pop', v: 0.5}, {f: w.gratis * fps, s: 'sub', v: 0.6});
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeline]);

  const reloj = `03:${String(12 + Math.floor(t * 6) % 48).padStart(2, '0')}`;
  const dame = 'dame ideas para videos';
  const nDame = Math.max(0, Math.min(dame.length, Math.floor((t - w.dame) / 0.045)));
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mundo cam={cam} sh={sh}>
        {/* 1 MIENTRAS DORMÍAS: 276 videos analizados, mañana decidido */}
        <Zona x={Z.noche[0]} y={Z.noche[1]} t={t} desde={0} hasta={w.no}>
          <Abs x={540} y={300} style={{textAlign: 'center'}}>
            <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 230, color: C.tinta, lineHeight: 1}}>{reloj}</div>
            <div style={{fontFamily: F.pesada, fontSize: 46, color: C.suave, letterSpacing: 6}}>AM · VOS DORMÍS</div>
          </Abs>
          <Abs x={540} y={640} style={{display: 'flex', alignItems: 'center', gap: 30}}>
            <div style={{transform: `scale(${pop(t, w.claude - 0.1)})`}}><Logo marca="claude" size={150} /></div>
            <div style={{fontFamily: F.pesada, fontSize: 60, color: t >= w.claude ? C.naranja : 'transparent', whiteSpace: 'nowrap'}}>TRABAJANDO</div>
          </Abs>
          <Abs x={540} y={960} w={920} h={260} style={{display: 'flex', flexWrap: 'wrap', gap: 6, alignContent: 'flex-start'}}>
            {Array.from({length: 276}).map((_, i) => <div key={i} style={{width: 27, height: 14, borderRadius: 3, background: t >= w.n276 + i * 0.0033 ? (i % 23 === 7 ? C.naranja : 'rgba(244,239,230,0.55)') : 'rgba(244,239,230,0.08)'}} />)}
          </Abs>
          <Abs x={540} y={1110} style={{display: 'flex', alignItems: 'baseline', gap: 18, opacity: t >= w.n276 ? 1 : 0}}>
            <Contador t={t} t0={w.n276} t1={w.n276 + 0.9} b={276} size={110} color={C.naranja} />
            <span style={{fontFamily: F.pesada, fontSize: 44, color: C.tinta}}>VIDEOS ANALIZADOS</span>
          </Abs>
          <Abs x={540} y={1290} style={{opacity: t01(f, w.decidio * fps - 3, w.decidio * fps + 4)}}>
            <Tarjeta w={760} h={190} style={{display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px'}}>
              <Mini w={90} tono={4} />
              <div style={{flex: 1}}>
                <div style={{fontFamily: F.pesada, fontSize: 50, color: C.tinta}}>MAÑANA · 12:30</div>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, color: C.suave}}>video elegido por la grilla</div>
              </div>
              <div style={{fontSize: 70, color: C.verde, transform: `scale(${pop(t, w.manana, 0.2)})`}}>✓</div>
            </Tarjeta>
          </Abs>
        </Zona>

        {/* 2 NO ES UN TRUCO: mi canal, números reales */}
        <Zona x={Z.real[0]} y={Z.real[1]} t={t} desde={w.no} hasta={w.tiene}>
          <Abs x={540} y={240} style={{position: 'absolute'}}>
            <div style={{position: 'relative', padding: '10px 40px'}}>
              <Tipo t={t} t0={w.no - 0.05} texto="TRUCO" size={170} />
              <div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.truco} w={560} h={190} /></div>
            </div>
          </Abs>
          <Abs x={TB.cx} y={TB.cy} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.canal - 0.1, 0.3)}) rotate(-3deg)`}}><Telefono w={TEL_W} src="pruebas/canal-b-resumen.jpg" /></Abs>
          <Abs x={790} y={900} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.canal + 0.15, 0.3)}) rotate(4deg)`}}><Telefono w={400} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
          <Abs x={captB(180, 534)[0] - Z.real[0]} y={captB(180, 534)[1] - Z.real[1]} w={150} h={52} style={{border: `4px solid ${C.naranja}`, borderRadius: 12, opacity: t >= w.numeros ? 1 : 0, transform: 'translate(-50%,-50%) rotate(-3deg)'}} />
          <Abs x={760} y={420}><Sello t={t} t0={w.reales} texto="REALES" color={C.verde} size={84} giro={6} /></Abs>
        </Zona>

        {/* 3 EL ORGANIGRAMA: detector, medidor, cerebro */}
        <Zona x={Z.org[0]} y={Z.org[1]} t={t} desde={w.tiene} hasta={w.hay}>
          <Abs x={540} y={240} style={{display: 'flex', alignItems: 'center', gap: 22}}><Logo marca="claude" size={110} /><span style={{fontFamily: F.pesada, fontSize: 56, color: C.tinta}}>TU EQUIPO</span></Abs>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1000}>
            {NODOS.map((n, i) => { const k = t01(f, ([w.robot, w.otro, w.cerebro][i] - 0.2) * fps, [w.robot, w.otro, w.cerebro][i] * fps + 4); return <path key={i} d={`M540 310 L540 420 L${n.x} 420 L${n.x} 540`} fill="none" stroke={C.naranja} strokeWidth={6} strokeDasharray={900} strokeDashoffset={900 * (1 - k)} />; })}
          </svg>
          {NODOS.map((n, i) => {
            const t0 = [w.robot, w.otro, w.cerebro][i];
            return (
              <React.Fragment key={i}>
                <Abs x={n.x} y={700}><Puesto t={t} t0={t0} rotulo={n.rot} size={190} /></Abs>
                <Abs x={n.x} y={1160} style={{opacity: t >= t0 ? 1 : 0.2}}>
                  <Tarjeta w={310} h={260} style={{padding: 24}}>
                    {i === 0 && <><div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 24, color: C.naranja}}>EXPLOTANDO ↑</div><div style={{marginTop: 18}}><Tendencia t={t} t0={t0 + 0.3} w={262} h={150} /></div></>}
                    {i === 1 && <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 200}}>{[0.35, 0.55, 0.3, 0.92, 0.5].map((v, j) => <div key={j} style={{flex: 1, borderRadius: 8, background: j === 3 ? C.verde : 'rgba(244,239,230,0.35)', height: `${v * 100 * t01(f, (t0 + 0.2 + j * 0.08) * fps, (t0 + 0.5 + j * 0.08) * fps)}%`}} />)}</div>}
                    {i === 2 && <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 7}}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, j) => <div key={'d' + j} style={{fontFamily: F.pesada, fontSize: 22, color: C.suave, textAlign: 'center'}}>{d}</div>)}{Array.from({length: 21}).map((_, j) => <div key={j} style={{height: 46, borderRadius: 7, background: t >= w.grilla + (j % 7) * 0.07 + Math.floor(j / 7) * 0.03 ? (j % 3 === 0 ? C.naranja : 'rgba(244,239,230,0.45)') : 'rgba(244,239,230,0.08)'}} />)}</div>}
                  </Tarjeta>
                </Abs>
              </React.Fragment>
            );
          })}
          <Abs x={540} y={1420}><Tipo t={t} t0={w.semana} texto="LA SEMANA, LISTA" size={70} color={C.naranja} /></Abs>
        </Zona>

        {/* 4 EL INSPECTOR: 125 videos en 7 días; el malo no sale */}
        <Zona x={Z.insp[0]} y={Z.insp[1]} t={t} desde={w.hay} hasta={w.y}>
          <Abs x={540} y={330}><Puesto t={t} t0={w.hay} rotulo="INSPECTOR" size={180} /></Abs>
          <Abs x={540} y={690} style={{display: 'flex', alignItems: 'baseline', gap: 20, opacity: t >= w.n125 - 0.05 ? 1 : 0}}>
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 210, color: C.naranja, lineHeight: 1}}><Contador t={t} t0={w.n125} t1={w.n125 + 0.7} b={125} size={210} color={C.naranja} /></span>
            <span style={{fontFamily: F.pesada, fontSize: 50, color: C.tinta, lineHeight: 1.1}}>VIDEOS<br />EN 7 DÍAS</span>
          </Abs>
          {/* escáner con videos pasando */}
          <Abs x={540} y={1150} w={300} h={420} style={{border: `5px solid ${C.naranja}`, borderRadius: 28}} />
          {Array.from({length: 9}).map((_, i) => {
            const malo = i === 4;
            const x = -380 + i * 230 + (t - w.hay) * 200;
            const cae = malo && t > w.sale ? (t - w.sale) : 0;
            return (
              <Abs key={i} x={malo && t > w.noesta ? 540 : x} y={1150 + cae * cae * 1400} style={{transform: `translate(-50%,-50%) rotate(${cae * 70}deg)`, opacity: 1 - cae * 0.8}}>
                <div style={{position: 'relative'}}>
                  <Mini w={200} tono={i} />
                  {!malo && t > w.hay + 0.4 && Math.abs(x - 540) < 120 && <div style={{position: 'absolute', right: -14, top: -14, width: 56, height: 56, borderRadius: 28, background: C.verde, display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 34, color: '#08130c'}}>✓</div>}
                  {malo && <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)'}}><Sello t={t} t0={w.noesta} texto="NO SALE" size={58} /></div>}
                </div>
              </Abs>
            );
          })}
        </Zona>

        {/* 5 Y VOS: "dame ideas para videos" */}
        <Zona x={Z.chat[0]} y={Z.chat[1]} t={t} desde={w.y} hasta={w.la}>
          <Abs x={540} y={900}>
            <Tarjeta w={880} h={1060} style={{background: '#f4efe6', padding: 40}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Logo marca="claude" size={70} /><span style={{fontFamily: F.ui, fontWeight: 800, fontSize: 42, color: '#1a1714'}}>Claude</span></div>
              <div style={{marginTop: 160, fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: '#8a8178', textAlign: 'center'}}>¿En qué te ayudo hoy?</div>
              <div style={{position: 'absolute', left: 40, right: 40, bottom: 160, borderRadius: 30, border: '3px solid #d8cfc2', background: '#fff', padding: '30px 34px', fontFamily: F.ui, fontWeight: 600, fontSize: 48, color: '#1a1714', minHeight: 120, boxSizing: 'border-box'}}>
                {dame.slice(0, nDame)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: C.naranja}}>|</span>
              </div>
            </Tarjeta>
          </Abs>
          <Abs x={540} y={250}><div style={{fontFamily: F.pesada, fontSize: 64, color: C.suave, opacity: t01(f, w.y * fps, w.y * fps + 6)}}>Y VOS…</div></Abs>
        </Zona>

        {/* 6 NO ES LA HERRAMIENTA: es un puesto de trabajo */}
        <Zona x={Z.puesto[0]} y={Z.puesto[1]} t={t} desde={w.la} hasta={w.comu}>
          <Abs x={540} y={420} style={{position: 'absolute'}}>
            <div style={{position: 'relative', padding: '10px 30px'}}>
              <Tipo t={t} t0={w.la} texto="HERRAMIENTA" size={120} />
              <div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.herr + 0.15} w={830} h={150} /></div>
            </div>
          </Abs>
          <Abs x={540} y={980} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.es, 0.32)}) rotate(${lerp(-12, -3, t01(f, w.es * fps, w.es * fps + 10))}deg)`}}>
            <Tarjeta w={640} h={820} style={{padding: 50, border: `2px solid ${C.naranja}`}}>
              <div style={{width: 130, height: 24, borderRadius: 12, background: C.superficie2, margin: '0 auto 40px'}} />
              <div style={{display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={220} /></div>
              <div style={{marginTop: 40, fontFamily: F.pesada, fontSize: 58, color: C.tinta, textAlign: 'center'}}>CLAUDE</div>
              <div style={{marginTop: 30, fontFamily: F.ui, fontWeight: 700, fontSize: 38, color: C.suave, textAlign: 'center', lineHeight: 1.5}}>PUESTO: <span style={{color: C.naranja}}>EDITOR DE VIDEOS</span><br />TURNO: <span style={{color: C.naranja}}>NOCHE</span></div>
            </Tarjeta>
          </Abs>
          <Abs x={540} y={1250}><Sello t={t} t0={w.trabajo} texto="CONTRATADO" color={C.verde} size={80} giro={-7} /></Abs>
        </Zona>

        {/* 7 CTA: plano completo + Kit + comentá ROBOTS */}
        <Zona x={Z.cta[0]} y={Z.cta[1]} t={t} desde={w.comu} hasta={w.fin + 2}>
          {t < w.kit + 0.05 && (
            <Abs x={540} y={760}>
              <div style={{width: 900, height: 1000, borderRadius: 34, background: '#10233a', backgroundImage: 'linear-gradient(rgba(150,200,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(150,200,255,0.12) 2px, transparent 2px)', backgroundSize: '50px 50px', position: 'relative', overflow: 'hidden', border: '2px solid rgba(150,200,255,0.4)'}}>
                <div style={{position: 'absolute', top: 50, width: '100%', textAlign: 'center', fontFamily: F.pesada, fontSize: 62, color: '#cfe6ff', opacity: t >= w.plano ? 1 : 0}}>PLANO COMPLETO</div>
                <svg width={900} height={1000} style={{position: 'absolute', inset: 0}}>
                  {[['M450 260 L450 380 L170 380 L170 480', 0], ['M450 380 L450 480', 1], ['M450 380 L730 380 L730 480', 2], ['M170 620 L170 720 L450 720 L450 800', 3], ['M730 620 L730 720 L450 720', 4]].map(([d, i]) => { const k = t01(f, (w.plano + (i as number) * 0.12) * fps, (w.plano + (i as number) * 0.12) * fps + 9); return <path key={i as number} d={d as string} fill="none" stroke="#cfe6ff" strokeWidth={6} strokeDasharray={700} strokeDashoffset={700 * (1 - k)} />; })}
                  {[[450, 200, 'CLAUDE'], [170, 550, 'DETECTOR'], [450, 550, 'MEDIDOR'], [730, 550, 'CEREBRO'], [450, 860, 'INSPECTOR']].map(([x, y, l], i) => <g key={i} opacity={t01(f, (w.plano - 0.2 + i * 0.1) * fps, (w.plano + i * 0.1) * fps)}><rect x={(x as number) - 120} y={(y as number) - 55} width={240} height={110} rx={20} fill="none" stroke="#cfe6ff" strokeWidth={5} /><text x={x as number} y={(y as number) + 14} textAnchor="middle" fontFamily="Archivo Black" fontSize={34} fill="#cfe6ff">{l as string}</text></g>)}
                </svg>
              </div>
            </Abs>
          )}
          {t < w.comu + 0.6 && <Abs x={540} y={300}><Tipo t={t} t0={w.comu} texto="COMUNIDAD" size={150} color={C.naranja} /></Abs>}
          {t >= w.kit - 0.05 && t < w.comenta + 0.1 && <Abs x={540} y={lerp(-300, 880, t01(f, (w.kit - 0.05) * fps, w.kit * fps + 3))}><Kit t={t} t0={w.kit} w={780} /></Abs>}
          {t >= w.comenta - 0.1 && (
            <>
              <Abs x={540} y={850}><div style={{fontFamily: F.pesada, fontSize: 64, color: C.suave, opacity: t01(f, w.comenta * fps - 3, w.comenta * fps + 4)}}>COMENTÁ</div></Abs>
              <Abs x={540} y={560}><Tipo t={t} t0={w.robots} texto="ROBOTS" size={190} color={C.naranja} /></Abs>
              <Abs x={540} y={1180}><Comentario t={t} t0={w.robots} palabra="ROBOTS" enviar={enviar} /></Abs>
              <Abs x={540} y={990}><Sello t={t} t0={w.gratis} texto="GRATIS" color={C.verde} size={100} giro={-6} /></Abs>
            </>
          )}
        </Zona>
      </Mundo>
      <Subs palabras={timeline.palabras} resaltar={['Claude', 'Claude:', '276', 'reales', 'robot', 'cerebro', 'inspector', '125', 'puesto', 'Kit', 'ROBOTS', 'Gratis', 'dormías']} top={1420} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile(timeline.audio)} />
    </AbsoluteFill>
  );
};
