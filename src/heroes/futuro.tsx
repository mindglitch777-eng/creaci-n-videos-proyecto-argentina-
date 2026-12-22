import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import {Typewriter} from '../components/ui/Typewriter';
import {Nucleo} from '../fx/Nucleo';
import {LogoClaude} from '../fx/LogoClaude';
import {Robot} from '../fx/Robot';
import {Explosion, Onda, Warp} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Escenas héroe estilo "demo tecnológica futurista". Todas a pantalla completa (1080x1920).
// Se usan desde el guion con {"tipo": "heroe", "heroe": "<nombre>", ...props}.

const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;

const Chip: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = theme.color.acento, style}) => (
  <div style={{display: 'inline-block', padding: '14px 30px', borderRadius: 60, border: `3px solid ${color}`, background: `${color}22`, color: 'white', fontFamily: theme.fuenteMono, fontWeight: 700, fontSize: 38, letterSpacing: 2, boxShadow: `0 0 30px ${color}55`, ...style}}>{children}</div>
);

const Tijera: React.FC<{size?: number; color?: string}> = ({size = 120, color = 'white'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
    <circle cx="6" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
  </svg>
);

const Celular: React.FC<{w?: number; children?: React.ReactNode; brillo?: number; color?: string}> = ({w = 200, children, brillo = 0, color = theme.color.ok}) => (
  <div style={{width: w, height: w * 1.9, borderRadius: w * 0.16, background: '#0d0c12', border: `${Math.max(3, w * 0.025)}px solid ${brillo > 0.5 ? color : '#3a3744'}`, boxShadow: brillo > 0 ? `0 0 ${50 * brillo}px ${color}` : 'none', padding: w * 0.08, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: w * 0.05, overflow: 'hidden'}}>
    {children}
  </div>
);

// 1. GOLPE: viaje a toda velocidad, el núcleo Claude aterriza con onda expansiva y el titular revienta.
export const GolpeNucleo: React.FC<Base & {titulo: string; resaltar?: string[]; reloj?: boolean}> = ({titulo, resaltar = ['Claude'], reloj = true, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const llegada = 8;
  const s = pop(frame, fps, llegada - 4, 120);
  const warp = interpolate(frame, [0, llegada, llegada + 6], [1.6, 1.6, 0.25], clamp);
  const restante = 24 * 3600 - frame * 97;
  const hh = String(Math.floor(restante / 3600)).padStart(2, '0');
  const mm = String(Math.floor((restante % 3600) / 60)).padStart(2, '0');
  const ss = String(restante % 60).padStart(2, '0');
  const sacudida = frame >= llegada && frame < llegada + 10 ? Math.sin(frame * 4) * (llegada + 10 - frame) * 2.5 : 0;
  return (
    <Lienzo>
      <Warp intensidad={warp} color={acento} />
      <AbsoluteFill style={{transform: `translate(${sacudida}px, ${sacudida * 0.6}px)`}}>
        <div style={{position: 'absolute', top: 330, left: 540 - 200, transform: `scale(${s})`}}>
          <Nucleo size={400} color={acento} intensidad={1.3} etiqueta={null} />
          <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', transform: `rotate(${frame * 3}deg)`}}>
            <div style={{transform: 'translateY(-260px)'}}><Tijera size={90} color={theme.color.acento2} /></div>
          </div>
        </div>
        <Onda x={540} y={530} alFrame={llegada} color={acento} max={1100} />
        <Onda x={540} y={530} alFrame={llegada + 5} color="white" max={800} />
        <Explosion x={540} y={530} alFrame={llegada} color={acento} cantidad={70} radio={900} />
        {reloj && (
          <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: entre(frame, llegada + 4, llegada + 12)}}>
            <span style={{fontFamily: theme.fuenteMono, fontWeight: 700, fontSize: 84, color: 'white', textShadow: `0 0 30px ${acento}`, letterSpacing: 6}}>{hh}:{mm}:{ss}</span>
          </div>
        )}
        <div style={{position: 'absolute', top: 880, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <KineticText texto={titulo} estilo="golpe" resaltar={resaltar} acento={acento} tamano={100} inicio={llegada + 4} ritmo={3} />
        </div>
      </AbsoluteFill>
    </Lienzo>
  );
};

// 2. GIRO: agenda que se rompe con un sello NO, glitch y después el dato real que explota.
export const GiroSello: React.FC<Base & {sello?: string; pero: string; dato: string}> = ({sello = 'NO', pero, dato, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const golpe = 6;
  const mitad = Math.round(duracion * 0.45);
  const sS = interpolate(frame, [golpe, golpe + 6], [3.2, 1], clamp);
  const sO = interpolate(frame, [golpe, golpe + 2, mitad - 4, mitad], [0, 1, 1, 0], clamp);
  const temblor = frame >= golpe + 6 && frame < golpe + 16 ? Math.sin(frame * 3.3) * (golpe + 16 - frame) * 2 : 0;
  const datoS = pop(frame, fps, mitad + 4, 160);
  const glitch = frame > mitad - 3 && frame < mitad + 4 ? 30 : 0;
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 450, left: 90, right: 90, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, opacity: frame < mitad ? 0.55 : 0.15, transform: `translateX(${temblor}px)`}}>
        {Array.from({length: 25}, (_, i) => (
          <div key={i} style={{height: 90, borderRadius: 14, background: random(`ag${i}`) > 0.55 ? `${theme.color.error}55` : '#2a2833', border: `2px solid ${theme.color.panelBorde}`}} />
        ))}
      </div>
      <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', opacity: sO}}>
        <div style={{transform: `rotate(-14deg) scale(${sS}) translateX(${temblor}px)`, border: `18px solid ${theme.color.error}`, color: theme.color.error, borderRadius: 30, padding: '0 70px', fontWeight: 900, fontSize: 300, lineHeight: 1.1, boxShadow: `0 0 80px ${theme.color.error}88`, background: '#0a0a0faa'}}>{sello}</div>
      </div>
      {frame >= mitad - 3 && (
        <div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, transform: `translateX(${glitch ? Math.sin(frame * 9) * glitch : 0}px)`, filter: glitch ? 'hue-rotate(90deg)' : 'none'}}>
          <KineticText texto={pero} estilo="subir" tamano={90} inicio={mitad} color={theme.color.textoSuave} />
          <div style={{transform: `scale(${datoS})`, fontWeight: 900, fontSize: 210, color: acento, textShadow: `0 0 60px ${acento}`, letterSpacing: -6, textAlign: 'center', lineHeight: 1}}>{dato}</div>
        </div>
      )}
      <Explosion x={540} y={760} alFrame={mitad + 4} color={acento} cantidad={50} radio={700} semilla="giro" />
      <Onda x={540} y={760} alFrame={golpe + 4} color={theme.color.error} max={800} />
    </Lienzo>
  );
};

// 3. VERSUS: pantalla de pelea estilo videojuego. Problema vs Claude, y abajo se escribe la orden.
export const Versus: React.FC<Base & {izq: string; izqSub?: string; der?: string; derSub?: string; orden?: string; robot?: boolean}> = ({izq, izqSub, der = 'CLAUDE', derSub, orden, robot, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = pop(frame, fps, 0, 130);
  const b = pop(frame, fps, 4, 130);
  const vs = interpolate(frame, [12, 18], [4, 1], clamp);
  const vsO = interpolate(frame, [12, 14], [0, 1], clamp);
  const ordenDesde = Math.round(duracion * 0.4);
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 0, top: 160, width: 1080, height: 760, clipPath: 'polygon(0 0, 100% 0, 0 100%)', background: `linear-gradient(135deg, ${theme.color.error}55, #1a0b10)`, transform: `translateX(${(1 - a) * -1100}px)`}}>
        <div style={{position: 'absolute', left: 70, top: 120}}>
          <div style={{fontWeight: 900, fontSize: 76, lineHeight: 1, maxWidth: 420, textTransform: 'uppercase'}}>{izq}</div>
          {izqSub && <div style={{fontSize: 36, color: theme.color.textoSuave, marginTop: 16, maxWidth: 400}}>{izqSub}</div>}
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 46px)', gap: 8, marginTop: 30}}>
            {Array.from({length: 15}, (_, i) => <div key={i} style={{height: 46, borderRadius: 8, background: random(`vs${i}`) > 0.5 ? theme.color.error : '#3a3744'}} />)}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 160, width: 1080, height: 760, clipPath: 'polygon(100% 0, 100% 100%, 0 100%)', background: `linear-gradient(315deg, ${acento}66, #1a0f08)`, transform: `translateX(${(1 - b) * 1100}px)`}}>
        <div style={{position: 'absolute', right: 70, bottom: 90, display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
          {robot ? <Robot size={250} pose="senala" emocion="enfocado" mirarX={-0.6} /> : <Nucleo size={250} color={acento} etiqueta={null} />}
          <div style={{display: 'flex', alignItems: 'center', gap: 18, fontWeight: 900, fontSize: robot ? 84 : 100, marginTop: robot ? 0 : 20, textShadow: `0 0 30px ${acento}`}}>{!robot && <LogoClaude size={86} color="#D97757" />}{der}</div>
          {derSub && <div style={{fontSize: 40, color: theme.color.textoSuave}}>{derSub}</div>}
        </div>
      </div>
      <div style={{position: 'absolute', top: 470, left: 200, width: 680, textAlign: 'center', transform: `scale(${vs}) rotate(-8deg)`, opacity: vsO, fontWeight: 900, fontStyle: 'italic', fontSize: 220, color: 'white', WebkitTextStroke: `10px ${theme.color.fondo}`, paintOrder: 'stroke fill', textShadow: `0 0 50px ${theme.color.acento2}`}}>VS</div>
      <Explosion x={540} y={590} alFrame={14} color={theme.color.acento2} cantidad={45} radio={600} semilla="vs" />
      {orden && frame >= ordenDesde && (
        <div style={{position: 'absolute', top: 1000, left: 70, right: 70, opacity: entre(frame, ordenDesde, ordenDesde + 8), transform: `translateY(${(1 - entre(frame, ordenDesde, ordenDesde + 10)) * 60}px)`}}>
          <div style={{fontFamily: theme.fuenteMono, fontSize: 30, color: acento, marginBottom: 14, letterSpacing: 3}}>&gt; ORDEN PARA CLAUDE</div>
          <div style={{background: '#12101acc', border: `3px solid ${acento}`, borderRadius: 30, padding: '34px 40px', fontSize: 54, fontWeight: 700, boxShadow: `0 0 50px ${acento}44`}}>
            <Typewriter texto={orden} inicio={ordenDesde + 6} cps={30} />
          </div>
        </div>
      )}
    </Lienzo>
  );
};

// 4. MAPA: el núcleo dispara N nodos que quedan orbitando con el nombre de cada paso.
export const PasosOrbita: React.FC<Base & {pasos: string[]; titulo?: string}> = ({pasos, titulo, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cx = 540;
  const cy = 820;
  const R = 330;
  return (
    <Lienzo>
      {titulo && <div style={{position: 'absolute', top: 250, width: '100%', display: 'flex', justifyContent: 'center'}}><KineticText texto={titulo} estilo="golpe" tamano={110} resaltar={[titulo.split(' ')[0]]} acento={acento} /></div>}
      <div style={{position: 'absolute', left: cx - 130, top: cy - 130}}><Nucleo size={260} color={acento} etiqueta={null} /></div>
      {pasos.map((p, i) => {
        const d = escalonar(i, pasos.length, duracion * 0.7, 6, 0);
        const s = pop(frame, fps, d, 140);
        const ang = -Math.PI / 2 + (i / pasos.length) * Math.PI * 2 + frame * 0.004;
        const x = cx + Math.cos(ang) * R * s;
        const y = cy + Math.sin(ang) * R * s;
        return (
          <React.Fragment key={i}>
            <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1920}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke={acento} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-frame * 3} opacity={0.7 * s} />
            </svg>
            <div style={{position: 'absolute', left: x - 120, top: y - 70, width: 240, transform: `scale(${s})`, textAlign: 'center'}}>
              <div style={{width: 90, height: 90, margin: '0 auto', borderRadius: 45, background: acento, color: '#140a04', fontWeight: 900, fontSize: 52, display: 'grid', placeItems: 'center', boxShadow: `0 0 40px ${acento}`}}>{i + 1}</div>
              <div style={{fontWeight: 900, fontSize: 50, marginTop: 10, textTransform: 'uppercase', textShadow: '0 4px 20px #000'}}>{p}</div>
            </div>
            <Onda x={x} y={y} alFrame={d + 2} color={acento} max={160} duracion={14} />
          </React.Fragment>
        );
      })}
    </Lienzo>
  );
};

// 5. RADAR: barrido que detecta clientes; los que cumplen el filtro se encienden y suman al contador.
export const Radar: React.FC<Base & {titulo?: string; filtro: string; resultado: string; puntos?: number}> = ({titulo = 'BUSCANDO CLIENTES', filtro, resultado, puntos = 46, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cx = 540;
  const cy = 700;
  const R = 360;
  const ang = (frame * 6) % 360;
  const filtroDesde = Math.round(duracion * 0.25);
  const filtrado = frame > filtroDesde + 20;
  const resS = pop(frame, fps, Math.round(duracion * 0.6));
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: theme.fuenteMono, fontSize: 44, letterSpacing: 6, color: acento}}>{titulo}</div>
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: '50%', border: `3px solid ${acento}88`, overflow: 'hidden', background: '#0b0a10cc'}}>
        {[0.25, 0.5, 0.75].map((k) => <div key={k} style={{position: 'absolute', left: R - R * k, top: R - R * k, width: R * 2 * k, height: R * 2 * k, borderRadius: '50%', border: `2px solid ${acento}44`}} />)}
        <div style={{position: 'absolute', inset: 0, background: `conic-gradient(from ${ang}deg, ${acento}aa 0deg, transparent 50deg, transparent 360deg)`, transform: 'scaleX(-1)'}} />
        <div style={{position: 'absolute', left: R, top: 0, width: 2, height: R * 2, background: `${acento}33`}} />
        <div style={{position: 'absolute', top: R, left: 0, height: 2, width: R * 2, background: `${acento}33`}} />
      </div>
      {Array.from({length: puntos}, (_, i) => {
        const a = random(`ra${i}`) * 360;
        const d = 60 + random(`rd${i}`) * (R - 90);
        const x = cx + Math.cos((a * Math.PI) / 180) * d;
        const y = cy + Math.sin((a * Math.PI) / 180) * d;
        const visto = frame * 6 >= a;
        const elegido = random(`re${i}`) > 0.62;
        const on = filtrado && elegido;
        const apagado = filtrado && !elegido;
        return <div key={i} style={{position: 'absolute', left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: on ? theme.color.ok : 'white', opacity: !visto ? 0 : apagado ? 0.12 : 1, boxShadow: on ? `0 0 24px ${theme.color.ok}` : 'none', transform: `scale(${on ? 1.3 : 1})`}} />;
      })}
      {frame >= filtroDesde && (
        <div style={{position: 'absolute', top: 1090, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <Chip>FILTRO: <Typewriter texto={filtro} inicio={filtroDesde} cps={32} cursor={false} /></Chip>
        </div>
      )}
      <div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', transform: `scale(${resS})`, fontWeight: 900, fontSize: 84, color: theme.color.ok, textShadow: `0 0 40px ${theme.color.ok}`}}>{resultado}</div>
    </Lienzo>
  );
};

// 6. FÁBRICA: del núcleo salen disparadas tarjetas (promo y mensajes) que se escriben solas.
export const Fabrica: React.FC<Base & {promo: string; mensajes: string[]}> = ({promo, mensajes, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = [promo, ...mensajes];
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 540 - 90, top: 250}}><Nucleo size={180} color={acento} etiqueta="CREANDO…" /></div>
      {items.map((txt, i) => {
        const d = escalonar(i, items.length, duracion * 0.8, 6, 0);
        const s = pop(frame, fps, d, 110);
        const esPromo = i === 0;
        const destinoY = 540 + i * 180;
        const y = interpolate(s, [0, 1], [340, destinoY]);
        const rot = interpolate(s, [0, 1], [i % 2 ? 25 : -25, i % 2 ? 2 : -2]);
        return (
          <div key={i} style={{position: 'absolute', left: 90, right: 90, top: y, transform: `scale(${0.3 + 0.7 * s}) rotate(${rot}deg)`, opacity: s > 0.02 ? 1 : 0}}>
            <div style={{background: esPromo ? `linear-gradient(120deg, ${acento}, ${theme.color.acento2})` : '#1c1a24f0', color: esPromo ? '#1a0d05' : 'white', border: esPromo ? 'none' : `3px solid ${theme.color.ok}`, borderRadius: 30, padding: '20px 30px', fontSize: esPromo ? 50 : 34, fontWeight: esPromo ? 900 : 600, boxShadow: esPromo ? `0 0 60px ${acento}` : `0 0 30px ${theme.color.ok}44`}}>
              {!esPromo && <div style={{fontFamily: theme.fuenteMono, fontSize: 24, color: theme.color.ok, marginBottom: 6}}>MENSAJE {i} · PERSONALIZADO</div>}
              {esPromo ? txt : <Typewriter texto={txt} inicio={d + 8} cps={40} cursor={false} />}
            </div>
          </div>
        );
      })}
    </Lienzo>
  );
};

// 7. RED: el núcleo manda paquetes de luz a los celulares de clientes; cada uno se enciende al recibir.
export const RedMensajes: React.FC<Base & {cantidad?: number; sello?: string; titulo?: string; robot?: boolean}> = ({cantidad = 6, sello, titulo, robot, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cx = 540;
  const cy = 740;
  const sS = pop(frame, fps, Math.round(duracion * 0.65), 150);
  return (
    <Lienzo>
      {titulo && <div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', fontFamily: theme.fuenteMono, fontSize: 42, color: acento, letterSpacing: 5}}>{titulo}</div>}
      <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
        {Array.from({length: cantidad}, (_, i) => {
          const ang = -Math.PI / 2 + Math.PI / cantidad + (i / cantidad) * Math.PI * 2;
          const x = cx + Math.cos(ang) * 400;
          const y = cy + Math.sin(ang) * 370;
          return <path key={i} d={`M ${cx} ${cy} Q ${(cx + x) / 2 + 80} ${(cy + y) / 2 - 80} ${x} ${y}`} stroke={acento} strokeWidth={3} fill="none" opacity={0.35} />;
        })}
      </svg>
      {robot ? <div style={{position: 'absolute', left: cx - 120, top: cy - 170}}><Robot size={240} pose="brazos-abiertos" emocion="feliz" /></div> : <div style={{position: 'absolute', left: cx - 130, top: cy - 130}}><Nucleo size={260} color={acento} etiqueta={null} /></div>}
      {Array.from({length: cantidad}, (_, i) => {
        const ang = -Math.PI / 2 + Math.PI / cantidad + (i / cantidad) * Math.PI * 2;
        const x = cx + Math.cos(ang) * 400;
        const y = cy + Math.sin(ang) * 370;
        const salida = escalonar(i, cantidad, duracion * 0.6, 4, 0);
        const t = entre(frame, salida, salida + 16, 0, 1);
        const mx = (cx + x) / 2 + 80;
        const my = (cy + y) / 2 - 80;
        const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * x;
        const py = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * my + t * t * y;
        const llego = t >= 1;
        return (
          <React.Fragment key={i}>
            {t > 0 && !llego && <div style={{position: 'absolute', left: px - 16, top: py - 16, width: 32, height: 32, borderRadius: 16, background: 'white', boxShadow: `0 0 30px 10px ${acento}`}} />}
            <div style={{position: 'absolute', left: x - 60, top: y - 114}}>
              <Celular w={120} brillo={llego ? 1 : 0}>
                <div style={{height: 14, borderRadius: 7, background: llego ? theme.color.ok : '#2a2833', width: '80%'}} />
                <div style={{height: 14, borderRadius: 7, background: llego ? `${theme.color.ok}88` : '#2a2833', width: '60%'}} />
              </Celular>
            </div>
            <Onda x={x} y={y} alFrame={salida + 16} color={theme.color.ok} max={140} duracion={12} />
          </React.Fragment>
        );
      })}
      {sello && (
        <div style={{position: 'absolute', top: 1190, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${sS}) rotate(-4deg)`}}>
          <Chip color={theme.color.ok} style={{fontSize: 34}}>✓ {sello}</Chip>
        </div>
      )}
    </Lienzo>
  );
};

// 8. AGENDA HOLOGRAMA: agenda en 3D flotando; rayos del núcleo cargan los turnos uno por uno.
export const AgendaHolo: React.FC<Base & {consulta?: string; respuesta?: string; dias?: string[]; huecos?: [number, number][]; robot?: boolean}> = ({
  consulta, respuesta, dias = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE'], huecos = [[1, 1], [1, 3], [2, 0], [2, 2], [2, 4], [1, 4]], robot, acento, duracion,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const filas = 5;
  const inicioCarga = Math.round(duracion * 0.3);
  const celda = 150;
  const gx = 540 - (dias.length * celda) / 2;
  const gy = 780;
  const cS = pop(frame, fps, 0);
  const rS = pop(frame, fps, 14);
  return (
    <Lienzo>
      {consulta && (
        <div style={{position: 'absolute', top: 250, left: 70, transform: `scale(${cS})`, transformOrigin: 'left top', background: '#25D366', color: '#062b14', borderRadius: 30, borderBottomLeftRadius: 6, padding: '22px 32px', fontSize: 44, fontWeight: 700, maxWidth: 760}}>{consulta}</div>
      )}
      {respuesta && (
        <div style={{position: 'absolute', top: 390, right: 70, transform: `scale(${rS})`, transformOrigin: 'right top', background: '#1c1a24', border: `3px solid ${acento}`, borderRadius: 30, borderBottomRightRadius: 6, padding: '22px 32px', fontSize: 40, fontWeight: 600, maxWidth: 780}}>
          <Typewriter texto={respuesta} inicio={20} cps={40} cursor={false} />
        </div>
      )}
      {robot ? <div style={{position: 'absolute', left: 540 - 75, top: 500}}><Robot size={150} pose="trabaja" emocion="enfocado" /></div> : <div style={{position: 'absolute', left: 540 - 70, top: 560}}><Nucleo size={140} color={acento} etiqueta={null} /></div>}
      <div style={{position: 'absolute', left: gx, top: gy, transform: 'perspective(1200px) rotateX(38deg) rotateZ(-6deg)', transformOrigin: 'center top'}}>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${dias.length}, ${celda - 14}px)`, gap: 14}}>
          {dias.map((d) => <div key={d} style={{textAlign: 'center', fontFamily: theme.fuenteMono, fontSize: 32, color: acento}}>{d}</div>)}
          {Array.from({length: filas * dias.length}, (_, k) => {
            const di = k % dias.length;
            const hi = Math.floor(k / dias.length);
            const idx = huecos.findIndex(([a, b]) => a === di && b === hi);
            const t = idx >= 0 ? escalonar(idx, huecos.length, duracion - inicioCarga, 0, 10) + inicioCarga : -1;
            const lleno = idx >= 0 && frame >= t + 8;
            const s = idx >= 0 ? pop(frame, fps, t + 8, 220) : 1;
            return (
              <div key={k} style={{height: 80, borderRadius: 14, background: idx < 0 ? '#2a283388' : lleno ? theme.color.ok : `${theme.color.error}33`, border: idx >= 0 && !lleno ? `3px dashed ${theme.color.error}` : `2px solid ${theme.color.panelBorde}`, boxShadow: lleno ? `0 0 40px ${theme.color.ok}` : 'none', transform: `scale(${lleno ? 0.85 + 0.15 * s : 1})`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 34, color: '#062b14'}}>
                {lleno ? '✓' : ''}
              </div>
            );
          })}
        </div>
      </div>
      {huecos.map(([di, hi], idx) => {
        const t = escalonar(idx, huecos.length, duracion - inicioCarga, 0, 10) + inicioCarga;
        const vida = frame - t;
        if (vida < 0 || vida > 14) return null;
        const tx = gx + di * celda + celda / 2;
        const ty = gy + 100 + hi * 70;
        const ang = Math.atan2(ty - 630, tx - 540);
        const largo = Math.hypot(tx - 540, ty - 630);
        return <div key={idx} style={{position: 'absolute', left: 540, top: 630, width: largo, height: 8, background: `linear-gradient(90deg, white, ${acento})`, transform: `rotate(${ang}rad)`, transformOrigin: 'left center', opacity: 1 - vida / 14, boxShadow: `0 0 20px ${acento}`}} />;
      })}
      {huecos.map(([di, hi], idx) => {
        const t = escalonar(idx, huecos.length, duracion - inicioCarga, 0, 10) + inicioCarga + 8;
        const v = frame - t;
        if (v < 0 || v > 24) return null;
        return <div key={`m${idx}`} style={{position: 'absolute', left: gx + di * celda + 10, top: gy + 50 + hi * 70 - v * 4, fontWeight: 900, fontSize: 40, color: theme.color.ok, opacity: 1 - v / 24, textShadow: '0 2px 10px #000'}}>+1 TURNO</div>;
      })}
    </Lienzo>
  );
};

// 9. EMBUDO: tres niveles de luz con los números reales y un recibo de costos.
export const Embudo: React.FC<Base & {niveles: {label: string; valor: string}[]; recibo?: string[]}> = ({niveles, recibo = [], acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reciboDesde = Math.round(duracion * 0.55);
  const rS = pop(frame, fps, reciboDesde, 120);
  return (
    <Lienzo>
      {niveles.map((n, i) => {
        const d = escalonar(i, niveles.length, duracion * 0.45, 4, 0);
        const s = pop(frame, fps, d, 150);
        const ancho = 900 - i * 220;
        const color = i === niveles.length - 1 ? theme.color.ok : acento;
        return (
          <div key={i} style={{position: 'absolute', top: 240 + i * 180, left: 540 - ancho / 2, width: ancho, height: 155, transform: `scaleX(${s})`, clipPath: 'polygon(0 0, 100% 0, 92% 100%, 8% 100%)', background: `linear-gradient(180deg, ${color}cc, ${color}44)`, boxShadow: `0 0 60px ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
            <span style={{fontWeight: 900, fontSize: 84, color: 'white', textShadow: '0 4px 20px #000'}}>{n.valor}</span>
            <span style={{fontSize: 38, fontWeight: 700, color: 'white', opacity: 0.9}}>{n.label}</span>
          </div>
        );
      })}
      {Array.from({length: 18}, (_, i) => {
        const y = ((frame * 9 + i * 53) % 500) + 240;
        const x = 540 + Math.sin(i * 2.1 + frame / 9) * (380 - (y - 240) * 0.55);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 10, height: 10, borderRadius: 5, background: 'white', opacity: 0.7}} />;
      })}
      {recibo.length > 0 && frame >= reciboDesde && (
        <div style={{position: 'absolute', top: 820, left: 150, right: 150, transform: `translateY(${(1 - rS) * 500}px) rotate(${(1 - rS) * 8 - 1.5}deg)`, background: '#f4efe6', color: '#1a1712', borderRadius: 16, padding: '36px 44px', fontFamily: theme.fuenteMono, boxShadow: '0 40px 80px #000a'}}>
          <div style={{fontSize: 34, fontWeight: 700, textAlign: 'center', borderBottom: '3px dashed #1a171255', paddingBottom: 16, marginBottom: 16}}>RECIBO REAL</div>
          {recibo.map((r, i) => (
            <div key={i} style={{fontSize: 36, padding: '8px 0', opacity: frame >= reciboDesde + 8 + i * 6 ? 1 : 0}}>{r}</div>
          ))}
        </div>
      )}
    </Lienzo>
  );
};

// 10. ANTES / DESPUÉS: barrido de luz que transforma la agenda vacía en llena.
export const AntesDespues: React.FC<Base & {texto?: string; resaltar?: string[]}> = ({texto, resaltar, acento, duracion}) => {
  const frame = useCurrentFrame();
  const corte = interpolate(frame, [6, duracion * 0.55], [0, 1080], {...clamp});
  const grilla = (lleno: boolean) => (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, padding: '0 90px'}}>
      {Array.from({length: 25}, (_, i) => {
        const hueco = random(`ad${i}`) > 0.55;
        return <div key={i} style={{height: 100, borderRadius: 14, background: hueco ? (lleno ? theme.color.ok : `${theme.color.error}44`) : '#2f2d38', boxShadow: hueco && lleno ? `0 0 24px ${theme.color.ok}88` : 'none'}} />;
      })}
    </div>
  );
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 330, left: 0, right: 0}}>{grilla(false)}</div>
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, clipPath: `inset(0 ${1080 - corte}px 0 0)`}}>{grilla(true)}</div>
      <div style={{position: 'absolute', top: 290, left: corte - 4, width: 8, height: 640, background: 'white', boxShadow: `0 0 40px 10px ${acento}`}} />
      <div style={{position: 'absolute', top: 240, left: 90, fontFamily: theme.fuenteMono, fontSize: 38, color: theme.color.ok, opacity: corte > 300 ? 1 : 0}}>DESPUÉS</div>
      <div style={{position: 'absolute', top: 240, right: 90, fontFamily: theme.fuenteMono, fontSize: 38, color: theme.color.error, opacity: corte < 800 ? 1 : 0}}>ANTES</div>
      {texto && (
        <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <KineticText texto={texto} estilo="golpe" tamano={110} resaltar={resaltar} acento={acento} inicio={Math.round(duracion * 0.45)} />
        </div>
      )}
    </Lienzo>
  );
};

// 11. CIERRE: núcleo + caja de comentario donde se escribe la palabra clave y explota al enviar.
export const CierreCTA: React.FC<Base & {palabra: string; arriba?: string; abajo?: string}> = ({palabra, arriba = 'COMENTÁ', abajo = 'y te mando el paso a paso', acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const escribe = 14;
  const envio = escribe + palabra.length * 2 + 12;
  const enviado = frame >= envio;
  const bS = pop(frame, fps, envio);
  return (
    <Lienzo>
      <div style={{position: 'absolute', left: 540 - 140, top: 220}}><Nucleo size={280} color={acento} intensidad={enviado ? 1.6 : 1} etiqueta={null} /></div>
      <div style={{position: 'absolute', top: 640, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <KineticText texto={arriba} estilo="golpe" tamano={130} />
      </div>
      <div style={{position: 'absolute', top: 830, left: 70, right: 70, display: 'flex', alignItems: 'center', gap: 24, background: '#1c1a24', border: `4px solid ${enviado ? acento : '#3a3744'}`, borderRadius: 80, padding: '24px 24px 24px 50px', boxShadow: enviado ? `0 0 70px ${acento}` : 'none'}}>
        <div style={{flex: 1, fontSize: 84, fontWeight: 900, color: acento, letterSpacing: 2}}>
          <Typewriter texto={palabra} inicio={escribe} cps={15} cursor={!enviado} />
        </div>
        <div style={{width: 130, height: 130, borderRadius: 65, background: enviado ? acento : '#3a3744', display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.25 * Math.sin(Math.min(1, bS) * Math.PI)})`}}>
          <svg width="64" height="64" viewBox="0 0 24 24"><path d="M3 11.5L21 3l-8.5 18-2-7.5z" fill="white" /></svg>
        </div>
      </div>
      <Explosion x={900} y={900} alFrame={envio} color={acento} cantidad={80} radio={900} semilla="cta" duracion={36} />
      <Onda x={900} y={900} alFrame={envio} color={acento} max={1000} />
      <div style={{position: 'absolute', top: 1060, width: '100%', textAlign: 'center', fontSize: 50, fontWeight: 700, opacity: bS, color: theme.color.textoSuave}}>{abajo}</div>
    </Lienzo>
  );
};
