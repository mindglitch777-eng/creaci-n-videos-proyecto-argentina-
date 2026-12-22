import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, Grano, PistaSfx, Subs, conTramos, inOut, lerp, outExpo, t01, temblor, type Sfx} from './base';
import {Abs, Comentario, Sello, Tipo, buscador, pop, type PropsTL, type TL} from './kit2';
import {Logo} from '../fx/Logo';
import {Bandera} from './y03';

// Serie Z (19/12): 10 hiper virales al nivel de y03. En vez de un solo mundo, cada frase es un PLANO a pantalla
// completa con su propio color, que entra con un latigazo de cámara (barrido + desenfoque) y adentro empuja
// con golpes de zoom. Gancho: cuadro 0 = imagen literal + texto gigante + flash + temblor.

export type Z = {t: number; f: number; fps: number; W: ReturnType<typeof buscador>; fin: number};
export const useZ = (tl: TL): Z => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {t: f / fps, f, fps, W: buscador(tl), fin: tl.tramos[tl.tramos.length - 1].finMs / 1000};
};

export const metaZ = (id: string, cola = 1800): CalculateMetadataFunction<PropsTL> => async () => {
  const res = await fetch(staticFile(`voz/${id}/timeline.json`));
  const timeline = conTramos((await res.json()) as TL);
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + cola;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {timeline}};
};

// fondo de un plano: color de la escena oscurecido + foco de luz + trama
export const fondo = (c: string, foco = '50% 38%') =>
  `radial-gradient(ellipse at ${foco}, color-mix(in srgb, ${c} 42%, #0b0a09) 0%, color-mix(in srgb, ${c} 16%, #0b0a09) 45%, #0b0a09 100%)`;

// golpe de zoom dentro del plano: [t, zoom, x, y] (x,y = punto al que se acerca, en px de pantalla)
export type Punch = [number, number, number?, number?];
export type Plano = {t0: number; color: string; foco?: string; punch?: Punch[]; el: React.ReactNode};

const enPunch = (t: number, P: Punch[]) => {
  let z = 1, x = 540, y = 900;
  for (let i = 0; i < P.length; i++) {
    const [t0, zz, xx = 540, yy = 900] = P[i];
    if (t < t0) break;
    const k = outExpo(Math.min(1, (t - t0) / 0.18));
    z = lerp(z, zz, k); x = lerp(x, xx, k); y = lerp(y, yy, k);
  }
  return {z, x, y};
};

const PlanoVista: React.FC<{p: Plano; t: number; dx: number; blur: number}> = ({p, t, dx, blur}) => {
  const pu = enPunch(t, p.punch ?? []);
  const deriva = 1 + 0.015 * Math.min(2, t - p.t0);
  return (
    <AbsoluteFill style={{background: fondo(p.color, p.foco), transform: `translateX(${dx}px)`, filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(244,239,230,0.06) 2px, transparent 2.5px)', backgroundSize: '58px 58px'}} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${pu.x}px ${pu.y}px`, transform: `scale(${pu.z * deriva})`}}>{p.el}</div>
    </AbsoluteFill>
  );
};

export const ZVideo: React.FC<{tl: TL; planos: Plano[]; golpes: number[]; sfx: Sfx[]; resaltar: string[]; encima?: React.ReactNode; subsTop?: number}> = ({tl, planos, golpes, sfx, resaltar, encima, subsTop = 1560}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  planos.forEach((q, j) => { if (j && q.t0 < planos[j - 1].t0) throw new Error(`plano ${j} fuera de orden (${q.t0} < ${planos[j - 1].t0})`); });
  let i = 0;
  while (i < planos.length - 1 && t >= planos[i + 1].t0) i++;
  const p = planos[i], prev = planos[i - 1];
  const DUR = 0.2, dir = i % 2 ? -1 : 1;
  const k = prev ? inOut(Math.min(1, (t - p.t0) / DUR)) : 1;
  const vel = prev && k < 1 ? Math.sin(k * Math.PI) : 0;
  const g = [0, ...golpes].map((x) => Math.round(x * fps));
  const sh = temblor(f, g, 24);
  const todos: Sfx[] = [
    {f: 0, s: 'flash', v: 0.6}, {f: 0, s: 'sub', v: 0.8},
    ...planos.slice(1).map((q) => ({f: Math.round(q.t0 * fps) - 3, s: 'whoosh', v: 0.32})),
    ...g.slice(1).map((x) => ({f: x, s: 'golpe', v: 0.5})),
    ...sfx,
  ];
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        {prev && k < 1 && <PlanoVista p={prev} t={t} dx={-dir * 1080 * k} blur={vel * 22} />}
        <PlanoVista p={p} t={t} dx={prev ? dir * 1080 * (1 - k) : 0} blur={vel * 22} />
        {encima}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - t01(f, 0, 7)), pointerEvents: 'none'}} />
      <Subs palabras={tl.palabras} resaltar={resaltar} top={subsTop} />
      <Grano fuerza={0.08} />
      <PistaSfx lista={todos} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};

// ---------- piezas ----------

// Texto de gancho: ya está en el cuadro 0 (sin entrada), con golpe de escala y sombra dura.
export const Gancho: React.FC<{t: number; lineas: [string, string?][]; size?: number; y?: number}> = ({t, lineas, size = 150, y = 150}) => {
  const s = 1 + 0.18 * Math.exp(-t * 9);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: `scale(${s})`, transformOrigin: '50% 0'}}>
      {lineas.map(([txt, col], i) => (
        <div key={i} style={{fontFamily: F.pesada, fontSize: size * (i === 0 ? 1 : 0.82), lineHeight: 0.95, color: col ?? C.tinta, letterSpacing: -3, textShadow: '0 10px 0 rgba(0,0,0,0.55)', padding: '0 30px'}}>{txt}</div>
      ))}
    </div>
  );
};

// Líneas de velocidad radiales (manga) para dar energía al gancho
export const Rayos: React.FC<{t: number; color?: string; n?: number; cx?: number; cy?: number; op?: number}> = ({t, color = '#fff', n = 44, cx = 540, cy = 900, op = 0.16}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}).map((_, k) => {
      const a = (k / n) * Math.PI * 2 + Math.sin(k * 7.3) * 0.05;
      const r0 = 330 + ((k * 97 + t * 900) % 260);
      return <line key={k} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * 2200} y2={cy + Math.sin(a) * 2200} stroke={color} strokeWidth={6 + (k % 4) * 5} opacity={op} />;
    })}
  </svg>
);

// Fuego vivo (llamas por capas)
export const Fuego: React.FC<{t: number; w: number; h: number; fuerza?: number}> = ({t, w, h, fuerza = 1}) => {
  const llama = (n: number, col: string, esc: number, fase: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * w;
      const pico = i % 2 === 0 ? 0 : 1;
      const alto = pico ? h * esc * (0.55 + 0.45 * Math.abs(Math.sin(t * 9 + i * 1.7 + fase))) * fuerza : h * 0.12;
      pts.push(`${x + Math.sin(t * 6 + i + fase) * 10},${h - alto}`);
    }
    return <polygon points={`0,${h} ${pts.join(' ')} ${w},${h}`} fill={col} />;
  };
  return (
    <svg width={w} height={h} style={{overflow: 'visible'}}>
      {llama(12, '#ff4a3d', 1, 0)}{llama(14, '#ff8a2a', 0.75, 2)}{llama(16, '#ffd23d', 0.45, 4)}
    </svg>
  );
};

// Estallido: esquirlas + anillo que salen desde el centro en t0
export const Estallido: React.FC<{t: number; t0: number; color?: string; r?: number; n?: number}> = ({t, t0, color = '#ffd23d', r = 420, n = 18}) => {
  if (t < t0 || t > t0 + 0.9) return null;
  const k = outExpo(Math.min(1, (t - t0) / 0.7)), op = 1 - Math.min(1, (t - t0) / 0.9);
  return (
    <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
      <circle r={r * k} fill="none" stroke={color} strokeWidth={30 * (1 - k) + 2} opacity={op} />
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const d = r * k * (0.7 + (i % 3) * 0.2);
        return <rect key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} width={26} height={12} fill={i % 2 ? color : '#fff'} opacity={op} transform={`rotate(${a * 57 + t * 600} ${Math.cos(a) * d} ${Math.sin(a) * d})`} />;
      })}
    </svg>
  );
};

// Confeti con los colores de la serie
export const Confeti: React.FC<{t: number; t0: number; n?: number}> = ({t, t0, n = 36}) => {
  if (t < t0) return null;
  const tt = t - t0;
  return (
    <>
      {Array.from({length: n}).map((_, k) => (
        <div key={k} style={{position: 'absolute', left: 540 + Math.sin(k * 91.7) * 560 + Math.sin(tt * 3 + k) * 40, top: -60 + ((tt * (380 + (k % 7) * 70) + k * 53) % 1900), width: 18, height: 30, background: ['#74acdf', '#fff', '#ff7a3d', '#ffc83d', '#3ddc84'][k % 5], transform: `rotate(${tt * 300 + k * 40}deg)`}} />
      ))}
    </>
  );
};

// Globo de chat
export const Globo: React.FC<{t: number; t0: number; texto: React.ReactNode; lado?: 'izq' | 'der'; w?: number; color?: string; tinta?: string; size?: number}> = ({t, t0, texto, lado = 'izq', w = 620, color = '#fff', tinta = '#1a1714', size = 34}) => {
  if (t < t0) return null;
  return (
    <div style={{width: w, padding: '22px 28px', borderRadius: 30, borderBottomLeftRadius: lado === 'izq' ? 6 : 30, borderBottomRightRadius: lado === 'der' ? 6 : 30, background: color, color: tinta, fontFamily: F.ui, fontWeight: 650, fontSize: size, lineHeight: 1.3, boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,0.45)', transform: `scale(${pop(t, t0, 0.25)})`, transformOrigin: lado === 'izq' ? '0 100%' : '100% 100%'}}>{texto}</div>
  );
};

// Chip con check que aparece
export const Chip: React.FC<{t: number; t0: number; texto: string; color: string; size?: number; oscuro?: boolean}> = ({t, t0, texto, color, size = 40, oscuro}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, padding: `${size * 0.35}px ${size * 0.6}px`, borderRadius: size, background: oscuro ? '#0b0a09' : color, border: `4px solid ${color}`, fontFamily: F.pesada, fontSize: size, color: oscuro ? color : '#0b0a09', transform: `scale(${t >= t0 ? pop(t, t0, 0.25) : 0})`, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>{texto}</div>
);

// Reloj analógico
export const Reloj: React.FC<{t: number; size: number; hora?: number; vel?: number; color?: string}> = ({t, size, hora = 3, vel = 0, color = '#f4efe6'}) => {
  const hm = hora * 30 + t * vel * 30, mm = t * vel * 360;
  const r = size / 2;
  return (
    <svg width={size} height={size}>
      <circle cx={r} cy={r} r={r - 8} fill="#0b0a09" stroke={color} strokeWidth={14} />
      {Array.from({length: 12}).map((_, i) => <line key={i} x1={r + Math.sin(i * 0.5236) * (r - 30)} y1={r - Math.cos(i * 0.5236) * (r - 30)} x2={r + Math.sin(i * 0.5236) * (r - 50)} y2={r - Math.cos(i * 0.5236) * (r - 50)} stroke={color} strokeWidth={8} />)}
      <line x1={r} y1={r} x2={r + Math.sin(hm / 57.3) * r * 0.45} y2={r - Math.cos(hm / 57.3) * r * 0.45} stroke={color} strokeWidth={16} strokeLinecap="round" />
      <line x1={r} y1={r} x2={r + Math.sin(mm / 57.3) * r * 0.7} y2={r - Math.cos(mm / 57.3) * r * 0.7} stroke="#ff7a3d" strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// Pantalla de app de Claude (dentro de un celular o suelta)
export const AppClaude: React.FC<{children?: React.ReactNode; w?: number; h?: number}> = ({children, w = 520, h = 760}) => (
  <div style={{width: w, height: h, borderRadius: 34, background: '#f4efe6', overflow: 'hidden', position: 'relative', boxShadow: '0 30px 80px rgba(0,0,0,0.55)'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '22px 26px', borderBottom: '2px solid #e3dccf'}}>
      <Logo marca="claude" size={52} /><span style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30, color: '#1a1714'}}>Claude</span>
    </div>
    <div style={{padding: 24, display: 'flex', flexDirection: 'column', gap: 16}}>{children}</div>
  </div>
);

// Cierre: bandera + COMENTÁ + COMUNIDAD tipeado + gente que entra + TE AGREGAMOS
const NOM = ['Lu', 'Fede', 'Caro', 'Nico', 'Sofi', 'Juan', 'Meli', 'Tomi'];
export const ctaT = (W: Z['W']) => ({comenta: W('Comentá', 'cta'), comu: W('COMUNIDAD', 'cta'), agregamos: W('agregamos.', 'cta')});
export const CtaZ: React.FC<{z: Z; color?: string}> = ({z, color = '#ff7a3d'}) => {
  const {t, f, fps, W} = z;
  const w = ctaT(W);
  const enviar = w.comu + 0.85;
  return (
    <>
      <div style={{position: 'absolute', left: 540 - 230, top: 60, transform: `translateY(${(1 - t01(f, (w.comenta - 0.3) * fps, (w.comenta + 0.1) * fps)) * -500}px)`}}><Bandera w={460} t={t} /></div>
      <Abs x={540} y={520}><div style={{fontFamily: F.pesada, fontSize: 86, color: C.suave}}>COMENTÁ</div></Abs>
      <Abs x={540} y={680}><Tipo t={t} t0={w.comu - 0.05} texto="COMUNIDAD" size={128} color={color} /></Abs>
      <Abs x={540} y={900}><Comentario t={t} t0={w.comu} palabra="COMUNIDAD" enviar={enviar} /></Abs>
      <Abs x={540} y={1130} style={{display: 'flex', flexWrap: 'wrap', gap: 14, width: 900, justifyContent: 'center'}}>
        {NOM.map((n, i) => {
          const k = t >= w.agregamos + i * 0.09 ? pop(t, w.agregamos + i * 0.09, 0.22) : 0;
          return <div key={n} style={{transform: `scale(${k})`, padding: '12px 24px', borderRadius: 40, background: ['#74acdf', '#fff', '#ffc83d', '#3ddc84'][i % 4], fontFamily: F.ui, fontWeight: 800, fontSize: 34, color: '#111'}}>+ {n}</div>;
        })}
      </Abs>
      <Abs x={540} y={1360} style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{transform: `scale(${t >= w.agregamos ? pop(t, w.agregamos, 0.3) : 0})`}}><Logo marca="whatsapp" size={110} /></div>
        <Sello t={t} t0={w.agregamos + 0.1} texto="TE AGREGAMOS" color={C.verde} size={74} giro={-4} />
      </Abs>
    </>
  );
};
export const ctaSfx = (z: Z): Sfx[] => {
  const w = ctaT(z.W), L: Sfx[] = [{f: (w.comenta - 0.6) * z.fps, s: 'riser', v: 0.35}];
  for (let i = 0; i < 9; i++) L.push({f: (w.comu + i * 0.08) * z.fps, s: 'tecla', v: 0.4});
  L.push({f: (w.comu + 0.85) * z.fps, s: 'pop', v: 0.5}, {f: w.agregamos * z.fps, s: 'ding', v: 0.45});
  for (let i = 0; i < 8; i++) L.push({f: (w.agregamos + i * 0.09) * z.fps, s: 'pop', v: 0.22});
  return L;
};

// ráfaga de sfx repetidos
export const rafaga = (t0: number, n: number, paso: number, s: string, v: number, fps = 30): Sfx[] => Array.from({length: n}, (_, i) => ({f: Math.round((t0 + i * paso) * fps), s, v}));
