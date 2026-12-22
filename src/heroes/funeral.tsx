import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {vidrio, Cinetica, OrbeClaude} from './pro';
import {Escena} from './pro2';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';

// "CLAUDE MATÓ A WHATSAPP": una escena literal por frase. Cada componente dibuja exactamente lo que dice la voz.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const ROSA = '#ff3d7f';
const VERDE = '#25d366';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const Titulo: React.FC<{texto: string; f: number; resaltar?: string[]; acento?: string; top?: number; tam?: number}> = ({texto, f, resaltar = [], acento = NARANJA, top = 110, tam = 84}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', justifyContent: 'center'}}><Cinetica texto={texto} f={f + 40} tam={tam} resaltar={resaltar} acento={acento} ancho={960} /></div>
);
const sac = (f: number, a: number, fuerza = 40) => (f >= a && f < a + 14 ? (1 - (f - a) / 14) * fuerza : 0);
const Flash: React.FC<{f: number; en: number; color?: string}> = ({f, en, color = 'white'}) => <AbsoluteFill style={{background: color, opacity: Math.max(0, 1 - Math.abs(f - en) / 4) * 0.6, mixBlendMode: 'overlay', pointerEvents: 'none'}} />;
const Grietas: React.FC<{t: number; size: number}> = ({t, size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0}}>
    {[[50, 45, 8, 10], [50, 45, 92, 18], [50, 45, 15, 90], [50, 45, 85, 88], [50, 45, 100, 50], [50, 45, 0, 55]].map(([a, b, c, d], k) => (
      <polyline key={k} points={`${a},${b} ${(a + c) / 2 + (k % 2 ? 6 : -6)},${(b + d) / 2} ${a + (c - a) * t},${b + (d - b) * t}`} fill="none" stroke="#fff" strokeWidth={1.6} style={{filter: 'drop-shadow(0 0 2px #fff)'}} />
    ))}
  </svg>
);

// 1 · "Claude mató a WhatsApp": el orbe dispara un rayo, el ícono se raja, ojos en cruz y el monitor cardíaco queda plano.
export const WAsesinato: React.FC<Base & {frase: string}> = ({frase, duracion}) => {
  const f = useCurrentFrame();
  const disparo = 8;
  const hit = 14;
  const cae = t01(f, hit + 10, duracion, Easing.in(Easing.quad));
  const ecg = Array.from({length: 60}, (_, k) => {
    const x = k * 16;
    const fase = (k + f * 1.5) % 20;
    const vivo = f < hit + 6;
    const y = vivo && fase > 8 && fase < 12 ? (fase === 10 ? -70 : fase === 9 ? 30 : -20) : 0;
    return `${x},${60 + y}`;
  }).join(' ');
  return (
    <Escena estilo="neon" acento={ROSA} sacudon={sac(f, hit, 60) + (f < 4 ? 20 : 0)} piso={false}>
      <Titulo texto={frase} f={f} resaltar={['mató']} acento={ROSA} />
      <div style={{position: 'absolute', left: 60, top: 330, transform: `scale(${0.55 + t01(f, 0, disparo) * 0.1})`, transformOrigin: '0 0'}}><OrbeClaude f={f * 3} size={260} /></div>
      {/* rayo */}
      {f >= disparo && f < hit + 8 && <div style={{position: 'absolute', left: 200, top: 420, width: 520 * t01(f, disparo, hit), height: 34, borderRadius: 17, background: `linear-gradient(90deg, #fff, ${NARANJA})`, boxShadow: `0 0 60px ${NARANJA}, 0 0 120px ${NARANJA}`, transform: 'rotate(28deg)', transformOrigin: '0 50%', opacity: 1 - t01(f, hit + 2, hit + 8)}} />}
      {/* ícono de WhatsApp */}
      <div style={{position: 'absolute', left: 540 - 190 + cae * 60, top: 560 + cae * 260, transform: `rotate(${cae * 70 + (f > hit && f < hit + 12 ? Math.sin(f * 3) * 12 : 0)}deg)`, filter: f >= hit ? `grayscale(${t01(f, hit, hit + 16)}) brightness(${1 - t01(f, hit, hit + 16) * 0.4})` : undefined}}>
        <Logo marca="whatsapp" size={380} />
        {f >= hit && <Grietas t={t01(f, hit, hit + 6)} size={380} />}
        {f >= hit + 6 && [110, 270].map((x) => <div key={x} style={{position: 'absolute', left: x - 40, top: 120, fontSize: 90, fontWeight: 900, color: '#111', transform: `scale(${t01(f, hit + 6, hit + 10)})`}}>✕</div>)}
      </div>
      {/* chispas del impacto */}
      {f >= hit && Array.from({length: 22}, (_, k) => {
        const t = f - hit;
        const a = random(`ch${k}`) * Math.PI * 2;
        const v = 10 + random(`cv${k}`) * 26;
        return <div key={k} style={{position: 'absolute', left: 540 + Math.cos(a) * v * t, top: 750 + Math.sin(a) * v * t + 0.6 * t * t, width: 14, height: 14, borderRadius: 7, background: k % 2 ? NARANJA : '#fff', boxShadow: `0 0 14px ${NARANJA}`, opacity: Math.max(0, 1 - t / 24)}} />;
      })}
      {/* monitor cardíaco */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 1060, height: 140, borderRadius: 20, background: '#04110a', border: '3px solid #1d4d33', overflow: 'hidden'}}>
        <svg width={920} height={140}><polyline points={ecg} fill="none" stroke={f < hit + 6 ? VERDE : ROSA} strokeWidth={6} style={{filter: `drop-shadow(0 0 8px ${f < hit + 6 ? VERDE : ROSA})`}} /></svg>
        <div style={{position: 'absolute', right: 20, top: 14, ...mono, fontSize: 40, fontWeight: 900, color: f < hit + 6 ? VERDE : ROSA}}>{f < hit + 6 ? '♥ 72' : '♥ 0'}</div>
      </div>
      <Flash f={f} en={hit} color={NARANJA} />
    </Escena>
  );
};

// 2 · "Y este es su velorio": ataúd con el logo, velas, retrato con moño negro, deudos bajo la lluvia.
export const WVelorio: React.FC<Base & {frase: string}> = ({frase, duracion}) => {
  const f = useCurrentFrame();
  const dolly = interpolate(f, [0, duracion], [1.15, 1]);
  return (
    <Escena estilo="vidrio" acento={VIOLETA} piso>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #05060f, #0d0a1e 60%, #000)', opacity: 0.75}} />
      <AbsoluteFill style={{transform: `scale(${dolly})`}}>
        {/* retrato */}
        <div style={{position: 'absolute', left: 540 - 120, top: 300, width: 240, height: 290, borderRadius: 14, background: 'linear-gradient(145deg, #c9a24a, #6b4f14)', padding: 16, boxShadow: '0 20px 50px #000'}}>
          <div style={{width: '100%', height: '100%', background: '#111', display: 'grid', placeItems: 'center', filter: 'grayscale(1)'}}><Logo marca="whatsapp" size={150} /></div>
          <div style={{position: 'absolute', right: -20, top: -20, width: 90, height: 90, background: 'linear-gradient(135deg, transparent 40%, #000 40%, #000 60%, transparent 60%)'}} />
        </div>
        {/* velas */}
        {[200, 880].map((x, k) => (
          <div key={x} style={{position: 'absolute', left: x - 22, top: 640}}>
            <div style={{position: 'absolute', left: 6, top: -70 + Math.sin(f / 3 + k) * 3, width: 32, height: 60, borderRadius: '50% 50% 40% 40%', background: 'radial-gradient(circle at 50% 70%, #fff8d0, #ffb347 50%, transparent 75%)', filter: 'blur(1px)', transform: `scaleY(${1 + Math.sin(f / 2 + k) * 0.1})`}} />
            <div style={{position: 'absolute', left: -60, top: -110, width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle, #ffb34755, transparent 65%)'}} />
            <div style={{width: 44, height: 200, borderRadius: 8, background: 'linear-gradient(90deg, #e8e2d0, #fffaf0, #cfc8b4)'}} />
          </div>
        ))}
        {/* ataúd */}
        <svg width={720} height={330} viewBox="0 0 720 330" style={{position: 'absolute', left: 180, top: 690, filter: 'drop-shadow(0 40px 40px #000)'}}>
          <defs><linearGradient id="mad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7a4321" /><stop offset="1" stopColor="#3a1c0c" /></linearGradient></defs>
          <polygon points="120,30 600,30 700,150 600,300 120,300 20,150" fill="url(#mad)" stroke="#c9a24a" strokeWidth={6} />
          <polygon points="140,50 580,50 670,150 580,280 140,280 50,150" fill="none" stroke="#2a1206" strokeWidth={4} />
        </svg>
        <div style={{position: 'absolute', left: 540 - 60, top: 790}}><Logo marca="whatsapp" size={120} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', fontWeight: 900, fontSize: 54, color: '#e8e2d0', letterSpacing: 6, textShadow: '0 4px 20px #000'}}>Q.E.P.D. · WHATSAPP</div>
        {/* deudos */}
        {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: [-60, 760, 820][k], top: [880, 860, 1000][k], transform: `scale(${[0.42, 0.4, 0.3][k]})`, transformOrigin: '0 0', opacity: k === 2 ? 0 : 1}}><Persona f={f} size={600} expresion="cansado" ropa="#111" luz={VIOLETA} desfase={k * 30} id={`d${k}`} peinado={k ? 'largo' : 'corto'} /></div>)}
      </AbsoluteFill>
      {/* lluvia */}
      {Array.from({length: 70}, (_, k) => <div key={k} style={{position: 'absolute', left: random(`ll${k}`) * 1080, top: ((f * 38 + random(`lt${k}`) * 1900) % 1900) - 100, width: 3, height: 70, background: 'linear-gradient(180deg, transparent, #9ab4ff88)', transform: 'rotate(12deg)'}} />)}
      <Titulo texto={frase} f={f} resaltar={['velorio.']} acento={VIOLETA} top={120} tam={80} />
    </Escena>
  );
};

// 3 · "Bueno, no murió WhatsApp. Murió contestar a mano.": se abre el ataúd, WhatsApp salta vivo y sube una lápida.
export const WGiro: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const abre = t01(f, 4, 14);
  const salto = t01(f, 10, 26);
  const lapida = t01(f, duracion * 0.42, duracion * 0.42 + 14);
  const y = 760 - Math.sin(salto * Math.PI) * 420 - (salto >= 1 ? 0 : 0);
  return (
    <Escena estilo="vidrio" acento={VERDE} sacudon={sac(f, Math.round(duracion * 0.42) + 10, 30)} piso>
      {/* ataúd abierto */}
      <svg width={600} height={240} viewBox="0 0 600 240" style={{position: 'absolute', left: 240, top: 860, opacity: 1 - lapida}}>
        <polygon points="100,20 500,20 580,120 500,220 100,220 20,120" fill="#3a1c0c" stroke="#c9a24a" strokeWidth={6} />
        <polygon points="120,40 480,40 550,120 480,200 120,200 50,120" fill="#e8dcc8" />
      </svg>
      <div style={{position: 'absolute', left: 200, top: 700, width: 640, height: 140, borderRadius: 30, background: '#7a4321', border: '6px solid #c9a24a', transformOrigin: '0 100%', transform: `rotate(${-abre * 70}deg)`, opacity: 1 - lapida}} />
      {/* WhatsApp vivo */}
      <div style={{position: 'absolute', left: salto >= 1 ? 540 - 110 - lapida * 280 : 540 - 110, top: salto >= 1 ? 340 - lapida * 120 : y - 200, transform: `scale(${salto >= 1 ? 1 - lapida * 0.45 : 1}) rotate(${salto * 360}deg)`}}>
        <Logo marca="whatsapp" size={220} />
        {salto > 0.3 && Array.from({length: 8}, (_, k) => <div key={k} style={{position: 'absolute', left: 110 + Math.cos(k) * 150, top: 110 + Math.sin(k) * 150, fontSize: 40, opacity: 1 - lapida}}>✨</div>)}
      </div>
      {salto >= 1 && lapida < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontWeight: 900, fontSize: 70, color: VERDE, opacity: 1 - lapida}}>¡VIVITO!</div>}
      {/* lápida */}
      <div style={{position: 'absolute', left: 540 - 270, top: 1220 - lapida * 640, width: 540, height: 600, borderRadius: '270px 270px 20px 20px', background: 'linear-gradient(145deg, #9a9aa8, #4a4a56)', boxShadow: '0 40px 80px #000, inset 0 0 40px #0006', textAlign: 'center', paddingTop: 90, color: '#1c1c24'}}>
        <div style={{fontWeight: 900, fontSize: 40, letterSpacing: 6}}>AQUÍ YACE</div>
        <div style={{fontWeight: 900, fontSize: 70, lineHeight: 1, marginTop: 20, color: '#111'}}>CONTESTAR<br />A MANO</div>
        <div style={{fontSize: 110, marginTop: 14}}>✍️📱</div>
        <div style={{...mono, fontSize: 34, marginTop: 6}}>2009 – 2026</div>
      </div>
      <AbsoluteFill style={{top: 1180, height: 80, background: 'linear-gradient(180deg, #2a1a0c, #120a04)'}} />
    </Escena>
  );
};

// 4 · "Ese que te tenía hasta las doce de la noche con el celular en la mano": dormitorio a oscuras, reloj 00:47, cara iluminada por el celu.
export const WMedianoche: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const min = Math.min(59, Math.floor(interpolate(f, [0, duracion], [12, 47])));
  const n = Math.floor(interpolate(f, [0, duracion], [8, 47]));
  return (
    <Escena estilo="vidrio" acento={CIAN} piso={false}>
      <AbsoluteFill style={{background: '#02030a', opacity: 0.8}} />
      {/* ventana con luna */}
      <div style={{position: 'absolute', left: 640, top: 300, width: 320, height: 380, borderRadius: 12, border: '14px solid #1a1a2a', background: 'linear-gradient(180deg, #0a1030, #1a2050)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 170, top: 60, width: 100, height: 100, borderRadius: '50%', background: '#fff8dc', boxShadow: '0 0 60px #fff8dc'}} />
        <div style={{position: 'absolute', left: 140, top: 0, width: 14, height: '100%', background: '#1a1a2a'}} />
      </div>
      {/* reloj digital */}
      <div style={{position: 'absolute', left: 90, top: 340, padding: '20px 34px', borderRadius: 20, background: '#0a0000', border: '4px solid #2a0a0a', ...mono, fontWeight: 900, fontSize: 120, color: ROSA, textShadow: `0 0 30px ${ROSA}`}}>00:{String(min).padStart(2, '0')}</div>
      {/* persona con la cara iluminada */}
      <div style={{position: 'absolute', left: 150, top: 560, transform: 'scale(0.95)', transformOrigin: '0 0'}}><Persona f={f} size={600} expresion="cansado" pantalla={CIAN} luz={CIAN} id="mn" peinado="corto" ropa="#1f2a4a" /></div>
      {/* celular en la mano con notificaciones */}
      <div style={{position: 'absolute', left: 560, top: 880, width: 200, height: 360, borderRadius: 30, background: '#111', border: '6px solid #444', boxShadow: `0 0 120px ${CIAN}88`, transform: 'rotate(-10deg)'}}>
        <div style={{position: 'absolute', inset: 8, borderRadius: 22, background: `linear-gradient(180deg, ${CIAN}55, #0a1a24)`}} />
        <div style={{position: 'absolute', right: -40, top: -40, minWidth: 100, height: 100, borderRadius: 50, background: ROSA, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 52, boxShadow: `0 0 40px ${ROSA}`}}>{n}</div>
      </div>
      {Array.from({length: 6}, (_, k) => {
        const t = ((f + k * 9) % 54) / 54;
        return <div key={k} style={{position: 'absolute', left: 520 + (k % 3) * 120, top: 820 - t * 420, padding: '10px 18px', borderRadius: 20, background: '#1f6b46', fontSize: 28, fontWeight: 700, opacity: Math.sin(t * Math.PI)}}>{['¿precio?', '¿hay envío?', 'hola!!', '¿seguís?', '¿tenés talle?', '¿abrís mañana?'][k]}</div>;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontWeight: 900, fontSize: 72, color: 'white'}}>Las <span style={{color: ROSA}}>12 de la noche</span>.</div>
    </Escena>
  );
};

// 5 · "Respondiendo cada ¿precio? uno por uno": un tsunami de burbujas "¿precio?" tapa a la persona.
export const WTsunami: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const nivel = t01(f, 0, duracion, Easing.in(Easing.quad));
  const n = Math.floor(interpolate(f, [0, duracion], [1, 214], {easing: Easing.in(Easing.quad)}));
  return (
    <Escena estilo="neon" acento={VERDE} sacudon={nivel * 10} piso={false}>
      <div style={{position: 'absolute', left: 540 - 150, top: 620 + nivel * 60, transform: 'scale(0.5)', transformOrigin: '50% 0'}}><Persona f={f} size={600} expresion={nivel > 0.5 ? 'sorpresa' : 'cansado'} luz={VERDE} id="ts" peinado="corto" ropa="#1f2a4a" /></div>
      {Array.from({length: Math.min(90, n)}, (_, k) => {
        const col = k % 6;
        const fila = Math.floor(k / 6);
        const x = 20 + col * 175 + (fila % 2) * 70 + (random(`tx${k}`) - 0.5) * 40;
        const y = 1250 - fila * 70 * (0.6 + nivel) + Math.sin(f / 4 + k) * 8;
        return <div key={k} style={{position: 'absolute', left: x, top: y, padding: '12px 20px', borderRadius: '22px 22px 22px 4px', background: k % 3 ? '#1f6b46' : '#2a8a5a', fontSize: 34, fontWeight: 800, color: 'white', boxShadow: '0 8px 20px #000a', transform: `rotate(${(random(`tr${k}`) - 0.5) * 16}deg)`}}>¿precio?</div>;
      })}
      <div style={{position: 'absolute', left: 140, right: 140, top: 130, textAlign: 'center', zIndex: 5, background: '#020a06e6', borderRadius: 40, padding: '10px 0 24px', border: `3px solid ${VERDE}`, boxShadow: `0 0 60px #000`}}>
        <div style={{fontWeight: 900, fontSize: 160, color: VERDE, textShadow: `0 0 40px ${VERDE}`}}>×{n}</div>
        <div style={{...mono, fontSize: 34, letterSpacing: 6, color: '#ffffffcc'}}>«¿PRECIO?» UNO POR UNO</div>
      </div>
    </Escena>
  );
};

// 6 · "Ahora le pegás el chat a Claude": una mano arrastra el chat al orbe, teclas Ctrl + V.
export const WPegar: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const arr = t01(f, 6, duracion * 0.7);
  const x = interpolate(arr, [0, 1], [120, 600]);
  const y = interpolate(arr, [0, 1], [760, 470]);
  const s = 1 - t01(f, duracion * 0.6, duracion * 0.8) * 0.9;
  const tecla = (k: number) => f > 4 + k * 4 && f < duracion * 0.4;
  return (
    <Escena estilo="vidrio" acento={NARANJA} piso>
      <div style={{position: 'absolute', left: 660, top: 330, transform: `scale(${1 + t01(f, duracion * 0.7, duracion * 0.8) * 0.15})`}}><OrbeClaude f={f * 2} size={300} /></div>
      <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${arr * 8}deg)`, transformOrigin: '50% 50%'}}>
        <div style={{width: 440, ...vidrio(VERDE), borderRadius: 28, padding: 24}}>
          <div style={{...mono, fontSize: 22, color: '#9fe8bd', marginBottom: 10}}>Chat · Sofi</div>
          <div style={{background: '#1f2d24', borderRadius: 18, padding: '12px 18px', fontSize: 32, fontWeight: 700}}>Hola! ¿precio del combo? ¿hacen envío?</div>
        </div>
        <div style={{position: 'absolute', right: -40, bottom: -70, fontSize: 120, transform: 'rotate(-20deg)'}}>👆</div>
      </div>
      {/* teclas */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, display: 'flex', justifyContent: 'center', gap: 30}}>
        {['Ctrl', 'V'].map((k, i) => <div key={k} style={{minWidth: 170, height: 150, borderRadius: 24, background: 'linear-gradient(180deg, #3a3a46, #1c1c24)', borderBottom: tecla(i) ? '4px solid #000' : '18px solid #000', transform: `translateY(${tecla(i) ? 14 : 0}px)`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 64, color: tecla(i) ? NARANJA : 'white', boxShadow: tecla(i) ? `0 0 40px ${NARANJA}` : '0 20px 30px #000'}}>{k}</div>)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontWeight: 900, fontSize: 76}}>Le <span style={{color: NARANJA}}>pegás el chat</span> a Claude</div>
    </Escena>
  );
};

// 7 · "En 2 segundos te devuelve la respuesta con tu precio, tu tono y la pregunta que cierra": tres piezas vuelan y arman la respuesta.
export const WArma: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const piezas = [{t: '$12.500 con envío', c: VERDE, d: -1}, {t: '😊 en tu tono', c: CIAN, d: 1}, {t: '¿Te lo mando hoy?', c: NARANJA, d: -1}];
  const seg = Math.min(2, f / 30 * (2 / Math.max(1, duracion / 30 * 0.5)));
  return (
    <Escena estilo="hud" acento={NARANJA} piso={false}>
      <div style={{position: 'absolute', left: 540 - 110, top: 240}}><OrbeClaude f={f * 2} size={220} /></div>
      <div style={{position: 'absolute', right: 60, top: 260, ...mono, fontWeight: 900, fontSize: 56, color: NARANJA, padding: '6px 18px', border: `3px solid ${NARANJA}`, borderRadius: 14}}>⏱ {seg.toFixed(1)} s</div>
      {/* burbuja respuesta que se arma */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 640, height: 470, borderRadius: '40px 40px 8px 40px', background: '#0c3a26', border: `3px solid ${VERDE}`, boxShadow: `0 0 ${t01(f, duracion * 0.75, duracion * 0.85) * 80}px ${VERDE}`}} />
      {piezas.map((p, k) => {
        const a = duracion * (0.15 + k * 0.2);
        const t = t01(f, a, a + 12);
        const x = interpolate(t, [0, 1], [p.d * 900, 0]);
        return <div key={k} style={{position: 'absolute', left: 130 + x, top: 680 + k * 140, padding: '18px 28px', borderRadius: 22, background: `${p.c}22`, border: `3px solid ${p.c}`, fontWeight: 900, fontSize: 52, color: 'white', boxShadow: `0 0 30px ${p.c}66`, transform: `rotate(${(1 - t) * p.d * 20}deg) scale(${1 + (t > 0.95 && t < 1 ? 0 : 0) + (f > a + 12 && f < a + 16 ? 0.08 : 0)})`}}>{p.t}</div>;
      })}
      {f > duracion * 0.8 && <div style={{position: 'absolute', right: 120, top: 1050, fontSize: 40, color: '#9fe8bd'}}>✓✓</div>}
    </Escena>
  );
};

// 8 · "Vos solo apretás enviar": dedo gigante aprieta el botón, el mensaje sale volando, doble tilde azul y confeti.
export const WEnviar: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const aprieta = Math.round(duracion * 0.35);
  const dedo = f < aprieta ? t01(f, 0, aprieta, Easing.in(Easing.quad)) : 1 - t01(f, aprieta + 2, aprieta + 10);
  const vuela = t01(f, aprieta, aprieta + 14);
  return (
    <Escena estilo="particulas" acento={VERDE} sacudon={sac(f, aprieta, 36)} piso>
      <div style={{position: 'absolute', left: 540 - 200, top: 640, width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #7dffae, ${VERDE} 50%, #0b6b34)`, boxShadow: `0 ${f >= aprieta && f < aprieta + 6 ? 10 : 40}px 0 #064022, 0 0 120px ${VERDE}88`, transform: `translateY(${f >= aprieta && f < aprieta + 6 ? 30 : 0}px)`, display: 'grid', placeItems: 'center'}}>
        <svg width={200} height={200} viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z" fill="white" /></svg>
      </div>
      <div style={{position: 'absolute', left: 540 - 60, top: interpolate(dedo, [0, 1], [180, 600]), fontSize: 240, transform: 'rotate(180deg)', filter: 'drop-shadow(0 20px 30px #000)'}}>👆</div>
      {/* mensaje que sale */}
      {f >= aprieta && <div style={{position: 'absolute', left: 540 + vuela * 700 - 200, top: 560 - vuela * 300, padding: '16px 26px', borderRadius: 24, background: '#0c3a26', border: `3px solid ${VERDE}`, fontSize: 40, fontWeight: 800, opacity: 1 - vuela}}>¿Te lo mando hoy?</div>}
      {f >= aprieta + 10 && <div style={{position: 'absolute', left: 0, right: 0, top: 1080, textAlign: 'center', fontSize: 110, fontWeight: 900, color: '#53bdeb', textShadow: '0 0 30px #53bdeb', transform: `scale(${t01(f, aprieta + 10, aprieta + 16) * 1})`}}>✓✓</div>}
      {f >= aprieta && Array.from({length: 40}, (_, k) => {
        const t = f - aprieta;
        const a = random(`cf${k}`) * Math.PI - Math.PI;
        const v = 14 + random(`cfv${k}`) * 20;
        return <div key={k} style={{position: 'absolute', left: 540 + Math.cos(a) * v * t, top: 820 + Math.sin(a) * v * t + 0.8 * t * t, width: 18, height: 30, background: [NARANJA, VIOLETA, CIAN, VERDE][k % 4], transform: `rotate(${t * 20 + k * 30}deg)`, opacity: Math.max(0, 1 - t / 40)}} />;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontWeight: 900, fontSize: 84}}>Vos solo <span style={{color: VERDE}}>apretás enviar</span>.</div>
    </Escena>
  );
};

// 9 · "Lo que antes era una hora, ahora son diez minutos": reloj de arena que se vacía de golpe, 60 → 10.
export const WArena: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const corte = Math.round(duracion * 0.45);
  const m = Math.round(interpolate(f, [corte, corte + 16], [60, 10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const arena = t01(f, 0, corte) * 0.2 + t01(f, corte, corte + 16) * 0.8;
  return (
    <Escena estilo="vidrio" acento={NARANJA} sacudon={sac(f, corte, 30)} piso>
      <svg width={420} height={620} viewBox="0 0 420 620" style={{position: 'absolute', left: 80, top: 380, transform: `rotate(${f >= corte && f < corte + 16 ? Math.sin(f) * 4 : 0}deg)`}}>
        <rect x={20} y={0} width={380} height={40} rx={12} fill="#c9a24a" /><rect x={20} y={580} width={380} height={40} rx={12} fill="#c9a24a" />
        <path d="M60 40 L360 40 Q360 220 220 310 Q360 400 360 580 L60 580 Q60 400 200 310 Q60 220 60 40 Z" fill="#ffffff14" stroke="#ffffff66" strokeWidth={6} />
        <clipPath id="arA"><path d="M60 40 L360 40 Q360 220 220 310 L200 310 Q60 220 60 40 Z" /></clipPath>
        <clipPath id="arB"><path d="M200 310 L220 310 Q360 400 360 580 L60 580 Q60 400 200 310 Z" /></clipPath>
        <rect x={0} y={40 + arena * 270} width={420} height={300} fill={NARANJA} clipPath="url(#arA)" />
        <rect x={0} y={580 - arena * 260} width={420} height={300} fill={NARANJA} clipPath="url(#arB)" />
        <rect x={205} y={300} width={10} height={280 * (arena < 1 ? 1 : 0)} fill={NARANJA} />
      </svg>
      <div style={{position: 'absolute', left: 520, top: 520, textAlign: 'left'}}>
        <div style={{...mono, fontSize: 30, color: '#ffffffaa', letterSpacing: 4}}>{f < corte ? 'ANTES' : 'AHORA'}</div>
        <div style={{fontWeight: 900, fontSize: 220, lineHeight: 1, color: f < corte ? ROSA : VERDE, textShadow: `0 0 40px ${f < corte ? ROSA : VERDE}`}}>{m}</div>
        <div style={{fontWeight: 900, fontSize: 64}}>minutos</div>
        {f >= corte && <div style={{...mono, fontSize: 40, color: ROSA, textDecoration: 'line-through', marginTop: 10}}>1 hora</div>}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontWeight: 900, fontSize: 80}}>De <span style={{color: ROSA}}>1 hora</span> a <span style={{color: VERDE}}>10 minutos</span></div>
    </Escena>
  );
};

// 10 · "Y te vas a dormir temprano": la misma persona durmiendo, celu boca abajo, reloj 22:30 en verde.
export const WDormir: React.FC<Base> = () => {
  const f = useCurrentFrame();
  return (
    <Escena estilo="vidrio" acento={VIOLETA} piso={false}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #050818, #0b0f2a)', opacity: 0.85}} />
      <div style={{position: 'absolute', left: 90, top: 340, padding: '20px 34px', borderRadius: 20, background: '#000a04', border: '4px solid #0a2a14', ...mono, fontWeight: 900, fontSize: 120, color: VERDE, textShadow: `0 0 30px ${VERDE}`}}>22:30</div>
      {/* cama */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 860, height: 300, borderRadius: 40, background: 'linear-gradient(180deg, #3a2a6a, #1a1236)', boxShadow: '0 40px 60px #000'}} />
      <div style={{position: 'absolute', left: 80, top: 800, width: 300, height: 130, borderRadius: 60, background: 'linear-gradient(180deg, #f4f0ff, #b8b0d8)'}} />
      <div style={{position: 'absolute', left: 30, top: 560, transform: 'rotate(-78deg) scale(0.55)', transformOrigin: '50% 50%'}}><Persona f={0} size={600} expresion="feliz" luz={VIOLETA} id="dm" peinado="corto" ropa="#1f2a4a" /></div>
      <div style={{position: 'absolute', left: 360, right: 60, top: 900, height: 230, borderRadius: 40, background: 'linear-gradient(180deg, #ff7a3d, #b8360f)', opacity: 0.9}} />
      {/* mesa de luz con celu boca abajo */}
      <div style={{position: 'absolute', left: 820, top: 700, width: 200, height: 160, borderRadius: 12, background: '#2a1c10'}} />
      <div style={{position: 'absolute', left: 860, top: 670, width: 120, height: 30, borderRadius: 8, background: '#222'}} />
      <div style={{position: 'absolute', left: 840, top: 600, ...mono, fontSize: 28, color: '#9fe8bd'}}>0 sin leer</div>
      {Array.from({length: 3}, (_, k) => {
        const t = ((f + k * 15) % 45) / 45;
        return <div key={k} style={{position: 'absolute', left: 300 + t * 80 + k * 20, top: 700 - t * 260, fontSize: 60 + k * 14, fontWeight: 900, color: '#c9c2ff', opacity: Math.sin(t * Math.PI)}}>z</div>;
      })}
      <div style={{position: 'absolute', left: 800, top: 360, width: 130, height: 130, borderRadius: '50%', background: '#fff8dc', boxShadow: '0 0 80px #fff8dc', clipPath: 'circle(50%)'}}><div style={{position: 'absolute', left: 40, top: -10, width: 150, height: 150, borderRadius: '50%', background: '#0b0f2a'}} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontWeight: 900, fontSize: 80}}>Y te vas a <span style={{color: VIOLETA}}>dormir temprano</span>.</div>
    </Escena>
  );
};

// 11 · "Los mensajes ya armados están en el Kit": caja 3D que se abre y suben hologramas con los mensajes.
export const WKit: React.FC<Base> = ({duracion}) => {
  const f = useCurrentFrame();
  const abre = t01(f, 6, 22);
  const holo = ['¿Te lo separo para hoy?', '$12.500 con envío', 'Te quedan 2, ¿te guardo uno?', '¿Retirás o te lo mando?'];
  return (
    <Escena estilo="vidrio" acento={NARANJA} piso>
      <div style={{position: 'absolute', left: 540 - 260, top: 820, width: 520, height: 300, perspective: 1200}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 20, background: 'linear-gradient(145deg, #2a2a3a, #0e0e16)', border: `3px solid ${NARANJA}`, boxShadow: `0 0 ${abre * 120}px ${NARANJA}`, display: 'grid', placeItems: 'center'}}>
          <div style={{textAlign: 'center'}}><div style={{...mono, fontSize: 22, letterSpacing: 6, color: NARANJA}}>KIT</div><div style={{fontWeight: 900, fontSize: 48, lineHeight: 1.05}}>Negocio<br />en Marcha</div></div>
        </div>
        <div style={{position: 'absolute', left: -10, right: -10, top: -40, height: 60, borderRadius: 14, background: 'linear-gradient(180deg, #3a3a4a, #1a1a24)', border: `3px solid ${NARANJA}`, transformOrigin: '0 100%', transform: `rotateX(${abre * 100}deg) translateY(${-abre * 30}px)`}} />
      </div>
      <div style={{position: 'absolute', left: 540 - 300, top: 260, width: 600, height: 560, background: `linear-gradient(0deg, ${NARANJA}55, transparent)`, clipPath: 'polygon(30% 100%, 70% 100%, 100% 0, 0 0)', opacity: abre}} />
      {holo.map((h, k) => {
        const t = t01(f, 14 + k * (duracion * 0.12), 30 + k * (duracion * 0.12));
        return <div key={k} style={{position: 'absolute', left: k % 2 ? 300 : 160, top: 760 - t * (420 - k * 90), padding: '14px 24px', borderRadius: 22, ...vidrio(VERDE), fontSize: 38, fontWeight: 800, opacity: t, transform: `scale(${0.6 + t * 0.4})`}}>{h}</div>;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontWeight: 900, fontSize: 74}}>Los mensajes <span style={{color: NARANJA}}>ya armados</span></div>
    </Escena>
  );
};

// 12 · CTA literal: se tipea el comentario, tu avatar entra volando a la comunidad y se llenan los 30 lugares con descuento.
export const WComunidad: React.FC<Base & {palabra: string}> = ({palabra, duracion}) => {
  const f = useCurrentFrame();
  const tip = Math.floor(interpolate(f, [4, 4 + palabra.length * 3], [0, palabra.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const vuela = t01(f, duracion * 0.35, duracion * 0.55);
  const llenos = Math.floor(interpolate(f, [duracion * 0.5, duracion * 0.9], [17, 29], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <Escena estilo="vidrio" acento={NARANJA} piso={false}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 220, ...vidrio(NARANJA), borderRadius: 30, padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 20, opacity: 1 - vuela * 0.5}}>
        <div style={{width: 70, height: 70, borderRadius: '50%', background: `linear-gradient(135deg, ${NARANJA}, ${VIOLETA})`}} />
        <div style={{fontWeight: 900, fontSize: 70, color: NARANJA}}>{palabra.slice(0, tip)}<span style={{opacity: f % 14 < 7 ? 1 : 0}}>|</span></div>
      </div>
      {/* tu avatar vuela al grupo */}
      <div style={{position: 'absolute', left: interpolate(vuela, [0, 1], [110, 540 - 50]), top: interpolate(vuela, [0, 1], [245, 760]) - Math.sin(vuela * Math.PI) * 200, width: 100, height: 100, borderRadius: '50%', background: `linear-gradient(135deg, ${NARANJA}, ${VIOLETA})`, border: '5px solid white', boxShadow: `0 0 40px ${NARANJA}`, zIndex: 2, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 36}}>VOS</div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 520, ...vidrio(VERDE), borderRadius: 34, padding: 26}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><div style={{fontWeight: 900, fontSize: 44}}>Comunidad IA 🤖</div><div style={{...mono, fontSize: 26, color: VERDE}}>{llenos}/30 con descuento</div></div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14, marginTop: 22}}>
          {Array.from({length: 30}, (_, k) => <div key={k} style={{height: 92, borderRadius: '50%', background: k < llenos ? `hsl(${(k * 37) % 360} 55% 55%)` : 'rgba(255,255,255,0.08)', border: k < llenos ? '3px solid #fff4' : '3px dashed #fff3', transform: `scale(${k === llenos - 1 ? 1.15 : 1})`}} />)}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontWeight: 900, fontSize: 64}}>Comentá <span style={{color: NARANJA}}>{palabra}</span></div>
    </Escena>
  );
};
