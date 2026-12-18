import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Mini, Sello, Tachar, Tarjeta, Telefono, Tendencia, Tipo, pop, type Llave, type PropsTL} from './kit2';
import {Cta, Esqueleto, Notif, ctaLlaves, ctaSfx, ctaW, useCtx} from './ocomun';
import {Logo} from '../fx/Logo';

// o04 "Te escribe primero": la mañana de un creador vista desde la pantalla bloqueada. Claude manda antes que nadie.
const Z = {lock: [0, 0], compe: [1400, 0], coment: [2800, 0], preg: [0, 2300], emple: [1400, 2300], cta: [2800, 2300]} as const;
const P = (z: keyof typeof Z, x: number, y: number) => [Z[z][0] + x, Z[z][1] + y] as const;

export const O04: React.FC<PropsTL> = ({timeline}) => {
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const c = useCtx(timeline);
  const {t, f, fps, W} = c;
  const w = {
    escribe: W('escribe'), primero: W('primero.'), antes: W('Antes', 'gancho'), levantes: W('levantes.'),
    siete: W('siete'), manda: W('manda'), tres: W('tres'), pego: W('pegó'), ayer: W('ayer'),
    revisa: W('Revisa'), compe: W('competencia'), avisa: W('avisa'), explota: W('explota'),
    lee: W('Lee'), coment: W('comentarios'), pidiendo: W('pidiendo'), gente: W('gente.'),
    y: W('Y', 'pregunta'), publicar: W('publicar'), pregunta: W('pregunta.'),
    no: W('No', 'remate'), chat: W('chat.'), empleado: W('empleado'), llega: W('llega'), vos: W('vos.', 'remate'),
  };
  const cw = ctaW(W, 'MAÑANA', false);
  const K: Llave[] = [
    [0, ...P('lock', 540, 700), 1.1], [w.escribe, ...P('lock', 540, 760), 1.3, -2], [w.antes, ...P('lock', 540, 960), 0.85],
    [w.siete, ...P('lock', 540, 520), 1.35], [w.tres, ...P('lock', 540, 1000), 0.95, 2], [w.pego, ...P('lock', 760, 1180), 1.3],
    [w.revisa, ...P('compe', 540, 900), 0.85], [w.explota, ...P('compe', 540, 900), 1.25, -2], [w.avisa + 0.6, ...P('compe', 540, 700), 1.05],
    [w.lee, ...P('coment', 540, 760), 1.0], [w.pidiendo, ...P('coment', 540, 1080), 1.2, 2],
    [w.y, ...P('preg', 540, 900), 1.0], [w.pregunta, ...P('preg', 540, 1020), 1.3, -2],
    [w.no, ...P('emple', 540, 520), 1.2], [w.empleado, ...P('emple', 540, 1000), 0.95, 2], [w.vos, ...P('emple', 540, 1100), 1.2],
    ...ctaLlaves(Z.cta, cw),
  ];
  const golpes = [w.escribe, w.siete, w.explota, w.gente, w.pregunta, w.chat, w.vos, cw.palabra];
  const sfx: Sfx[] = [{f: 0, s: 'sub', v: 0.7}, {f: w.escribe * fps, s: 'ding', v: 0.5}, {f: w.manda * fps, s: 'ding', v: 0.4}, {f: w.avisa * fps, s: 'ding', v: 0.45}];
  [0, 1, 2].forEach((i) => sfx.push({f: (w.tres + i * 0.15) * fps, s: 'pop', v: 0.45}));
  for (let i = 0; i < 8; i++) sfx.push({f: (w.lee + i * 0.12) * fps, s: 'pop', v: 0.22});
  sfx.push({f: w.pregunta * fps + 8, s: 'tic', v: 0.5}, ...ctaSfx(cw, fps, 'MAÑANA'));

  const hora = t < w.siete ? '06:59' : '07:00';
  const ideas = ['El error que todos cometen', 'Lo que nadie te cuenta de…', '3 cosas que pegaron ayer'];
  const comentarios = ['¿Cómo lo hacés paso a paso?', '¿Cuánto sale?', 'Pasá el link 🙏', '¿Sirve para mi rubro?', 'Hacé uno de precios', 'Quiero el paso a paso'];
  const toque = t01(f, (w.pregunta + 0.2) * fps, (w.pregunta + 0.45) * fps);
  return (
    <Esqueleto tl={timeline} K={K} golpes={golpes} sfx={sfx} resaltar={['Claude', 'primero', 'siete', 'tres', 'competencia', 'explota', 'comentarios', 'pregunta', 'empleado', 'MAÑANA']}>
      {/* pantalla bloqueada */}
      <Abs x={540} y={960}>
        <Telefono w={640}>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#1b1815, #0f0d0c)'}} />
          <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 190, color: C.tinta, lineHeight: 1, transform: `scale(${t >= w.siete ? pop(t, w.siete, 0.3) : 1})`}}>{hora}</div>
          <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: C.suave}}>viernes</div>
          <div style={{position: 'absolute', left: 25, top: 420}}><Notif t={t} t0={w.escribe} titulo="Claude" texto="Buen día. Ya te dejé algo listo." w={540} /></div>
          <div style={{position: 'absolute', left: 25, top: 590}}><Notif t={t} t0={w.manda} titulo="Claude · 07:00" texto="3 ideas de videos para hoy" w={540} /></div>
        </Telefono>
      </Abs>
      <Abs x={540} y={200}><Tipo t={t} t0={w.escribe - 0.05} texto="TE ESCRIBE PRIMERO" size={78} color={C.naranja} /></Abs>
      <Abs x={900} y={1180} style={{opacity: t >= w.levantes ? 1 : 0, transform: `translate(-50%,-50%) rotate(-8deg)`}}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 150, color: C.suave}}>zzz</div><div style={{fontFamily: F.pesada, fontSize: 44, color: C.suave}}>VOS</div></Abs>
      {ideas.map((d, i) => {
        const k = t01(f, (w.tres + i * 0.15) * fps, (w.tres + i * 0.15) * fps + 10);
        return (
          <Abs key={d} x={lerp(540, 240 + i * 300, k)} y={lerp(1000, 1390, k)} style={{opacity: t >= w.tres + i * 0.15 - 0.05 ? 1 : 0, transform: `translate(-50%,-50%) rotate(${(i - 1) * 4 * k}deg)`}}>
            <Tarjeta w={280} h={380} style={{padding: 22, border: `2px solid ${C.naranja}`}}>
              <div style={{fontFamily: F.pesada, fontSize: 30, color: C.naranja}}>IDEA {i + 1}</div>
              <div style={{margin: '14px 0'}}><Mini w={110} tono={i + 1} /></div>
              <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 26, color: C.tinta, lineHeight: 1.2}}>{d}</div>
            </Tarjeta>
          </Abs>
        );
      })}
      <Abs x={900} y={1100} style={{opacity: t >= w.pego ? 1 : 0}}><div style={{fontFamily: F.pesada, fontSize: 34, color: C.naranja, marginBottom: 8}}>PEGÓ AYER ↑</div><Tendencia t={t} t0={w.pego} w={300} h={160} /></Abs>

      {/* competencia: a uno le explota un video */}
      <Abs x={Z.compe[0] + 540} y={300}><Tipo t={t} t0={w.compe - 0.1} texto="TU COMPETENCIA" size={88} /></Abs>
      <Abs x={Z.compe[0] + 540} y={900} style={{display: 'grid', gridTemplateColumns: 'repeat(3, 250px)', gap: 30}}>
        {Array.from({length: 9}).map((_, i) => {
          const boom = i === 4 && t >= w.explota;
          return (
            <div key={i} style={{position: 'relative', transform: `scale(${boom ? pop(t, w.explota) * 1.15 : pop(t, w.revisa + i * 0.05, 0.25)})`, zIndex: boom ? 2 : 1}}>
              <div style={{width: 250, height: 300, borderRadius: 26, background: boom ? C.naranja : C.superficie, border: `2px solid ${boom ? C.naranja : C.borde}`, display: 'grid', placeItems: 'center'}}><Mini w={130} tono={i} play={!boom} />{boom && <div style={{position: 'absolute', fontFamily: F.pesada, fontSize: 90, color: '#fff'}}>↑</div>}</div>
              <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 26, color: C.suave, textAlign: 'center', marginTop: 8}}>@cuenta{i + 1}</div>
            </div>
          );
        })}
      </Abs>
      <Abs x={Z.compe[0] + 540} y={1330}><Sello t={t} t0={w.explota + 0.1} texto="¡EXPLOTÓ!" color={C.naranja} size={80} giro={-5} /></Abs>
      <Abs x={Z.compe[0] + 540} y={560}><Notif t={t} t0={w.avisa + 0.5} titulo="Claude" texto="A @cuenta5 le explotó un video. Te dejo el gancho." w={860} /></Abs>

      {/* comentarios → qué pide la gente */}
      <Abs x={Z.coment[0] + 540} y={260}><Tipo t={t} t0={w.coment - 0.1} texto="TUS COMENTARIOS" size={84} /></Abs>
      {comentarios.map((m, i) => {
        const k = t01(f, (w.pidiendo + i * 0.06) * fps, (w.pidiendo + 0.3 + i * 0.06) * fps);
        return <Abs key={m} x={Z.coment[0] + lerp(i % 2 ? 690 : 390, 540, k)} y={lerp(450 + i * 100, 1050, k)} style={{opacity: t >= w.lee + i * 0.12 ? 1 - k : 0, transform: `translate(-50%,-50%) scale(${1 - 0.6 * k})`}}><div style={{padding: '16px 26px', borderRadius: 26, background: C.superficie2, fontFamily: F.ui, fontWeight: 600, fontSize: 34, color: C.tinta, whiteSpace: 'nowrap'}}>💬 {m}</div></Abs>;
      })}
      <Abs x={Z.coment[0] + 540} y={1060} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.pidiendo + 0.1)})`}}>
        <Tarjeta w={800} h={360} style={{padding: 36, border: `2px solid ${C.naranja}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Logo marca="claude" size={60} /><span style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta}}>TE ESTÁN PIDIENDO</span></div>
          {['Paso a paso', 'Precios', 'Ejemplos de tu rubro'].map((x, i) => <div key={x} style={{marginTop: 18, fontFamily: F.ui, fontWeight: 700, fontSize: 40, color: C.tinta, opacity: t01(f, (w.pidiendo + 0.2 + i * 0.12) * fps, (w.pidiendo + 0.4 + i * 0.12) * fps)}}><span style={{color: C.naranja}}>{i + 1}.</span> {x}</div>)}
        </Tarjeta>
      </Abs>

      {/* antes de publicar te pregunta */}
      <Abs x={Z.preg[0] + 540} y={Z.preg[1] + 380}><Tipo t={t} t0={w.publicar - 0.1} texto="TE PREGUNTA" size={105} color={C.naranja} /></Abs>
      <Abs x={Z.preg[0] + 540} y={Z.preg[1] + 960} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.y)})`}}>
        <Tarjeta w={820} h={460} style={{padding: 44}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Logo marca="claude" size={70} /><span style={{fontFamily: F.pesada, fontSize: 44, color: C.tinta}}>¿Publico este video?</span></div>
          <div style={{display: 'flex', gap: 26, marginTop: 60}}>
            <div style={{flex: 1, padding: '30px 0', borderRadius: 30, textAlign: 'center', fontFamily: F.pesada, fontSize: 52, background: toque > 0.5 ? C.verde : C.naranja, color: '#fff', transform: `scale(${1 - 0.08 * Math.sin(Math.PI * toque)})`}}>{toque > 0.5 ? '✓ SÍ' : 'SÍ'}</div>
            <div style={{flex: 1, padding: '30px 0', borderRadius: 30, textAlign: 'center', fontFamily: F.pesada, fontSize: 40, background: C.superficie2, color: C.suave}}>TODAVÍA NO</div>
          </div>
        </Tarjeta>
      </Abs>
      <Abs x={Z.preg[0] + lerp(800, 330, toque)} y={Z.preg[1] + lerp(1400, 1110, toque)} style={{opacity: t >= w.pregunta ? 1 : 0}}><div style={{width: 90, height: 90, borderRadius: 45, background: 'rgba(244,239,230,0.85)', border: `6px solid ${C.fondo}`}} /></Abs>

      {/* no es un chat: es un empleado */}
      <Abs x={Z.emple[0] + 540} y={Z.emple[1] + 480} style={{position: 'absolute'}}>
        <div style={{position: 'relative', padding: '30px 60px', borderRadius: 60, background: C.superficie2, fontFamily: F.pesada, fontSize: 120, color: C.tinta, transform: `scale(${pop(t, w.no - 0.05)})`}}>CHAT<div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.chat} w={440} h={200} /></div></div>
      </Abs>
      <Abs x={Z.emple[0] + 540} y={Z.emple[1] + 1040} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.empleado - 0.05)})`}}>
        <Tarjeta w={820} h={420} style={{padding: 40}}>
          <div style={{fontFamily: F.pesada, fontSize: 40, color: C.suave, letterSpacing: 4}}>LLEGADA</div>
          {[['CLAUDE', '06:00', true, w.llega], ['VOS', '09:00', false, w.vos]].map(([n, h, ok, t0]) => (
            <div key={n as string} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 34, opacity: t01(f, ((t0 as number) - 0.1) * fps, (t0 as number) * fps + 4)}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 20}}>{ok ? <Logo marca="claude" size={80} /> : <div style={{width: 80, height: 80, borderRadius: 40, background: C.superficie2}} />}<span style={{fontFamily: F.pesada, fontSize: 56, color: C.tinta}}>{n as string}</span></div>
              <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 90, color: ok ? C.verde : C.suave}}>{h as string}</span>
            </div>
          ))}
        </Tarjeta>
      </Abs>
      <Abs x={Z.emple[0] + 760} y={Z.emple[1] + 780}><Sello t={t} t0={w.empleado} texto="EMPLEADO" color={C.verde} size={70} giro={6} /></Abs>
      <Cta c={c} o={Z.cta} w={cw} palabra="MAÑANA" />
    </Esqueleto>
  );
};
