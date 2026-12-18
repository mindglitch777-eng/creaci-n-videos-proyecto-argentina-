import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, t01, type Sfx} from './base';
import {Abs, Puesto, Sello, Tachar, Tarjeta, Tipo, pop, type Llave, type PropsTL} from './kit2';
import {Cta, Esqueleto, Tipeo, ctaLlaves, ctaSfx, ctaW, useCtx} from './ocomun';
import {Logo} from '../fx/Logo';

// o01 "La pirámide": un solo mundo = pirámide de 5 pisos de cómo se usa Claude. La cámara sube piso por piso.
const YC = (i: number) => 4400 - i * 1000; // centro de cada piso (0 = abajo)
const AN = (i: number) => 2700 - i * 480;
const CTA = [2600, 1600] as const;

const Piso: React.FC<{i: number; t: number; t0: number; activo: boolean; children?: React.ReactNode}> = ({i, t, t0, activo, children}) => {
  const ab = AN(i), ar = i === 4 ? 140 : AN(i + 1);
  const k = t01(t * 30, t0 * 30, t0 * 30 + 10);
  return (
    <div style={{position: 'absolute', left: -ab / 2, top: YC(i) - 450, width: ab, height: 900, opacity: 0.25 + 0.75 * k}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${(ab - ar) / 2}px 0, ${(ab + ar) / 2}px 0, 100% 100%, 0 100%)`, background: activo ? '#1d1a17' : C.superficie, borderBottom: `6px solid ${activo ? C.naranja : C.borde}`}} />
      <div style={{position: 'absolute', left: (ab - ar) / 2 - 10, top: 30, fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: activo ? C.naranja : C.suave, transform: 'translateX(-100%)', whiteSpace: 'nowrap'}}>piso {i + 1}</div>
      <div style={{position: 'absolute', left: ab / 2, top: 450}}>{children}</div>
    </div>
  );
};

const Punto: React.FC<{x: number; y: number; on: boolean; naranja?: boolean}> = ({x, y, on, naranja}) => (
  <div style={{position: 'absolute', left: x - 13, top: y - 13, width: 26, height: 26, borderRadius: 13, background: naranja ? C.naranja : C.tinta, opacity: on ? 0.85 : 0, transform: `scale(${on ? 1 : 0.2})`}} />
);

export const O01: React.FC<PropsTL> = ({timeline}) => {
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const c = useCtx(timeline);
  const {t, f, fps, W} = c;
  const w = {
    casi: W('Casi', 'gancho'), todos: W('todos', 'gancho'), piso: W('piso', 'gancho'), piram: W('pirámide.', 'gancho'), vos: W('¿Vos', 'gancho'), estas: W('estás?', 'gancho'),
    abajo: W('Abajo'), pregun: W('preguntás'), google: W('Google.'), ahi: W('Ahí'), mundo: W('mundo.'),
    piso2: W('piso', 'p2'), contexto: W('contexto.'), quien: W('Quién'), vendes: W('vendés'), hablas: W('hablás.'),
    mas3: W('Más', 'p3'), proyecto: W('Proyecto'), archivos: W('archivos,'), repetirle: W('repetirle'), nunca: W('nunca'),
    despues: W('Después:'), conect: W('conectores.'), mail: W('mail,'), calend: W('calendario'), planillas: W('planillas.'),
    punta: W('punta,'), pocos: W('pocos:'), equipo: W('equipo'), robots: W('robots'), puesto: W('puesto.'),
  };
  const cw = ctaW(W, 'PIRÁMIDE', true);
  const K: Llave[] = [
    [0, 0, 4500, 1.15], [w.todos, 0, 4520, 0.95, -2], [w.piso, 0, 4420, 0.7], [w.piram, 0, 2350, 0.355], [w.vos, 0, 2450, 0.42, 2],
    [w.abajo, 0, 4380, 1.0], [w.google, 0, 4250, 1.3, -2], [w.ahi, 0, 4560, 0.85],
    [w.piso2, 0, 3400, 1.0], [w.quien, 0, 3420, 1.15, 2], [w.hablas, 0, 3450, 0.95],
    [w.mas3, 0, 2400, 1.05], [w.archivos, 0, 2300, 1.25, -2], [w.nunca, 0, 2560, 1.15, 2],
    [w.despues, 0, 1400, 1.0], [w.mail, -300, 1430, 1.35], [w.calend, 0, 1360, 1.35, 2], [w.planillas, 300, 1430, 1.35, -2],
    [w.punta, 0, 380, 1.05], [w.equipo, 0, 470, 1.15, 2], [w.puesto, 0, 2350, 0.355],
    ...ctaLlaves(CTA, cw),
  ];
  const golpes = [w.piram, w.google, w.contexto, w.proyecto, w.conect, w.pocos, w.puesto, cw.palabra];
  const sfx: Sfx[] = [{f: 0, s: 'sub', v: 0.7}];
  for (let i = 0; i < 14; i++) sfx.push({f: (w.todos + i * 0.04) * fps, s: 'tic', v: 0.22});
  for (let i = 0; i < 18; i++) sfx.push({f: (w.pregun + i * 0.045) * fps, s: 'tecla', v: 0.25});
  [w.quien, w.vendes, w.hablas, w.archivos, w.mail, w.calend, w.planillas].forEach((x) => sfx.push({f: x * fps, s: 'pop', v: 0.45}));
  [0, 1, 2].forEach((i) => sfx.push({f: (w.robots + i * 0.15) * fps, s: 'pop', v: 0.5}));
  sfx.push({f: w.vos * fps, s: 'ding', v: 0.35}, ...ctaSfx(cw, fps, 'PIRÁMIDE'));

  // gente: muchos abajo, casi nadie arriba
  const gente: {x: number; y: number; i: number}[] = [];
  const cupo = [150, 34, 12, 5, 3];
  cupo.forEach((n, i) => { for (let j = 0; j < n; j++) { const r = Math.sin(j * 12.9898 + i * 78.233) * 43758.5453; const fr = r - Math.floor(r); const fr2 = Math.abs(Math.sin(j * 4.1 + i) * 9999) % 1; gente.push({i, x: (fr - 0.5) * (AN(i) - 520) * (0.55 + 0.45 * fr2), y: YC(i) + 260 + fr2 * 140}); } });
  const pinPiso = t < w.vos ? -1 : t < w.estas ? Math.floor(((t - w.vos) / 0.22)) % 5 : 0;
  const pinY = pinPiso < 0 ? YC(0) : YC(pinPiso);
  const act = (i: number) => (i === 0 ? t < w.piso2 : i === 1 ? t >= w.piso2 && t < w.mas3 : i === 2 ? t >= w.mas3 && t < w.despues : i === 3 ? t >= w.despues && t < w.punta : t >= w.punta);
  const nuncaBubbles = ['Te repito: vendo tortas…', 'Como te dije antes…', 'Otra vez: mi negocio es…'];
  return (
    <Esqueleto tl={timeline} K={K} golpes={golpes} sfx={sfx} resaltar={['Claude', 'Google', 'contexto', 'Proyecto', 'conectores', 'robots', 'puesto', 'Kit', 'PIRÁMIDE', 'pirámide']}>
      {[0, 1, 2, 3, 4].map((i) => <Piso key={i} i={i} t={t} t0={i === 0 ? 0 : w.piram - 0.1 + i * 0.08} activo={act(i)} />)}
      {gente.map((g, j) => <Punto key={j} x={g.x} y={g.y} on={g.i === 0 ? t >= w.todos + (j % 150) * 0.004 : t >= w.piram + g.i * 0.1} naranja={g.i === 4} />)}

      {/* gancho */}
      {t < w.abajo - 0.1 && <Abs x={0} y={YC(0) - 230}><Tipo t={t} t0={0} texto="CASI TODOS" size={190} /></Abs>}
      <Abs x={0} y={YC(0) - 60} style={{opacity: t01(f, w.piso * fps, w.piso * fps + 6) * (t < w.abajo - 0.1 ? 1 : 0)}}><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 90, color: C.naranja, whiteSpace: 'nowrap'}}>en el piso más bajo</div></Abs>
      {t >= w.vos && t < w.abajo + 0.2 && (
        <Abs x={AN(4) / 2 + 420} y={pinY} style={{display: 'flex', alignItems: 'center', gap: 30, transform: 'translate(-50%,-50%)'}}>
          <div style={{width: 0, height: 0, borderRight: '90px solid ' + C.naranja, borderTop: '60px solid transparent', borderBottom: '60px solid transparent'}} />
          <div style={{fontFamily: F.pesada, fontSize: 170, color: C.naranja}}>¿VOS?</div>
        </Abs>
      )}

      {/* piso 1: como Google */}
      <Abs x={0} y={YC(0) - 180} style={{opacity: t01(f, (w.abajo - 0.1) * fps, w.abajo * fps + 4), display: t >= w.abajo - 0.2 ? 'block' : 'none'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, width: 980, padding: '30px 40px', borderRadius: 80, background: '#f4efe6', boxSizing: 'border-box', transform: 'translate(-50%,-50%)', position: 'absolute'}}>
          <div style={{transform: `scale(${t >= w.google ? 0 : 1})`, position: 'absolute', left: 40}}><Logo marca="claude" size={80} ficha={false} color={C.naranja} /></div>
          <div style={{transform: `scale(${pop(t, w.google, 0.3)})`}}><Logo marca="google" size={80} ficha={false} /></div>
          <Tipeo t={t} t0={w.pregun} texto="precio del dólar hoy" style={{fontFamily: F.ui, fontWeight: 600, fontSize: 50, color: '#222'}} />
        </div>
      </Abs>
      <Abs x={0} y={YC(0) + 60}><Sello t={t} t0={w.mundo} texto="ACÁ ESTÁ CASI TODO EL MUNDO" color={C.rojo} size={56} giro={-3} /></Abs>

      {/* piso 2: contexto */}
      <Abs x={0} y={YC(1) - 250}><Tipo t={t} t0={w.contexto - 0.1} texto="CONTEXTO" size={150} color={C.naranja} /></Abs>
      <Abs x={0} y={YC(1) + 30} style={{display: 'flex', gap: 26}}>
        {[['QUIÉN SOS', w.quien], ['QUÉ VENDÉS', w.vendes], ['CÓMO HABLÁS', w.hablas]].map(([l, t0]) => (
          <div key={l as string} style={{transform: `scale(${pop(t, t0 as number)})`}}>
            <Tarjeta w={330} h={170} style={{display: 'grid', placeItems: 'center', border: `2px solid ${C.naranja}`}}>
              <div style={{fontFamily: F.pesada, fontSize: 40, color: C.tinta, textAlign: 'center'}}>{l as string}<div style={{color: C.verde, fontSize: 46}}>✓</div></div>
            </Tarjeta>
          </div>
        ))}
      </Abs>

      {/* piso 3: Proyecto con archivos */}
      <Abs x={-180} y={YC(2) - 120} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.proyecto - 0.05)})`}}>
        <Tarjeta w={520} h={420} style={{padding: 36, border: `2px solid ${C.naranja}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Logo marca="claude" size={70} /><span style={{fontFamily: F.pesada, fontSize: 54, color: C.tinta}}>PROYECTO</span></div>
          {['lista-de-precios.pdf', 'mi-marca.docx', 'clientes.xlsx'].map((a, i) => {
            const k = t01(f, (w.archivos + i * 0.12) * fps, (w.archivos + i * 0.12) * fps + 8);
            return <div key={a} style={{marginTop: 20, padding: '14px 20px', borderRadius: 16, background: C.superficie2, fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: C.tinta, opacity: k, transform: `translate(${(1 - k) * 500}px, ${(1 - k) * -80}px)`}}>📄 {a}</div>;
          })}
        </Tarjeta>
      </Abs>
      <Abs x={330} y={YC(2) - 60} style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        {nuncaBubbles.map((b, i) => (
          <div key={b} style={{position: 'relative', opacity: t01(f, (w.repetirle - 0.3 + i * 0.1) * fps, (w.repetirle + i * 0.1) * fps)}}>
            <div style={{padding: '18px 26px', borderRadius: 26, background: C.superficie2, fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: C.suave, whiteSpace: 'nowrap'}}>{b}</div>
            <div style={{position: 'absolute', inset: 0}}><Tachar t={t} t0={w.nunca + i * 0.08} w={460} h={70} /></div>
          </div>
        ))}
      </Abs>

      {/* piso 4: conectores */}
      <Abs x={0} y={YC(3) - 250} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.conect - 0.1)})`}}><Logo marca="claude" size={170} /></Abs>
      <svg style={{position: 'absolute', left: -600, top: YC(3) - 450, overflow: 'visible'}} width={1200} height={900}>
        {[[300, w.mail], [600, w.calend], [900, w.planillas]].map(([x, t0], i) => { const k = t01(f, (t0 as number) * fps - 4, (t0 as number) * fps + 4); return <path key={i} d={`M600 290 L${x} 560`} stroke={C.naranja} strokeWidth={8} strokeDasharray={420} strokeDashoffset={420 * (1 - k)} fill="none" />; })}
      </svg>
      {[[-300, 'gmail', w.mail, 'MAIL'], [0, 'googlecalendar', w.calend, 'CALENDARIO'], [300, '', w.planillas, 'PLANILLAS']].map(([x, m, t0, l]) => (
        <Abs key={l as string} x={x as number} y={YC(3) + 210} style={{transform: `translate(-50%,-50%) scale(${pop(t, t0 as number)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          {m ? <Logo marca={m as string} size={150} /> : (
            <div style={{width: 150, height: 150, borderRadius: 36, background: '#1f9d55', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, padding: 26, boxSizing: 'border-box'}}>{Array.from({length: 9}).map((_, j) => <div key={j} style={{background: 'rgba(255,255,255,0.85)', borderRadius: 4}} />)}</div>
          )}
          <div style={{fontFamily: F.pesada, fontSize: 36, color: C.tinta}}>{l as string}</div>
        </Abs>
      ))}

      {/* piso 5: equipo de robots */}
      <Abs x={0} y={YC(4) - 200}><Sello t={t} t0={w.pocos} texto="MUY POCOS" color={C.naranja} size={64} giro={-4} /></Abs>
      {['VENTAS', 'CONTENIDO', 'CLIENTES'].map((r, i) => (
        <Abs key={r} x={(i - 1) * 250} y={YC(4) + 110}><Puesto t={t} t0={w.robots + i * 0.15} rotulo={r} size={150} /></Abs>
      ))}
      <Abs x={0} y={-330} style={{opacity: t >= w.puesto ? 1 : 0, transform: `translate(-50%,-50%) scale(${pop(t, w.puesto, 0.3)})`}}>
        <div style={{fontFamily: F.pesada, fontSize: 260, color: C.naranja, whiteSpace: 'nowrap'}}>¿Y VOS?</div>
      </Abs>
      <Cta c={c} o={CTA} w={cw} palabra="PIRÁMIDE" />
    </Esqueleto>
  );
};
