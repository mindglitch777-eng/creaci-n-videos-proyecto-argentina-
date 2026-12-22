import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText, type EstiloKinetic} from '../components/text/KineticText';
import {Contador} from '../components/ui/Contador';
import {Check} from '../components/ui/Check';
import {Toggle} from '../components/ui/Toggle';
import {Panel} from '../components/ui/Panel';
import {Burbuja} from '../components/ui/Burbuja';
import {Typewriter} from '../components/ui/Typewriter';

export type Base = {duracion: number; acento: string};

export const Titular: React.FC<Base & {texto: string; estilo?: EstiloKinetic; resaltar?: string[]; antetitulo?: string}> = ({texto, estilo = 'pop', resaltar, antetitulo, acento}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
    {antetitulo && <div style={{fontFamily: theme.fuenteMono, fontSize: 40, color: acento, letterSpacing: 4, textTransform: 'uppercase'}}>{antetitulo}</div>}
    <KineticText texto={texto} estilo={estilo} resaltar={resaltar} acento={acento} />
  </div>
);

export const ContadorEscena: React.FC<Base & {hasta: number; desde?: number; prefijo?: string; sufijo?: string; etiqueta?: string; estilo?: 'suave' | 'tragamonedas'; decimales?: number}> = ({duracion, etiqueta, acento, ...c}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
    <Contador {...c} inicio={4} duracion={Math.min(60, duracion * 0.6)} color={acento} />
    {etiqueta && <KineticText texto={etiqueta} estilo="subir" tamano={64} inicio={10} />}
  </div>
);

export const Checklist: React.FC<Base & {titulo?: string; items: string[]}> = ({titulo, items, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Panel style={{width: 940}}>
      {titulo && <div style={{fontSize: 52, fontWeight: 800, marginBottom: 36}}>{titulo}</div>}
      <div style={{display: 'flex', flexDirection: 'column', gap: 34}}>
        {items.map((it, i) => {
          const d = escalonar(i, items.length, duracion);
          const s = pop(frame, fps, d - 4);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 28, opacity: s, transform: `translateX(${(1 - s) * 60}px)`}}>
              <Check alFrame={d} />
              <span style={{fontSize: 52, fontWeight: 700, textDecoration: 'none'}}>{it}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

export const Interruptores: React.FC<Base & {titulo?: string; items: string[]}> = ({titulo, items, duracion}) => (
  <Panel style={{width: 940}}>
    {titulo && <div style={{fontSize: 52, fontWeight: 800, marginBottom: 30}}>{titulo}</div>}
    {items.map((it, i) => (
      <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '26px 0', borderTop: i ? `2px solid ${theme.color.panelBorde}` : 'none'}}>
        <span style={{fontSize: 52, fontWeight: 700}}>{it}</span>
        <Toggle alFrame={escalonar(i, items.length, duracion)} />
      </div>
    ))}
  </Panel>
);

export const Chat: React.FC<Base & {titulo?: string; mensajes: {de: 'usuario' | 'claude' | 'cliente'; texto: string}[]}> = ({titulo = 'Claude', mensajes, duracion}) => (
  <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', fontFamily: theme.fuente}}>
    <div style={{padding: '20px 40px', fontSize: 40, fontWeight: 800, color: theme.color.texto, borderBottom: `2px solid ${theme.color.panelBorde}`}}>{titulo}</div>
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 26, padding: 36}}>
      {mensajes.map((m, i) => (
        <Burbuja key={i} {...m} alFrame={escalonar(i, mensajes.length, duracion, 4, 30)} />
      ))}
    </div>
  </div>
);

export const Notificaciones: React.FC<Base & {items: {app: string; titulo: string; texto: string}[]}> = ({items, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: 940}}>
      {items.map((n, i) => {
        const d = escalonar(i, items.length, duracion, 2, 15);
        const s = pop(frame, fps, d);
        return (
          <div key={i} style={{transform: `translateY(${(1 - s) * -120}px) scale(${0.9 + 0.1 * s})`, opacity: s, background: 'rgba(40,38,48,0.92)', backdropFilter: 'blur(20px)', borderRadius: 40, padding: '28px 34px', display: 'flex', gap: 26, alignItems: 'center', fontFamily: theme.fuente, color: theme.color.texto, border: `2px solid ${theme.color.panelBorde}`}}>
            <div style={{width: 84, height: 84, borderRadius: 22, background: theme.color.ok, display: 'grid', placeItems: 'center', fontSize: 40, fontWeight: 900, flexShrink: 0}}>{n.app.slice(0, 1)}</div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 30, color: theme.color.textoSuave, textTransform: 'uppercase', letterSpacing: 2}}>{n.app} · ahora</div>
              <div style={{fontSize: 40, fontWeight: 800}}>{n.titulo}</div>
              <div style={{fontSize: 36, color: theme.color.textoSuave}}>{n.texto}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Sello: React.FC<Base & {texto: string; debajo?: string; color?: string}> = ({texto, debajo, color = theme.color.error}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [8, 14], [3, 1], clamp);
  const o = interpolate(frame, [8, 10], [0, 1], clamp);
  const sacudida = frame >= 14 && frame < 22 ? Math.sin(frame * 3) * (22 - frame) : 0;
  return (
    <div style={{position: 'relative', display: 'grid', placeItems: 'center', transform: `translate(${sacudida}px, ${sacudida * 0.5}px)`}}>
      {debajo && <KineticText texto={debajo} estilo="subir" color={theme.color.textoSuave} tamano={90} />}
      <div style={{position: 'absolute', transform: `rotate(-12deg) scale(${s})`, opacity: o, border: `14px solid ${color}`, color, borderRadius: 24, padding: '10px 50px', fontFamily: theme.fuente, fontWeight: 900, fontSize: 200, letterSpacing: 6, mixBlendMode: 'screen'}}>{texto}</div>
    </div>
  );
};

export const Pasos: React.FC<Base & {pasos: string[]}> = ({pasos, duracion, acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 0, width: 920, fontFamily: theme.fuente}}>
      {pasos.map((p, i) => {
        const d = escalonar(i, pasos.length, duracion, 4, 10);
        const s = pop(frame, fps, d);
        const linea = entre(frame, d + 4, d + 14);
        return (
          <div key={i} style={{display: 'flex', gap: 34, alignItems: 'stretch'}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: 110, height: 110, borderRadius: 55, background: acento, color: '#140a04', fontSize: 60, fontWeight: 900, display: 'grid', placeItems: 'center', transform: `scale(${s})`}}>{i + 1}</div>
              {i < pasos.length - 1 && <div style={{width: 8, flex: 1, minHeight: 50, background: `linear-gradient(${acento} ${linea * 100}%, transparent ${linea * 100}%)`}} />}
            </div>
            <div style={{fontSize: 54, fontWeight: 800, color: theme.color.texto, paddingTop: 22, opacity: s, transform: `translateX(${(1 - s) * 40}px)`}}>{p}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Barras: React.FC<Base & {titulo?: string; barras: {label: string; valor: number; destacada?: boolean}[]; sufijo?: string}> = ({titulo, barras, sufijo = '', duracion, acento}) => {
  const frame = useCurrentFrame();
  const max = Math.max(...barras.map((b) => b.valor), 1);
  return (
    <Panel style={{width: 940}}>
      {titulo && <div style={{fontSize: 52, fontWeight: 800, marginBottom: 40}}>{titulo}</div>}
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 40, height: 700}}>
        {barras.map((b, i) => {
          const d = escalonar(i, barras.length, duracion * 0.6, 4, 0);
          const h = entre(frame, d, d + 25) * (b.valor / max);
          return (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, height: '100%', justifyContent: 'flex-end'}}>
              <div style={{fontSize: 48, fontWeight: 900, opacity: h > 0 ? 1 : 0}}>{Math.round(b.valor * (h / (b.valor / max || 1)))}{sufijo}</div>
              <div style={{width: '100%', height: `${h * 80}%`, borderRadius: 18, background: b.destacada ? acento : '#3a3744', boxShadow: b.destacada ? `0 0 40px ${acento}66` : 'none'}} />
              <div style={{fontSize: 36, color: theme.color.textoSuave, textAlign: 'center'}}>{b.label}</div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

export const Agenda: React.FC<Base & {dias: string[]; horas: string[]; huecos: [number, number][]; llenar?: boolean; titulo?: string}> = ({dias, horas, huecos, llenar = true, titulo, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const esHueco = (d: number, h: number) => huecos.findIndex(([a, b]) => a === d && b === h);
  return (
    <Panel style={{width: 960, padding: 36}}>
      {titulo && <div style={{fontSize: 48, fontWeight: 800, marginBottom: 24}}>{titulo}</div>}
      <div style={{display: 'grid', gridTemplateColumns: `110px repeat(${dias.length}, 1fr)`, gap: 10}}>
        <div />
        {dias.map((d) => (
          <div key={d} style={{fontSize: 32, fontWeight: 800, textAlign: 'center', color: theme.color.textoSuave}}>{d}</div>
        ))}
        {horas.map((h, hi) => (
          <React.Fragment key={h}>
            <div style={{fontSize: 30, color: theme.color.textoSuave, alignSelf: 'center'}}>{h}</div>
            {dias.map((_, di) => {
              const k = esHueco(di, hi);
              const lleno = llenar && k >= 0 ? pop(frame, fps, escalonar(k, huecos.length, duracion, 15, 10)) : 0;
              const bg = k < 0 ? '#3a3744' : lleno > 0.5 ? theme.color.ok : `${theme.color.error}55`;
              return <div key={di} style={{height: 70, borderRadius: 12, background: bg, border: k >= 0 && lleno < 0.5 ? `3px dashed ${theme.color.error}` : 'none', transform: `scale(${k >= 0 ? 0.85 + 0.15 * Math.max(lleno, 0.001) : 1})`}} />;
            })}
          </React.Fragment>
        ))}
      </div>
    </Panel>
  );
};

// Cierre de todos los videos: caja de comentario donde se escribe sola la palabra clave.
export const Comentario: React.FC<Base & {palabra: string; arriba?: string}> = ({palabra, arriba = 'Comentá', acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enviado = frame > 18 + palabra.length * 2 + 10;
  const s = pop(frame, fps, 18 + palabra.length * 2 + 10);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 60, width: 940}}>
      <KineticText texto={arriba} estilo="golpe" tamano={110} />
      <Panel style={{width: '100%', padding: 30, display: 'flex', alignItems: 'center', gap: 24, borderRadius: 60}}>
        <div style={{flex: 1, fontSize: 70, fontWeight: 900, color: acento, paddingLeft: 20}}>
          <Typewriter texto={palabra} inicio={10} cps={15} cursor={!enviado} />
        </div>
        <div style={{width: 110, height: 110, borderRadius: 55, background: enviado ? acento : '#3a3744', display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.2 * Math.sin(s * Math.PI)})`}}>
          <svg width="56" height="56" viewBox="0 0 24 24"><path d="M3 11.5L21 3l-8.5 18-2-7.5z" fill="white" /></svg>
        </div>
      </Panel>
      {enviado && <div style={{opacity: s, fontSize: 44, color: theme.color.textoSuave, fontFamily: theme.fuente, textAlign: 'center'}}>y te llega por mensaje</div>}
    </div>
  );
};
