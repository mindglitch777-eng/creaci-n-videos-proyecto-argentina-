import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Grano, PistaSfx, Subs, lerp, t01, temblor, type Sfx} from './base';
import {Abs, Comentario, Contador, Kit, Mini, Mundo, Puesto, Sello, Tachar, Tarjeta, Telefono, Tendencia, Tipo, Zona, buscador, camara, pop, type Llave, type PropsTL} from './kit2';
import {Logo} from '../fx/Logo';

// f01 "La fábrica": 2,8 M de vistas sin grabar un video. Mundo = un piso de fábrica enorme; la cámara salta de
// puesto en puesto en cada golpe (estilo stick) y barre con desenfoque. Pruebas reales tapadas en public/pruebas.

// zonas del mundo (origen de cada una)
const Z = {gancho: [0, 0], nada: [1400, 0], prueba: [2800, 0], fabrica: [2800, 2300], cinta: [0, 4600], apruebo: [5400, 4600], seis: [5400, 2300], cta: [5400, 0]} as const;
const P = (z: keyof typeof Z, x: number, y: number) => [Z[z][0] + x, Z[z][1] + y] as const;
const ESTACIONES = [{x: 450, rot: 'BUSCA TEMAS'}, {x: 1650, rot: 'ARMA EL GUION'}, {x: 2850, rot: 'REVISA'}, {x: 4050, rot: 'PUBLICA'}];
// captura canal A: 1080x2460 dentro de un teléfono de 520 de ancho (pantalla 483.6 px → escala .4478)
const TEL_W = 520, ESC = (TEL_W * 0.93) / 1080;
const TEL = {cx: 540, cy: 840};
const capt = (x: number, y: number) => P('prueba', TEL.cx - TEL_W / 2 + TEL_W * 0.035 + x * ESC, TEL.cy - (TEL_W * 2.18) / 2 + TEL_W * 0.035 + y * ESC);

export const F01: React.FC<PropsTL> = ({timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  const W = buscador(timeline);
  const w = {
    mill: W('millones'), yt: W('YouTube'), y: W('y', 'gancho'), grabe: W('grabé'), video: W('video', 'gancho'),
    nada: W('Ni', 'nada'), cara: W('cara'), compu: W('computadora'), solo: W('Solo', 'nada'), cel: W('celular', 'nada'), claude: W('Claude', 'nada'),
    real: W('real'), num: W('2.798.400'), shorts: W('Shorts'), desde: W('desde', 'prueba'), oct: W('octubre'),
    secreto: W('El', 'fabrica'), no: W('no', 'fabrica'), es: W('Es', 'fabrica', 1), fabrica: W('fábrica', 'fabrica'),
    r1: W('robot', 'robots'), explota: W('explotando'), r2: W('otro', 'robots', 0), guion: W('guion'), r3: W('otro', 'robots', 1), revisa: W('video', 'robots'), r4: W('y', 'robots'), publica: W('publica'),
    yo: W('Yo'), aprueb: W('apruebo'),
    mientras: W('Mientras', 'seis'), esto: W('esto', 'seis'), seis: W('seis', 'seis'),
    comu: W('comunidad', 'cta'), desdeC: W('desde', 'cta'), kit: W('Kit', 'cta'), comenta: W('Comentá', 'cta'), fab: W('FÁBRICA', 'cta'), sumo: W('sumo', 'cta'), gratis: W('Gratis', 'cta'),
    fin: timeline.tramos[timeline.tramos.length - 1].finMs / 1000,
  };
  const enviar = w.fab + 0.75;

  // ---------- cámara: un encuadre nuevo en cada golpe ----------
  const K: Llave[] = [
    [0, ...P('gancho', 540, 560), 1.45], [w.mill, ...P('gancho', 540, 640), 1.0], [w.yt, ...P('gancho', 600, 900), 1.28, -2],
    [w.y, ...P('gancho', 540, 1180), 1.05], [w.grabe, ...P('gancho', 540, 1180), 1.35, 2], [w.video, ...P('gancho', 540, 1150), 1.0],
    [w.nada, ...P('nada', 540, 380), 1.35], [w.cara, ...P('nada', 540, 800), 1.35, -2], [w.compu, ...P('nada', 540, 1220), 1.35, 2], [w.solo, ...P('nada', 540, 800), 0.72], [w.cel, ...P('nada', 540, 820), 1.05],
    [w.real, ...P('prueba', 540, 820), 0.92], [w.num, ...capt(945, 1072), 2.5], [w.shorts, ...capt(300, 168), 2.2, -2], [w.desde, ...capt(260, 900), 2.3, 2], [w.oct + 0.45, ...P('prueba', 540, 820), 0.9],
    [w.secreto, ...P('fabrica', 540, 780), 1.25], [w.no, ...P('fabrica', 540, 760), 1.45, -3], [w.es, ...P('fabrica', 540, 700), 0.85], [w.fabrica, ...P('fabrica', 540, 560), 1.0],
    [w.r1, ...P('cinta', ESTACIONES[0].x, 820), 1.0], [w.explota, ...P('cinta', ESTACIONES[0].x, 1180), 1.6, -2],
    [w.r2, ...P('cinta', ESTACIONES[1].x, 820), 1.0], [w.guion, ...P('cinta', ESTACIONES[1].x, 1180), 1.6, 2],
    [w.r3, ...P('cinta', ESTACIONES[2].x, 820), 1.0], [w.revisa, ...P('cinta', ESTACIONES[2].x, 1180), 1.6, -2],
    [w.r4, ...P('cinta', ESTACIONES[3].x, 820), 1.0], [w.publica, ...P('cinta', ESTACIONES[3].x, 1180), 1.6, 2],
    [w.yo, ...P('apruebo', 540, 900), 1.35], [w.aprueb, ...P('apruebo', 540, 820), 1.0],
    [w.mientras, ...P('seis', 540, 470), 1.2], [w.esto, ...P('seis', 540, 1230), 1.15], [w.seis, ...P('seis', 540, 800), 0.9],
    [w.comu - 0.12, ...P('cta', 540, 330), 1.25], [w.desdeC, ...P('cta', 540, 760), 1.05, -2], [w.kit - 0.1, ...P('cta', 540, 860), 1.0], [w.comenta, ...P('cta', 540, 1180), 1.3, 2], [w.gratis, ...P('cta', 540, 820), 0.86],
  ];
  const cam = camara(t, K);
  const golpes = [w.grabe, w.video, w.cara, w.compu, w.nada, w.claude, w.real, w.no, w.fabrica, w.aprueb, w.seis, w.kit, w.gratis].map((x) => Math.round(x * fps));
  const sh = temblor(f, golpes, 20);

  // ---------- sonido ----------
  const sfx: Sfx[] = useMemo(() => {
    const L: Sfx[] = [];
    K.slice(1).forEach((k) => L.push({f: k[0] * fps - 3, s: 'whoosh', v: 0.32}));
    golpes.forEach((g) => L.push({f: g, s: 'golpe', v: 0.55}));
    L.push({f: 0, s: 'sub', v: 0.7}, {f: w.mill * fps, s: 'golpe', v: 0.6}, {f: w.yt * fps, s: 'pop', v: 0.45});
    L.push({f: w.cel * fps, s: 'whoosh', v: 0.45}, {f: w.claude * fps, s: 'ding', v: 0.4});
    for (let i = 0; i < 14; i++) L.push({f: (w.num + i * 0.1) * fps, s: 'tic', v: 0.3});
    L.push({f: w.shorts * fps, s: 'pop', v: 0.35}, {f: w.desde * fps, s: 'pop', v: 0.35});
    [w.r1, w.r2, w.r3, w.r4].forEach((x) => L.push({f: x * fps, s: 'pop', v: 0.5}));
    for (let i = 0; i < 8; i++) L.push({f: (w.guion + i * 0.08) * fps, s: 'tecla', v: 0.3});
    [0, 1, 2].forEach((i) => L.push({f: (w.revisa + 0.1 + i * 0.16) * fps, s: 'ding', v: 0.25}));
    L.push({f: w.aprueb * fps, s: 'ding', v: 0.5});
    for (let i = 0; i < 6; i++) L.push({f: (w.esto + i * ((w.seis - w.esto) / 6)) * fps, s: 'pop', v: 0.35});
    L.push({f: (w.comu - 1) * fps, s: 'riser', v: 0.35}, {f: w.comu * fps, s: 'flash', v: 0.3});
    for (let i = 0; i < 7; i++) L.push({f: (w.fab + i * 0.08) * fps, s: 'tecla', v: 0.4});
    L.push({f: enviar * fps, s: 'pop', v: 0.5}, {f: w.gratis * fps, s: 'sub', v: 0.6});
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeline]);

  const cintaX = (t * 260) % 300;
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mundo cam={cam} sh={sh}>
        {/* 1 GANCHO: 2,8 millones y ni un video grabado */}
        <Zona x={Z.gancho[0]} y={Z.gancho[1]} t={t} desde={0} hasta={w.nada}>
          <Abs x={540} y={520}><Tipo t={t} t0={0} texto="2,8" size={430} color={C.naranja} serif dur={0.2} /></Abs>
          <Abs x={540} y={790}><Tipo t={t} t0={w.mill} texto="MILLONES" size={150} /></Abs>
          <Abs x={540} y={950} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: t >= w.yt - 0.1 ? 1 : 0}}>
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 84, color: C.suave, whiteSpace: 'nowrap'}}>de vistas en</span>
            <div style={{transform: `scale(${pop(t, w.yt)})`}}><Logo marca="youtube" size={120} /></div>
          </Abs>
          <Abs x={540} y={1180} w={700} h={430} style={{opacity: t01(f, w.y * fps - 2, w.y * fps + 4)}}>
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <div key={i} style={{position: 'absolute', [a ? 'right' : 'left']: 0, [b ? 'bottom' : 'top']: 0, width: 90, height: 90, borderStyle: 'solid', borderColor: C.tinta, borderWidth: `${b ? 0 : 8}px ${a ? 8 : 0}px ${b ? 8 : 0}px ${a ? 0 : 8}px`}} />)}
            <div style={{position: 'absolute', left: 40, top: 30, fontFamily: F.ui, fontWeight: 800, fontSize: 40, color: C.rojo, opacity: Math.floor(t * 3) % 2 ? 1 : 0.25}}>● REC</div>
            <Abs x={350} y={230} style={{textAlign: 'center'}}>
              <div style={{fontFamily: F.pesada, fontSize: 210, color: C.tinta, lineHeight: 1, transform: `scale(${t >= w.grabe ? pop(t, w.grabe, 0.2) : 0.001})`}}>0</div>
              <div style={{fontFamily: F.pesada, fontSize: 44, color: C.suave, whiteSpace: 'nowrap'}}>VIDEOS GRABADOS</div>
            </Abs>
            <Abs x={350} y={215}><Sello t={t} t0={w.video} texto="NI UNO" size={96} /></Abs>
          </Abs>
        </Zona>

        {/* 2 NI CÁMARA, NI CARA, NI COMPU: solo el celular y Claude */}
        <Zona x={Z.nada[0]} y={Z.nada[1]} t={t} desde={w.nada} hasta={w.real}>
          {[['CÁMARA', w.nada, 380], ['CARA', w.cara, 800], ['COMPUTADORA', w.compu, 1220]].map(([n, t0, y]) => {
            const on = t >= (t0 as number) - 0.15;
            return (
              <Abs key={n as string} x={540} y={y as number} style={{opacity: on ? 1 : 0.15, transform: `translate(-50%,-50%) scale(${on ? pop(t, (t0 as number) - 0.15, 0.25) : 1})`}}>
                <Tarjeta w={720} h={330} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, filter: t > (t0 as number) + 0.25 ? 'saturate(0.2) brightness(0.7)' : undefined}}>
                  <IconoNada que={n as string} />
                  <div style={{fontFamily: F.pesada, fontSize: n === 'COMPUTADORA' ? 66 : 92, color: C.tinta}}>{n as string}</div>
                  <Tachar t={t} t0={(t0 as number) + 0.12} w={720} h={330} />
                </Tarjeta>
              </Abs>
            );
          })}
          {t >= w.cel - 0.2 && (
            <Abs x={lerp(1500, 540, t01(f, (w.cel - 0.2) * fps, w.cel * fps + 4))} y={820} style={{transform: `translate(-50%,-50%) rotate(${lerp(18, 0, t01(f, (w.cel - 0.2) * fps, w.cel * fps + 6))}deg)`}}>
              <Telefono w={480}>
                <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: C.superficie2}}>
                  <div style={{transform: `scale(${pop(t, w.claude)})`}}><Logo marca="claude" size={230} /></div>
                </div>
              </Telefono>
            </Abs>
          )}
        </Zona>

        {/* 3 PRUEBA REAL: la captura de Shorts */}
        <Zona x={Z.prueba[0]} y={Z.prueba[1]} t={t} desde={w.real} hasta={w.secreto}>
          <Abs x={TEL.cx} y={TEL.cy}><Telefono w={TEL_W} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
          <Abs x={TEL.cx + 250} y={TEL.cy - 560}><Sello t={t} t0={w.real} texto="REAL" color={C.verde} size={90} giro={8} /></Abs>
          {/* contador grande sobre el número de la captura */}
          <Abs x={capt(945, 1072)[0] - Z.prueba[0]} y={capt(945, 1072)[1] - Z.prueba[1] - 120} style={{opacity: t >= w.num ? 1 : 0, background: 'rgba(11,10,9,0.86)', padding: '6px 22px', borderRadius: 16, border: `3px solid ${C.naranja}`}}>
            <Contador t={t} t0={w.num} t1={w.num + 1.4} b={2798400} size={58} color={C.naranja} />
          </Abs>
          <Abs x={capt(945, 1072)[0] - Z.prueba[0]} y={capt(945, 1072)[1] - Z.prueba[1]} w={190} h={44} style={{border: `4px solid ${C.naranja}`, borderRadius: 12, opacity: t >= w.num ? 1 : 0}} />
          <Abs x={capt(300, 168)[0] - Z.prueba[0]} y={capt(300, 168)[1] - Z.prueba[1] + 26} w={230 * t01(f, w.shorts * fps, w.shorts * fps + 8)} h={8} style={{background: C.naranja, borderRadius: 4, transform: 'translate(-50%,0)'}} />
          {t >= w.desde && (
            <svg style={{position: 'absolute', left: capt(216, 942)[0] - Z.prueba[0] - 60, top: capt(216, 942)[1] - Z.prueba[1] - 40, overflow: 'visible'}} width={120} height={80}>
              <ellipse cx={60} cy={40} rx={66} ry={36} fill="none" stroke={C.naranja} strokeWidth={7} strokeDasharray={330} strokeDashoffset={330 * (1 - t01(f, w.desde * fps, w.desde * fps + 10))} />
            </svg>
          )}
        </Zona>

        {/* 4 NO ES UN VIDEO VIRAL: ES UNA FÁBRICA */}
        <Zona x={Z.fabrica[0]} y={Z.fabrica[1]} t={t} desde={w.secreto} hasta={w.r1}>
          <Abs x={540} y={330}><Tipo t={t} t0={w.fabrica} texto="FÁBRICA" size={190} color={C.naranja} /></Abs>
          {/* cinta que nace del video único */}
          <Abs x={540} y={1010} w={3000} h={14} style={{background: 'rgba(244,239,230,0.15)', borderRadius: 7, opacity: t01(f, w.es * fps, w.es * fps + 8)}} />
          {t >= w.es && Array.from({length: 12}).map((_, i) => {
            const x = -1000 + i * 300 + cintaX;
            const k = t01(f, (w.es + i * 0.03) * fps, (w.es + i * 0.03) * fps + 10);
            return <Abs key={i} x={540 + (x - 540) * k} y={760}><div style={{opacity: k}}><Mini w={220} tono={i} /></div></Abs>;
          })}
          {/* el video único y su fantasma */}
          <Abs x={540} y={760} w={300} h={480} style={{border: '4px dashed rgba(244,239,230,0.25)', borderRadius: 36}} />
          {t < w.es + 0.1 && (
            <Abs x={540} y={760} style={{transform: `translate(-50%,-50%) scale(${t >= w.no ? lerp(1, 0.85, t01(f, w.no * fps, w.no * fps + 6)) : 1})`}}>
              <div style={{position: 'relative'}}>
                <Mini w={300} tono={2} />
                <Abs x={150} y={-60}><div style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta, whiteSpace: 'nowrap'}}>1 VIDEO VIRAL</div></Abs>
                <div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.no} w={300} h={480} /></div>
              </div>
            </Abs>
          )}
        </Zona>

        {/* 5 LA CINTA CON 4 ROBOTS */}
        <Zona x={Z.cinta[0]} y={Z.cinta[1]} w={4600} t={t} desde={w.r1} hasta={w.yo}>
          <Abs x={0} y={880} w={4600} h={16} centro={false} style={{background: 'rgba(244,239,230,0.16)', borderRadius: 8}} />
          {Array.from({length: 17}).map((_, i) => <Abs key={i} x={(i * 300 + cintaX * 1.3) % 5100 - 200} y={820}><Mini w={90} tono={i} play={false} /></Abs>)}
          {ESTACIONES.map((e, i) => {
            const t0 = [w.r1, w.r2, w.r3, w.r4][i];
            return (
              <React.Fragment key={i}>
                <Abs x={e.x} y={560}><Puesto t={t} t0={t0} rotulo={e.rot} size={240} /></Abs>
                <Abs x={e.x} y={1180} style={{opacity: t >= t0 ? 1 : 0.2}}>
                  <Tarjeta w={460} h={300} style={{padding: 34}}>
                    {i === 0 && <><div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30, color: C.naranja}}>TEMA EXPLOTANDO ↑</div><div style={{marginTop: 20}}><Tendencia t={t} t0={t0 + 0.2} w={390} h={170} /></div></>}
                    {i === 1 && [0.95, 0.75, 0.88, 0.6, 0.8].map((l, j) => <div key={j} style={{height: 22, borderRadius: 11, marginBottom: 20, background: j === 0 ? C.naranja : 'rgba(244,239,230,0.3)', width: `${l * 100 * t01(f, (t0 + 0.2 + j * 0.15) * fps, (t0 + 0.35 + j * 0.15) * fps)}%`}} />)}
                    {i === 2 && ['Gancho', 'Ritmo', 'Subtítulos'].map((l, j) => <div key={j} style={{display: 'flex', gap: 18, alignItems: 'center', marginBottom: 18, fontFamily: F.ui, fontWeight: 700, fontSize: 40, color: C.tinta}}><span style={{color: C.verde, opacity: t >= t0 + 0.4 + j * 0.16 ? 1 : 0.15}}>✓</span>{l}</div>)}
                    {i === 3 && <><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Logo marca="youtube" size={90} /><div style={{fontFamily: F.pesada, fontSize: 40, color: t > t0 + 1.0 ? C.verde : C.tinta}}>{t > t0 + 1.0 ? 'SUBIDO' : 'SUBIENDO'}</div></div><div style={{marginTop: 50, height: 30, borderRadius: 15, background: 'rgba(244,239,230,0.12)'}}><div style={{height: '100%', borderRadius: 15, background: C.naranja, width: `${100 * t01(f, t0 * fps, (t0 + 1.0) * fps)}%`}} /></div></>}
                  </Tarjeta>
                </Abs>
              </React.Fragment>
            );
          })}
        </Zona>

        {/* 6 YO SOLO APRUEBO */}
        <Zona x={Z.apruebo[0]} y={Z.apruebo[1]} t={t} desde={w.yo} hasta={w.mientras}>
          <Abs x={540} y={420} style={{display: 'flex', gap: 18}}>
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'relative'}}><Mini w={130} tono={i} /><div style={{position: 'absolute', right: -10, top: -14, width: 52, height: 52, borderRadius: 26, background: C.verde, color: '#08130c', display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 32, transform: `scale(${pop(t, w.aprueb + 0.05 + i * 0.05, 0.22)})`}}>✓</div></div>)}
          </Abs>
          <Abs x={540} y={820}>
            <div style={{width: 640, height: 190, borderRadius: 95, background: C.naranja, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 84, color: '#fff', transform: `scale(${t >= w.aprueb ? 0.9 + 0.1 * pop(t, w.aprueb + 0.06, 0.2) : 1})`, boxShadow: '0 30px 70px rgba(0,0,0,0.55)'}}>APROBAR</div>
          </Abs>
          {t >= w.aprueb && <Abs x={540} y={820} w={640 + (t - w.aprueb) * 900} h={190 + (t - w.aprueb) * 900} style={{borderRadius: 400, border: `6px solid ${C.naranja}`, opacity: Math.max(0, 1 - (t - w.aprueb) * 2)}} />}
          <Abs x={540} y={1060}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: C.suave, whiteSpace: 'nowrap'}}>vos: un toque</div></Abs>
        </Zona>

        {/* 7 VOS PENSANDO vs. LA FÁBRICA YA HIZO 6 */}
        <Zona x={Z.seis[0]} y={Z.seis[1]} t={t} desde={w.mientras} hasta={w.comu}>
          <Abs x={540} y={140}><div style={{fontFamily: F.pesada, fontSize: 52, color: C.suave}}>VOS</div></Abs>
          <Abs x={540} y={480}>
            <Tarjeta w={820} h={480} style={{padding: 50, background: '#f4efe6'}}>
              <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 56, color: '#1a1714'}}>¿qué subo hoy?<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: C.naranja}}>|</span></div>
              <div style={{marginTop: 40, fontFamily: F.serif, fontStyle: 'italic', fontSize: 50, color: '#8a8178'}}>(página en blanco)</div>
            </Tarjeta>
          </Abs>
          <Abs x={540} y={860} w={1000} h={4} style={{background: C.borde}} />
          <Abs x={540} y={930}><div style={{fontFamily: F.pesada, fontSize: 52, color: C.naranja}}>LA FÁBRICA</div></Abs>
          <Abs x={540} y={1290} style={{display: 'flex', gap: 16}}>
            {[0, 1, 2, 3, 4, 5].map((i) => { const t0 = w.esto + i * ((w.seis - w.esto) / 6); return <div key={i} style={{transform: `scale(${pop(t, t0, 0.22)})`}}><Mini w={140} tono={i} /></div>; })}
          </Abs>
          <Abs x={540} y={1080} style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 190, color: C.naranja, lineHeight: 1, transform: `scale(${t >= w.seis ? pop(t, w.seis, 0.2) : 1})`, display: 'inline-block'}}>{Math.min(6, Math.max(0, Math.floor((t - w.esto) / ((w.seis - w.esto) / 6)) + 1))}</span>
            <span style={{fontFamily: F.pesada, fontSize: 70, color: C.tinta}}>VIDEOS</span>
          </Abs>
        </Zona>

        {/* 8 CTA: comunidad + Kit + comentá FÁBRICA */}
        <Zona x={Z.cta[0]} y={Z.cta[1]} t={t} desde={w.comu - 0.2} hasta={w.fin + 2}>
          {t < w.comenta - 0.05 && <Abs x={540} y={300}><Tipo t={t} t0={w.comu} texto="COMUNIDAD" size={150} color={C.naranja} /></Abs>}
          <Abs x={540} y={470} style={{display: t < w.comenta - 0.05 ? 'flex' : 'none', gap: 16}}>
            {['M', 'J', 'L', 'R', 'S', 'A', '+'].map((l, i) => <div key={i} style={{width: 92, height: 92, borderRadius: 46, background: i === 6 ? C.naranja : C.superficie2, border: `2px solid ${C.borde}`, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 40, color: C.tinta, transform: `scale(${pop(t, w.comu + 0.2 + i * 0.07, 0.25)})`}}>{l}</div>)}
          </Abs>
          {t < w.kit + 0.05 && (
            <Abs x={540} y={860} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.desdeC - 0.1, 0.3)})`}}>
              <Telefono w={300}>
                <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, background: C.superficie2}}>
                  {['BUSCA', 'GUION', 'REVISA', 'PUBLICA'].map((r, i) => <div key={r} style={{width: 210, padding: '14px 0', borderRadius: 18, background: i <= (t - w.desdeC) * 6 ? C.naranja : 'rgba(244,239,230,0.1)', fontFamily: F.pesada, fontSize: 26, color: '#fff', textAlign: 'center'}}>{r}</div>)}
                </div>
              </Telefono>
            </Abs>
          )}
          {t >= w.kit - 0.05 && t < w.comenta + 0.1 && <Abs x={540} y={lerp(-300, 880, t01(f, (w.kit - 0.05) * fps, w.kit * fps + 3))}><Kit t={t} t0={w.kit} w={780} /></Abs>}
          {t >= w.comenta - 0.1 && (
            <>
              <Abs x={540} y={850}><div style={{fontFamily: F.pesada, fontSize: 64, color: C.suave, opacity: t01(f, w.comenta * fps - 3, w.comenta * fps + 4)}}>COMENTÁ</div></Abs>
              <Abs x={540} y={1180}><Comentario t={t} t0={w.fab} palabra="FÁBRICA" enviar={enviar} /></Abs>
              <Abs x={540} y={560}><Tipo t={t} t0={w.fab} texto="FÁBRICA" size={170} color={C.naranja} /></Abs>
              <Abs x={540} y={980}><Sello t={t} t0={w.gratis} texto="GRATIS" color={C.verde} size={100} giro={-6} /></Abs>
            </>
          )}
        </Zona>
      </Mundo>
      <Subs palabras={timeline.palabras} resaltar={['Claude', 'real', 'fábrica', 'FÁBRICA', 'robot', 'apruebo', 'seis', 'Kit', 'Gratis', 'celular', 'millones']} top={1420} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile(timeline.audio)} />
    </AbsoluteFill>
  );
};

const IconoNada: React.FC<{que: string}> = ({que}) => {
  const s = {stroke: C.tinta, strokeWidth: 9, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (que === 'CÁMARA') return <svg width={150} height={120} viewBox="0 0 150 120"><rect x={8} y={26} width={98} height={74} rx={14} {...s} /><path d="M106 52 L142 32 L142 94 L106 74 Z" {...s} /></svg>;
  if (que === 'CARA') return <svg width={130} height={130} viewBox="0 0 130 130"><circle cx={65} cy={65} r={56} {...s} /><circle cx={45} cy={55} r={5} fill={C.tinta} /><circle cx={85} cy={55} r={5} fill={C.tinta} /><path d="M42 84 Q65 100 88 84" {...s} /></svg>;
  return <svg width={150} height={120} viewBox="0 0 150 120"><rect x={22} y={14} width={106} height={72} rx={10} {...s} /><path d="M6 102 L144 102" {...s} /></svg>;
};
