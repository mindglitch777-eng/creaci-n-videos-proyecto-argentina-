import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, escalonar, pop} from '../lib/anim';
import {theme} from '../theme';
import {KineticText} from '../components/text/KineticText';
import {Typewriter} from '../components/ui/Typewriter';
import {Robot} from '../fx/Robot';
import {Logo} from '../fx/Logo';
import {Explosion, Onda, Warp} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// Escenas del video "Claude te llena la semana de contenido". Comparaciones locas, simples de entender.

const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>{children}</AbsoluteFill>;
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const Titulo: React.FC<{children: React.ReactNode; color: string; top?: number}> = ({children, color, top = 270}) => (
  <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', ...mono, fontSize: 40, color, letterSpacing: 5}}>{children}</div>
);

const COLORES_POST = ['#FF7A3D', '#FFC857', '#5B8CFF', '#2ED47A', '#C86BFA', '#FF4D6D', '#3DD6FF', '#F5A3C7', '#9BE15D'];

// Mini post generado: bloque de color con una "foto" abstracta (sol/medialuna) y líneas.
const MiniPost: React.FC<{i: number; size: number; tipo?: 'reel' | 'post' | 'historia'}> = ({i, size, tipo = 'post'}) => {
  const c = COLORES_POST[i % COLORES_POST.length];
  return (
    <div style={{width: size, height: tipo === 'historia' ? size * 1.6 : size, borderRadius: size * 0.08, background: `linear-gradient(140deg, ${c}, ${c}88)`, position: 'relative', overflow: 'hidden', boxShadow: `0 0 ${size * 0.15}px ${c}66`}}>
      <div style={{position: 'absolute', left: '18%', top: '18%', width: '38%', height: '38%', borderRadius: '50%', background: '#ffffffcc'}} />
      <div style={{position: 'absolute', left: '12%', bottom: '14%', width: '70%', height: '8%', borderRadius: 6, background: '#00000044'}} />
      {tipo === 'reel' && <div style={{position: 'absolute', right: '10%', top: '10%', width: 0, height: 0, borderLeft: `${size * 0.12}px solid white`, borderTop: `${size * 0.08}px solid transparent`, borderBottom: `${size * 0.08}px solid transparent`}} />}
    </div>
  );
};

// HOOK: el robot en el centro, los logos de las redes orbitando y cayendo dentro de un celular que se llena.
export const HookOrbita: React.FC<Base & {titulo: string; resaltar?: string[]; marcas?: string[]}> = ({titulo, resaltar = ['Claude'], marcas = ['instagram', 'tiktok', 'facebook', 'whatsapp', 'youtube', 'google'], acento}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ent = pop(frame, fps, 0, 100);
  const cx = 540;
  const cy = 540;
  return (
    <Lienzo>
      <Warp intensidad={interpolate(frame, [0, 10], [1.5, 0.2], clamp)} color={acento} />
      {marcas.map((m, i) => {
        const a = (i / marcas.length) * Math.PI * 2 + frame * 0.05;
        const r = 330 * ent;
        const s = 0.9 + Math.sin(frame / 7 + i) * 0.08;
        return (
          <div key={m} style={{position: 'absolute', left: cx + Math.cos(a) * r - 55, top: cy + Math.sin(a) * r * 0.75 - 55, transform: `scale(${s * ent})`}}>
            <Logo marca={m} size={110} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: cx - 150, top: cy - 200, transform: `scale(${ent})`}}><Robot size={300} pose="saluda" emocion="feliz" /></div>
      <Onda x={cx} y={cy} alFrame={4} color={acento} max={900} />
      <div style={{position: 'absolute', top: 900, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
        <KineticText texto={titulo} estilo="golpe" resaltar={resaltar} acento={acento} tamano={80} inicio={6} ritmo={3} />
      </div>
    </Lienzo>
  );
};

// FEED DESIERTO: el perfil del local abandonado: grilla vacía, telarañas y una planta rodadora cruzando.
export const FeedDesierto: React.FC<Base & {cuenta: string; ultimo: string; nombre: string; lugar: string}> = ({cuenta, ultimo, nombre, lugar, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tx = interpolate(frame, [10, duracion], [-200, 1200], clamp);
  const s = pop(frame, fps, 0);
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 250, left: 120, right: 120, transform: `scale(${s})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
          <div style={{width: 130, height: 130, borderRadius: 65, background: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)', padding: 6}}>
            <div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#2a2026', display: 'grid', placeItems: 'center', fontSize: 60}}>🥐</div>
          </div>
          <div>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Logo marca="instagram" size={46} /><span style={{fontSize: 44, fontWeight: 800}}>{cuenta}</span></div>
            <div style={{fontSize: 32, color: theme.color.textoSuave, marginTop: 6}}>{nombre} · {lugar}</div>
          </div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 34}}>
          {Array.from({length: 9}, (_, i) => (
            <div key={i} style={{aspectRatio: '1', background: i === 0 ? '#3a2f33' : '#1a1820', border: '2px dashed #3a3744', borderRadius: 6, display: 'grid', placeItems: 'center', color: '#3a3744', fontSize: 60}}>{i === 0 ? '🥖' : ''}</div>
          ))}
        </div>
        <svg width="260" height="200" style={{position: 'absolute', right: -40, top: 160, opacity: 0.6}}>
          {[0, 1, 2, 3, 4].map((k) => <line key={k} x1="260" y1="0" x2={260 - 60 * k} y2={200 - 40 * k} stroke="white" strokeWidth={1.5} />)}
          {[40, 80, 120].map((r) => <path key={r} d={`M ${260 - r} 0 Q ${260 - r * 0.7} ${r * 0.5} 260 ${r * 0.8}`} stroke="white" fill="none" strokeWidth={1.5} />)}
        </svg>
      </div>
      <div style={{position: 'absolute', top: 1060, width: '100%', textAlign: 'center'}}>
        <span style={{...mono, fontSize: 46, color: theme.color.error, background: `${theme.color.error}22`, border: `3px solid ${theme.color.error}`, borderRadius: 40, padding: '12px 30px'}}>último post: {ultimo}</span>
      </div>
      <div style={{position: 'absolute', top: 870, left: tx, transform: `rotate(${frame * 9}deg)`}}>
        <svg width="140" height="140" viewBox="0 0 100 100">
          {Array.from({length: 14}, (_, k) => (
            <circle key={k} cx="50" cy="50" r={18 + (k % 4) * 9} fill="none" stroke="#b08a52" strokeWidth={3} strokeDasharray={`${8 + k} ${6 + (k % 3) * 4}`} transform={`rotate(${k * 26} 50 50)`} />
          ))}
        </svg>
      </div>
    </Lienzo>
  );
};

// TENDENCIAS: burbujas con lo que está funcionando, que suben como en un tablero de bolsa.
export const Tendencias: React.FC<Base & {titulo?: string; tendencias: {texto: string; marca: string; sube: number}[]}> = ({titulo = 'AGENTE 1 · INVESTIGAR', tendencias, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Lienzo>
      <Titulo color={acento}>{titulo}</Titulo>
      <div style={{position: 'absolute', left: 60, top: 360}}><Robot size={200} pose="senala" emocion="enfocado" mirarX={1} /></div>
      <div style={{position: 'absolute', left: 300, top: 400, ...mono, fontSize: 28, color: theme.color.ok, lineHeight: 1.6}}>
        {['> escaneando redes…', '> panaderías · esta semana', '> ordenando por crecimiento'].map((l, i) => (frame > i * 8 ? <div key={i}>{l}</div> : null))}
      </div>
      {tendencias.map((t, i) => {
        const d = escalonar(i, tendencias.length, duracion * 0.7, 10, 0);
        const s = pop(frame, fps, d, 140);
        const pct = Math.round(t.sube * entre(frame, d, d + 30));
        return (
          <div key={i} style={{position: 'absolute', left: 70, right: 70, top: 640 + i * 140, transform: `translateX(${(1 - s) * -1000}px)`, display: 'flex', alignItems: 'center', gap: 22, background: '#1c1a24ee', border: `2px solid ${theme.color.panelBorde}`, borderRadius: 26, padding: '18px 24px'}}>
            <Logo marca={t.marca} size={74} />
            <span style={{flex: 1, fontSize: 40, fontWeight: 800}}>{t.texto}</span>
            <span style={{...mono, fontSize: 44, fontWeight: 700, color: theme.color.ok}}>▲ {pct}%</span>
          </div>
        );
      })}
    </Lienzo>
  );
};

// LA PAVA: comparación argentina. Mientras la pava se calienta, Claude termina los 7 posts.
export const Pava: React.FC<Base & {titulo?: string; posts?: number}> = ({titulo = 'CLAUDE vs LA PAVA', posts = 7, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pava = entre(frame, 6, duracion - 4, 0, 1);
  const claude = entre(frame, 6, duracion * 0.6, 0, 1);
  const listo = claude >= 1;
  const temp = Math.round(20 + pava * 60);
  const gS = pop(frame, fps, Math.round(duracion * 0.6) + 2);
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 260, width: '100%', display: 'flex', justifyContent: 'center'}}><KineticText texto={titulo} estilo="golpe" tamano={76} resaltar={['CLAUDE']} acento={acento} /></div>
      {/* pava */}
      <div style={{position: 'absolute', left: 90, top: 470, width: 400, textAlign: 'center'}}>
        <svg width="300" height="300" viewBox="0 0 100 100" style={{margin: '0 auto', display: 'block'}}>
          {Array.from({length: 3}, (_, k) => {
            const y = 18 - ((frame * 0.6 + k * 8) % 20);
            return <path key={k} d={`M ${30 + k * 10} ${y + 20} q 4 -5 0 -10 q -4 -5 0 -10`} stroke="white" strokeWidth={2} fill="none" opacity={pava * (0.3 + (y + 2) / 40)} />;
          })}
          <path d="M 20 85 L 26 45 Q 50 34 74 45 L 80 85 Z" fill="#9aa3ad" stroke="#5c646d" strokeWidth={2} />
          <path d="M 74 52 Q 92 50 94 36" stroke="#5c646d" strokeWidth={4} fill="none" />
          <path d="M 34 42 Q 50 22 66 42" stroke="#3a3f45" strokeWidth={5} fill="none" />
          <rect x="18" y="85" width="64" height="6" rx="2" fill="#3a3744" />
          {Array.from({length: 6}, (_, k) => <rect key={k} x={24 + k * 9} y={92} width={5} height={6 + Math.abs(Math.sin(frame / 3 + k)) * 4} rx={2} fill="#5B8CFF" opacity={0.8} />)}
        </svg>
        <div style={{...mono, fontSize: 64, fontWeight: 700, color: theme.color.info}}>{temp}°C</div>
        <div style={{fontSize: 36, color: theme.color.textoSuave}}>la pava</div>
      </div>
      {/* claude */}
      <div style={{position: 'absolute', right: 90, top: 470, width: 400, textAlign: 'center'}}>
        <Robot size={260} pose={listo ? 'festeja' : 'trabaja'} emocion={listo ? 'feliz' : 'enfocado'} />
        <div style={{...mono, fontSize: 64, fontWeight: 700, color: acento}}>{Math.floor(claude * posts)}/{posts}</div>
        <div style={{fontSize: 36, color: theme.color.textoSuave}}>posts escritos</div>
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1060, height: 26, borderRadius: 13, background: '#2a2833', overflow: 'hidden'}}>
        <div style={{width: `${pava * 100}%`, height: '100%', background: theme.color.info}} />
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1100, height: 26, borderRadius: 13, background: '#2a2833', overflow: 'hidden'}}>
        <div style={{width: `${claude * 100}%`, height: '100%', background: acento, boxShadow: `0 0 20px ${acento}`}} />
      </div>
      {listo && (
        <div style={{position: 'absolute', top: 420, right: 70, transform: `scale(${gS}) rotate(12deg)`, background: theme.color.ok, color: '#062b14', fontWeight: 900, fontSize: 56, borderRadius: 20, padding: '8px 26px'}}>¡GANÓ!</div>
      )}
      <Explosion x={800} y={640} alFrame={Math.round(duracion * 0.6) + 2} color={theme.color.ok} cantidad={50} radio={500} semilla="pava" />
    </Lienzo>
  );
};

// PIEZAS: un celular gigante se llena de reels, carruseles e historias que caen como fichas de Tetris.
export const Piezas: React.FC<Base & {titulo?: string}> = ({titulo = 'AGENTE 3 · DISEÑAR', acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tipos: ('reel' | 'post' | 'historia')[] = ['reel', 'post', 'post', 'reel', 'post', 'reel', 'post', 'post', 'reel'];
  return (
    <Lienzo>
      <Titulo color={acento}>{titulo}</Titulo>
      <div style={{position: 'absolute', left: 260, top: 360, width: 560, height: 860, borderRadius: 60, background: '#0d0c12', border: '8px solid #2a2833', boxShadow: `0 0 80px ${acento}33`, padding: '70px 24px 24px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16}}><Logo marca="instagram" size={44} /><span style={{fontWeight: 800, fontSize: 30}}>laespiga.caballito</span></div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8}}>
          {tipos.map((t, i) => {
            const d = escalonar(i, tipos.length, duracion * 0.8, 4, 0);
            const s = pop(frame, fps, d, 200);
            return (
              <div key={i} style={{transform: `translateY(${(1 - s) * -700}px) rotate(${(1 - s) * (i % 2 ? 30 : -30)}deg)`, opacity: frame >= d - 2 ? 1 : 0}}>
                <MiniPost i={i} size={162} tipo={t} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 520}}><Robot size={200} pose="trabaja" emocion="enfocado" mirarX={1} /></div>
      {['REEL', 'CARRUSEL', 'HISTORIA'].map((l, i) => (
        <div key={l} style={{position: 'absolute', right: 30, top: 520 + i * 140, opacity: entre(frame, 10 + i * 8, 18 + i * 8), ...mono, fontWeight: 700, fontSize: 28, background: `${acento}22`, border: `2px solid ${acento}`, borderRadius: 20, padding: '8px 16px'}}>{l}</div>
      ))}
    </Lienzo>
  );
};

// CALENDARIO: semana holográfica; cada día recibe su publicación con el logo de la red donde sale.
export const Calendario: React.FC<Base & {titulo?: string; dias: {dia: string; marca: string; texto: string}[]}> = ({titulo = 'AGENTE 4 · PROGRAMAR', dias, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Lienzo>
      <Titulo color={acento}>{titulo}</Titulo>
      <div style={{position: 'absolute', left: 540 - 90, top: 330}}><Robot size={180} pose="senala" emocion="feliz" propulsor /></div>
      <div style={{position: 'absolute', left: 100, right: 100, top: 540, transform: 'perspective(1800px) rotateX(14deg)', transformOrigin: 'center top', display: 'flex', flexDirection: 'column', gap: 12}}>
        {dias.map((d, i) => {
          const t = escalonar(i, dias.length, duracion * 0.85, 4, 0);
          const s = pop(frame, fps, t, 180);
          const ok = frame > t + 10;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, height: 72, borderRadius: 18, background: ok ? `${acento}26` : '#1c1a24cc', border: `2px solid ${ok ? acento : theme.color.panelBorde}`, padding: '0 20px', boxShadow: ok ? `0 0 24px ${acento}44` : 'none'}}>
              <span style={{...mono, width: 90, fontSize: 32, fontWeight: 700, color: acento}}>{d.dia}</span>
              <div style={{transform: `scale(${s}) translateY(${(1 - s) * -200}px)`}}><Logo marca={d.marca} size={56} /></div>
              <span style={{flex: 1, fontSize: 32, fontWeight: 700, opacity: s}}>{d.texto}</span>
              <span style={{fontSize: 40, color: theme.color.ok, opacity: ok ? 1 : 0}}>✓</span>
            </div>
          );
        })}
      </div>
    </Lienzo>
  );
};

// META: "este video también lo hizo Claude". Código que se escribe, render que avanza y el video se mete dentro de sí mismo.
export const Meta: React.FC<Base & {lineas?: string[]}> = ({lineas = ['<Escena tipo="robot" />', '<Escena tipo="pava" />', '<Escena tipo="calendario" />', 'render("semana.mp4")'], acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const renderDesde = Math.round(duracion * 0.35);
  const prog = entre(frame, renderDesde, duracion * 0.7, 0, 1);
  const zoom = interpolate(frame, [duracion * 0.7, duracion], [1, 0.45], clamp);
  const listo = prog >= 1;
  return (
    <Lienzo>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 45%'}}>
        <div style={{position: 'absolute', left: 70, right: 70, top: 280, borderRadius: 28, background: '#0c0b11', border: `3px solid ${acento}`, overflow: 'hidden', boxShadow: `0 0 60px ${acento}44`}}>
          <div style={{display: 'flex', gap: 10, padding: '16px 20px', background: '#1a1822'}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{width: 22, height: 22, borderRadius: 11, background: c}} />)}
            <span style={{...mono, fontSize: 24, color: theme.color.textoSuave, marginLeft: 16}}>claude · video.tsx</span>
          </div>
          <div style={{padding: '24px 30px', ...mono, fontSize: 34, lineHeight: 1.6, minHeight: 300}}>
            {lineas.map((l, i) => {
              const d = i * 9;
              return frame >= d ? (
                <div key={i} style={{color: i === lineas.length - 1 ? theme.color.ok : '#c9b8ff'}}>
                  <span style={{color: '#55506a'}}>{String(i + 1).padStart(2, '0')} </span>
                  <Typewriter texto={l} inicio={d} cps={60} cursor={false} />
                </div>
              ) : null;
            })}
          </div>
          <div style={{padding: '0 30px 30px'}}>
            <div style={{height: 26, borderRadius: 13, background: '#2a2833', overflow: 'hidden'}}>
              <div style={{width: `${prog * 100}%`, height: '100%', background: `linear-gradient(90deg, ${acento}, ${theme.color.acento2})`}} />
            </div>
            <div style={{...mono, fontSize: 30, marginTop: 10, color: listo ? theme.color.ok : theme.color.textoSuave}}>{listo ? '✓ semana.mp4 listo' : `renderizando… ${Math.round(prog * 100)}%`}</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 540 - 130, top: 830}}><Robot size={260} pose={listo ? 'festeja' : 'trabaja'} emocion="feliz" /></div>
      </div>
      {zoom < 1 && (
        <div style={{position: 'absolute', inset: 0, border: `${(1 - zoom) * 40}px solid #0d0c12`, borderRadius: (1 - zoom) * 200, pointerEvents: 'none', transform: `scale(${zoom * 1.04})`, transformOrigin: '50% 45%', boxShadow: `0 0 0 4000px ${theme.color.fondo}ee`}} />
      )}
      <Onda x={540} y={880} alFrame={Math.round(duracion * 0.7)} color={theme.color.ok} max={700} />
    </Lienzo>
  );
};

// FEED ANTES/DESPUÉS + consultas: el perfil pasa de vacío a lleno y empiezan a llegar mensajes de WhatsApp.
export const FeedLleno: React.FC<Base & {antes: string; despues: string; consultas: number; mensajes: string[]}> = ({antes, despues, consultas, mensajes, acento, duracion}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lleno = entre(frame, 6, duracion * 0.4);
  const msgDesde = Math.round(duracion * 0.45);
  return (
    <Lienzo>
      <div style={{position: 'absolute', top: 260, left: 140, right: 140, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8}}>
        {Array.from({length: 9}, (_, i) => (
          <div key={i} style={{position: 'relative'}}>
            <div style={{aspectRatio: '1', background: '#1a1820', border: '2px dashed #3a3744', borderRadius: 6}} />
            <div style={{position: 'absolute', inset: 0, opacity: lleno * 9 > i ? 1 : 0, transform: `scale(${lleno * 9 > i ? 1 : 0.4})`}}><MiniPost i={i} size={258} tipo={i % 3 === 0 ? 'reel' : 'post'} /></div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 1080, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 30, alignItems: 'center', ...mono, fontSize: 52, fontWeight: 700}}>
        <span style={{color: theme.color.error}}>{antes}</span>
        <span style={{color: theme.color.textoSuave}}>→</span>
        <span style={{color: theme.color.ok}}>{despues}</span>
      </div>
      {mensajes.map((m, i) => {
        const d = msgDesde + i * 6;
        const s = pop(frame, fps, d, 200);
        return (
          <div key={i} style={{position: 'absolute', left: 80, right: 80, top: 300 + i * 125, transform: `translateY(${(1 - s) * -200}px)`, opacity: s, display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(36,34,44,0.96)', borderRadius: 30, padding: '20px 24px', border: `2px solid ${theme.color.panelBorde}`}}>
            <Logo marca="whatsapp" size={68} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 24, color: theme.color.textoSuave, ...mono}}>WHATSAPP · ahora</div>
              <div style={{fontSize: 34, fontWeight: 700}}>{m}</div>
            </div>
          </div>
        );
      })}
      {frame >= msgDesde && (
        <div style={{position: 'absolute', top: 920, width: '100%', textAlign: 'center', transform: `scale(${pop(frame, fps, msgDesde + 10)})`}}>
          <span style={{fontWeight: 900, fontSize: 90, color: theme.color.ok, background: 'rgba(10,10,15,0.92)', border: `4px solid ${theme.color.ok}`, borderRadius: 30, padding: '10px 36px', boxShadow: `0 0 50px ${theme.color.ok}66`}}>+{consultas} consultas</span>
        </div>
      )}
    </Lienzo>
  );
};
