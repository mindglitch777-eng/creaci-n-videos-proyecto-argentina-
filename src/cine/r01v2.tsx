import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, FiltroMovimiento, Grano, PistaSfx, Subs, inOut, lerp, outExpo, resorte, t01, temblor, type Palabra, type Sfx} from './base';
import {Logo} from '../fx/Logo';

// r01 v2 — "Rankeé las 7 IAs" re-animado con el estilo CINE (ver src/cine/base.tsx y docs/animacion-pro.md).
// Un solo mundo continuo: el tablero del ranking. La cámara viaja de puesto en puesto y cada puesto
// se ABRE (morph) en una tarjeta que muestra literal lo que dice la voz, y se vuelve a cerrar en su fila.

type Timeline = {audio: string; tramos: {id: string; inicioMs: number; finMs: number}[]; palabras: Palabra[]};
export type R01Props = {timeline: Timeline | null};

export const metadataR01: CalculateMetadataFunction<R01Props> = async () => {
  const res = await fetch(staticFile('voz/r01-ranking-ias/timeline.json'));
  const timeline = (await res.json()) as Timeline;
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + 400;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {timeline}};
};

const FILA_H = 140;
const PASO = 164;
const IZQ = 60;
const ANCHO = 960;
const FILA_Y = (n: number) => (n - 1) * PASO;
const FICHA = 96;
const TARJ = {top: 470, h: 770};

const PUESTOS: Record<number, {nombre: string; tag: string}> = {
  7: {nombre: 'Meta AI', tag: 'SE QUEDA CORTA'},
  6: {nombre: 'Copilot', tag: 'SOLO SI VIVÍS EN EXCEL'},
  5: {nombre: 'ChatGPT', tag: 'FAMOSO ≠ MEJOR'},
  4: {nombre: 'Perplexity', tag: 'PRECIOS CON FUENTE'},
  3: {nombre: 'Gemini', tag: 'SI VIVÍS EN GOOGLE'},
  2: {nombre: 'Claude solo', tag: 'ESCRIBE COMO PERSONA'},
  1: {nombre: 'Claude + Kit', tag: 'ARMADO PARA TU NEGOCIO'},
};

const Insignia: React.FC<{texto: string; fondo: string; size: number}> = ({texto, fondo, size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: fondo, display: 'grid', placeItems: 'center', color: 'white', fontFamily: F.ui, fontWeight: 800, fontSize: size * 0.19, letterSpacing: -0.5}}>{texto}</div>
);

export const FichaIA: React.FC<{n: number; size?: number}> = ({n, size = FICHA}) => {
  if (n === 7) return <Logo marca="meta" size={size} />;
  if (n === 6) return <Insignia texto="Copilot" fondo="#2a5bd7" size={size} />;
  if (n === 5) return <Insignia texto="ChatGPT" fondo="#10a37f" size={size} />;
  if (n === 4) return <Logo marca="perplexity" size={size} />;
  if (n === 3) return <Logo marca="googlegemini" size={size} />;
  if (n === 2) return <Logo marca="claude" size={size} />;
  return (
    <div style={{width: size, height: size, borderRadius: size * 0.26, background: C.naranja, display: 'grid', placeItems: 'center', position: 'relative', overflow: 'hidden'}}>
      <Logo marca="claude" size={size * 0.72} ficha={false} color="white" />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, background: '#111', color: C.naranja, fontFamily: F.pesada, fontSize: size * 0.16, textAlign: 'center', padding: `${size * 0.02}px 0`}}>+ KIT</div>
    </div>
  );
};

// Una fila del ranking. "lleno" = ya tiene su IA; "golpe" = cuadro en que cayó (para el aplastamiento).
const Fila: React.FC<{n: number; f: number; lleno: boolean; golpe?: number; foco: boolean; atenuar: boolean; tag: boolean; fps: number; ocultarFicha?: boolean}> = ({n, f, lleno, golpe = -99, foco, atenuar, tag, fps, ocultarFicha}) => {
  const s = resorte(f, fps, golpe, 420, 16);
  const aplasta = lleno && f >= golpe && f < golpe + 20 ? 1 + (1 - s) * 0.5 : 1;
  const tagK = t01(f, 0, 1);
  return (
    <div style={{position: 'absolute', left: 0, top: FILA_Y(n), width: ANCHO, height: FILA_H, borderRadius: 30, background: lleno ? C.superficie : 'transparent', border: lleno ? `1px solid ${foco ? 'rgba(255,122,61,0.55)' : C.borde}` : '2px dashed rgba(244,239,230,0.18)', opacity: atenuar ? 0.28 : 1, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', boxSizing: 'border-box', boxShadow: lleno ? '0 20px 50px rgba(0,0,0,0.45)' : 'none'}}>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 118, width: 78, color: n === 1 && lleno ? C.naranja : C.tinta, lineHeight: 1, marginTop: -8}}>{n}</div>
      {lleno && !ocultarFicha && <div style={{transform: `scale(${aplasta})`}}><FichaIA n={n} /></div>}
      {lleno && ocultarFicha && <div style={{width: FICHA, height: FICHA, borderRadius: 26, border: '2px dashed rgba(244,239,230,0.25)'}} />}
      {lleno && (
        <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
          <div style={{fontFamily: F.pesada, fontSize: 46, color: C.tinta, letterSpacing: -0.5}}>{PUESTOS[n].nombre}</div>
          {tag && <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: n === 1 ? C.naranja : C.suave, opacity: tagK}}>{PUESTOS[n].tag}</div>}
        </div>
      )}
    </div>
  );
};

// ---------- Escenas dentro de la tarjeta (coordenadas 960 x 770) ----------
type Esc = {f: number; W: (t: string, tramo: string, n?: number) => number; fps: number};

const Burbuja: React.FC<{yo?: boolean; children: React.ReactNode; k: number; color?: string}> = ({yo, children, k, color}) => (
  <div style={{alignSelf: yo ? 'flex-end' : 'flex-start', maxWidth: 620, background: color ?? (yo ? '#1f5c4a' : C.superficie2), color: C.tinta, fontFamily: F.ui, fontSize: 36, fontWeight: 500, lineHeight: 1.3, padding: '22px 28px', borderRadius: 30, borderBottomRightRadius: yo ? 8 : 30, borderBottomLeftRadius: yo ? 30 : 8, opacity: k, transform: `translateY(${(1 - k) * 40}px) scale(${0.9 + 0.1 * k})`, transformOrigin: yo ? '100% 100%' : '0 100%'}}>{children}</div>
);

const EscMeta: React.FC<Esc> = ({f, W, fps}) => {
  const m1 = resorte(f, fps, W('Está', 'p7'), 260, 20);
  const m2 = resorte(f, fps, W('WhatsApp', 'p7'), 260, 20);
  const barra = t01(f, W('pero', 'p7'), W('pero', 'p7') + 18);
  const corta = resorte(f, fps, W('corta', 'p7'), 400, 14);
  return (
    <AbsoluteFill style={{padding: 40, display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, paddingBottom: 18, borderBottom: `1px solid ${C.borde}`}}>
        <Logo marca="whatsapp" size={64} />
        <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 34, color: C.tinta}}>Meta AI <span style={{color: C.suave, fontWeight: 500}}>· en tu WhatsApp</span></div>
      </div>
      <Burbuja yo k={m1}>Armame una promo para el finde del local</Burbuja>
      <Burbuja k={m2}>¡Dale! 2x1 este finde 🔥</Burbuja>
      <div style={{marginTop: 'auto', opacity: barra}}>
        <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.suave, marginBottom: 14}}>LO QUE NECESITA TU NEGOCIO</div>
        <div style={{position: 'relative', height: 54, borderRadius: 14, border: `2px solid ${C.borde}`, background: 'rgba(255,255,255,0.03)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${28 * barra}%`, borderRadius: 12, background: '#2d6cdf'}} />
          <div style={{position: 'absolute', left: '29%', right: 6, top: -18, bottom: -18, border: `3px solid ${C.rojo}`, borderRadius: 10, opacity: corta, transform: `scaleX(${0.6 + 0.4 * corta})`, transformOrigin: '0 50%'}} />
        </div>
        <div style={{fontFamily: F.pesada, fontSize: 64, color: C.rojo, marginTop: 26, textAlign: 'right', transform: `scale(${0.6 + 0.4 * corta}) rotate(${-4 * corta}deg)`, opacity: corta, transformOrigin: '100% 50%'}}>SE QUEDA CORTA</div>
      </div>
    </AbsoluteFill>
  );
};

const EscCopilot: React.FC<Esc> = ({f, W, fps}) => {
  const llenar = t01(f, W('Bárbaro', 'p6'), W('Excel', 'p6') + 6, (x) => x);
  const cae = t01(f, W('kiosco', 'p6'), W('kiosco', 'p6') + 16, inOut);
  const kiosco = resorte(f, fps, W('kiosco', 'p6') + 6, 220, 16);
  const tacha = resorte(f, fps, W('Excel', 'p6', 1), 420, 14);
  const cols = 6, filas = 9;
  return (
    <AbsoluteFill style={{overflow: 'hidden', borderRadius: 34}}>
      {/* Kiosco que queda abajo cuando la planilla se cae */}
      <AbsoluteFill style={{display: 'grid', placeItems: 'center', opacity: kiosco, transform: `translateY(${(1 - kiosco) * 80}px)`}}>
        <svg width={620} height={560} viewBox="0 0 620 560">
          <rect x={60} y={200} width={500} height={320} rx={12} fill="#2a2420" stroke="#4a3f37" strokeWidth={4} />
          {Array.from({length: 8}).map((_, i) => (
            <path key={i} d={`M${60 + i * 62.5} 130 h62.5 l-6 80 q-25 22 -50 0 z`} fill={i % 2 ? C.tinta : C.naranja} />
          ))}
          <rect x={40} y={110} width={540} height={26} rx={6} fill="#3a302a" />
          <rect x={150} y={40} width={320} height={70} rx={12} fill={C.tinta} />
          <text x={310} y={92} textAnchor="middle" fontFamily="Archivo Black" fontSize={46} fill="#111">KIOSCO</text>
          <rect x={110} y={280} width={400} height={150} rx={8} fill="#171310" stroke="#4a3f37" strokeWidth={3} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={135 + i * 76} y={310} width={54} height={90} rx={6} fill={['#ff7a3d', '#3ddc84', '#ffd24a', '#5b8cff', '#ff4a3d'][i]} opacity={0.85} />)}
        </svg>
      </AbsoluteFill>
      {/* La planilla: se llena y después se cae hacia atrás */}
      <AbsoluteFill style={{background: '#f3f1ec', transformOrigin: '50% 100%', transform: `perspective(1400px) rotateX(${cae * 82}deg) translateY(${cae * 200}px)`, opacity: 1 - t01(f, W('kiosco', 'p6') + 10, W('kiosco', 'p6') + 18)}}>
        <div style={{height: 70, background: '#1d6f42', color: 'white', fontFamily: F.ui, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', padding: '0 28px'}}>Libro1.xlsx</div>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`}}>
          {Array.from({length: cols * filas}).map((_, i) => {
            const on = llenar * cols * filas > i;
            return <div key={i} style={{height: 72, borderRight: '1px solid #d6d2ca', borderBottom: '1px solid #d6d2ca', fontFamily: F.ui, fontSize: 24, color: '#333', display: 'grid', placeItems: 'center'}}>{on ? (i % cols === 0 ? `=SUMA(${String.fromCharCode(66 + (i % 5))}${(i % 9) + 1})` : Math.floor(random(`c${i}`) * 9000 + 100)) : ''}</div>;
          })}
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 40, top: 40, fontFamily: F.pesada, fontSize: 52, color: C.rojo, opacity: tacha, transform: `scale(${0.5 + 0.5 * tacha}) rotate(6deg)`, border: `5px solid ${C.rojo}`, padding: '6px 20px', borderRadius: 12}}>✕ EXCEL</div>
    </AbsoluteFill>
  );
};

const EscChatGPT: React.FC<Esc> = ({f, W, fps}) => {
  const ini = W('Es', 'p5');
  const split = W('pero', 'p5');
  const dist = resorte(f, fps, W('no', 'p5'), 420, 13);
  const k = t01(f, split, split + 14, inOut);
  const negocio = resorte(f, fps, W('para', 'p5'), 240, 18);
  const flashes = Array.from({length: 9}).map((_, i) => ini + i * 5 + Math.floor(random(`fl${i}`) * 3));
  return (
    <AbsoluteFill>
      {/* Paparazzi: el más famoso */}
      <AbsoluteFill style={{display: 'grid', placeItems: 'center', opacity: 1 - k, transform: `scale(${1 - k * 0.2})`}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
          <div style={{fontFamily: F.ui, fontWeight: 700, letterSpacing: 6, fontSize: 28, color: C.suave}}>EL MÁS FAMOSO</div>
          <FichaIA n={5} size={260} />
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: C.tinta}}>★★★★★</div>
        </div>
        {flashes.map((fl, i) => {
          const d = f - fl;
          if (d < 0 || d > 5) return null;
          const x = 120 + random(`fx${i}`) * 720, y = 80 + random(`fy${i}`) * 560;
          return <div key={i} style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0.6) 18%, transparent 60%)', opacity: 1 - d / 5}} />;
        })}
      </AbsoluteFill>
      {/* Famoso ≠ mejor */}
      <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: k}}>
        <div style={{fontFamily: F.pesada, fontSize: 120, color: C.tinta, transform: `translateX(${(1 - k) * -200}px)`}}>FAMOSO</div>
        <div style={{fontFamily: F.serif, fontSize: 240, lineHeight: 0.8, color: C.rojo, transform: `scale(${dist * 1}) rotate(${(1 - dist) * 40}deg)`}}>≠</div>
        <div style={{fontFamily: F.pesada, fontSize: 120, color: C.naranja, transform: `translateX(${(1 - k) * 200}px)`}}>MEJOR</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: C.tinta, opacity: negocio, transform: `translateY(${(1 - negocio) * 30}px)`, marginTop: 20}}>para <span style={{color: C.naranja}}>tu</span> negocio</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EscPerplexity: React.FC<Esc> = ({f, W, fps}) => {
  const base = W('busca', 'p4') - 6;
  const fuente = W('fuente', 'p4');
  const filas = ['Harina 000 · 25 kg', 'Azúcar · 10 kg', 'Manteca · 5 kg'];
  return (
    <AbsoluteFill style={{padding: 44, display: 'flex', flexDirection: 'column', gap: 26}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <Logo marca="perplexity" size={64} />
        <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: C.suave}}>precios de proveedores</div>
      </div>
      {filas.map((t, i) => {
        const k = resorte(f, fps, base + i * 4, 300, 20);
        const chip = resorte(f, fps, fuente - 8 + i * 3, 500, 16);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, background: C.superficie2, borderRadius: 22, padding: '28px 30px', opacity: k, transform: `translateX(${(1 - k) * 120}px)`}}>
            <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 36, color: C.tinta, flex: 1}}>{t}</div>
            <div style={{width: 150, height: 16, borderRadius: 8, background: `linear-gradient(90deg, ${C.naranja} ${60 + i * 12}%, rgba(255,255,255,0.1) 0)`}} />
            <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 24, color: '#111', background: '#20b8cd', borderRadius: 999, padding: '6px 16px', transform: `scale(${chip})`}}>fuente [{i + 1}]</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const EscGemini: React.FC<Esc> = ({f, W, fps}) => {
  const casa = t01(f, W('vive', 'p3'), W('vive', 'p3') + 22, inOut);
  const gm = resorte(f, fps, W('Gmail', 'p3'), 260, 16);
  const mp = resorte(f, fps, W('Maps', 'p3'), 260, 16);
  const ok = resorte(f, fps, W('bien', 'p3'), 420, 14);
  const g = resorte(f, fps, W('Gemini', 'p3'), 200, 18);
  const L = 1500;
  return (
    <AbsoluteFill style={{display: 'grid', placeItems: 'center'}}>
      <svg width={960} height={770} viewBox="0 0 960 770" style={{position: 'absolute'}}>
        {/* La casa "Google" se dibuja con trazo */}
        <path d="M200 400 L480 150 L760 400 L760 690 L200 690 Z" fill="none" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - casa)} opacity={0.85} />
        <line x1={480} y1={430} x2={250} y2={600} stroke={C.naranja} strokeWidth={4} strokeDasharray="10 10" opacity={gm} />
        <line x1={480} y1={430} x2={710} y2={600} stroke={C.naranja} strokeWidth={4} strokeDasharray="10 10" opacity={mp} />
      </svg>
      <div style={{position: 'absolute', left: 480 - 60, top: 210, opacity: casa}}><Logo marca="google" size={120} /></div>
      <div style={{position: 'absolute', left: 480 - 80, top: 350, transform: `scale(${g})`}}><Logo marca="googlegemini" size={160} /></div>
      <div style={{position: 'absolute', left: 250 - 60, top: 540, transform: `scale(${gm}) translateY(${(1 - gm) * 200}px)`}}><Logo marca="gmail" size={120} /></div>
      <div style={{position: 'absolute', left: 710 - 60, top: 540, transform: `scale(${mp}) translateY(${(1 - mp) * 200}px)`}}><Logo marca="googlemaps" size={120} /></div>
      <div style={{position: 'absolute', right: 50, top: 40, fontFamily: F.pesada, fontSize: 50, color: C.verde, border: `5px solid ${C.verde}`, borderRadius: 12, padding: '4px 18px', transform: `scale(${ok}) rotate(-6deg)`, opacity: ok}}>✓ ANDA BIEN</div>
    </AbsoluteFill>
  );
};

const EscClaude: React.FC<Esc> = ({f, W, fps}) => {
  const q = resorte(f, fps, W('Claude', 'p2') - 4, 260, 20);
  const escribe = W('Escribe', 'p2');
  const texto = '¡Hola Marta! Sí, te guardo el sábado a las 11. ¿Te lo confirmo?';
  const n = Math.floor(interpolate(f, [escribe, W('entiende', 'p2')], [0, texto.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const puntos = f >= escribe - 10 && f < escribe;
  const subr = t01(f, W('entiende', 'p2'), W('pedís', 'p2'));
  return (
    <AbsoluteFill style={{padding: 40, display: 'flex', flexDirection: 'column', gap: 24}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, paddingBottom: 18, borderBottom: `1px solid ${C.borde}`}}>
        <Logo marca="claude" size={64} />
        <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 34, color: C.tinta}}>Claude <span style={{color: C.suave, fontWeight: 500}}>· solo, sin configurar</span></div>
      </div>
      <Burbuja yo k={q}>¿Tienen turno el sábado? Soy Marta</Burbuja>
      {puntos && <Burbuja k={1}>• • •</Burbuja>}
      {n > 0 && (
        <Burbuja k={1}>
          <span style={{backgroundImage: `linear-gradient(${C.naranja}55, ${C.naranja}55)`, backgroundRepeat: 'no-repeat', backgroundSize: `${subr * 100}% 100%`}}>{texto.slice(0, n)}</span>
          {n < texto.length && <span style={{opacity: Math.floor(f / 4) % 2 ? 1 : 0}}>|</span>}
        </Burbuja>
      )}
    </AbsoluteFill>
  );
};

const MODULOS = [
  {t: 'CLIENTES', d: 'Respuestas y seguimiento', p: 'clientes'},
  {t: 'VENTAS', d: 'Presupuestos y ofertas', p: 'ventas'},
  {t: 'CONTENIDO', d: 'Posteos de la semana', p: 'contenido'},
];
const EscKit: React.FC<Esc> = ({f, W, fps}) => (
  <AbsoluteFill style={{padding: 40, display: 'flex', flexDirection: 'column', gap: 26}}>
    <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: C.naranja}}>KIT NEGOCIO EN MARCHA · YA VIENE ARMADO</div>
    {MODULOS.map((m, i) => {
      const k = resorte(f, fps, W(m.p, 'p1'), 260, 17);
      return (
        <div key={i} style={{position: 'relative'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 28, border: '2px dashed rgba(244,239,230,0.18)', opacity: 1 - k}} />
        <div style={{display: 'flex', alignItems: 'center', gap: 28, background: C.superficie2, border: `1px solid ${C.borde}`, borderRadius: 28, padding: '34px 34px', opacity: k, transform: `translateY(${(1 - k) * 160}px) rotate(${(1 - k) * (i % 2 ? 4 : -4)}deg)`}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, color: C.naranja, width: 70, lineHeight: 1}}>{i + 1}</div>
          <div>
            <div style={{fontFamily: F.pesada, fontSize: 58, color: C.tinta}}>{m.t}</div>
            <div style={{fontFamily: F.ui, fontWeight: 500, fontSize: 30, color: C.suave}}>{m.d}</div>
          </div>
          <div style={{marginLeft: 'auto', fontFamily: F.pesada, fontSize: 48, color: C.verde, opacity: t01(f, W(m.p, 'p1') + 8, W(m.p, 'p1') + 14)}}>✓</div>
        </div>
        </div>
      );
    })}
  </AbsoluteFill>
);

// ---------- Video ----------
export const R01v2: React.FC<R01Props> = ({timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tl = timeline!;
  const fr = (ms: number) => (ms / 1000) * fps;
  const T = (id: string) => {
    const t = tl.tramos.find((x) => x.id === id)!;
    return {a: fr(t.inicioMs), b: fr(t.finMs)};
  };
  const limpio = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  // Cuadro de inicio de una palabra dentro de un tramo (n = ocurrencia).
  const W = (texto: string, tramo: string, n = 0) => {
    const ps = tl.palabras.filter((p) => p.tramo === tramo && limpio(p.text) === limpio(texto));
    const p = ps[Math.min(n, ps.length - 1)];
    return p ? fr(p.startMs) : T(tramo).a;
  };

  // Orden de los puestos y cuándo cae cada IA en su fila.
  const orden: {n: number; tramo: string}[] = [
    {n: 7, tramo: 'p7'}, {n: 6, tramo: 'p6'}, {n: 5, tramo: 'p5'}, {n: 4, tramo: 'p4'}, {n: 3, tramo: 'p3'}, {n: 2, tramo: 'p2'}, {n: 1, tramo: 'p1'},
  ];
  const gpt = {aparece: W('ChatGPT', 'gancho'), cae: W('ChatGPT', 'gancho') + 6, llega: W('quinto', 'gancho')};
  const p1 = {
    primero: W('primero', 'p1'), claude: W('Claude', 'p1'), kit: W('Kit', 'p1'), marcha: W('Marcha', 'p1'), viene: W('viene', 'p1'), negocio: W('negocio', 'p1', 1),
  };
  const golpeFila: Record<number, number> = {5: gpt.llega, 1: p1.marcha + 12};
  orden.forEach((o) => { if (!(o.n in golpeFila)) golpeFila[o.n] = T(o.tramo).a + 6; });

  // Cámara: overview en el gancho, foco en cada puesto, foco en el 1 y alejarse en el cierre.
  type K = {f: number; y: number; s: number};
  const keys: K[] = useMemo(() => {
    const k: K[] = [{f: 0, y: 360, s: 0.8}, {f: T('gancho').b - 2, y: 360, s: 0.8}];
    orden.forEach((o) => {
      const a = T(o.tramo).a;
      const y = 300 - FILA_Y(o.n);
      k.push({f: a, y: k[k.length - 1].y, s: k[k.length - 1].s}, {f: a + 14, y, s: 1});
    });
    const c = T('cierre').a;
    k.push({f: c, y: 300, s: 1}, {f: c + 18, y: 420, s: 0.74});
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);
  const cam = (x: number) => {
    let i = keys.findIndex((k) => k.f > x);
    if (i === -1) return keys[keys.length - 1];
    if (i === 0) return keys[0];
    const A = keys[i - 1], B = keys[i];
    const k = inOut(Math.min(1, Math.max(0, (x - A.f) / Math.max(1, B.f - A.f))));
    return {f: x, y: lerp(A.y, B.y, k), s: lerp(A.s, B.s, k)};
  };
  const c0 = cam(f), c1 = cam(f - 1);
  const vel = Math.abs(c0.y - c1.y);
  const golpes = [gpt.llega, ...orden.map((o) => golpeFila[o.n]), p1.marcha - 2];
  const sh = temblor(f, golpes, 18);

  // Puesto actual y apertura de su tarjeta (morph fila -> tarjeta -> fila)
  const actual = orden.find((o) => f >= T(o.tramo).a && f < T(o.tramo).b);
  const abrirEn = (o: {n: number; tramo: string}) => (o.n === 1 ? p1.viene - 4 : T(o.tramo).a + 14);
  const cerrarEn = (o: {n: number; tramo: string}) => (o.n === 1 ? p1.negocio + 2 : T(o.tramo).b - 9);
  let abierto = 0;
  if (actual) {
    const ab = resorte(f, fps, abrirEn(actual), 170, 20);
    const ce = t01(f, cerrarEn(actual), cerrarEn(actual) + 9, inOut);
    abierto = Math.max(0, ab - ce);
  }
  const filaTop = (n: number) => c0.y + FILA_Y(n) * c0.s;
  const leftFilas = 540 - (ANCHO * c0.s) / 2;

  // Gancho tipográfico
  const g = T('gancho');
  const gWords = [
    {t: 'RANKEÉ', w: W('Rankeé', 'gancho'), size: 190, y: 0},
    {t: 'LAS', w: W('las', 'gancho'), size: 110, y: 0},
    {t: '7', w: W('siete', 'gancho'), size: 420, y: 0, serif: true},
    {t: 'IAs', w: W('IAs', 'gancho'), size: 190, y: 0},
    {t: 'PARA TU NEGOCIO', w: W('para', 'gancho'), size: 88, y: 0},
  ];
  const tipoSale = t01(f, W('y', 'gancho') - 2, W('y', 'gancho') + 10, inOut);
  const tableroEntra = t01(f, W('y', 'gancho') - 4, W('y', 'gancho') + 14, inOut);

  // ChatGPT cae del cielo atravesando 1..4 hasta el 5
  const gptK = t01(f, gpt.cae, gpt.llega, (x) => x * x);
  const gptY0 = -200, gptY1 = filaTop(5) + (FILA_H - FICHA) / 2;
  const gptVisible = f >= gpt.aparece && f < gpt.llega;
  const sello = resorte(f, fps, gpt.llega + 2, 420, 13);

  // p1: copia de Claude sale de la fila 2, entra el Kit, se fusionan y suben al 1
  const enP1 = f >= T('p1').a && f < T('p1').b;
  const sacar = t01(f, p1.claude, p1.claude + 14);
  const kitK = resorte(f, fps, p1.kit - 4, 200, 18);
  const meter = t01(f, p1.kit + 10, p1.marcha - 6, inOut);
  const fusion = f >= p1.marcha - 6;
  const subir = t01(f, p1.marcha, p1.marcha + 12, inOut);
  const destello = Math.max(0, 1 - Math.abs(f - (p1.marcha - 6)) / 5);
  const corona = resorte(f, fps, p1.marcha + 16, 300, 14);

  // Cierre
  const cie = T('cierre');
  const enCierre = f >= cie.a - 2;
  const comentario = 'RANKING';
  const tipeo = W('Comentá', 'cierre') + 4;
  const letras = Math.max(0, Math.min(comentario.length, Math.floor((f - tipeo) / 2.4)));
  const enviar = W('RANKING', 'cierre') + 10;
  const publicado = resorte(f, fps, enviar + 2, 240, 18);
  const comu = W('sumo', 'cierre');
  const lugares = W('primeros', 'cierre');
  const desc = resorte(f, fps, W('descuento', 'cierre'), 420, 13);

  // Sonido
  const sfx: Sfx[] = useMemo(() => {
    const L: Sfx[] = [];
    gWords.forEach((x, i) => L.push({f: x.w - 1, s: i === 2 ? 'golpe' : 'pop', v: i === 2 ? 0.55 : 0.35}));
    L.push({f: W('y', 'gancho') - 4, s: 'whoosh', v: 0.4});
    [1, 2, 3, 4].forEach((n) => L.push({f: gpt.cae + (gpt.llega - gpt.cae) * Math.sqrt(FILA_Y(n) / FILA_Y(5)) - 1, s: 'tic', v: 0.45}));
    L.push({f: gpt.llega, s: 'golpe', v: 0.7}, {f: gpt.llega + 2, s: 'pop', v: 0.4});
    orden.forEach((o) => {
      const a = T(o.tramo).a;
      L.push({f: a - 2, s: 'whoosh', v: 0.45});
      if (o.n !== 5 && o.n !== 1) L.push({f: golpeFila[o.n], s: 'golpe', v: 0.5});
      L.push({f: abrirEn(o), s: 'pop', v: 0.3});
    });
    L.push({f: W('corta', 'p7'), s: 'golpe', v: 0.4}, {f: W('kiosco', 'p6'), s: 'whoosh', v: 0.4}, {f: W('Excel', 'p6', 1), s: 'golpe', v: 0.4});
    for (let i = 0; i < 9; i++) L.push({f: W('Es', 'p5') + i * 5, s: 'flash', v: 0.25});
    L.push({f: W('no', 'p5'), s: 'golpe', v: 0.5}, {f: W('fuente', 'p4') - 8, s: 'tic', v: 0.4}, {f: W('bien', 'p3'), s: 'ding', v: 0.35});
    L.push({f: W('Gmail', 'p3'), s: 'pop', v: 0.35}, {f: W('Maps', 'p3'), s: 'pop', v: 0.35});
    for (let i = 0; i < 20; i += 3) L.push({f: W('Escribe', 'p2') + i * 2, s: 'tecla', v: 0.25});
    L.push({f: p1.primero - 30, s: 'riser', v: 0.35}, {f: p1.claude, s: 'whoosh', v: 0.4}, {f: p1.kit - 4, s: 'whoosh', v: 0.4}, {f: p1.marcha - 6, s: 'sub', v: 0.7}, {f: p1.marcha - 6, s: 'golpe', v: 0.6}, {f: p1.marcha + 12, s: 'golpe', v: 0.5}, {f: p1.marcha + 16, s: 'ding', v: 0.4});
    MODULOS.forEach((m) => L.push({f: W(m.p, 'p1'), s: 'pop', v: 0.4}));
    L.push({f: cie.a - 2, s: 'whoosh', v: 0.45});
    for (let i = 0; i < comentario.length; i++) L.push({f: tipeo + i * 2.4, s: 'tecla', v: 0.35});
    L.push({f: enviar, s: 'pop', v: 0.45}, {f: comu, s: 'whoosh', v: 0.3}, {f: W('descuento', 'cierre'), s: 'golpe', v: 0.6});
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);

  const EscenaActual = actual ? {7: EscMeta, 6: EscCopilot, 5: EscChatGPT, 4: EscPerplexity, 3: EscGemini, 2: EscClaude, 1: EscKit}[actual.n]! : null;
  const rFila = actual ? {top: filaTop(actual.n), left: leftFilas, w: ANCHO * c0.s, h: FILA_H * c0.s} : null;
  const rect = rFila ? {top: lerp(rFila.top, TARJ.top, abierto), left: lerp(rFila.left, IZQ, abierto), w: lerp(rFila.w, ANCHO, abierto), h: lerp(rFila.h, TARJ.h, abierto)} : null;

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 30%, #1a1612 0%, ${C.fondo} 70%)`, overflow: 'hidden'}}>
      <FiltroMovimiento id="mb" y={Math.min(26, vel * 0.35)} />
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        {/* Encabezado editorial */}
        <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 50, color: C.tinta, opacity: tableroEntra * (1 - t01(f, cie.a, cie.a + 10)) * (actual && actual.n > 1 ? 0 : 1)}}>
          Ranking · <span style={{color: C.naranja}}>7 IAs</span> para tu negocio
        </div>

        {/* Tablero */}
        <div style={{position: 'absolute', left: leftFilas, top: c0.y, width: ANCHO, transform: `scale(${c0.s})`, transformOrigin: '0 0', filter: vel > 1 ? 'url(#mb)' : undefined, opacity: tableroEntra * (enCierre ? 1 - t01(f, cie.a, cie.a + 14) : 1) * (0.25 + 0.75 * tableroEntra)}}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const golpe = golpeFila[n];
            const lleno = f >= golpe;
            const top = filaTop(n);
            const foco = actual?.n === n;
            const tapado = actual && abierto > 0.3 && !foco && top > TARJ.top - 60;
            const arriba = top < 250;
            const atenuar = (!!actual && !foco && actual.n !== 1) || (enP1 && n !== 1 && n !== 2) || !!tapado || arriba;
            const o = orden.find((x) => x.n === n)!;
            const tag = f >= cerrarEn(o) + 6 || (n === 5 && f >= gpt.llega + 10 && !actual);
            const ocultar = n === 1 && f < p1.marcha + 12;
            return <div key={n} style={{opacity: arriba ? 0.25 : enP1 && n > 2 && f < p1.viene ? 0.35 : 1}}><Fila n={n} f={f} lleno={lleno || (n === 1 && f >= p1.marcha)} golpe={golpe} foco={foco} atenuar={atenuar} tag={tag} fps={fps} ocultarFicha={ocultar} /></div>;
          })}
        </div>

        {/* Tarjeta que nace de la fila (morph) */}
        {actual && rect && abierto > 0.001 && EscenaActual && (
          <div style={{position: 'absolute', top: rect.top, left: rect.left, width: rect.w, height: rect.h, borderRadius: 34, background: C.superficie, border: `1px solid ${C.borde}`, boxShadow: '0 40px 120px rgba(0,0,0,0.6)', overflow: 'hidden', zIndex: 10, opacity: t01(abierto, 0.02, 0.22, (x) => x)}}>
            <div style={{width: ANCHO, height: TARJ.h, transform: `scale(${rect.w / ANCHO})`, transformOrigin: '0 0', opacity: t01(abierto, 0.55, 0.95, (x) => x)}}>
              <EscenaActual f={f} W={W} fps={fps} />
            </div>
          </div>
        )}

        {/* Gancho: tipografía gigante, cada palabra sube desde una máscara */}
        {f < g.b && (() => {
          const Pal: React.FC<{x: (typeof gWords)[number]}> = ({x}) => {
            const k = t01(f, x.w - 1, x.w + 8);
            return (
              <div style={{overflow: 'hidden', padding: '0 24px', height: x.size * 1.12, display: 'flex', alignItems: 'flex-end'}}>
                <div style={{fontFamily: x.serif ? F.serif : F.pesada, fontStyle: x.serif ? 'italic' : 'normal', fontSize: x.size, lineHeight: 1, color: x.serif ? C.naranja : C.tinta, transform: `translateY(${(1 - k) * 135}%) rotate(${(1 - k) * 6}deg)`, letterSpacing: x.serif ? 0 : -2}}>{x.t}</div>
              </div>
            );
          };
          return (
            <AbsoluteFill style={{opacity: 1 - tipoSale, transform: `translateY(${-tipoSale * 160}px) scale(${1 + 0.04 * t01(f, 0, g.b, (x) => x) - tipoSale * 0.2})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 160}}>
              <Pal x={gWords[0]} />
              <div style={{display: 'flex', alignItems: 'flex-end', marginTop: -40}}>
                <Pal x={gWords[1]} />
                <Pal x={gWords[2]} />
                <Pal x={gWords[3]} />
              </div>
              <Pal x={gWords[4]} />
            </AbsoluteFill>
          );
        })()}
        {/* ChatGPT cayendo */}
        {gptVisible && (
          <div style={{position: 'absolute', left: leftFilas + (34 + 78 + 26) * c0.s, top: lerp(gptY0, gptY1, gptK), transform: `scale(${c0.s * lerp(1.5, 1, gptK)}) rotate(${(1 - gptK) * 12}deg)`, transformOrigin: '0 0', filter: 'url(#mbg)', zIndex: 12}}>
            <FiltroMovimiento id="mbg" y={gptK > 0 && gptK < 1 ? 14 * gptK : 0} />
            <FichaIA n={5} />
          </div>
        )}
        {f >= gpt.llega && f < T('p7').a + 10 && (
          <div style={{position: 'absolute', left: 600, top: filaTop(5) - 30, fontFamily: F.pesada, fontSize: 84, color: C.rojo, border: `7px solid ${C.rojo}`, borderRadius: 16, padding: '4px 22px', transform: `scale(${0.4 + 0.6 * sello}) rotate(-9deg)`, opacity: sello * (1 - t01(f, T('p7').a, T('p7').a + 8)), zIndex: 13, background: 'rgba(11,10,9,0.6)'}}>¿5°?</div>
        )}

        {/* p1: Claude + Kit */}
        {enP1 && f < p1.marcha + 14 && (
          <>
            {f >= p1.claude && (() => {
              const desdeX = leftFilas + (34 + 78 + 26) * c0.s, desdeY = filaTop(2) + 22 * c0.s;
              const centroX = 540 - 110, centroY = 700;
              const x = fusion ? lerp(540 - 110, leftFilas + (34 + 78 + 26) * c0.s, subir) : lerp(desdeX, centroX, sacar);
              const y = fusion ? lerp(1010 - 110, filaTop(1) + 22, subir) : lerp(lerp(desdeY, centroY, sacar), 1010 - 110, meter);
              const s = fusion ? lerp(2.3, 1, subir) : lerp(1, 2.3, sacar) * (1 - 0.25 * meter * (1 - meter) * 4);
              return (
                <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s / 1})`, transformOrigin: '0 0', zIndex: 14, width: FICHA, height: FICHA}}>
                  <FichaIA n={fusion ? 1 : 2} />
                </div>
              );
            })()}
            {!fusion && (
              <div style={{position: 'absolute', left: 540 - 210, top: lerp(1950, 960, kitK), width: 420, zIndex: 13}}>
                {/* Caja del Kit: cara superior + frente */}
                <div style={{height: 70, background: '#d8602b', transform: 'perspective(600px) rotateX(55deg)', transformOrigin: '50% 100%', borderRadius: '10px 10px 0 0'}} />
                <div style={{height: 260, background: C.naranja, borderRadius: '0 0 18px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#111', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
                  <div style={{fontFamily: F.pesada, fontSize: 64, lineHeight: 1}}>KIT</div>
                  <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30, letterSpacing: 2}}>NEGOCIO EN MARCHA</div>
                </div>
              </div>
            )}
          </>
        )}
        {enP1 && f >= p1.marcha + 16 && (
          <div style={{position: 'absolute', left: leftFilas + (34 + 78 + 26 + 16) * c0.s, top: filaTop(1) - 60 + (1 - corona) * -200, fontSize: 70, zIndex: 15, transform: `rotate(${(1 - corona) * -30 - 12}deg)`}}>
            <svg width={70} height={56} viewBox="0 0 24 19"><path d="M1 17h22l-2-12-5 5-4-9-4 9-5-5z" fill="#ffd24a" stroke="#111" strokeWidth={1} /></svg>
          </div>
        )}
        {destello > 0 && <AbsoluteFill style={{background: '#fff4e6', opacity: destello * 0.85, zIndex: 30}} />}

        {/* Cierre: comentar RANKING */}
        {enCierre && (
          <AbsoluteFill style={{zIndex: 20}}>
            {(() => {
              const k = resorte(f, fps, cie.a, 200, 20);
              return (
                <div style={{position: 'absolute', left: 70, right: 70, top: 300, transform: `translateY(${(1 - k) * 300}px)`, opacity: k}}>
                  <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: C.tinta, textAlign: 'center', marginBottom: 30}}>Comentá la palabra</div>
                  {publicado > 0.01 && (
                    <div style={{display: 'flex', gap: 20, alignItems: 'center', marginBottom: 26, opacity: publicado, transform: `translateY(${(1 - publicado) * 60}px)`}}>
                      <div style={{width: 76, height: 76, borderRadius: '50%', background: '#3a332d', display: 'grid', placeItems: 'center', fontFamily: F.ui, fontWeight: 800, color: C.tinta, fontSize: 30}}>VOS</div>
                      <div style={{fontFamily: F.pesada, fontSize: 64, color: C.naranja, flex: 1}}>RANKING</div>
                      <div style={{fontSize: 44, color: C.rojo}}>♥</div>
                    </div>
                  )}
                  <div style={{display: 'flex', alignItems: 'center', gap: 18, background: C.superficie, border: `2px solid ${f >= tipeo ? C.naranja : C.borde}`, borderRadius: 999, padding: '22px 30px'}}>
                    <div style={{fontFamily: F.ui, fontSize: 40, fontWeight: 700, color: letras ? C.tinta : C.suave, flex: 1}}>{letras && f < enviar ? comentario.slice(0, letras) : 'Agregá un comentario…'}{f >= tipeo && f < enviar && Math.floor(f / 5) % 2 ? '|' : ''}</div>
                    <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 34, color: '#111', background: C.naranja, borderRadius: 999, padding: '12px 26px', transform: `scale(${f >= enviar && f < enviar + 6 ? 0.88 : 1})`}}>Publicar</div>
                  </div>
                </div>
              );
            })()}
            {/* Comunidad: 30 lugares que se llenan */}
            {f >= comu && (
              <div style={{position: 'absolute', left: 130, right: 130, top: 760, opacity: t01(f, comu, comu + 8)}}>
                <div style={{fontFamily: F.ui, fontWeight: 700, letterSpacing: 5, fontSize: 28, color: C.suave, textAlign: 'center', marginBottom: 22}}>COMUNIDAD · PRIMEROS 30</div>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 18}}>
                  {Array.from({length: 30}).map((_, i) => {
                    const on = resorte(f, fps, lugares + i * 0.8, 400, 18);
                    return <div key={i} style={{aspectRatio: '1', borderRadius: '50%', border: '2px dashed rgba(244,239,230,0.2)', background: on > 0.01 ? (i === 0 ? C.naranja : '#3a332d') : 'transparent', transform: `scale(${0.4 + 0.6 * on})`}} />;
                  })}
                </div>
                <div style={{position: 'absolute', left: '50%', top: 170, transform: `translate(-50%, 0) scale(${0.3 + 0.7 * desc}) rotate(-8deg)`, opacity: desc, fontFamily: F.pesada, fontSize: 66, color: C.naranja, background: C.fondo, border: `7px solid ${C.naranja}`, borderRadius: 18, padding: '10px 26px', whiteSpace: 'nowrap'}}>DESCUENTO EN EL KIT</div>
              </div>
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      <Subs palabras={tl.palabras} ocultarHasta={2400} resaltar={['ChatGPT', 'quinto', 'Claude', 'Kit', 'RANKING', 'corta', 'Excel', 'mejor', 'fuente', 'Google', 'persona', 'comunidad']} top={1290} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};
