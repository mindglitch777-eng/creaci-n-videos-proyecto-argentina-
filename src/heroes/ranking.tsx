import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {Cinetica, OrbeClaude} from './pro';
import {Escena} from './pro2';
import {Persona} from '../fx/Persona';
import {Logo} from '../fx/Logo';

// "RANKEÉ LAS 7 IAs PARA TU NEGOCIO": formato del viral outlier de 6,2M (~13.900x su promedio).
// Una escalera del 1 al 7 que se mantiene en todo el video; cada tramo coloca una IA y muestra literal lo que dice la voz.
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const ROSA = '#ff3d7f';
const VERDE_GPT = '#10a37f';
const ORO = '#ffcf4a';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const curva = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e: (x: number) => number = curva) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const sac = (f: number, a: number, fuerza = 40) => (f >= a && f < a + 14 ? (1 - (f - a) / 14) * fuerza : 0);
const rebote = Easing.out(Easing.back(2.2));

type Puesto = 1 | 2 | 3 | 4 | 5 | 6 | 7;
const SLOT_Y = (n: number) => 330 + (n - 1) * 142;
const SLOT_X = 96;
const FICHA = 112;

// Fichas de cada IA. Las que no tienen logo libre se dibujan como insignia con su nombre.
const Ficha: React.FC<{puesto: Puesto; size?: number; apagada?: boolean}> = ({puesto, size = FICHA, apagada}) => {
  const filtro = apagada ? 'grayscale(0.6) brightness(0.8)' : undefined;
  const insignia = (texto: string, fondo: string) => (
    <div style={{width: size, height: size, borderRadius: size * 0.24, background: fondo, display: 'grid', placeItems: 'center', color: 'white', fontWeight: 900, fontSize: size * 0.2, letterSpacing: -0.5, boxShadow: `0 ${size * 0.08}px ${size * 0.25}px rgba(0,0,0,0.45)`, filter: filtro, textAlign: 'center', lineHeight: 1}}>{texto}</div>
  );
  if (puesto === 7) return <div style={{filter: filtro}}><Logo marca="meta" size={size} /></div>;
  if (puesto === 6) return insignia('Copilot', 'linear-gradient(135deg, #1e6fff, #19c3a6 60%, #8b5cf6)');
  if (puesto === 5) return insignia('ChatGPT', VERDE_GPT);
  if (puesto === 4) return <div style={{filter: filtro}}><Logo marca="perplexity" size={size} /></div>;
  if (puesto === 3) return <div style={{filter: filtro}}><Logo marca="googlegemini" size={size} /></div>;
  if (puesto === 2) return <div style={{filter: 'grayscale(0.25)'}}><Logo marca="claude" size={size} /></div>;
  return (
    <div style={{width: size, height: size, borderRadius: size * 0.24, background: `linear-gradient(135deg, ${NARANJA}, ${VIOLETA})`, display: 'grid', placeItems: 'center', boxShadow: `0 0 ${size * 0.4}px ${NARANJA}`, position: 'relative'}}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" style={{marginTop: -size * 0.12}}><path d="M2 20h20l-2-11-5 4-3-7-3 7-5-4z" fill={ORO} /></svg>
      <div style={{position: 'absolute', bottom: size * 0.1, fontWeight: 900, fontSize: size * 0.16, color: 'white'}}>+ KIT</div>
    </div>
  );
};

// La escalera: números grandes en serif como el viral, aro punteado, y las fichas ya colocadas.
const Escalera: React.FC<{f: number; colocados: Puesto[]; nuevo?: Puesto; llega?: number; desde?: {x: number; y: number}; brillo?: Puesto}> = ({f, colocados, nuevo, llega = 0, desde, brillo}) => (
  <>
    <div style={{position: 'absolute', left: SLOT_X + FICHA / 2 - 2, top: SLOT_Y(1) + FICHA / 2, width: 4, height: SLOT_Y(7) - SLOT_Y(1), background: 'linear-gradient(180deg, #ffffff55, #ffffff22)'}} />
    {([1, 2, 3, 4, 5, 6, 7] as Puesto[]).map((n) => {
      const ocupado = colocados.includes(n) || (nuevo === n && llega >= 1);
      return (
        <div key={n} style={{position: 'absolute', left: SLOT_X, top: SLOT_Y(n), width: FICHA, height: FICHA}}>
          <div style={{position: 'absolute', inset: -8, borderRadius: '50%', border: `3px dashed ${brillo === n ? ORO : '#8fb0ff'}`, background: '#ffffff14', backdropFilter: 'blur(6px)', transform: `rotate(${f * 1.2}deg)`, boxShadow: brillo === n ? `0 0 40px ${ORO}` : undefined}} />
          {!ocupado && <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 92, color: 'white', textShadow: '0 4px 20px #000a'}}>{n}</div>}
          {ocupado && <div style={{position: 'absolute', left: -52, top: 14, fontFamily: 'Georgia, serif', fontSize: 70, color: 'white', textShadow: '0 4px 18px #000'}}>{n}</div>}
          {colocados.includes(n) && <div style={{position: 'absolute', inset: 0}}><Ficha puesto={n} apagada={brillo !== undefined && brillo !== n} /></div>}
        </div>
      );
    })}
    {nuevo && desde && (
      <div style={{position: 'absolute', left: interpolate(llega, [0, 1], [desde.x, SLOT_X]), top: interpolate(llega, [0, 1], [desde.y, SLOT_Y(nuevo)]), transform: `scale(${interpolate(llega, [0, 1], [2.1, 1])}) rotate(${(1 - llega) * -14}deg)`, transformOrigin: '0 0', zIndex: 5}}>
        <Ficha puesto={nuevo} />
      </div>
    )}
  </>
);

const Titulo: React.FC<{texto: string; f: number; resaltar?: string[]; acento?: string}> = ({texto, f, resaltar = [], acento = NARANJA}) => (
  <div style={{position: 'absolute', left: 30, right: 30, top: 96, display: 'flex', justifyContent: 'center', zIndex: 8}}><Cinetica texto={texto} f={f + 40} tam={70} resaltar={resaltar} acento={acento} ancho={1000} /></div>
);

// El que habla: persona con luz de cine a la derecha, como el talking head del viral.
const Presentador: React.FC<{f: number; expresion?: 'neutral' | 'sorpresa' | 'feliz' | 'concentrado'; luz?: string; mirarX?: number}> = ({f, expresion = 'neutral', luz = NARANJA, mirarX = -0.3}) => (
  <div style={{position: 'absolute', left: 300, top: 1200, zIndex: 3}}>
    <Persona f={f} size={820} expresion={expresion} luz={luz} habla mirarX={mirarX} ropa="#1d2a4d" peinado="corto" id="pres" />
  </div>
);

const Sello: React.FC<{f: number; en: number; texto: string; color?: string; x?: number; y?: number; rot?: number}> = ({f, en, texto, color = ROSA, x = 380, y = 720, rot = -12}) => {
  const s = t01(f, en, en + 6, rebote);
  if (f < en) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${2.4 - s * 1.4})`, opacity: s, border: `8px solid ${color}`, borderRadius: 18, padding: '10px 26px', color, fontWeight: 900, fontSize: 84, letterSpacing: 2, background: '#0009', boxShadow: `0 0 40px ${color}88`, zIndex: 9, whiteSpace: 'nowrap'}}>{texto}</div>;
};

const Grieta: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <svg width={360} height={360} viewBox="0 0 100 100" style={{position: 'absolute', left: x - 180, top: y - 180, zIndex: 4}}>
    {[[50, 50, 0, 20], [50, 50, 100, 30], [50, 50, 10, 95], [50, 50, 92, 90], [50, 50, 55, 0]].map(([a, b, c, d], k) => (
      <polyline key={k} points={`${a},${b} ${(a + c) / 2 + (k % 2 ? 7 : -7)},${(b + d) / 2} ${a + (c - a) * t},${b + (d - b) * t}`} fill="none" stroke="#fff" strokeWidth={1.4} style={{filter: 'drop-shadow(0 0 3px #fff)'}} />
    ))}
  </svg>
);

const Chispas: React.FC<{f: number; en: number; x: number; y: number; color?: string; n?: number}> = ({f, en, x, y, color = NARANJA, n = 22}) => (
  <>
    {f >= en && Array.from({length: n}, (_, k) => {
      const t = f - en;
      const a = random(`a${k}${en}`) * Math.PI * 2;
      const v = 8 + random(`v${k}${en}`) * 24;
      return <div key={k} style={{position: 'absolute', left: x + Math.cos(a) * v * t, top: y + Math.sin(a) * v * t + 0.5 * t * t, width: 12, height: 12, borderRadius: 6, background: k % 2 ? color : '#fff', boxShadow: `0 0 12px ${color}`, opacity: Math.max(0, 1 - t / 22), zIndex: 6}} />;
    })}
  </>
);

const Panel: React.FC<{children: React.ReactNode; x: number; y: number; w: number; h: number; t: number; acento?: string}> = ({children, x, y, w, h, t, acento = NARANJA}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: 'linear-gradient(160deg, #ffffff1f, #ffffff08)', border: `2px solid ${acento}66`, backdropFilter: 'blur(14px)', boxShadow: `0 30px 80px #000a, inset 0 0 40px ${acento}22`, transform: `translateY(${(1 - t) * 80}px) scale(${0.85 + t * 0.15})`, opacity: t, overflow: 'hidden', zIndex: 4}}>{children}</div>
);

const ANTES: Record<Puesto, Puesto[]> = {7: [], 6: [7], 5: [7, 6], 4: [7, 6, 5], 3: [7, 6, 5, 4], 2: [7, 6, 5, 4, 3], 1: [7, 6, 5, 4, 3, 2]};

// 0 · Gancho: escalera vacía, ChatGPT cae del cielo y se estrella en el 5. "¿¡QUINTO!?"
export const RankGancho: React.FC<Base & {frase: string}> = ({frase, duracion}) => {
  const f = useCurrentFrame();
  const hit = Math.round(duracion * 0.55);
  const cae = t01(f, hit - 10, hit, Easing.in(Easing.cubic));
  const flota = f < hit - 10;
  return (
    <Escena estilo="vidrio" acento={VERDE_GPT} sacudon={sac(f, hit, 70) + (f < 3 ? 25 : 0)} piso={false}>
      <Titulo texto={frase} f={f} resaltar={['ChatGPT', 'quinto.']} acento={ROSA} />
      <Escalera f={f} colocados={f >= hit ? [5] : []} />
      {f < hit && (
        <div style={{position: 'absolute', left: flota ? 520 : interpolate(cae, [0, 1], [520, SLOT_X]), top: flota ? 380 + Math.sin(f / 5) * 18 : interpolate(cae, [0, 1], [380, SLOT_Y(5)]), transform: `scale(${flota ? 2 : interpolate(cae, [0, 1], [2, 1])}) rotate(${flota ? Math.sin(f / 7) * 6 : cae * 20}deg)`, transformOrigin: '0 0', zIndex: 6}}>
          <Ficha puesto={5} />
          {flota && <div style={{position: 'absolute', left: -20, top: FICHA + 10, width: FICHA + 40, textAlign: 'center', fontWeight: 800, fontSize: 24}}>ChatGPT</div>}
        </div>
      )}
      {f >= hit && <Grieta x={SLOT_X + FICHA / 2} y={SLOT_Y(5) + FICHA / 2} t={t01(f, hit, hit + 6)} />}
      <Chispas f={f} en={hit} x={SLOT_X + FICHA / 2} y={SLOT_Y(5) + FICHA / 2} color={VERDE_GPT} n={28} />
      <Sello f={f} en={hit + 3} texto="¿¡QUINTO!?" x={330} y={SLOT_Y(5) - 10} />
      <Presentador f={f} expresion={f >= hit ? 'sorpresa' : 'neutral'} mirarX={-0.6} />
      <AbsoluteFill style={{background: 'white', opacity: Math.max(0, 1 - Math.abs(f - hit) / 4) * 0.5, mixBlendMode: 'overlay', zIndex: 10}} />
    </Escena>
  );
};

// Escenas literales al lado de cada puesto (zona centro-derecha, arriba del presentador).
const Literal: React.FC<{puesto: Puesto; f: number; duracion: number}> = ({puesto, f, duracion}) => {
  const a = t01(f, 10, 22);
  const b = t01(f, duracion * 0.5, duracion * 0.5 + 12);
  if (puesto === 7) {
    // "Está adentro de tu WhatsApp… pero se queda corta": burbuja con Meta adentro de WhatsApp + cinta que no llega.
    const largo = interpolate(b, [0, 1], [0, 330]);
    return (
      <Panel x={300} y={330} w={720} h={560} t={a} acento="#25d366">
        <div style={{position: 'absolute', left: 60, top: 50}}><Logo marca="whatsapp" size={190} /></div>
        <div style={{position: 'absolute', left: 270, top: 60, padding: '20px 26px', borderRadius: '28px 28px 28px 6px', background: '#1f2c34', display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${a})`, transformOrigin: '0 100%'}}><Logo marca="meta" size={70} /><span style={{fontSize: 36, fontWeight: 700}}>Meta AI acá</span></div>
        <div style={{position: 'absolute', left: 60, top: 320, ...mono, fontSize: 28, color: '#ffffffaa'}}>LO QUE NECESITA TU NEGOCIO</div>
        <div style={{position: 'absolute', left: 60, top: 370, width: 600, height: 34, borderRadius: 17, background: '#ffffff22', border: '2px dashed #ffffff66'}} />
        <div style={{position: 'absolute', left: 60, top: 370, width: largo, height: 34, borderRadius: 17, background: `linear-gradient(90deg, #0467DF, ${CIAN})`, boxShadow: `0 0 20px ${CIAN}`}} />
        {b >= 1 && <div style={{position: 'absolute', left: 400, top: 430, fontWeight: 900, fontSize: 54, color: ROSA, transform: `rotate(-6deg) scale(${t01(f, duracion * 0.5 + 12, duracion * 0.5 + 18, rebote)})`}}>SE QUEDA CORTA</div>}
      </Panel>
    );
  }
  if (puesto === 6) {
    // "Bárbaro si vivís en Excel… tu kiosco no vive en Excel": planilla gigante vs kiosco con una cruz.
    return (
      <Panel x={300} y={330} w={720} h={560} t={a} acento="#1e6fff">
        <div style={{position: 'absolute', left: 40, top: 40, display: 'grid', gridTemplateColumns: 'repeat(6, 100px)', gap: 4, opacity: 1 - b * 0.7, transform: `translateX(${-b * 160}px) scale(${1 - b * 0.35})`, transformOrigin: '0 0'}}>
          {Array.from({length: 24}, (_, k) => <div key={k} style={{height: 46, background: k < 6 ? '#1e6fff' : '#ffffff18', border: '1px solid #ffffff33', ...mono, fontSize: 20, display: 'grid', placeItems: 'center'}}>{k < 6 ? 'ABCDEF'[k] : (random(`c${k}`) * 9000).toFixed(0)}</div>)}
        </div>
        <div style={{position: 'absolute', left: 60, top: 290, fontWeight: 900, fontSize: 48, opacity: 1 - b}}>📊 vivís en Excel ✓</div>
        {/* kiosco */}
        <div style={{position: 'absolute', left: 300, top: 220, transform: `scale(${b})`, transformOrigin: '50% 100%'}}>
          <div style={{width: 340, height: 70, background: `repeating-linear-gradient(90deg, ${ROSA} 0 40px, #fff 40px 80px)`, borderRadius: '14px 14px 0 0'}} />
          <div style={{width: 340, height: 220, background: '#3a2a1e', border: '6px solid #6b4a2e', display: 'grid', placeItems: 'center', fontSize: 90}}>🍬🥤</div>
          <div style={{position: 'absolute', left: 0, top: -10, width: 340, textAlign: 'center', fontWeight: 900, fontSize: 40, color: '#111'}}>KIOSCO</div>
        </div>
        {b >= 1 && <div style={{position: 'absolute', left: 250, top: 140, fontSize: 340, color: ROSA, fontWeight: 900, lineHeight: 1, opacity: t01(f, duracion * 0.5 + 12, duracion * 0.5 + 16), textShadow: `0 0 30px ${ROSA}`}}>✕</div>}
      </Panel>
    );
  }
  if (puesto === 5) {
    // "El más famoso… pero famoso no es lo mismo que el mejor para tu negocio": alfombra roja con flashes, después "≠".
    return (
      <Panel x={300} y={330} w={720} h={560} t={a} acento={VERDE_GPT}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 200, background: 'linear-gradient(180deg, #8a0f24, #4a0612)', clipPath: 'polygon(30% 0, 70% 0, 100% 100%, 0 100%)'}} />
        <div style={{position: 'absolute', left: 300 - b * 200, top: 120, transform: `scale(${1.4 - b * 0.4})`, transformOrigin: '0 0'}}><Ficha puesto={5} size={130} /></div>
        {b < 1 && Array.from({length: 6}, (_, k) => <div key={k} style={{position: 'absolute', left: [40, 600, 80, 560, 160, 480][k], top: [60, 80, 300, 300, 180, 200][k], fontSize: 60, opacity: (f + k * 5) % 14 < 3 ? 1 : 0.15}}>📸</div>)}
        {b < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontWeight: 900, fontSize: 46, color: ORO}}>⭐ EL MÁS FAMOSO ⭐</div>}
        {b > 0 && (
          <div style={{position: 'absolute', left: 230, top: 120, display: 'flex', alignItems: 'center', gap: 24, opacity: b}}>
            <div style={{fontSize: 150, fontWeight: 900, color: ROSA, lineHeight: 1}}>≠</div>
            <div style={{width: 260, padding: '20px 10px', borderRadius: 24, background: `linear-gradient(135deg, ${NARANJA}, ${VIOLETA})`, textAlign: 'center', fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>EL MEJOR PARA TU NEGOCIO</div>
          </div>
        )}
      </Panel>
    );
  }
  if (puesto === 4) {
    // "Te busca precios de proveedores con la fuente": lupa sobre etiquetas de precio que muestran su link.
    const lx = interpolate(f, [10, duracion], [80, 460]);
    const precios = [['Harina 25kg', '$18.900'], ['Aceite 5L', '$12.400'], ['Azúcar 10kg', '$9.800']];
    return (
      <Panel x={300} y={330} w={720} h={560} t={a} acento="#1FB8CD">
        {precios.map(([p, v], k) => {
          const visto = lx > 80 + k * 150;
          return (
            <div key={p} style={{position: 'absolute', left: 50 + k * 215, top: 90 + (k % 2) * 40, width: 190, padding: 16, borderRadius: 16, background: '#fff', color: '#111', transform: `rotate(${(k - 1) * 5}deg)`, boxShadow: '0 10px 30px #0008'}}>
              <div style={{fontSize: 24, fontWeight: 700}}>{p}</div>
              <div style={{fontSize: 40, fontWeight: 900, color: '#0a7d4f'}}>{v}</div>
              {visto && <div style={{marginTop: 8, padding: '4px 8px', borderRadius: 8, background: '#1FB8CD', color: 'white', ...mono, fontSize: 18}}>🔗 fuente [{k + 1}]</div>}
            </div>
          );
        })}
        <div style={{position: 'absolute', left: lx, top: 300, fontSize: 200, transform: 'rotate(-20deg)', filter: 'drop-shadow(0 20px 30px #000)'}}>🔍</div>
        <div style={{position: 'absolute', left: 40, bottom: 30, fontWeight: 900, fontSize: 40}}>Precios de proveedores <span style={{color: '#1FB8CD'}}>con fuente</span></div>
      </Panel>
    );
  }
  if (puesto === 3) {
    // "Si tu negocio vive en Google, Gmail y Maps, va bien": Gemini en el centro y Gmail/Maps/Calendar orbitando.
    const marcas = ['gmail', 'googlemaps', 'googlecalendar', 'google'];
    return (
      <Panel x={300} y={330} w={720} h={560} t={a} acento="#8E75B2">
        <div style={{position: 'absolute', left: 360 - 80, top: 280 - 80}}><Logo marca="googlegemini" size={160} /></div>
        <div style={{position: 'absolute', left: 360 - 230, top: 280 - 160, width: 460, height: 320, borderRadius: '50%', border: '2px dashed #ffffff44'}} />
        {marcas.map((m, k) => {
          const ang = f / 14 + (k * Math.PI * 2) / marcas.length;
          return <div key={m} style={{position: 'absolute', left: 360 - 50 + Math.cos(ang) * 230, top: 280 - 50 + Math.sin(ang) * 160, transform: `scale(${t01(f, 14 + k * 4, 24 + k * 4, rebote)})`}}><Logo marca={m} size={100} /></div>;
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontWeight: 900, fontSize: 42}}>Si tu negocio vive en <span style={{color: '#4285F4'}}>Google</span></div>
      </Panel>
    );
  }
  if (puesto === 2) {
    // "Claude solo: escribe como una persona": burbuja de chat que se escribe sola, natural, con un "parece de verdad".
    const texto = 'Hola Marta! Sí, te lo guardo hasta las 18. ¿Lo querés con envío o pasás vos? 😊';
    const n = Math.floor(interpolate(f, [12, duracion * 0.75], [0, texto.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    return (
      <Panel x={300} y={330} w={720} h={560} t={a} acento={NARANJA}>
        <div style={{position: 'absolute', left: 40, top: 40, display: 'flex', alignItems: 'center', gap: 16}}><Logo marca="claude" size={90} /><div style={{fontWeight: 900, fontSize: 40}}>Claude <span style={{color: '#ffffff88', fontSize: 30}}>(solo, sin configurar)</span></div></div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 170, padding: 26, borderRadius: '28px 28px 6px 28px', background: '#005c4b', fontSize: 38, lineHeight: 1.3, minHeight: 160}}>{texto.slice(0, n)}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span></div>
        {b > 0 && <div style={{position: 'absolute', left: 40, bottom: 40, padding: '12px 22px', borderRadius: 40, background: '#ffffff1a', fontWeight: 800, fontSize: 34, opacity: b}}>💬 Escribe como una persona</div>}
      </Panel>
    );
  }
  return null;
};

// 1..7 · Cada puesto: la ficha vuela desde la escena literal hasta su lugar en la escalera.
export const RankPuesto: React.FC<Base & {frase: string; puesto: Puesto; resaltar?: string[]}> = ({frase, puesto, resaltar = [], duracion}) => {
  const f = useCurrentFrame();
  const llega = t01(f, 0, 12, Easing.out(Easing.cubic));
  const acento = {7: '#0467DF', 6: '#1e6fff', 5: VERDE_GPT, 4: '#1FB8CD', 3: '#8E75B2', 2: NARANJA, 1: ORO}[puesto];
  return (
    <Escena estilo="vidrio" acento={acento} sacudon={sac(f, 12, 18)} piso={false}>
      <Titulo texto={frase} f={f} resaltar={resaltar} acento={acento} />
      <Escalera f={f} colocados={ANTES[puesto]} nuevo={puesto} llega={llega} desde={{x: 620, y: 520}} brillo={puesto} />
      <Chispas f={f} en={12} x={SLOT_X + FICHA / 2} y={SLOT_Y(puesto) + FICHA / 2} color={acento} n={14} />
      <Literal puesto={puesto} f={f} duracion={duracion} />
      <Presentador f={f} expresion={puesto === 5 ? 'concentrado' : puesto <= 2 ? 'feliz' : 'neutral'} luz={acento} />
    </Escena>
  );
};

// 1° · Revelación: corona, rayos dorados, el orbe de Claude se fusiona con la caja del Kit y salen las 5 áreas.
export const RankPrimero: React.FC<Base & {frase: string}> = ({frase, duracion}) => {
  const f = useCurrentFrame();
  const llega = t01(f, 6, 22, Easing.out(Easing.cubic));
  const boom = 22;
  const abre = t01(f, boom + 8, boom + 24);
  const areas = ['Clientes', 'Ventas', 'Contenido', 'Atención', 'Números'];
  return (
    <Escena estilo="neon" acento={ORO} sacudon={sac(f, boom, 60)} piso={false}>
      {/* rayos dorados */}
      <AbsoluteFill style={{opacity: t01(f, boom - 4, boom + 6)}}>
        {Array.from({length: 18}, (_, k) => <div key={k} style={{position: 'absolute', left: 660, top: 540, width: 1400, height: 60, background: `linear-gradient(90deg, ${ORO}aa, transparent)`, transformOrigin: '0 50%', transform: `rotate(${k * 20 + f * 0.8}deg)`, opacity: 0.35}} />)}
      </AbsoluteFill>
      <Titulo texto={frase} f={f} resaltar={['Claude', 'Kit', 'primero:']} acento={ORO} />
      <Escalera f={f} colocados={ANTES[1]} nuevo={1} llega={t01(f, duracion - 18, duracion - 6)} desde={{x: 600, y: 560}} brillo={1} />
      {f < duracion - 18 && (
        <div style={{position: 'absolute', left: 660 - 170, top: 540 - 170, zIndex: 5}}>
          <div style={{transform: `scale(${0.4 + llega * 0.6})`}}><OrbeClaude f={f * 3} size={340} /></div>
          {/* corona que cae */}
          <svg width={220} height={150} viewBox="0 0 24 16" style={{position: 'absolute', left: 60, top: interpolate(t01(f, boom - 6, boom, Easing.in(Easing.quad)), [0, 1], [-500, -110]), filter: `drop-shadow(0 0 30px ${ORO})`}}><path d="M1 14h22l-2-10-5 4-4-7-4 7-5-4z" fill={ORO} stroke="#fff6" strokeWidth={0.4} /></svg>
          {/* caja del Kit */}
          <div style={{position: 'absolute', left: 30, top: 300, width: 280, height: 170, borderRadius: 18, background: `linear-gradient(135deg, ${NARANJA}, ${VIOLETA})`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 30, textAlign: 'center', lineHeight: 1.1, boxShadow: `0 0 60px ${NARANJA}`, opacity: t01(f, boom, boom + 6)}}>KIT NEGOCIO<br />EN MARCHA</div>
          <div style={{position: 'absolute', left: 30, top: 300, width: 280, height: 40, borderRadius: 12, background: '#fff3', transformOrigin: '0 100%', transform: `rotate(${-abre * 110}deg)`, opacity: t01(f, boom, boom + 6)}} />
        </div>
      )}
      {f < duracion - 18 && areas.map((ar, k) => {
        const s = t01(f, boom + 14 + k * 4, boom + 26 + k * 4, rebote);
        const ang = -Math.PI / 2 + (k - 2) * 0.62;
        return <div key={ar} style={{position: 'absolute', left: 660 - 110 + Math.cos(ang) * 400 * s, top: 1130 + Math.sin(ang) * 230 * s, width: 220, padding: '14px 0', borderRadius: 20, textAlign: 'center', fontWeight: 900, fontSize: 34, background: '#ffffff1f', border: `2px solid ${ORO}`, backdropFilter: 'blur(10px)', opacity: s, zIndex: 6}}>{ar}</div>;
      })}
      <Chispas f={f} en={boom} x={660} y={540} color={ORO} n={40} />
      <AbsoluteFill style={{background: ORO, opacity: Math.max(0, 1 - Math.abs(f - boom) / 5) * 0.55, mixBlendMode: 'overlay', zIndex: 10}} />
    </Escena>
  );
};
