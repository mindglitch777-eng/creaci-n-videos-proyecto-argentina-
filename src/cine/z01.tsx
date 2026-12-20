import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, lerp, t01, type Sfx} from './base';
import {Abs, Contador, Sello, Tachar, Telefono, Tipo, pop, type PropsTL} from './kit2';
import {Comerciante} from '../fx/Comerciante';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Chip, Confeti, CtaZ, Estallido, Fuego, Gancho, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z01 "Si pagaste un curso de IA, te estafaron": certificado en llamas → tips + PDF → 0 → sistema de robots → prueba.
const Certificado: React.FC<{w: number}> = ({w}) => (
  <div style={{width: w, height: w * 0.72, background: '#f4ead2', borderRadius: 10, border: '14px double #b8913a', boxSizing: 'border-box', padding: w * 0.06, textAlign: 'center', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', position: 'relative'}}>
    <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: w * 0.07, color: '#7a5a1a'}}>Certificado de</div>
    <div style={{fontFamily: F.pesada, fontSize: w * 0.085, color: '#2a1f0e', lineHeight: 1.05, marginTop: 8}}>MASTER EN IA<br />Y PROMPTS</div>
    <div style={{height: 4, background: '#b8913a', margin: `${w * 0.04}px ${w * 0.12}px`}} />
    <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: w * 0.045, color: '#7a5a1a'}}>“Hacete millonario con la IA”</div>
    <div style={{position: 'absolute', right: w * 0.06, bottom: w * 0.05, width: w * 0.16, height: w * 0.16, borderRadius: '50%', background: '#c9a23f', border: '6px solid #8a6a1f'}} />
  </div>
);

const PDF: React.FC<{w: number}> = ({w}) => (
  <div style={{width: w, height: w * 1.3, background: '#fff', borderRadius: 14, position: 'relative', boxShadow: '0 30px 70px rgba(0,0,0,0.55)', clipPath: `polygon(0 0, 72% 0, 100% 22%, 100% 100%, 0 100%)`}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: '42%', height: '22%', background: '#e2382b', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: w * 0.26, color: '#fff'}}>PDF</div>
    {[0.15, 0.24, 0.72, 0.81].map((y) => <div key={y} style={{position: 'absolute', left: '12%', right: '20%', top: `${y * 100}%`, height: 10, borderRadius: 5, background: '#ddd'}} />)}
  </div>
);

const TIPS = ['Usá emojis', 'Sé claro', 'Probá ChatGPT', 'Pedí 10 ideas', 'Sé constante', 'Usá hashtags', 'Escribí bien', 'Tip #47', 'Hacé preguntas', 'Usá roles'];

export const Z01: React.FC<PropsTL> = ({timeline}) => {
  if (!timeline) return <AbsoluteFill style={{background: C.fondo}} />;
  return <Z01In tl={timeline} />;
};

const Z01In: React.FC<{tl: NonNullable<PropsTL['timeline']>}> = ({tl}) => {
  const z = useZ(tl);
  const {t, f, fps, W} = z;
  const w = {
    estafaron: W('estafaron.'), t1: W('Y', 't1'), culpa: W('culpa'),
    t2: W('Te', 't2'), cien: W('cien'), pdf: W('PDF.'),
    t3: W('¿Cuántos'), cero: W('Cero.'),
    t4: W('Porque'), prompts: W('prompts.'),
    t5: W('Es', 't5'), sistema: W('sistema', 't5'), armado: W('armado.'),
    t6: W('Robots'), idea: W('idea,'), guion: W('guion'), titulo: W('título'), solos: W('solos.'),
    t7: W('Con'), millones: W('millones'), celular: W('celular.'),
    t8: W('Y', 't8'), ningun: W('ningún'), curso: W('curso.', 't8'),
    cta: W('Comentá', 'cta'),
  };

  const planos: Plano[] = [
    {t0: 0, color: '#ff4a3d', foco: '50% 60%', punch: [[w.estafaron, 1.12, 540, 1000]], el: (
      <>
        <Rayos t={t} color="#ffb03d" op={0.14} cy={1000} />
        <Gancho t={t} lineas={[['SI PAGASTE UN', '#f4efe6'], ['CURSO DE IA…', '#ffd23d']]} size={128} y={110} />
        <Abs x={540} y={930} style={{transform: `translate(-50%,-50%) rotate(${-6 + Math.sin(t * 3) * 2}deg)`}}>
          <div style={{position: 'relative'}}>
            <Certificado w={760} />
            <div style={{position: 'absolute', left: 0, bottom: 380 - 40 - Math.min(1, t / 2) * 240}}><Fuego t={t} w={760} h={300 + Math.min(1, t / 2) * 240} /></div>
          </div>
        </Abs>
        <Abs x={540} y={1290}><Sello t={t} t0={w.estafaron} texto="TE ESTAFARON" color={C.rojo} size={120} giro={-7} /></Abs>
      </>
    )},
    {t0: w.t1, color: '#3ddc84', punch: [[w.culpa, 1.1, 540, 900]], el: (
      <>
        <div style={{position: 'absolute', left: 140, top: 640}}><Comerciante tipo="novato" pose={t >= w.culpa ? 'festeja' : 'desesperado'} cara={t >= w.culpa ? 'feliz' : 'asustado'} size={560} desfase={4} /></div>
        <Abs x={540} y={330}><Tipo t={t} t0={w.t1} texto="NO ES" size={170} /></Abs>
        <Abs x={540} y={500}><Tipo t={t} t0={w.culpa - 0.1} texto="CULPA TUYA" size={150} color={C.verde} /></Abs>
        <Abs x={850} y={760} style={{transform: `translate(-50%,-50%) rotate(8deg) scale(${pop(t, w.culpa, 0.3)})`}}>
          <div style={{padding: '18px 26px', borderRadius: 22, background: '#1a1714', border: '4px solid #ffd23d', fontFamily: F.pesada, fontSize: 38, color: '#ffd23d', textAlign: 'center', lineHeight: 1.1}}>MÉTODO<br />SECRETO<br /><span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 44, color: C.tinta}}>USD 997</span></div>
        </Abs>
      </>
    )},
    {t0: w.t2, color: '#ffc83d', punch: [[w.pdf, 1.15, 540, 1050]], el: (
      <>
        <Abs x={540} y={330} style={{textAlign: 'center'}}>
          <Contador t={t} t0={w.cien - 0.2} t1={w.cien + 0.6} b={100} size={230} color="#ffc83d" />
          <div style={{fontFamily: F.pesada, fontSize: 70, color: C.tinta, marginTop: -20}}>TIPS SUELTOS</div>
        </Abs>
        {Array.from({length: 22}).map((_, i) => {
          const t0 = w.cien - 0.2 + i * 0.05, cae = Math.max(0, t - t0);
          const y = Math.min(1250 - (i % 4) * 70, -120 + cae * cae * 4200);
          return t >= t0 ? <Abs key={i} x={140 + ((i * 173) % 800)} y={y} style={{transform: `translate(-50%,-50%) rotate(${((i * 37) % 50) - 25}deg)`}}><div style={{padding: '14px 22px', borderRadius: 14, background: '#2a2522', border: '2px solid rgba(255,255,255,0.12)', fontFamily: F.ui, fontWeight: 700, fontSize: 30, color: C.suave, whiteSpace: 'nowrap'}}>{TIPS[i % TIPS.length]}</div></Abs> : null;
        })}
        {t >= w.pdf - 0.15 && <Abs x={540} y={lerp(-400, 980, t01(f, (w.pdf - 0.15) * fps, w.pdf * fps, (x) => x * x))} style={{transform: 'translate(-50%,-50%) rotate(-4deg)'}}><PDF w={330} /></Abs>}
        <Abs x={540} y={1000}><Estallido t={t} t0={w.pdf} color="#ffc83d" /></Abs>
      </>
    )},
    {t0: w.t3, color: '#74acdf', punch: [[w.cero, 1.25, 540, 760]], el: (
      <>
        <Abs x={540} y={300}><Tipo t={t} t0={w.t3} texto="¿CUÁNTOS USASTE?" size={96} /></Abs>
        <Abs x={540} y={800} style={{transform: `translate(-50%,-50%) scale(${t >= w.cero ? pop(t, w.cero, 0.3) : 0})`}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 720, lineHeight: 0.8, color: '#74acdf'}}>0</div>
        </Abs>
        <div style={{position: 'absolute', left: 690, top: 900}}><Comerciante tipo="novato" pose="quieto" cara="confundido" size={330} desfase={9} /></div>
        {TIPS.slice(0, 5).map((x, i) => <Abs key={x} x={200 + i * 40} y={1000 + i * 70 + Math.max(0, t - w.cero) * 900} style={{transform: `translate(-50%,-50%) rotate(${i * 9 - 18}deg)`, opacity: 0.6}}><div style={{padding: '10px 18px', borderRadius: 12, background: '#2a2522', fontFamily: F.ui, fontWeight: 700, fontSize: 26, color: C.suave}}>{x}</div></Abs>)}
      </>
    )},
    {t0: w.t4, color: '#ff4a3d', punch: [[w.prompts, 1.12]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t4} texto="EL SECRETO" size={130} /></Abs>
        <Abs x={540} y={400}><Tipo t={t} t0={w.t4 + 0.2} texto="no son los prompts" size={100} serif color="#ff8a7a" /></Abs>
        {['“Actuá como experto…”', '“Dame 10 ideas de…”', '“Escribí un post sobre…”'].map((p, i) => (
          <Abs key={p} x={540} y={720 + i * 190} style={{transform: `translate(-50%,-50%) rotate(${i % 2 ? 2 : -2}deg) scale(${pop(t, w.t4 + 0.25 + i * 0.12, 0.25)})`}}>
            <div style={{position: 'relative', width: 760, padding: '30px 36px', borderRadius: 24, background: '#fff', fontFamily: F.ui, fontWeight: 650, fontSize: 40, color: '#1a1714', boxSizing: 'border-box'}}>{p}<Tachar t={t} t0={w.prompts + i * 0.08} w={760} h={110} /></div>
          </Abs>
        ))}
      </>
    )},
    {t0: w.t5, color: '#ff7a3d', punch: [[w.sistema, 1.08], [w.armado, 1.18, 540, 900]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t5} texto="EL SISTEMA" size={124} color="#ff7a3d" /></Abs>
        {/* engranajes que encajan */}
        {[[330, 880, 300, 1], [660, 760, 220, -1.36], [700, 1080, 170, 1.76]].map(([x, y, r, v], i) => {
          const k = pop(t, w.t5 + i * 0.12, 0.3);
          return (
            <Abs key={i} x={x} y={y} style={{transform: `translate(-50%,-50%) scale(${k}) rotate(${t * 90 * v}deg)`}}>
              <svg width={r * 2.3} height={r * 2.3} viewBox="-115 -115 230 230">
                {Array.from({length: 12}).map((_, j) => <rect key={j} x={-14} y={-112} width={28} height={30} rx={4} fill={['#ff7a3d', '#ffc83d', '#74acdf'][i]} transform={`rotate(${j * 30})`} />)}
                <circle r={88} fill={['#ff7a3d', '#ffc83d', '#74acdf'][i]} /><circle r={30} fill="#0b0a09" />
              </svg>
            </Abs>
          );
        })}
        <Abs x={330} y={880}><div style={{transform: `scale(${pop(t, w.armado, 0.3)})`}}><Logo marca="claude" size={140} /></div></Abs>
        <Abs x={540} y={1360}><Sello t={t} t0={w.armado} texto="ARMADO" color={C.verde} size={100} giro={-5} /></Abs>
      </>
    )},
    {t0: w.t6, color: '#ffc83d', punch: [[w.idea, 1.06, 220, 820], [w.guion, 1.06, 540, 820], [w.titulo, 1.06, 860, 820], [w.solos, 1]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t6} texto="ROBOTS DE CLAUDE" size={82} color="#ffc83d" /></Abs>
        {[['IDEA', w.idea, '“¿Por qué nadie habla de esto?”', '#74acdf'], ['GUION', w.guion, 'Gancho · 3 datos · cierre', '#ff7a3d'], ['TÍTULO', w.titulo, '“Lo que tu jefe no te dice”', '#3ddc84']].map(([l, t0, txt, c], i) => {
          const x = 200 + i * 340;
          const on = t >= (t0 as number);
          return (
            <React.Fragment key={l as string}>
              <div style={{position: 'absolute', left: x - 120, top: 560}}><Robot size={240} pose={on ? 'trabaja' : 'flota'} emocion={on ? 'enfocado' : 'normal'} desfase={i * 11} /></div>
              <Abs x={x} y={1000} style={{transform: `translate(-50%,-50%) scale(${on ? pop(t, t0 as number, 0.3) : 0}) rotate(${(i - 1) * 4}deg)`}}>
                <div style={{width: 300, minHeight: 250, padding: 22, borderRadius: 22, background: '#fff', borderTop: `16px solid ${c as string}`, boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
                  <div style={{fontFamily: F.pesada, fontSize: 40, color: '#1a1714'}}>{l as string}</div>
                  <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 36, color: '#3a332c', lineHeight: 1.15, marginTop: 10}}>{txt as string}</div>
                </div>
              </Abs>
            </React.Fragment>
          );
        })}
        <Abs x={540} y={1320}><Sello t={t} t0={w.solos} texto="SOLOS" color={C.verde} size={110} giro={4} /></Abs>
      </>
    )},
    {t0: w.t7, color: '#3ddc84', punch: [[w.millones, 1.1, 700, 700]], el: (
      <>
        <Abs x={300} y={800} style={{transform: `translate(-50%,-50%) rotate(-5deg) scale(${pop(t, w.t7, 0.3)})`}}><Telefono w={380} src="pruebas/canal-a-vistas-totales.jpg" /></Abs>
        <Abs x={740} y={560} style={{textAlign: 'center'}}>
          <Contador t={t} t0={w.millones - 0.3} t1={w.millones + 0.9} b={2798400} size={110} color={C.verde} />
          <div style={{fontFamily: F.pesada, fontSize: 64, color: C.tinta}}>VISTAS</div>
        </Abs>
        <Abs x={740} y={830}><Sello t={t} t0={w.millones + 0.5} texto="REAL" color={C.verde} size={90} giro={-6} /></Abs>
        <Abs x={740} y={1120} style={{transform: `translate(-50%,-50%) scale(${t >= w.celular - 0.1 ? pop(t, w.celular - 0.1, 0.3) : 0})`}}>
          <div style={{padding: '22px 34px', borderRadius: 26, background: '#ff7a3d', fontFamily: F.pesada, fontSize: 52, color: '#0b0a09', textAlign: 'center', lineHeight: 1.05}}>SOLO CON<br />EL CELULAR</div>
        </Abs>
        <Confeti t={t} t0={w.millones + 0.3} n={24} />
      </>
    )},
    {t0: w.t8, color: '#74acdf', punch: [[w.ningun, 1.12, 540, 900]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t8} texto="NO ESTÁ EN" size={120} /></Abs>
        <Abs x={540} y={410}><Tipo t={t} t0={w.ningun - 0.1} texto="NINGÚN CURSO" size={100} color="#74acdf" /></Abs>
        {['CURSO IA PRO', 'MASTER PROMPTS', 'IA EN 30 DÍAS', 'MÉTODO SECRETO'].map((c, i) => (
          <Abs key={c} x={250 + (i % 2) * 580} y={760 + Math.floor(i / 2) * 330} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.t8 + 0.1 + i * 0.08, 0.25)})`}}>
            <div style={{position: 'relative', width: 420, height: 260, borderRadius: 24, background: '#1d1a17', border: '3px solid rgba(255,255,255,0.14)', display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 42, color: C.suave}}>{c}<Tachar t={t} t0={w.ningun + i * 0.1} w={420} h={260} /></div>
          </Abs>
        ))}
        <Abs x={540} y={920}><Chip t={t} t0={w.curso} texto="SISTEMA ✓" color="#ff7a3d" size={64} /></Abs>
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];

  const golpes = [w.estafaron, w.culpa, w.pdf, w.cero, w.prompts, w.armado, w.solos, w.millones, w.ningun];
  const sfx: Sfx[] = [
    ...rafaga(0.1, 6, 0.3, 'tic', 0.15),
    ...rafaga(w.cien - 0.2, 14, 0.06, 'pop', 0.2),
    {f: w.cero * fps, s: 'sub', v: 0.6},
    ...[0, 1, 2].map((i) => ({f: (w.prompts + i * 0.08) * fps, s: 'tecla', v: 0.4})),
    ...[w.idea, w.guion, w.titulo].map((x) => ({f: x * fps, s: 'pop', v: 0.5})),
    ...rafaga(w.millones - 0.3, 14, 0.07, 'tic', 0.25), {f: (w.millones + 0.5) * fps, s: 'ding', v: 0.4},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['curso', 'estafaron', 'culpa', 'cien', 'Cero', 'sistema', 'Claude', 'millones', 'celular', 'ningún', 'COMUNIDAD']} />;
};
