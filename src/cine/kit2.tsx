import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, type CalculateMetadataFunction} from 'remotion';
import {C, F, inOut, lerp, outExpo, t01, type Palabra} from './base';
import {Logo} from '../fx/Logo';

// Kit 2 del estilo CINE: cámara "stick" que cambia de encuadre en cada golpe (cada ~1 s) dentro de UN mundo
// continuo, con desenfoque al barrer. Piezas: zonas del mundo, chips de puesto (robots de Claude),
// teléfono con capturas reales, sellos, contadores, comentario tipeado y tarjeta del Kit.

export type TL = {audio: string; tramos: {id: string; inicioMs: number; finMs: number}[]; palabras: Palabra[]};
export type PropsTL = {timeline: TL | null};

export const metaDe = (id: string): CalculateMetadataFunction<PropsTL> => async () => {
  const res = await fetch(staticFile(`voz/${id}/timeline.json`));
  const timeline = (await res.json()) as TL;
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + 1000;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {timeline}};
};

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
// segundo en que arranca la palabra (n = ocurrencia dentro del tramo)
export const buscador = (tl: TL) => (w: string, tramo?: string, n = 0) => {
  const m = tl.palabras.filter((p) => norm(p.text) === norm(w) && (!tramo || p.tramo === tramo));
  const p = m[Math.min(n, m.length - 1)];
  if (!p) throw new Error(`palabra no encontrada: ${w} (${tramo})`);
  return p.startMs / 1000;
};

// Cámara: cada llave [t, x, y, zoom, giro] es un encuadre nuevo. Llega con un barrido corto (inOut) y después
// empuja lento hacia adentro para que nunca quede quieta.
export type Llave = [number, number, number, number, number?];
const camEn = (t: number, K: Llave[], dur: number) => {
  let i = 0;
  while (i < K.length - 1 && t >= K[i + 1][0]) i++;
  const k = K[i];
  const empuje = 1 + 0.035 * Math.min(1.6, Math.max(0, t - k[0] - dur));
  if (i > 0 && t < k[0] + dur) {
    const a = K[i - 1], e = inOut(Math.min(1, (t - k[0]) / dur));
    const za = a[3] * (1 + 0.035 * Math.min(1.6, Math.max(0, k[0] - a[0] - dur)));
    return {x: lerp(a[1], k[1], e), y: lerp(a[2], k[2], e), z: Math.exp(lerp(Math.log(za), Math.log(k[3]), e)), r: lerp(a[4] ?? 0, k[4] ?? 0, e)};
  }
  return {x: k[1], y: k[2], z: k[3] * empuje, r: k[4] ?? 0};
};
export const camara = (t: number, K: Llave[], dur = 0.22) => {
  const a = camEn(t, K, dur), b = camEn(t + 1 / 30, K, dur);
  const vx = (b.x - a.x) * a.z, vy = (b.y - a.y) * a.z, vz = Math.abs(Math.log(b.z / a.z)) * 900;
  return {...a, blur: Math.min(18, Math.hypot(vx, vy) * 0.16 + vz * 0.5)};
};

export const Mundo: React.FC<{cam: ReturnType<typeof camara>; sh: {x: number; y: number}; fondo?: string; children: React.ReactNode}> = ({cam, sh, fondo = C.fondo, children}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: fondo}}>
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${540 + sh.x}px, ${960 + sh.y}px) rotate(${cam.r}deg) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`, filter: cam.blur > 0.8 ? `blur(${cam.blur.toFixed(1)}px)` : undefined}}>
      <div style={{position: 'absolute', left: -3000, top: -3000, width: 16000, height: 14000, backgroundImage: 'radial-gradient(rgba(244,239,230,0.07) 2px, transparent 2.5px)', backgroundSize: '64px 64px'}} />
      {children}
    </div>
  </AbsoluteFill>
);

// Una zona del mundo (origen arriba a la izquierda). Solo se dibuja cerca de su tiempo para no cargar el render.
export const Zona: React.FC<{x: number; y: number; t: number; desde: number; hasta: number; w?: number; children: React.ReactNode}> = ({x, y, t, desde, hasta, w = 1080, children}) =>
  t < desde - 0.8 || t > hasta + 0.8 ? null : <div style={{position: 'absolute', left: x, top: y, width: w, height: 1920}}>{children}</div>;

export const Abs: React.FC<{x: number; y: number; w?: number; h?: number; centro?: boolean; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, centro = true, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: centro ? 'translate(-50%,-50%)' : undefined, ...style}}>{children}</div>
);

// Palabra gigante que entra por máscara
export const Tipo: React.FC<{t: number; t0: number; texto: string; size: number; color?: string; serif?: boolean; dur?: number}> = ({t, t0, texto, size, color = C.tinta, serif, dur = 0.28}) => {
  const k = t < t0 ? 0 : outExpo(Math.min(1, (t - t0) / dur));
  return (
    <div style={{overflow: 'hidden', lineHeight: 1.02, padding: '0 10px', whiteSpace: 'nowrap'}}>
      <div style={{transform: `translateY(${(1 - k) * 105}%)`, fontFamily: serif ? F.serif : F.pesada, fontStyle: serif ? 'italic' : undefined, fontSize: size, color, letterSpacing: serif ? 0 : -2, textAlign: 'center'}}>{texto}</div>
    </div>
  );
};

// Sello que cae y aplasta
export const Sello: React.FC<{t: number; t0: number; texto: string; color?: string; size?: number; giro?: number}> = ({t, t0, texto, color = C.rojo, size = 110, giro = -8}) => {
  if (t < t0) return null;
  const k = Math.min(1, (t - t0) / 0.14), s = lerp(2.3, 1, k * k) + 0.06 * Math.exp(-(t - t0 - 0.14) * 12) * (k >= 1 ? 1 : 0);
  return <div style={{display: 'inline-block', transform: `rotate(${giro}deg) scale(${s})`, opacity: Math.min(1, k * 2), border: `${size * 0.09}px solid ${color}`, color, fontFamily: F.pesada, fontSize: size, padding: `${size * 0.05}px ${size * 0.25}px`, borderRadius: size * 0.16, whiteSpace: 'nowrap', background: 'rgba(11,10,9,0.55)'}}>{texto}</div>;
};

// Tachado rojo que se dibuja
export const Tachar: React.FC<{t: number; t0: number; w: number; h: number}> = ({t, t0, w, h}) => {
  const k = t01(t * 30, t0 * 30, t0 * 30 + 5);
  if (k <= 0) return null;
  const L = Math.hypot(w, h);
  return (
    <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <line x1={0} y1={h} x2={w} y2={0} stroke={C.rojo} strokeWidth={22} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
      <line x1={0} y1={0} x2={w} y2={h} stroke={C.rojo} strokeWidth={22} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - t01(t * 30, t0 * 30 + 3, t0 * 30 + 8))} />
    </svg>
  );
};

// Pop con resorte simple (sin fps)
export const pop = (t: number, t0: number, d = 0.32) => {
  if (t < t0) return 0;
  const u = (t - t0) / d;
  return u >= 1 ? 1 + 0.04 * Math.exp(-(u - 1) * 6) * Math.cos((u - 1) * 14) : 1 - Math.pow(1 - u, 3) * Math.cos(u * 4.2);
};

export const Contador: React.FC<{t: number; t0: number; t1: number; a?: number; b: number; size: number; color?: string; sufijo?: string}> = ({t, t0, t1, a = 0, b, size, color = C.tinta, sufijo = ''}) => {
  const k = interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: outExpo});
  return <span style={{fontFamily: F.pesada, fontSize: size, color, fontVariantNumeric: 'tabular-nums', letterSpacing: -2}}>{Math.round(lerp(a, b, k)).toLocaleString('es-AR')}{sufijo}</span>;
};

// Puesto de trabajo: un robot de Claude = ficha naranja con la chispa + rótulo. Apagado = fantasma punteado.
export const Puesto: React.FC<{t: number; t0: number; rotulo: string; size?: number}> = ({t, t0, rotulo, size = 230}) => {
  const on = t >= t0, s = on ? pop(t, t0) : 1;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <div style={{width: size, height: size, borderRadius: size * 0.26, border: on ? 'none' : '4px dashed rgba(244,239,230,0.25)', background: on ? C.naranja : 'transparent', display: 'grid', placeItems: 'center', transform: `scale(${s})`, boxShadow: on ? '0 24px 60px rgba(0,0,0,0.5)' : 'none'}}>
        {on && <Logo marca="claude" size={size * 0.62} ficha={false} color="#fff" />}
      </div>
      <div style={{fontFamily: F.pesada, fontSize: size * 0.2, color: on ? C.tinta : 'rgba(244,239,230,0.3)', letterSpacing: 1, textAlign: 'center', whiteSpace: 'nowrap'}}>{rotulo}</div>
    </div>
  );
};

// Teléfono con una captura real adentro (ya anonimizada en public/pruebas)
export const Telefono: React.FC<{w: number; src?: string; children?: React.ReactNode}> = ({w, src, children}) => {
  const h = w * 2.18;
  return (
    <div style={{width: w, height: h, borderRadius: w * 0.13, background: '#050505', padding: w * 0.035, boxSizing: 'border-box', boxShadow: '0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 3px #2a2724'}}>
      <div style={{width: '100%', height: '100%', borderRadius: w * 0.1, overflow: 'hidden', position: 'relative', background: C.superficie}}>
        {src && <Img src={staticFile(src)} style={{width: '100%', display: 'block'}} />}
        {children}
      </div>
    </div>
  );
};

export const Tarjeta: React.FC<{w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({w, h, style, children}) => (
  <div style={{width: w, height: h, borderRadius: 34, background: C.superficie, border: `1px solid ${C.borde}`, boxShadow: '0 30px 70px rgba(0,0,0,0.5)', position: 'relative', overflow: 'hidden', boxSizing: 'border-box', ...style}}>{children}</div>
);

// Miniatura de un video vertical
export const Mini: React.FC<{w: number; tono?: number; play?: boolean}> = ({w, tono = 0, play = true}) => (
  <div style={{width: w, height: w * 1.6, borderRadius: w * 0.12, background: ['#2a2420', '#1f2a26', '#2b2030', '#2a2a1c', '#1c2430', '#30201c'][tono % 6], border: `1px solid ${C.borde}`, display: 'grid', placeItems: 'center', position: 'relative', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: '12%', right: '12%', bottom: '12%', height: w * 0.06, borderRadius: 9, background: 'rgba(244,239,230,0.25)'}} />
    {play && <div style={{width: 0, height: 0, borderLeft: `${w * 0.22}px solid ${C.tinta}`, borderTop: `${w * 0.14}px solid transparent`, borderBottom: `${w * 0.14}px solid transparent`, marginLeft: w * 0.06, opacity: 0.85}} />}
  </div>
);

// Comentario tipeado (CTA)
export const Comentario: React.FC<{t: number; t0: number; palabra: string; enviar: number}> = ({t, t0, palabra, enviar}) => {
  const n = Math.max(0, Math.min(palabra.length, Math.floor((t - t0) / 0.08)));
  const cursor = Math.floor(t * 3) % 2 === 0 && t < enviar;
  const env = t >= enviar;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, width: 900, padding: '30px 34px', borderRadius: 60, background: env ? C.naranja : C.superficie2, border: `2px solid ${env ? C.naranja : C.borde}`, boxSizing: 'border-box', transform: `scale(${env ? pop(t, enviar, 0.25) : 1})`}}>
      <div style={{width: 84, height: 84, borderRadius: 42, background: env ? '#fff' : C.naranja, display: 'grid', placeItems: 'center', fontFamily: F.pesada, color: env ? C.naranja : '#fff', fontSize: 40}}>@</div>
      <div style={{fontFamily: F.pesada, fontSize: 84, color: env ? '#fff' : C.tinta, letterSpacing: 1, flex: 1}}>{palabra.slice(0, n)}<span style={{opacity: cursor ? 1 : 0, color: C.naranja}}>|</span></div>
      <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 38, color: env ? '#fff' : C.suave}}>{env ? '✓' : 'Enviar'}</div>
    </div>
  );
};

// El Kit Negocio en Marcha como tarjeta (no caja de caricatura)
export const Kit: React.FC<{t: number; t0: number; w?: number}> = ({t, t0, w = 760}) => {
  const areas = ['Clientes', 'Contenido', 'Ventas', 'Organización', 'Crecimiento'];
  return (
    <Tarjeta w={w} h={w * 0.92} style={{border: `2px solid ${C.naranja}`, padding: 46}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{width: 96, height: 96, borderRadius: 26, background: C.naranja, display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={62} ficha={false} color="#fff" /></div>
        <div>
          <div style={{fontFamily: F.pesada, fontSize: 64, color: C.tinta, lineHeight: 1}}>KIT</div>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 50, color: C.naranja, lineHeight: 1.1}}>Negocio en Marcha</div>
        </div>
      </div>
      <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', gap: 16}}>
        {areas.map((a, i) => {
          const k = t01(t * 30, (t0 + 0.25 + i * 0.09) * 30, (t0 + 0.45 + i * 0.09) * 30);
          return (
            <div key={a} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: k, transform: `translateX(${(1 - k) * 60}px)`}}>
              <div style={{width: 44, height: 44, borderRadius: 12, background: 'rgba(61,220,132,0.15)', color: C.verde, display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 30}}>✓</div>
              <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 44, color: C.tinta}}>{a}</div>
            </div>
          );
        })}
      </div>
    </Tarjeta>
  );
};

// Línea que explota hacia arriba (tema en tendencia)
export const Tendencia: React.FC<{t: number; t0: number; w: number; h: number}> = ({t, t0, w, h}) => {
  const k = t01(t * 30, t0 * 30, t0 * 30 + 24, inOut);
  const pts = [0.82, 0.78, 0.8, 0.72, 0.76, 0.66, 0.62, 0.4, 0.08].map((y, i, a) => [(i / (a.length - 1)) * w, y * h]);
  const n = Math.max(1, Math.floor(k * (pts.length - 1)));
  const fr = k * (pts.length - 1) - n + 1;
  const vis = pts.slice(0, n + 1).map((p, i) => (i === n ? [lerp(pts[n - 1][0], p[0], Math.min(1, fr)), lerp(pts[n - 1][1], p[1], Math.min(1, fr))] : p));
  const last = vis[vis.length - 1];
  return (
    <svg width={w} height={h} style={{overflow: 'visible'}}>
      <polyline points={vis.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.naranja} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={16} fill={C.naranja} />
    </svg>
  );
};
