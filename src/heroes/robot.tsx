import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import {Typewriter} from '../components/ui/Typewriter';
import {Contador} from '../components/ui/Contador';
import {Robot} from '../fx/Robot';
import {Explosion, Onda, Warp} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Escenas con el personaje robot de Claude ("Claudio") y procesos de aspecto alta tecnología.

const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};

// GOLPE: el robot entra volando a toda velocidad, frena en seco y proyecta un reloj holográfico de 24 h.
export const GolpeRobot: React.FC<Base & {titulo: string; resaltar?: string[]}> = ({titulo, resaltar = ['Claude'], acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const llegada = 10;
  const p = pop(frame, fps, 0, 90);
  const y = interpolate(p, [0, 1], [-900, 0]);
  const esc = interpolate(p, [0, 1], [0.3, 1]);
  const warp = interpolate(frame, [0, llegada, llegada + 8], [1.8, 1.8, 0.2], clamp);
  const holo = entre(frame, llegada + 6, llegada + 16);
  const restante = 24 * 3600 - Math.max(0, frame - llegada) * 113;
  const t = `${String(Math.floor(restante / 3600)).padStart(2, '0')}:${String(Math.floor((restante % 3600) / 60)).padStart(2, '0')}:${String(restante % 60).padStart(2, '0')}`;
  return (
    <Lienzo>
      <Warp intensidad={warp} color={acento} />
      <div style={{position: 'absolute', left: 120, top: 330, transform: `translateY(${y}px) scale(${esc}) rotate(${(1 - p) * -25}deg)`}}>
        <Robot size={360} pose={frame > llegada + 4 ? 'senala' : 'festeja'} emocion={frame > llegada + 4 ? 'feliz' : 'sorpresa'} mirarX={0.8} />
      </div>
      {/* holograma del reloj, proyectado desde la mano */}
      <div style={{position: 'absolute', left: 470, top: 380, width: 520, opacity: holo, transform: `perspective(800px) rotateY(-18deg) scale(${0.7 + 0.3 * holo})`}}>
        <div style={{border: `3px solid ${acento}`, borderRadius: 24, padding: '26px 20px', background: `${acento}18`, boxShadow: `0 0 50px ${acento}66, inset 0 0 30px ${acento}33`, textAlign: 'center'}}>
          <div style={{...mono, fontSize: 26, color: acento, letterSpacing: 4}}>MISIÓN · TIEMPO RESTANTE</div>
          <div style={{...mono, fontWeight: 700, fontSize: 92, color: 'white', textShadow: `0 0 24px ${acento}`}}>{t}</div>
          <div style={{height: 10, borderRadius: 5, background: '#2a2833', marginTop: 10, overflow: 'hidden'}}>
            <div style={{width: `${100 - frame * 0.25}%`, height: '100%', background: acento}} />
          </div>
        </div>
        <div style={{position: 'absolute', left: -40, top: 140, width: 60, height: 200, background: `linear-gradient(90deg, transparent, ${acento}44)`, clipPath: 'polygon(0 50%, 100% 0, 100% 100%)'}} />
      </div>
      <Onda x={300} y={620} alFrame={llegada} color={acento} max={1000} />
      <Explosion x={300} y={620} alFrame={llegada} color={acento} cantidad={60} radio={800} semilla="gr" />
      <div style={{position: 'absolute', top: 920, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <KineticText texto={titulo} estilo="golpe" resaltar={resaltar} acento={acento} tamano={96} inicio={llegada + 6} ritmo={3} />
      </div>
    </Lienzo>
  );
};

// GIRO: agenda sellada con NO y el robot triste; corte con glitch al dato real y el robot festeja.
export const GiroRobot: React.FC<Base & {pero: string; dato: string}> = ({pero, dato, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const golpe = 5;
  const mitad = Math.round(duracion * 0.42);
  const antes = frame < mitad;
  const sS = interpolate(frame, [golpe, golpe + 6], [3.2, 1], clamp);
  const temblor = frame >= golpe + 6 && frame < golpe + 16 ? Math.sin(frame * 3.3) * (golpe + 16 - frame) * 2 : 0;
  const dS = pop(frame, fps, mitad + 4, 160);
  return (
    <Lienzo>
      {antes ? (
        <>
          <div style={{position: 'absolute', top: 300, left: 90, right: 90, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, opacity: 0.5, transform: `translateX(${temblor}px)`}}>
            {Array.from({length: 20}, (_, i) => <div key={i} style={{height: 80, borderRadius: 12, background: random(`g${i}`) > 0.5 ? `${theme.color.error}55` : '#2a2833'}} />)}
          </div>
          <div style={{position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [golpe, golpe + 2], [0, 1], clamp)}}>
            <div style={{transform: `rotate(-14deg) scale(${sS})`, border: `16px solid ${theme.color.error}`, color: theme.color.error, borderRadius: 28, padding: '0 60px', fontWeight: 900, fontSize: 250, lineHeight: 1.1, background: '#0a0a0fbb', boxShadow: `0 0 70px ${theme.color.error}88`}}>NO</div>
          </div>
          <div style={{position: 'absolute', left: 540 - 140, top: 760}}><Robot size={280} pose="flota" emocion="triste" /></div>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <KineticText texto={pero} estilo="subir" tamano={80} color={theme.color.textoSuave} inicio={0} />
          </div>
          <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', transform: `scale(${dS})`, fontWeight: 900, fontSize: 200, color: theme.color.ok, textShadow: `0 0 60px ${theme.color.ok}`, letterSpacing: -6, lineHeight: 1}}>{dato}</div>
          <div style={{position: 'absolute', left: 540 - 150, top: 760}}><Robot size={300} pose="festeja" emocion="feliz" desfase={7} /></div>
          <Explosion x={540} y={560} alFrame={mitad + 4} color={theme.color.ok} cantidad={60} radio={800} semilla="gir" />
        </>
      )}
      <Onda x={540} y={520} alFrame={golpe + 4} color={theme.color.error} max={800} />
    </Lienzo>
  );
};

// AGENTES: el robot se divide en N copias (agentes), cada una vuela a su puesto con su nombre.
export const Agentes: React.FC<Base & {titulo?: string; agentes: string[]}> = ({titulo, agentes, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const division = 10;
  const colores = [theme.color.acento, theme.color.info, theme.color.ok, '#C86BFA'];
  const posiciones = [[270, 560], [810, 560], [270, 1000], [810, 1000]];
  const flash = interpolate(frame, [division, division + 4], [1, 0], clamp);
  return (
    <Lienzo>
      {titulo && <div style={{position: 'absolute', top: 240, width: '100%', display: 'flex', justifyContent: 'center'}}><KineticText texto={titulo} estilo="golpe" tamano={100} resaltar={[titulo.split(' ')[0]]} acento={acento} /></div>}
      {frame < division && <div style={{position: 'absolute', left: 540 - 140, top: 620, transform: `scale(${1 + frame * 0.03})`}}><Robot size={280} pose="brazos-abiertos" emocion="enfocado" /></div>}
      {frame >= division &&
        agentes.slice(0, 4).map((a, i) => {
          const s = pop(frame, fps, division + i * 2, 120);
          const [tx, ty] = posiciones[i];
          const x = interpolate(s, [0, 1], [540, tx]);
          const y = interpolate(s, [0, 1], [760, ty]);
          return (
            <div key={i} style={{position: 'absolute', left: x - 110, top: y - 150, textAlign: 'center', width: 220}}>
              <Robot size={190} color={colores[i % colores.length]} pose={i % 2 ? 'saluda' : 'trabaja'} emocion="feliz" desfase={i * 11} />
              <div style={{...mono, marginTop: 4, fontSize: 30, color: colores[i % colores.length], letterSpacing: 2}}>AGENTE {i + 1}</div>
              <div style={{fontWeight: 900, fontSize: 46, textTransform: 'uppercase'}}>{a}</div>
            </div>
          );
        })}
      <div style={{position: 'absolute', inset: 0, background: 'white', opacity: flash * 0.8, pointerEvents: 'none'}} />
      <Explosion x={540} y={760} alFrame={division} color={acento} cantidad={50} radio={600} semilla="ag" />
    </Lienzo>
  );
};

const NOMBRES = ['Caro M.', 'Sil R.', 'Marcos T.', 'Vale G.', 'Lu P.', 'Juli A.', 'Ceci B.', 'Tomi F.', 'Agus L.', 'Flor D.', 'Nico S.', 'Meli V.', 'Pato K.', 'Ro C.', 'Gime H.', 'Fede N.', 'Sofi J.', 'Leo Q.'];
const SERVICIOS = ['Color', 'Corte', 'Barba', 'Brushing', 'Corte', 'Color'];

// ESCÁNER: el agente pasa un haz sobre un flujo de fichas de clientes; las que cumplen el filtro se iluminan y suman.
export const Escaner: React.FC<Base & {titulo?: string; total: number; encontrados: number; filtro: string}> = ({titulo = 'AGENTE 1 · BUSCAR', total, encontrados, filtro, acento, duracion}) => {
  const frame = useCurrentFrame();
  const filas = 9;
  const alto = 74;
  const scroll = frame * 16;
  const log = ['> conectando agenda…', `> leyendo ${total.toLocaleString('es-AR')} fichas`, `> filtro: ${filtro}`, '> clasificando por servicio…'];
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', ...mono, fontSize: 40, color: acento, letterSpacing: 5}}>{titulo}</div>
      <div style={{position: 'absolute', top: 340, left: 70, right: 70, ...mono, fontSize: 26, color: theme.color.ok, lineHeight: 1.5}}>
        {log.map((l, i) => (frame > i * 9 ? <div key={i}>{l}</div> : null))}
      </div>
      <div style={{position: 'absolute', top: 500, left: 90, width: 640, height: filas * alto, overflow: 'hidden', borderRadius: 20, border: `2px solid ${theme.color.panelBorde}`, background: '#100e16dd'}}>
        {Array.from({length: filas + 2}, (_, k) => {
          const idx = Math.floor(scroll / alto) + k;
          const off = -(scroll % alto);
          const dias = Math.floor(random(`d${idx}`) * 150);
          const sirve = dias > 60;
          return (
            <div key={k} style={{position: 'absolute', top: off + k * alto, left: 0, right: 0, height: alto - 6, display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px', ...mono, fontSize: 28, background: sirve ? `${theme.color.ok}22` : 'transparent', borderBottom: `1px solid ${theme.color.panelBorde}`}}>
              <span style={{width: 70, color: theme.color.textoSuave}}>#{String(idx + 1).padStart(4, '0')}</span>
              <span style={{flex: 1}}>{NOMBRES[idx % NOMBRES.length]}</span>
              <span style={{width: 130, color: theme.color.textoSuave}}>{SERVICIOS[idx % SERVICIOS.length]}</span>
              <span style={{width: 110, textAlign: 'right', color: sirve ? theme.color.ok : theme.color.textoSuave}}>{dias} d</span>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: ((frame * 9) % (filas * alto)) - 10, height: 20, background: `linear-gradient(transparent, ${acento}, transparent)`, boxShadow: `0 0 30px ${acento}`}} />
      </div>
      <div style={{position: 'absolute', left: 740, top: 560}}><Robot size={260} pose="senala" emocion="enfocado" mirarX={-1} /></div>
      <div style={{position: 'absolute', top: 1180, left: 70, right: 70, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24}}>
        <Contador hasta={encontrados} estilo="tragamonedas" inicio={10} duracion={Math.max(30, duracion - 30)} tamano={110} color={theme.color.ok} />
        <span style={{fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: theme.color.ok, maxWidth: 420}}>CLIENTES PARA RECUPERAR</span>
      </div>
    </Lienzo>
  );
};

// CEREBRO: red neuronal que se enciende alrededor del robot y escupe un mensaje por segmento.
export const Cerebro: React.FC<Base & {titulo?: string; promo: string; segmentos: {nombre: string; mensaje: string}[]}> = ({titulo = 'AGENTE 2 · CREAR', promo, segmentos, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const capas = [4, 6, 6, 3];
  const nodos = capas.flatMap((n, c) => Array.from({length: n}, (_, i) => ({c, i, x: 150 + c * 260, y: 380 + ((i + 0.5) * 560) / n})));
  const promoS = pop(frame, fps, 8);
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', ...mono, fontSize: 40, color: acento, letterSpacing: 5}}>{titulo}</div>
      <svg style={{position: 'absolute', inset: 0, opacity: 0.85}} width={1080} height={1920}>
        {nodos.map((a, ia) =>
          nodos
            .filter((b) => b.c === a.c + 1)
            .map((b, ib) => {
              const fase = (frame * 0.08 + random(`e${ia}-${ib}`) * 6) % 6;
              const activo = fase < 1;
              return <line key={`${ia}-${ib}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={activo ? acento : '#ffffff'} strokeWidth={activo ? 4 : 1.5} opacity={activo ? 0.9 : 0.12} />;
            }),
        )}
        {nodos.map((n, i) => {
          const on = Math.sin(frame / 4 + i * 1.7) > 0.4;
          return <circle key={i} cx={n.x} cy={n.y} r={on ? 16 : 11} fill={on ? acento : '#3a3744'} style={{filter: on ? `drop-shadow(0 0 12px ${acento})` : undefined}} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 540 - 95, top: 520}}><Robot size={190} pose="trabaja" emocion="enfocado" propulsor={false} /></div>
      <div style={{position: 'absolute', top: 330, left: 140, right: 140, transform: `scale(${promoS}) rotate(-3deg)`, background: `linear-gradient(120deg, ${acento}, ${theme.color.acento2})`, color: '#1a0d05', borderRadius: 24, padding: '16px 24px', fontWeight: 900, fontSize: 46, textAlign: 'center', boxShadow: `0 0 50px ${acento}`}}>{promo}</div>
      {segmentos.map((sg, i) => {
        const d = escalonar(i, segmentos.length, duracion * 0.75, 14, 0);
        const s = pop(frame, fps, d, 130);
        return (
          <div key={i} style={{position: 'absolute', left: 70, right: 70, top: 980 + i * 100, transform: `translateX(${(1 - s) * 900}px)`, display: 'flex', alignItems: 'center', gap: 18, background: '#1c1a24f2', border: `2px solid ${theme.color.ok}`, borderRadius: 22, padding: '14px 20px'}}>
            <span style={{...mono, fontSize: 24, color: '#062b14', background: theme.color.ok, borderRadius: 10, padding: '6px 12px', fontWeight: 700}}>{sg.nombre}</span>
            <span style={{fontSize: 30, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
              <Typewriter texto={sg.mensaje} inicio={d + 6} cps={45} cursor={false} />
            </span>
          </div>
        );
      })}
    </Lienzo>
  );
};

// CIERRE: el robot sostiene la caja del Kit y se escribe la palabra clave en la caja de comentarios.
export const CierreKit: React.FC<Base & {palabra: string; kit: string; abajo?: string}> = ({palabra, kit, abajo = 'y te lo mando con el paso a paso', acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const escribe = 16;
  const envio = escribe + palabra.length * 2 + 12;
  const enviado = frame >= envio;
  const kS = pop(frame, fps, 2, 140);
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 90, top: 250}}><Robot size={300} pose={enviado ? 'festeja' : 'brazos-abiertos'} emocion="feliz" mirarX={0.7} /></div>
      <div style={{position: 'absolute', left: 470, top: 320, width: 520, transform: `scale(${kS}) rotate(${4 - kS * 4 + Math.sin(frame / 10) * 2}deg)`}}>
        <div style={{borderRadius: 28, padding: '34px 30px', background: `linear-gradient(150deg, ${acento}, #8a3410)`, boxShadow: `0 30px 80px ${acento}66, inset 0 2px 0 #ffffff55`, textAlign: 'center'}}>
          <div style={{...mono, fontSize: 24, letterSpacing: 4, color: '#ffe3cf'}}>CLAUDE EN ACCIÓN</div>
          <div style={{fontWeight: 900, fontSize: 62, lineHeight: 1, marginTop: 10, color: 'white'}}>{kit}</div>
          <div style={{display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16}}>
            {['Clientes', 'Ventas', 'Contenido', 'Ideas', 'Sistema'].map((a) => <span key={a} style={{fontSize: 20, background: '#00000033', borderRadius: 10, padding: '4px 8px'}}>{a}</span>)}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 760, width: '100%', display: 'flex', justifyContent: 'center'}}><KineticText texto="COMENTÁ" estilo="golpe" tamano={120} /></div>
      <div style={{position: 'absolute', top: 920, left: 70, right: 70, display: 'flex', alignItems: 'center', gap: 24, background: '#1c1a24', border: `4px solid ${enviado ? acento : '#3a3744'}`, borderRadius: 80, padding: '22px 22px 22px 46px', boxShadow: enviado ? `0 0 70px ${acento}` : 'none'}}>
        <div style={{flex: 1, fontSize: 78, fontWeight: 900, color: acento}}>
          <Typewriter texto={palabra} inicio={escribe} cps={15} cursor={!enviado} />
        </div>
        <div style={{width: 120, height: 120, borderRadius: 60, background: enviado ? acento : '#3a3744', display: 'grid', placeItems: 'center'}}>
          <svg width="60" height="60" viewBox="0 0 24 24"><path d="M3 11.5L21 3l-8.5 18-2-7.5z" fill="white" /></svg>
        </div>
      </div>
      <Explosion x={900} y={990} alFrame={envio} color={acento} cantidad={80} radio={900} semilla="kit" duracion={36} />
      <Onda x={900} y={990} alFrame={envio} color={acento} max={1000} />
      <div style={{position: 'absolute', top: 1130, width: '100%', textAlign: 'center', fontSize: 46, fontWeight: 700, opacity: enviado ? 1 : 0, color: theme.color.textoSuave}}>{abajo}</div>
    </Lienzo>
  );
};
