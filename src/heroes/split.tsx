import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Grano} from './pro';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';

// PANTALLA PARTIDA "Claude ahora maneja el Instagram de tu negocio": formato del outlier ~185x (ai.zygis).
// Arriba una tarjeta de interfaz que cambia con cada frase (literal); abajo la persona en su escritorio, que no cambia.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const ROSA = '#ff3d7f';
const VERDE = '#1f9d55';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const rebote = Easing.out(Easing.back(2));
const CORTE = 980; // línea que divide arriba (interfaz) y abajo (persona)

export type ModoSplit = 'conecta' | 'semana' | 'texto' | 'comentarios' | 'hora' | 'aprobar' | 'kit';

// Mitad de abajo: escritorio de noche, biblioteca, lámpara verde, y la persona hablando a cámara.
const Escritorio: React.FC<{f: number; expresion: 'neutral' | 'sorpresa' | 'feliz' | 'concentrado'}> = ({f, expresion}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: CORTE, bottom: 0, overflow: 'hidden', background: 'linear-gradient(180deg, #2a1d14, #120c08)'}}>
    {/* biblioteca */}
    {[0, 1, 2].map((r) => (
      <div key={r} style={{position: 'absolute', left: 0, right: 0, top: 30 + r * 170, height: 150, borderBottom: '14px solid #4a3020', display: 'flex', alignItems: 'flex-end', gap: 6, padding: '0 30px', opacity: 0.75}}>
        {Array.from({length: 26}, (_, k) => <div key={k} style={{width: 18 + random(`lw${r}${k}`) * 22, height: 80 + random(`lh${r}${k}`) * 60, background: ['#5b2c2c', '#24405e', '#6b5a2e', '#2e4a3a', '#7a6a58'][Math.floor(random(`lc${r}${k}`) * 5)], borderRadius: 3}} />)}
      </div>
    ))}
    {/* lámpara verde de banquero */}
    <div style={{position: 'absolute', right: 40, top: 360}}>
      <div style={{position: 'absolute', left: -140, top: -120, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, #ffd88a66, transparent 65%)'}} />
      <div style={{width: 180, height: 70, borderRadius: '90px 90px 10px 10px', background: 'linear-gradient(180deg, #1fbf5a, #0b6b2e)', boxShadow: '0 20px 40px #ffd88a55'}} />
      <div style={{width: 10, height: 140, background: '#c9a24a', marginLeft: 85}} />
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, transparent 30%, #000c 95%)'}} />
    <div style={{position: 'absolute', left: 540 - 450, top: 60}}>
      <Persona f={f} size={900} expresion={expresion} luz="#ffd88a" habla anteojos barba ropa="#1b1b22" peinado="corto" pelo="#8a5a2b" piel="#e0b394" id="split" />
    </div>
    {/* micrófono de solapa peludo, como en el original */}
    <div style={{position: 'absolute', left: 540 - 60, bottom: -40, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle, #777, #333 70%)', filter: 'blur(2px)'}} />
  </div>
);

const Chip: React.FC<{texto: string; color: string; t: number; activo?: boolean}> = ({texto, color, t, activo}) => (
  <div style={{padding: '14px 26px', borderRadius: 18, background: color, color: 'white', fontWeight: 800, fontSize: 30, transform: `scale(${t}) translateY(${activo ? -8 : 0}px)`, boxShadow: activo ? `0 0 30px ${color}` : '0 6px 14px #0004', opacity: t}}>{texto}</div>
);

// La tarjeta blanca de arriba, con el cable Claude → Instagram siempre presente.
const Tarjeta: React.FC<{f: number; children?: React.ReactNode; chipActivo?: number; chipsDesde?: number; fijo?: boolean}> = ({f, children, chipActivo, chipsDesde = 999, fijo}) => {
  const cable = fijo ? 1 : t01(f, 4, 18);
  const chips: [string, string][] = [['Reels', '#e5486b'], ['Textos', '#7b5cff'], ['Respuestas', '#1e88e5'], ['Horario', NARANJA], ['Aprobado ✓', VERDE]];
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 150, height: 780, borderRadius: 40, background: 'linear-gradient(180deg, #ffffff, #f2efff)', boxShadow: '0 40px 90px #000c', overflow: 'hidden', color: '#1a1a2a'}}>
      <div style={{position: 'absolute', left: 70, top: 50, textAlign: 'center'}}><Logo marca="claude" size={170} /><div style={{fontWeight: 700, fontSize: 32, marginTop: 10}}>Claude</div></div>
      <div style={{position: 'absolute', right: 70, top: 50, textAlign: 'center'}}><Logo marca="instagram" size={170} /><div style={{fontWeight: 700, fontSize: 32, marginTop: 10}}>Instagram</div></div>
      <svg width={980} height={300} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M 250 140 C 400 60, 560 220, 730 140" fill="none" stroke={NARANJA} strokeWidth={8} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - cable)} />
      </svg>
      {cable >= 1 && <div style={{position: 'absolute', left: 250 + 480 * ((f % 30) / 30), top: 140 - 12 + Math.sin(((f % 30) / 30) * Math.PI * 2) * -20, width: 24, height: 24, borderRadius: 12, background: NARANJA, boxShadow: `0 0 16px ${NARANJA}`}} />}
      <div style={{position: 'absolute', left: 30, right: 30, top: 290, display: 'flex', justifyContent: 'space-between'}}>
        {chips.map(([t, c], k) => <Chip key={t} texto={t} color={c} t={t01(f, chipsDesde + k * 3, chipsDesde + k * 3 + 8, rebote)} activo={chipActivo === k} />)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, bottom: 0}}>{children}</div>
    </div>
  );
};

// Cada modo dibuja literal la frase en la zona baja de la tarjeta (380..780).
const Contenido: React.FC<{modo: ModoSplit; f: number; duracion: number}> = ({modo, f, duracion}) => {
  const a = t01(f, 6, 18);
  if (modo === 'conecta') {
    return <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontWeight: 900, fontSize: 64, opacity: t01(f, 20, 30)}}>MANEJA TU <span style={{color: '#e5486b'}}>INSTAGRAM</span></div>;
  }
  if (modo === 'semana') {
    // "Le contás qué vendés… y te arma los reels de toda la semana": input + 7 reels en abanico.
    const prompt = 'Vendo tortas caseras en Quilmes';
    const n = Math.floor(interpolate(f, [4, 30], [0, prompt.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const dias = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
    return (
      <>
        <div style={{position: 'absolute', left: 60, right: 60, top: 0, padding: '16px 26px', borderRadius: 40, background: '#ece8ff', fontSize: 34, fontWeight: 600}}>{prompt.slice(0, n)}<span style={{opacity: f % 14 < 7 ? 1 : 0}}>|</span></div>
        {dias.map((d, k) => {
          const s = t01(f, 34 + k * 4, 46 + k * 4, rebote);
          return (
            <div key={d} style={{position: 'absolute', left: 50 + k * 128, top: 110 + Math.abs(k - 3) * 14, width: 118, height: 210, borderRadius: 16, background: `linear-gradient(170deg, ${['#ffb199', '#ffd27a', '#b5f5c8', '#a8d8ff', '#d7b8ff', '#ffc2e2', '#ffe3a8'][k]}, #2a1a3a)`, transform: `scale(${s}) rotate(${(k - 3) * 4}deg)`, boxShadow: '0 10px 24px #0005', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', color: 'white'}}>
              <div style={{fontWeight: 900, fontSize: 24}}>{d}</div>
              <div style={{fontSize: 56}}>🎂</div>
              <div style={{fontSize: 28}}>▶</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 345, textAlign: 'center', fontWeight: 900, fontSize: 40, color: '#e5486b', opacity: t01(f, 70, 80)}}>7 reels listos en 1 minuto</div>
      </>
    );
  }
  if (modo === 'texto') {
    // "Te escribe el texto de cada posteo, con el gancho arriba": posteo con la primera línea en marcador.
    const lineas = ['¿Tu cumple sin torta casera? Error. 🎂', 'Hacemos tortas a pedido en Quilmes,', 'con 48 h de anticipación.', 'Escribinos "TORTA" y te pasamos sabores 👇'];
    return (
      <div style={{position: 'absolute', left: 60, right: 60, top: 0, padding: 30, borderRadius: 26, background: 'white', boxShadow: '0 10px 30px #0002', opacity: a}}>
        {lineas.map((l, k) => {
          const s = t01(f, 8 + k * 10, 16 + k * 10);
          return <div key={k} style={{fontSize: k === 0 ? 40 : 32, fontWeight: k === 0 ? 900 : 500, marginBottom: 12, opacity: s, transform: `translateX(${(1 - s) * 30}px)`, position: 'relative'}}>
            {k === 0 && <span style={{position: 'absolute', left: -10, right: 120 - 0, top: 6, height: 44, background: '#ffe14a', zIndex: -1, transformOrigin: '0 50%', transform: `scaleX(${t01(f, 40, 52)})`}} />}
            {l}
          </div>;
        })}
        <div style={{position: 'absolute', right: 26, top: -24, padding: '8px 18px', borderRadius: 14, background: ROSA, color: 'white', fontWeight: 900, fontSize: 26, opacity: t01(f, 50, 58), transform: `rotate(6deg) scale(${t01(f, 50, 58, rebote)})`}}>GANCHO ↑</div>
      </div>
    );
  }
  if (modo === 'comentarios') {
    // "Te contesta los comentarios con la misma onda que vos": comentario "precio?" y la respuesta que aparece.
    const resp = '¡Hola Caro! La de chocolate arranca en $18.000 🍫 ¿Para cuándo la querés?';
    const n = Math.floor(interpolate(f, [26, duracion * 0.8], [0, resp.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    return (
      <>
        <div style={{position: 'absolute', left: 60, top: 0, display: 'flex', gap: 18, alignItems: 'center', opacity: a}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: 'linear-gradient(135deg, #f9a, #a6f)'}} />
          <div><div style={{fontWeight: 800, fontSize: 30}}>caro.gomez</div><div style={{fontSize: 38}}>precio?? 😍</div></div>
        </div>
        {f > 22 && <div style={{position: 'absolute', left: 150, right: 60, top: 120, padding: 24, borderRadius: '24px 24px 24px 6px', background: '#f1edff', fontSize: 34, lineHeight: 1.3, borderLeft: `6px solid ${NARANJA}`}}>{resp.slice(0, n)}</div>}
        <div style={{position: 'absolute', left: 150, top: 320, ...mono, fontSize: 24, color: '#7b5cff', opacity: t01(f, duracion * 0.8, duracion * 0.9)}}>✍️ escrito por Claude · lo enviás vos</div>
      </>
    );
  }
  if (modo === 'hora') {
    // "Y te dice a qué hora publicar": grilla de la semana con un horario que se enciende.
    const dias = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const horas = ['9', '13', '18', '21'];
    const sel = t01(f, 30, 40, rebote);
    return (
      <div style={{position: 'absolute', left: 90, top: 10, opacity: a}}>
        <div style={{display: 'grid', gridTemplateColumns: `60px repeat(7, 100px)`, gap: 8}}>
          <div />
          {dias.map((d, k) => <div key={k} style={{textAlign: 'center', fontWeight: 900, fontSize: 28}}>{d}</div>)}
          {horas.map((h, r) => (
            <React.Fragment key={h}>
              <div style={{...mono, fontSize: 24, alignSelf: 'center'}}>{h}h</div>
              {dias.map((_, c) => {
                const v = random(`h${r}${c}`);
                const elegido = r === 2 && c === 3;
                return <div key={c} style={{height: 60, borderRadius: 10, background: elegido ? NARANJA : `rgba(123,92,255,${0.12 + v * 0.4})`, transform: elegido ? `scale(${1 + sel * 0.25})` : undefined, boxShadow: elegido ? `0 0 ${30 * sel}px ${NARANJA}` : undefined, display: 'grid', placeItems: 'center', color: 'white', fontWeight: 900, fontSize: 26}}>{elegido && sel > 0.5 ? '⏰' : ''}</div>;
              })}
            </React.Fragment>
          ))}
        </div>
        <div style={{marginTop: 14, fontWeight: 900, fontSize: 36, opacity: sel}}>Publicá el <span style={{color: NARANJA}}>jueves a las 18</span></div>
      </div>
    );
  }
  if (modo === 'aprobar') {
    // "Vos solo revisás… y apretás publicar": dedo que baja sobre un botón gigante.
    const baja = t01(f, duracion * 0.45, duracion * 0.6);
    const apretado = baja >= 1;
    return (
      <>
        <div style={{position: 'absolute', left: 540 - 260 - 50, top: 90, width: 520, height: 140, borderRadius: 70, background: apretado ? VERDE : '#0b5cff', color: 'white', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 56, transform: `scale(${apretado ? 0.94 : 1})`, boxShadow: apretado ? `0 0 60px ${VERDE}` : '0 14px 30px #0004'}}>{apretado ? 'PUBLICADO ✓' : 'PUBLICAR'}</div>
        <div style={{position: 'absolute', left: 560, top: interpolate(baja, [0, 1], [-60, 150]), fontSize: 150, transform: 'rotate(-10deg)'}}>👆</div>
        {apretado && Array.from({length: 18}, (_, k) => {
          const t = f - Math.round(duracion * 0.6);
          const ang = random(`ap${k}`) * Math.PI * 2;
          return <div key={k} style={{position: 'absolute', left: 440 + Math.cos(ang) * t * 14, top: 160 + Math.sin(ang) * t * 10, fontSize: 40, opacity: Math.max(0, 1 - t / 20)}}>{['❤️', '🎂', '✨'][k % 3]}</div>;
        })}
      </>
    );
  }
  // kit: la caja del Kit se abre y de adentro sale la tarjeta "Instagram" como uno de los 5 módulos.
  const abre = t01(f, 10, 26);
  const mods = ['Clientes', 'Ventas', 'Contenido', 'Atención', 'Números'];
  return (
    <>
      <div style={{position: 'absolute', left: 540 - 50 - 200, top: 190, width: 400, height: 170, borderRadius: 20, background: `linear-gradient(135deg, ${NARANJA}, ${VIOLETA})`, color: 'white', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 40, textAlign: 'center', lineHeight: 1.05, boxShadow: `0 0 50px ${NARANJA}88`}}>KIT NEGOCIO<br />EN MARCHA</div>
      <div style={{position: 'absolute', left: 540 - 50 - 200, top: 170, width: 400, height: 44, borderRadius: 14, background: '#ffffffcc', transformOrigin: '0 100%', transform: `rotate(${-abre * 120}deg)`}} />
      {mods.map((m, k) => {
        const s = t01(f, 24 + k * 4, 34 + k * 4, rebote);
        return <div key={m} style={{position: 'absolute', left: 30 + k * 186, top: 40 - s * 20, width: 170, padding: '12px 0', borderRadius: 16, textAlign: 'center', fontWeight: 900, fontSize: 28, color: 'white', background: m === 'Contenido' ? '#e5486b' : '#2a2448', transform: `scale(${s * (m === 'Contenido' ? 1.15 : 1)})`, boxShadow: m === 'Contenido' ? '0 0 30px #e5486b' : undefined}}>{m}</div>;
      })}
    </>
  );
};

export const SplitIG: React.FC<Base & {modo: ModoSplit}> = ({modo, duracion}) => {
  const f = useCurrentFrame();
  const chipActivo = {conecta: undefined, semana: 0, texto: 1, comentarios: 2, hora: 3, aprobar: 4, kit: undefined}[modo];
  const expresion = modo === 'conecta' ? 'sorpresa' : modo === 'aprobar' || modo === 'kit' ? 'feliz' : 'neutral';
  return (
    <AbsoluteFill style={{background: '#0b0b10', fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #2a1f4a, #0b0b10 70%)'}} />
      <Tarjeta f={f} fijo={modo !== 'conecta'} chipActivo={chipActivo} chipsDesde={modo === 'conecta' ? 16 : -40}>
        <Contenido modo={modo} f={f} duracion={duracion} />
      </Tarjeta>
      <Escritorio f={f} expresion={expresion} />
      {/* cursor como en el original */}
      <div style={{position: 'absolute', left: 860 + Math.sin(f / 12) * 20, top: 880 + Math.cos(f / 15) * 10, fontSize: 50, transform: 'rotate(-20deg)'}}>➤</div>
      <Grano f={f} />
    </AbsoluteFill>
  );
};
