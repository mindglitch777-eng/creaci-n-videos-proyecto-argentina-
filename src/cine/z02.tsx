import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, type Sfx} from './base';
import {Abs, Sello, Tachar, Tipo, pop, type PropsTL, type TL} from './kit2';
import {Tipeo} from './ocomun';
import {Comerciante} from '../fx/Comerciante';
import {Logo} from '../fx/Logo';
import {Robot} from '../fx/Robot';
import {AppClaude, Chip, Confeti, CtaZ, Estallido, Gancho, Globo, Rayos, ZVideo, ctaSfx, rafaga, useZ, type Plano} from './zcomun';

// Z02 "El 97% usa Claude como si fuera Google": estadio de 100 personas (97 grises, 3 encendidas) →
// pregunta pelada vs rol+contexto+ejemplo → split lista genérica vs guion listo.
const Persona: React.FC<{on: boolean; s?: number}> = ({on, s = 1}) => (
  <svg width={60 * s} height={84 * s} viewBox="0 0 60 84">
    <circle cx={30} cy={20} r={15} fill={on ? '#ffc83d' : '#8a8178'} />
    <path d="M6 84 Q6 42 30 42 Q54 42 54 84 Z" fill={on ? '#ff7a3d' : '#5e5750'} />
  </svg>
);

const Estadio: React.FC<{t: number; t0: number; on: number[]; brillo: number}> = ({t, t0, on, brillo}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 84px)', gap: '10px 10px'}}>
    {Array.from({length: 100}).map((_, i) => {
      const es = on.includes(i);
      const k = pop(t, t0 + (i % 10) * 0.012 + Math.floor(i / 10) * 0.02, 0.25);
      return <div key={i} style={{transform: `scale(${k * (es ? 1 + 0.25 * brillo : 1)})`, opacity: es ? 1 : 1 - 0.5 * brillo, display: 'grid', placeItems: 'center'}}><Persona on={es && brillo > 0} /></div>;
    })}
  </div>
);

export const Z02: React.FC<PropsTL> = ({timeline}) => (timeline ? <In tl={timeline} /> : <AbsoluteFill style={{background: C.fondo}} />);

const In: React.FC<{tl: TL}> = ({tl}) => {
  const z = useZ(tl);
  const {t, fps, W} = z;
  const w = {
    claude: W('Claude', 'gancho'), google: W('Google.'),
    t1: W('¿Vos'), tres1: W('tres', 't1'),
    t2: W('Le', 't2'), pregunta: W('pregunta'), cualquier: W('cualquier'),
    t3: W('El', 't3'), esto: W('esto:'),
    t4: W('le', 't4'), rol: W('rol,'), contexto: W('contexto'), ejemplo: W('ejemplo.'),
    t5: W('Mismo'), opuesto: W('opuesto.'),
    t6: W('Mirá'), t7: W('De', 't7'), generica: W('genérica,'), guion: W('guion'), grabar: W('grabar.'),
    t8: W('Ahora'), secreto: W('secreto'),
    cta: W('Comentá', 'cta'),
  };
  const ON = [23, 56, 88];
  const brillo = t >= w.tres1 ? Math.min(1, (t - w.tres1) / 0.25) : 0;

  const planos: Plano[] = [
    {t0: 0, color: '#74acdf', punch: [[w.google, 1.1, 540, 1000]], el: (
      <>
        <Rayos t={t} op={0.1} cy={1000} />
        <Abs x={540} y={240} style={{textAlign: 'center', transform: `translate(-50%,-50%) scale(${1 + 0.2 * Math.exp(-t * 9)})`}}>
          <span style={{fontFamily: F.pesada, fontSize: 330, color: '#ff4a3d', letterSpacing: -14, lineHeight: 0.85, textShadow: '0 12px 0 rgba(0,0,0,0.5)'}}>97</span>
          <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 250, color: '#ff4a3d'}}>%</span>
        </Abs>
        <Abs x={540} y={470}><div style={{fontFamily: F.pesada, fontSize: 64, color: C.tinta, whiteSpace: 'nowrap', textShadow: '0 6px 0 rgba(0,0,0,0.6)'}}>USA CLAUDE MAL</div></Abs>
        {/* Claude disfrazado de buscador */}
        <Abs x={540} y={850} style={{transform: `translate(-50%,-50%) scale(${1.15 - 0.15 * Math.min(1, t / 0.4)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, width: 900, padding: '30px 36px', borderRadius: 80, background: '#fff', boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,0.55)'}}>
            <Logo marca="claude" size={90} />
            <div style={{flex: 1, fontFamily: F.ui, fontWeight: 600, fontSize: 46, color: '#1a1714'}}><Tipeo t={t} t0={0.2} vel={0.06} texto="hola qué onda" /></div>
            <div style={{width: 54, height: 54, borderRadius: 27, border: '9px solid #8a8178', position: 'relative'}} />
          </div>
        </Abs>
        <Abs x={540} y={1110} style={{display: 'flex', alignItems: 'center', gap: 26, transform: `translate(-50%,-50%) scale(${t >= w.google - 0.1 ? pop(t, w.google - 0.1, 0.3) : 0})`}}>
          <div style={{fontFamily: F.pesada, fontSize: 70, color: C.tinta}}>=</div>
          <Logo marca="google" size={150} />
          <div style={{fontFamily: F.pesada, fontSize: 70, color: '#ff4a3d'}}>?!</div>
        </Abs>
        <Abs x={540} y={850}><Estallido t={t} t0={w.google} color="#74acdf" /></Abs>
      </>
    )},
    {t0: w.t1, color: '#ff7a3d', punch: [[w.tres1, 1.08, 540, 800]], el: (
      <>
        <Abs x={540} y={230}><Tipo t={t} t0={w.t1} texto="¿VOS SOS DEL" size={110} /></Abs>
        <Abs x={540} y={390}><Tipo t={t} t0={w.tres1 - 0.05} texto="3%?" size={170} color="#ffc83d" /></Abs>
        <Abs x={540} y={950}><Estadio t={t} t0={w.t1} on={ON} brillo={brillo} /></Abs>
      </>
    )},
    {t0: w.t2, color: '#ff4a3d', punch: [[w.cualquier, 1.1, 540, 900]], el: (
      <>
        <div style={{position: 'absolute', left: 70, top: 820}}><Comerciante tipo="novato" pose={t >= w.cualquier ? 'desesperado' : 'escribe'} cara={t >= w.cualquier ? 'asustado' : 'confundido'} size={400} desfase={3} /></div>
        <Abs x={600} y={600} style={{transform: 'translate(-50%,-50%)'}}>
          <AppClaude w={620} h={700}>
            <div style={{alignSelf: 'flex-end'}}><Globo t={t} t0={w.pregunta - 0.1} texto="dame ideas de videos" lado="der" w={380} color="#e9e2d6" size={32} /></div>
            {t >= w.cualquier - 0.1 && ['1. Hacé videos virales', '2. Usá tendencias', '3. Sé auténtico', '4. Publicá seguido'].map((x, i) => (
              <div key={x} style={{fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: '#6a6158', transform: `scale(${pop(t, w.cualquier + i * 0.08, 0.2)})`, transformOrigin: 'left'}}>{x}</div>
            ))}
          </AppClaude>
        </Abs>
        <Abs x={760} y={1250}><Sello t={t} t0={w.cualquier + 0.3} texto="CUALQUIER COSA" color={C.rojo} size={70} giro={-6} /></Abs>
      </>
    )},
    {t0: w.t3, color: '#ffc83d', punch: [[w.esto, 1.15, 540, 700]], el: (
      <>
        <Abs x={540} y={360}><Tipo t={t} t0={w.t3} texto="EL 3%" size={200} color="#ffc83d" /></Abs>
        <Abs x={540} y={540}><Tipo t={t} t0={w.esto - 0.2} texto="hace esto" size={120} serif /></Abs>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 140 + i * 280, top: 760, transform: `scale(${pop(t, w.t3 + 0.1 + i * 0.1, 0.3)})`}}><Comerciante tipo="pro" pose="festeja" cara="canchero" objeto="celular" size={300} desfase={i * 7} /></div>)}
      </>
    )},
    {t0: w.t4, color: '#3ddc84', punch: [[w.rol, 1.05], [w.contexto, 1.1], [w.ejemplo, 1.15, 540, 760]], el: (
      <>
        <Abs x={540} y={240}><Tipo t={t} t0={w.t4} texto="LA FÓRMULA" size={120} color={C.verde} /></Abs>
        {[['1', 'ROL', 'Sos guionista de videos virales', w.rol, '#74acdf'], ['2', 'CONTEXTO', 'Mi canal es de fútbol argentino', w.contexto, '#ff7a3d'], ['3', 'EJEMPLO', 'Así es un video que me funcionó…', w.ejemplo, '#ffc83d']].map(([n, l, txt, t0, c], i) => (
          <Abs key={l as string} x={540} y={520 + i * 270} style={{transform: `translate(-50%,-50%) scale(${t >= (t0 as number) - 0.05 ? pop(t, (t0 as number) - 0.05, 0.28) : 0})`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 26, width: 900, padding: '26px 30px', borderRadius: 30, background: '#14110f', border: `4px solid ${c as string}`, boxSizing: 'border-box'}}>
              <div style={{width: 100, height: 100, borderRadius: 26, background: c as string, display: 'grid', placeItems: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 80, color: '#0b0a09', flexShrink: 0}}>{n as string}</div>
              <div>
                <div style={{fontFamily: F.pesada, fontSize: 48, color: c as string}}>{l as string}</div>
                <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 34, color: C.tinta}}>{txt as string}</div>
              </div>
            </div>
          </Abs>
        ))}
      </>
    )},
    {t0: w.t5, color: '#74acdf', punch: [[w.opuesto, 1.12]], el: (
      <>
        <Abs x={540} y={260}><Tipo t={t} t0={w.t5} texto="MISMO CLAUDE" size={100} /></Abs>
        <Abs x={540} y={420}><Tipo t={t} t0={w.opuesto - 0.25} texto="resultado opuesto" size={100} serif color="#74acdf" /></Abs>
        <div style={{position: 'absolute', left: 120, top: 640, opacity: 0.55}}><Robot size={360} pose="flota" emocion="triste" desfase={2} /></div>
        <div style={{position: 'absolute', left: 580, top: 600, transform: `scale(${t >= w.opuesto ? pop(t, w.opuesto, 0.3) * 1.1 : 1})`}}><Robot size={380} pose="festeja" emocion="feliz" desfase={9} /></div>
        <Abs x={300} y={1150}><Chip t={t} t0={w.t5 + 0.2} texto="SIN FÓRMULA" color="#6a6158" size={40} /></Abs>
        <Abs x={780} y={1150}><Chip t={t} t0={w.opuesto} texto="CON FÓRMULA" color={C.verde} size={40} /></Abs>
      </>
    )},
    {t0: w.t6, color: '#ff7a3d', el: (
      <>
        <Abs x={540} y={700}><Tipo t={t} t0={w.t6} texto="MIRÁ LA" size={150} /></Abs>
        <Abs x={540} y={880}><Tipo t={t} t0={w.t6 + 0.2} texto="DIFERENCIA" size={150} color="#ff7a3d" /></Abs>
      </>
    )},
    {t0: w.t7, color: '#3ddc84', punch: [[w.guion, 1.06, 780, 800], [w.grabar, 1.1, 780, 900]], el: (
      <>
        <div style={{position: 'absolute', left: 540, top: 120, width: 6, height: 1300, background: 'rgba(255,255,255,0.25)'}} />
        <Abs x={280} y={200}><div style={{fontFamily: F.pesada, fontSize: 56, color: C.suave}}>ANTES</div></Abs>
        <Abs x={800} y={200}><div style={{fontFamily: F.pesada, fontSize: 56, color: C.verde}}>AHORA</div></Abs>
        <Abs x={280} y={650} style={{transform: 'translate(-50%,-50%) rotate(-3deg)'}}>
          <div style={{position: 'relative', width: 440, padding: 28, borderRadius: 22, background: '#2a2522', boxSizing: 'border-box'}}>
            {['• Hacé videos', '• Usá tendencias', '• Sé constante', '• Interactuá'].map((x) => <div key={x} style={{fontFamily: F.ui, fontWeight: 600, fontSize: 34, color: C.suave, lineHeight: 1.6}}>{x}</div>)}
            <Tachar t={t} t0={w.generica} w={440} h={280} />
          </div>
        </Abs>
        <Abs x={800} y={720} style={{transform: `translate(-50%,-50%) rotate(2deg) scale(${t >= w.guion - 0.1 ? pop(t, w.guion - 0.1, 0.3) : 0})`}}>
          <div style={{width: 470, padding: 28, borderRadius: 22, background: '#fff', boxSizing: 'border-box', borderTop: `16px solid ${C.verde}`}}>
            {[['GANCHO', '“El gol que nadie vio venir”'], ['ESCENA 1', 'Plano del arquero'], ['ESCENA 2', 'Repetición lenta'], ['CIERRE', '“¿Vos lo veías?”']].map(([a, b]) => (
              <div key={a} style={{marginBottom: 14}}><div style={{fontFamily: F.pesada, fontSize: 26, color: '#1faa59'}}>{a}</div><div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 36, color: '#1a1714', lineHeight: 1.1}}>{b}</div></div>
            ))}
          </div>
        </Abs>
        <Abs x={770} y={1220}><Sello t={t} t0={w.grabar} texto="LISTO PARA GRABAR" color={C.verde} size={40} giro={-4} /></Abs>
      </>
    )},
    {t0: w.t8, color: '#ffc83d', punch: [[w.secreto, 1.1]], el: (
      <>
        <Abs x={540} y={330}><Tipo t={t} t0={w.t8} texto="YA SOS DEL" size={120} /></Abs>
        <Abs x={540} y={950}><Estadio t={t} t0={-5} on={[...ON, 44]} brillo={1} /></Abs>
        <Abs x={540} y={500}><Tipo t={t} t0={w.secreto - 0.1} texto="3%" size={200} color="#ffc83d" /></Abs>
        <Confeti t={t} t0={w.secreto} n={30} />
      </>
    )},
    {t0: w.cta - 0.2, color: '#ff7a3d', el: <CtaZ z={z} />},
  ];
  const golpes = [w.google, w.tres1, w.cualquier, w.esto, w.ejemplo, w.opuesto, w.guion, w.secreto];
  const sfx: Sfx[] = [
    ...rafaga(0.2, 13, 0.06, 'tecla', 0.3),
    ...rafaga(w.t1, 12, 0.05, 'pop', 0.15), {f: w.tres1 * fps, s: 'ding', v: 0.45},
    ...rafaga(w.pregunta - 0.1, 8, 0.05, 'tecla', 0.3),
    ...[w.rol, w.contexto, w.ejemplo, w.guion].map((x) => ({f: x * fps, s: 'pop', v: 0.5})),
    {f: (w.t6 - 0.4) * fps, s: 'riser', v: 0.35}, {f: w.secreto * fps, s: 'ding', v: 0.45},
    ...ctaSfx(z),
  ];
  return <ZVideo tl={tl} planos={planos} golpes={golpes} sfx={sfx} resaltar={['noventa', 'Claude', 'Google', 'tres', 'cualquier', 'rol', 'contexto', 'ejemplo', 'opuesto', 'guion', 'secreto', 'COMUNIDAD']} />;
};
