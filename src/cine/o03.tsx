import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Sello, Tachar, Tarjeta, Telefono, Tipo, pop, type Llave, type PropsTL} from './kit2';
import {Cta, Esqueleto, ctaLlaves, ctaSfx, ctaW, useCtx} from './ocomun';
import {Logo} from '../fx/Logo';

// o03 "Jarvis en el celular": de la película al bolsillo. Un solo teléfono que cambia de pantalla
// mientras le enchufan voz, calendario, mail y memoria.
const CINE = [540, -1500] as const, BOLS = [2000, 960] as const, CTA = [3400, 0] as const;
const TEL = 500;

export const O03: React.FC<PropsTL> = ({timeline}) => {
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const c = useCtx(timeline);
  const {t, f, fps, W} = c;
  const w = {
    jarvis: W('Jarvis'), pelicula: W('película.'), armas: W('armás'), claude: W('Claude,', 'gancho'), celular: W('celular.'),
    hablas: W('hablás,'), contesta: W('contesta'), persona: W('persona.'),
    cal: W('calendario,'), ordena: W('ordena'), dia: W('día.'),
    mail: W('mail,', 'mail'), urgente: W('urgente'), esperar: W('esperar.'),
    proyecto: W('Proyecto'), negocio: W('negocio,'), clientes: W('clientes'), precios: W('precios.'),
    peliculas: W('películas'), millones: W('millones.'), vos: W('Vos', 'remate'), bolsillo: W('bolsillo.'),
  };
  const cw = ctaW(W, 'JARVIS', true);
  const K: Llave[] = [
    [0, CINE[0], CINE[1], 1.0], [w.pelicula, CINE[0], CINE[1] + 80, 1.2, -3],
    [w.armas, 540, 960, 0.8], [w.claude, 540, 900, 1.15, 2], [w.celular, 540, 960, 0.85],
    [w.hablas, 540, 820, 1.25], [w.contesta, 540, 1000, 1.25, -2],
    [w.cal - 0.1, 400, 900, 0.95, 2], [w.ordena, 540, 980, 1.3],
    [w.mail - 0.1, 540, 1000, 0.82, -2], [w.urgente, 400, 1100, 1.0], [w.esperar, 680, 1100, 1.0, 2],
    [w.proyecto - 0.1, 540, 900, 0.9], [w.clientes, 540, 1000, 1.15, -2],
    [w.peliculas, CINE[0], CINE[1], 0.95], [w.millones, CINE[0], CINE[1] + 250, 1.2, 2], [w.vos, BOLS[0], BOLS[1], 0.9], [w.bolsillo, BOLS[0], BOLS[1] + 120, 1.1, -2],
    ...ctaLlaves(CTA, cw),
  ];
  const golpes = [w.pelicula, w.claude, w.ordena, w.urgente, w.precios, w.millones, w.bolsillo, cw.palabra];
  const sfx: Sfx[] = [{f: 0, s: 'sub', v: 0.7}, {f: w.armas * fps, s: 'whoosh', v: 0.5}];
  [w.cal, w.mail, w.proyecto, w.negocio, w.clientes].forEach((x) => sfx.push({f: x * fps, s: 'pop', v: 0.45}));
  for (let i = 0; i < 6; i++) sfx.push({f: (w.mail + 0.4 + i * 0.12) * fps, s: 'tic', v: 0.3});
  sfx.push(...ctaSfx(cw, fps, 'JARVIS'));

  // pantalla del teléfono según el tramo
  const fase = t < w.hablas ? 0 : t < w.cal - 0.1 ? 1 : t < w.mail - 0.1 ? 2 : t < w.proyecto - 0.1 ? 3 : 4;
  const eventos = [['Gimnasio', 3], ['Llamar proveedor', 0], ['Reunión cliente', 1], ['Almuerzo', 2], ['Responder presupuestos', 4]] as const;
  const ord = t01(f, w.ordena * fps, w.ordena * fps + 14);
  const mails = [['Cliente: ¿me confirmás hoy?', true], ['Newsletter de ofertas', false], ['Banco: vence mañana', true], ['Promo 2x1', false], ['Proveedor: falta tu pago', true], ['Te etiquetaron en una foto', false]] as const;
  const onda = (i: number) => 0.3 + 0.7 * Math.abs(Math.sin(t * 9 + i * 1.7)) * (t >= w.contesta ? 1 : 0.35);
  const enBolsillo = t01(f, w.bolsillo * fps - 6, w.bolsillo * fps + 8);
  const telefonoVisible = t < w.peliculas + 0.4 && !(t > w.mail + 0.3 && t < w.proyecto - 0.1);
  return (
    <Esqueleto tl={timeline} K={K} golpes={golpes} sfx={sfx} resaltar={['Jarvis', 'Claude,', 'voz', 'calendario', 'mail', 'urgente', 'Proyecto', 'millones', 'bolsillo', 'Kit', 'JARVIS']}>
      {/* la película: tira de cine con JARVIS adentro, tachada */}
      <Abs x={CINE[0]} y={CINE[1]}>
        <div style={{width: 900, height: 620, background: '#141210', border: `2px solid ${C.borde}`, borderRadius: 20, position: 'relative', padding: '70px 40px', boxSizing: 'border-box'}}>
          {[0, 1].map((r) => <div key={r} style={{position: 'absolute', left: 30, right: 30, top: r ? undefined : 18, bottom: r ? 18 : undefined, display: 'flex', justifyContent: 'space-between'}}>{Array.from({length: 12}).map((_, i) => <div key={i} style={{width: 40, height: 30, borderRadius: 6, background: C.fondo}} />)}</div>)}
          <div style={{height: '100%', borderRadius: 10, background: '#26201b', display: 'grid', placeItems: 'center', position: 'relative'}}>
            {t < w.peliculas - 0.3 ? <Tipo t={t} t0={0} texto="JARVIS" size={200} /> : <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 150, color: C.tinta}}>US$</div>}
            {t < w.peliculas - 0.3 && <div style={{position: 'absolute', inset: 40}}><Tachar t={t} t0={w.pelicula} w={740} h={400} /></div>}
          </div>
        </div>
      </Abs>
      <Abs x={CINE[0]} y={CINE[1] - 420}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 90, color: C.suave, opacity: t01(f, (w.pelicula - 0.2) * fps, w.pelicula * fps)}}>solo en las películas</div></Abs>
      <Abs x={CINE[0]} y={CINE[1] + 470} style={{opacity: t >= w.millones ? 1 : 0, transform: `translate(-50%,-50%) scale(${pop(t, w.millones, 0.3)})`}}><div style={{fontFamily: F.pesada, fontSize: 150, color: C.naranja, whiteSpace: 'nowrap'}}>MILLONES</div></Abs>

      {/* el teléfono */}
      {telefonoVisible && (
        <Abs x={540} y={960} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.armas - 0.1, 0.32)})`}}>
          <Telefono w={TEL}>
            <div style={{position: 'absolute', inset: 0, background: '#161412'}} />
            {fase === 0 && <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}><div style={{transform: `scale(${pop(t, w.claude - 0.1)})`}}><Logo marca="claude" size={200} /></div></div>}
            {fase === 1 && (
              <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50}}>
                <div style={{alignSelf: 'flex-end', marginRight: 30, padding: '16px 24px', borderRadius: 24, background: C.naranja, fontFamily: F.ui, fontWeight: 700, fontSize: 30, color: '#fff', opacity: t >= w.hablas ? 1 : 0}}>🎤 ¿Qué tengo hoy?</div>
                <div style={{width: 200, height: 200, borderRadius: 100, background: C.naranja, display: 'grid', placeItems: 'center', transform: `scale(${0.92 + 0.08 * onda(0)})`}}><Logo marca="claude" size={110} ficha={false} color="#fff" /></div>
                <div style={{display: 'flex', gap: 10, alignItems: 'center', height: 120}}>{Array.from({length: 11}).map((_, i) => <div key={i} style={{width: 16, borderRadius: 8, background: C.tinta, height: 120 * onda(i)}} />)}</div>
              </div>
            )}
            {fase === 2 && (
              <div style={{position: 'absolute', inset: 30}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Logo marca="googlecalendar" size={64} /><span style={{fontFamily: F.pesada, fontSize: 36, color: C.tinta}}>HOY</span></div>
                {eventos.map(([e, o], i) => (
                  <div key={e} style={{position: 'absolute', left: 0, right: 0, top: 110 + lerp(i, o, ord) * 165, height: 140, borderRadius: 20, background: ord > 0.5 ? ['#3a2a20', '#2a3424', '#2f2a3a', '#3a3520', '#3a2020'][o] : C.superficie2, borderLeft: `8px solid ${ord > 0.5 ? C.naranja : C.borde}`, padding: '0 22px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box'}}>
                    <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 24, color: C.suave}}>{ord > 0.5 ? `${9 + o * 2}:00` : '¿?'}</div>
                    <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30, color: C.tinta}}>{e}</div>
                  </div>
                ))}
              </div>
            )}
            {fase === 3 && <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}><Logo marca="gmail" size={200} /></div>}
            {fase === 4 && <div style={{position: 'absolute', top: 60, width: '100%', display: 'flex', justifyContent: 'center', gap: 16, alignItems: 'center'}}><Logo marca="claude" size={80} /><span style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta}}>MEMORIA</span></div>}
          </Telefono>
        </Abs>
      )}
      {fase === 2 && <Abs x={540} y={400}><Sello t={t} t0={w.dia} texto="DÍA ORDENADO" color={C.verde} size={70} giro={-4} /></Abs>}

      {/* mails: se separan en dos pilas */}
      {fase === 3 && (
        <>
          {mails.map(([m, urg], i) => {
            const k = t01(f, (w.urgente - 0.3 + i * 0.12) * fps, (w.urgente + i * 0.12) * fps + 6);
            const x = lerp(540, urg ? 300 : 780, k), y = lerp(700 + i * 90, 860 + [0, 0, 1, 1, 2, 2][i] * 200, k);
            return (
              <Abs key={m} x={x} y={y} style={{opacity: t01(f, (w.mail + i * 0.1) * fps, (w.mail + i * 0.1) * fps + 5)}}>
                <Tarjeta w={440} h={170} style={{padding: '22px 26px', border: `2px solid ${k > 0.9 ? (urg ? C.rojo : C.borde) : C.borde}`}}>
                  <Logo marca="gmail" size={44} />
                  <div style={{marginTop: 10, fontFamily: F.ui, fontWeight: 700, fontSize: 28, color: C.tinta}}>{m}</div>
                </Tarjeta>
              </Abs>
            );
          })}
          <Abs x={300} y={680}><Sello t={t} t0={w.urgente} texto="URGENTE" color={C.rojo} size={66} giro={-4} /></Abs>
          <Abs x={780} y={680}><Sello t={t} t0={w.esperar} texto="PUEDE ESPERAR" color={C.suave} size={46} giro={4} /></Abs>
        </>
      )}

      {/* memoria: un Proyecto que se acuerda */}
      {fase === 4 && t < w.peliculas + 0.3 && (
        <>
          <Abs x={540} y={330}><Tipo t={t} t0={w.proyecto} texto="SE ACUERDA" size={120} color={C.naranja} /></Abs>
          {[['TU NEGOCIO', w.negocio, -1], ['TUS CLIENTES', w.clientes, 0], ['TUS PRECIOS', w.precios, 1]].map(([l, t0, i]) => {
            const k = t01(f, (t0 as number) * fps, (t0 as number) * fps + 12);
            return (
              <Abs key={l as string} x={540 + (i as number) * 260 * (1 - k)} y={lerp(1500, 860 + ((i as number) + 1) * 150, k)} style={{opacity: t >= (t0 as number) - 0.05 ? 1 : 0, transform: `translate(-50%,-50%) scale(${lerp(1.2, 0.8, k)})`}}>
                <div style={{padding: '22px 34px', borderRadius: 26, background: C.superficie2, border: `2px solid ${C.naranja}`, fontFamily: F.pesada, fontSize: 50, color: C.tinta, whiteSpace: 'nowrap'}}>✓ {l as string}</div>
              </Abs>
            );
          })}
        </>
      )}

      {/* bolsillo */}
      <Abs x={BOLS[0]} y={BOLS[1] + 120}>
        <div style={{position: 'relative', width: 760, height: 900}}>
          <div style={{position: 'absolute', left: 230, top: lerp(-200, 160, enBolsillo), opacity: t >= w.vos ? 1 : 0}}><Telefono w={300}><div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: '#161412'}}><Logo marca="claude" size={130} /></div></Telefono></div>
          <div style={{position: 'absolute', left: 0, top: 380, width: 760, height: 520, background: '#24364f', borderRadius: '30px 30px 260px 260px', border: '6px dashed rgba(244,239,230,0.35)', boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 0, top: 380, width: 760, height: 40, background: '#2c4260', borderRadius: 20}} />
        </div>
      </Abs>
      <Abs x={BOLS[0]} y={BOLS[1] - 560}><Tipo t={t} t0={w.vos} texto="EN TU BOLSILLO" size={110} color={C.naranja} /></Abs>
      <Cta c={c} o={CTA} w={cw} palabra="JARVIS" />
    </Esqueleto>
  );
};
