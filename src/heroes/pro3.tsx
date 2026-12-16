import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {theme} from '../theme';
import type {Base} from '../scenes/basicas';
import {FondoPro, Grano, OrbeClaude, Cinetica, vidrio} from './pro';
import {CapaEstilo, ProRevelacion, type Estilo} from './pro2';
import {Persona, type Expresion, type Peinado} from '../fx/Persona';

// Formato PRO con PERSONAS: escenas humanas con luz de cine, al estilo de los formatos que hoy se viralizan
// (POV con texto, escritorio de noche, pantalla dividida, reacción).
const NARANJA = '#ff7a3d';
const VIOLETA = '#7b5cff';
const CIAN = '#3de0ff';
const ROSA = '#ff3d7f';
const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const t01 = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

type PersonaProps = {piel?: string; pelo?: string; peinado?: Peinado; ropa?: string; anteojos?: boolean; barba?: boolean; delantal?: string | null};

const Fondo: React.FC<{estilo?: Estilo; acento?: string; children: React.ReactNode; sacudon?: number}> = ({estilo = 'vidrio', acento = NARANJA, children, sacudon = 0}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: 'white', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: sacudon ? `translate(${(random(`x${f}`) - 0.5) * sacudon}px, ${(random(`y${f}`) - 0.5) * sacudon}px)` : undefined}}>
        <FondoPro f={f} tono={acento} piso={false} />
        <CapaEstilo estilo={estilo} f={f} />
        {children}
      </AbsoluteFill>
      <Grano f={f} />
    </AbsoluteFill>
  );
};

// texto estilo TikTok (blanco con contorno y sombra)
const TextoPOV: React.FC<{texto: string; f: number; desde?: number; tam?: number}> = ({texto, f, desde = 0, tam = 64}) => {
  const e = t01(f, desde, desde + 8);
  return (
    <div style={{display: 'inline-block', background: 'white', color: '#111', fontWeight: 900, fontSize: texto.length > 30 ? tam * 0.8 : tam, maxWidth: 900, padding: '10px 26px', borderRadius: 18, transform: `scale(${0.6 + e * 0.4}) rotate(${(1 - e) * -6}deg)`, opacity: e, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', lineHeight: 1.1, textAlign: 'center'}}>{texto}</div>
  );
};

// línea de tiempo de editor de video
const Timeline: React.FC<{f: number; ancho?: number; caos?: number}> = ({f, ancho = 900, caos = 0}) => (
  <div style={{...vidrio(CIAN), width: ancho, padding: 18, borderRadius: 26, position: 'relative'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', ...mono, fontSize: 20, color: '#ffffff88', marginBottom: 10}}><span>proyecto_reel_FINAL_v7.prproj</span><span>{`0${Math.floor(f / 30) % 10}:${String((f * 2) % 60).padStart(2, '0')}`}</span></div>
    {[CIAN, VIOLETA, NARANJA, ROSA].map((c, r) => (
      <div key={r} style={{position: 'relative', height: 38, marginBottom: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 8}}>
        {Array.from({length: 7}, (_, k) => {
          const x = random(`tx${r}${k}`) * 85 + (caos ? Math.sin(f / 3 + k + r) * caos * 4 : 0);
          return <div key={k} style={{position: 'absolute', left: `${x}%`, width: `${6 + random(`tw${r}${k}`) * 10}%`, top: 3, bottom: 3, borderRadius: 6, background: `linear-gradient(180deg, ${c}, ${c}99)`, border: '1px solid rgba(255,255,255,0.35)'}} />;
        })}
      </div>
    ))}
    <div style={{position: 'absolute', top: 40, bottom: 12, left: 18 + ((f * 7) % (ancho - 40)), width: 3, background: ROSA, boxShadow: `0 0 12px ${ROSA}`}} />
  </div>
);

const Fragmentos: React.FC<{f: number; desde: number; color: string; cx: number; cy: number}> = ({f, desde, color, cx, cy}) => {
  const t = f - desde;
  if (t < 0) return null;
  return (
    <>
      {Array.from({length: 30}, (_, k) => {
        const a = random(`fa${k}`) * Math.PI * 2;
        const v = 16 + random(`fv${k}`) * 38;
        const s = 30 + random(`fs${k}`) * 100;
        return <div key={k} style={{position: 'absolute', left: cx + Math.cos(a) * v * t - s / 2, top: cy + Math.sin(a) * v * t + 0.9 * t * t - s / 2, width: s, height: s * (0.5 + random(`fh${k}`)), clipPath: 'polygon(0 0, 100% 20%, 70% 100%, 10% 80%)', background: `linear-gradient(135deg, rgba(255,255,255,0.75), ${color}88 40%, rgba(255,255,255,0.1))`, transform: `rotate(${t * (random(`fr${k}`) * 30 - 15)}deg)`, opacity: Math.max(0, 1 - t / 30)}} />;
      })}
    </>
  );
};

// ---------- GOLPE con persona: creador de noche, el editor explota ----------
export const ProEscritorio: React.FC<Base & PersonaProps & {frase: string; resaltar?: string[]; estilo?: Estilo; hora?: string}> = ({frase, resaltar = [], estilo = 'vidrio', hora = '02:47', acento, duracion, ...p}) => {
  const f = useCurrentFrame();
  const imp = 10;
  const flash = Math.max(0, 1 - Math.abs(f - imp) / 4) * 0.5;
  const slam = t01(f, imp - 6, imp, Easing.in(Easing.cubic));
  const zoom = interpolate(f, [0, duracion], [1.12, 1]);
  return (
    <Fondo estilo={estilo} acento={acento} sacudon={f >= imp && f < imp + 12 ? (1 - (f - imp) / 12) * 40 : 0}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {/* monitor por detrás que ilumina */}
        <div style={{position: 'absolute', left: 540 - 380, top: 1240, width: 760, height: 60, borderRadius: '50%', background: `${CIAN}55`, filter: 'blur(40px)'}} />
        <div style={{position: 'absolute', left: 540 - 300, top: 560}}><Persona f={f} size={600} expresion={f < imp ? 'cansado' : 'sorpresa'} luz={acento} pantalla={CIAN} mirarX={0} id="esc" {...p} /></div>
        {/* hora */}
        <div style={{position: 'absolute', right: 70, top: 470, ...mono, fontSize: 44, color: ROSA, textShadow: `0 0 20px ${ROSA}`, opacity: f < imp + 20 ? 1 : 0.4}}>{hora} AM</div>
        {/* editor que explota */}
        {f < imp && <div style={{position: 'absolute', left: 90, top: 1000, transform: 'perspective(900px) rotateX(18deg)'}}><Timeline f={f} caos={1} /></div>}
        <Fragmentos f={f} desde={imp} color={CIAN} cx={540} cy={1100} />
        <div style={{position: 'absolute', left: 40, right: 40, top: 170, display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(slam, [0, 1], [2.4, 1])})`, opacity: slam, filter: `blur(${(1 - slam) * 12}px)`}}>
          <Cinetica texto={frase} f={f + 40} tam={frase.length > 50 ? 80 : 92} resaltar={resaltar} acento={acento} ancho={1000} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'white', opacity: flash, mixBlendMode: 'overlay'}} />
    </Fondo>
  );
};

// ---------- POV: la persona sufriendo el problema ----------
export const ProPOV: React.FC<Base & PersonaProps & {pov: string; contador?: string; hasta?: number; unidad?: string; estilo?: Estilo; expresion?: Expresion; objeto?: string; timeline?: boolean}> = ({pov, timeline = true, contador = 'HORAS EDITANDO', hasta = 4, unidad = 'h', estilo = 'vidrio', expresion = 'cansado', objeto = '☕', acento, duracion, ...p}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [8, duracion - 10], [0, hasta], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  return (
    <Fondo estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center'}}><TextoPOV texto={pov} f={f} /></div>
      <div style={{position: 'absolute', left: 540 - 270, top: 470}}><Persona f={f} size={540} expresion={expresion} luz={acento} pantalla={CIAN} mirarX={-0.3} id="pov" {...p} /></div>
      {/* objetos que se acumulan */}
      {Array.from({length: Math.min(6, Math.floor(v * 1.5) + 1)}, (_, k) => (
        <div key={k} style={{position: 'absolute', left: 90 + (k % 3) * 70, top: 1010 - Math.floor(k / 3) * 80, fontSize: 70, filter: 'drop-shadow(0 10px 14px #000)', transform: `rotate(${(k % 2 ? 8 : -6)}deg)`}}>{objeto}</div>
      ))}
      {/* contador */}
      <div style={{position: 'absolute', right: 70, top: 560, ...vidrio(ROSA), padding: '18px 28px', textAlign: 'center', transform: `rotate(3deg)`}}>
        <div style={{...mono, fontSize: 20, letterSpacing: 3, color: '#ffffff99'}}>{contador}</div>
        <div style={{fontWeight: 900, fontSize: 96, color: ROSA, textShadow: `0 0 30px ${ROSA}`, lineHeight: 1}}>{hasta >= 3 && unidad !== 'h' ? Math.round(v) : v.toFixed(1).replace('.', ',')}{unidad}</div>
      </div>
      {timeline && <div style={{position: 'absolute', left: 150, right: 150, top: 1020, transform: 'perspective(900px) rotateX(24deg) scale(0.8)'}}><Timeline f={f} ancho={780} caos={v / hasta} /></div>}
    </Fondo>
  );
};

// ---------- tres personas, tres situaciones ----------
const TIPOS = [
  {k: 'NO SABE QUE LO TIENE', c: CIAN, e: 'neutral' as Expresion},
  {k: 'SABE, PERO NO SABE CÓMO', c: VIOLETA, e: 'concentrado' as Expresion},
  {k: 'LO HACE A MANO', c: NARANJA, e: 'cansado' as Expresion},
];
const LOOKS: PersonaProps[] = [
  {piel: '#e0b394', pelo: '#6b3a1e', peinado: 'largo', ropa: '#3a2a5a'},
  {piel: '#8d5a3c', pelo: '#120b08', peinado: 'rulos', ropa: '#1f3a4a', anteojos: true},
  {piel: '#c98a64', pelo: '#2a1a12', peinado: 'corto', ropa: '#4a2a1a', barba: true},
];
export const ProTres: React.FC<Base & {lineas: string[]; estilo?: Estilo; looks?: PersonaProps[]}> = ({lineas, estilo = 'vidrio', looks = LOOKS, acento, duracion}) => {
  const f = useCurrentFrame();
  const paso = (duracion - 6) / 3;
  const activo = Math.min(2, Math.floor(Math.max(0, f - 4) / paso));
  return (
    <Fondo estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', fontWeight: 900, fontSize: 62, letterSpacing: -1}}>¿Cuál de los 3 sos vos?</div>
      {TIPOS.map((t, k) => {
        const e = t01(f, k * 4, k * 4 + 14);
        const on = k === activo;
        const x = 30 + k * 345;
        return (
          <div key={k} style={{position: 'absolute', left: x, top: 300, width: 330, opacity: e * (on ? 1 : 0.45), transform: `translateY(${(1 - e) * 200}px) scale(${on ? 1.06 : 0.94})`, transformOrigin: '50% 100%', filter: on ? 'none' : 'saturate(0.4)'}}>
            {/* foco de luz */}
            {on && <div style={{position: 'absolute', left: 15, top: -60, width: 300, height: 700, background: `linear-gradient(180deg, ${t.c}55, transparent 80%)`, clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', filter: 'blur(8px)'}} />}
            <div style={{position: 'relative', height: 440, overflow: 'hidden', borderRadius: 30}}>
              <div style={{position: 'absolute', left: 0, top: 20}}><Persona f={f} size={330} expresion={on && t.e === 'neutral' ? 'sorpresa' : t.e} luz={t.c} habla={false} desfase={k * 37} id={`t${k}`} {...looks[k]} /></div>
            </div>
            <div style={{...vidrio(t.c), marginTop: -20, padding: '16px 18px', borderRadius: 22, borderColor: on ? t.c : undefined, boxShadow: on ? `0 0 40px ${t.c}88` : undefined, minHeight: 200}}>
              <div style={{...mono, fontSize: 17, letterSpacing: 2, color: t.c}}>0{k + 1} · {t.k}</div>
              <div style={{fontSize: 30, fontWeight: 800, marginTop: 6, lineHeight: 1.15}}>{lineas[k]}</div>
            </div>
          </div>
        );
      })}
    </Fondo>
  );
};

// ---------- revelación con la persona reaccionando delante ----------
export const ProRevelaPersona: React.FC<Base & PersonaProps & {destaca?: number; resultados?: string[]; estilo?: Estilo}> = ({destaca, resultados, estilo = 'vidrio', acento, duracion, ...p}) => {
  const f = useCurrentFrame();
  const sube = t01(f, 6, 24);
  return (
    <AbsoluteFill>
      <ProRevelacion destaca={destaca} resultados={resultados} estilo={estilo} acento={acento} duracion={duracion} />
      <div style={{position: 'absolute', left: -30, top: 1440 + (1 - sube) * 400, opacity: sube, transform: 'rotate(4deg)'}}>
        <div style={{position: 'absolute', left: 60, top: 60, width: 300, height: 300, borderRadius: '50%', background: `${acento}55`, filter: 'blur(60px)'}} />
        <Persona f={f} size={420} expresion={f < 40 ? 'sorpresa' : 'feliz'} luz={acento} pantalla={acento} mirarX={0.8} inclina={-6} id="rev" {...p} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- cierre con la persona y el teléfono con el resultado ----------
export const ProCierrePersona: React.FC<Base & PersonaProps & {palabra: string; promesa?: string; estilo?: Estilo; pantallaTexto?: string; extra?: string}> = ({palabra, extra, promesa = 'te paso el flujo', estilo = 'vidrio', pantallaTexto = 'Listo para publicar', acento, duracion, ...p}) => {
  const f = useCurrentFrame();
  const meta = t01(f, 0, 12);
  const cta = t01(f, Math.round(duracion * 0.4), Math.round(duracion * 0.55));
  const pal = Array.from(palabra);
  const esc = Math.floor(t01(f, Math.round(duracion * 0.5), Math.round(duracion * 0.7)) * pal.length);
  return (
    <Fondo estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 60, right: 60, top: 140, display: 'flex', justifyContent: 'center'}}><Cinetica texto="Este video también lo hizo Claude." f={f} tam={74} resaltar={['Claude.']} acento={acento} /></div>
      <div style={{position: 'absolute', left: 540 - 300, top: 400}}><Persona f={f} size={600} expresion="feliz" luz={acento} pantalla={acento} mirarX={0.4} id="cie" {...p} /></div>
      {/* teléfono en la mano */}
      <div style={{position: 'absolute', left: 650, top: 760, width: 230, height: 440, transform: `rotate(-8deg) translateY(${(1 - meta) * 300}px)`, borderRadius: 38, background: 'linear-gradient(120deg, #9a9aa8, #2a2a33 35%, #c9c9d4 60%, #2a2a33)', padding: 8, boxShadow: `0 40px 80px #000, 0 0 50px ${acento}55`}}>
        <div style={{width: '100%', height: '100%', borderRadius: 31, background: `linear-gradient(170deg, ${acento}, #2a0e44 70%)`, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 45, top: 60, transform: 'scale(0.42)', transformOrigin: '0 0'}}><OrbeClaude f={f} size={300} /></div>
          <div style={{position: 'absolute', left: 14, right: 14, top: 250, fontWeight: 900, fontSize: 26, lineHeight: 1.05}}>{pantallaTexto}</div>
          <div style={{position: 'absolute', left: 14, right: 14, bottom: 16, height: 5, borderRadius: 3, background: '#ffffff44'}}><div style={{width: `${(f * 1.4) % 100}%`, height: 5, background: 'white', borderRadius: 3}} /></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 200, top: 1040, width: 90, height: 90, borderRadius: '50%', background: '#00000000'}} />
      {/* CTA */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 1470, opacity: cta, transform: `translateY(${(1 - cta) * 80}px)`}}>
        <div style={{...vidrio(acento), padding: '18px 30px', display: 'flex', alignItems: 'center', gap: 20}}>
          <div style={{...mono, fontSize: 26, color: '#ffffff99'}}>COMENTÁ</div>
          <div style={{fontWeight: 900, fontSize: 70, color: acento, textShadow: `0 0 30px ${acento}`, letterSpacing: 2}}>{pal.slice(0, esc).join('')}<span style={{opacity: f % 14 < 7 ? 1 : 0}}>|</span></div>
          <div style={{marginLeft: 'auto', fontSize: 26, fontWeight: 700, color: '#ffffffcc', maxWidth: 260, textAlign: 'right'}}>y {promesa}</div>
        </div>
        {extra && <div style={{marginTop: 14, textAlign: 'center', fontSize: 30, fontWeight: 800, color: '#ffd9c4', opacity: t01(f, Math.round(duracion * 0.65), Math.round(duracion * 0.75))}}>🎁 {extra}</div>}
      </div>
    </Fondo>
  );
};

// ---------- RESULTADOS: antes/después + la cuenta a la vista (casos de negocio) ----------
export const ProResultados: React.FC<Base & PersonaProps & {antes: [string, string][]; despues: [string, string][]; cuenta: string[]; total: string; estilo?: Estilo}> = ({antes, despues, cuenta, total, estilo = 'vidrio', acento, duracion, ...p}) => {
  const f = useCurrentFrame();
  const cambio = t01(f, Math.round(duracion * 0.18), Math.round(duracion * 0.3));
  const cta = t01(f, Math.round(duracion * 0.5), Math.round(duracion * 0.6));
  const totalE = t01(f, Math.round(duracion * 0.72), Math.round(duracion * 0.8), Easing.out(Easing.back(2)));
  return (
    <Fondo estilo={estilo} acento={acento}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', ...mono, fontSize: 28, letterSpacing: 6, color: acento}}>LO QUE CAMBIA</div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 190, display: 'flex', flexDirection: 'column', gap: 16}}>
        {antes.map(([k, a], i) => {
          const e = t01(f, 4 + i * 5, 14 + i * 5);
          const d = despues[i][1];
          return (
            <div key={i} style={{...vidrio(cambio > 0.5 ? '#5aff8a' : ROSA), padding: '16px 26px', display: 'flex', alignItems: 'center', gap: 20, opacity: e, transform: `translateX(${(1 - e) * -300}px)`, borderRadius: 24}}>
              <div style={{width: 230, ...mono, fontSize: 22, color: '#ffffffaa', letterSpacing: 1}}>{k.toUpperCase()}</div>
              <div style={{flex: 1, position: 'relative', height: 52}}>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 800, color: '#ff9db5', opacity: 1 - cambio, transform: `translateY(${-cambio * 30}px)`, textDecoration: 'line-through'}}>{a}</div>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', fontSize: 42, fontWeight: 900, color: '#7dffa8', opacity: cambio, transform: `translateY(${(1 - cambio) * 30}px)`, textShadow: '0 0 20px #5aff8a66'}}>✓ {d}</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* la cuenta */}
      <div style={{position: 'absolute', left: 120, right: 120, top: 660, opacity: cta, transform: `translateY(${(1 - cta) * 60}px)`}}>
        <div style={{...vidrio(acento), padding: '24px 30px'}}>
          <div style={{...mono, fontSize: 22, letterSpacing: 4, color: acento}}>LA CUENTA</div>
          {cuenta.map((c, i) => <div key={i} style={{fontSize: 42, fontWeight: 700, marginTop: 8, opacity: t01(f, Math.round(duracion * 0.55) + i * 8, Math.round(duracion * 0.6) + i * 8)}}>{c}</div>)}
          <div style={{height: 2, background: `linear-gradient(90deg, ${acento}, transparent)`, margin: '16px 0'}} />
          <div style={{fontWeight: 900, fontSize: 80, whiteSpace: 'nowrap', lineHeight: 1, transform: `scale(${0.6 + totalE * 0.4})`, transformOrigin: '0 50%', opacity: totalE, backgroundImage: 'linear-gradient(180deg, #fff, #7dffa8)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 24px #5aff8a88)'}}>{total}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 1080 - 400, top: 1430}}><Persona f={f} size={380} expresion={cambio > 0.5 ? 'feliz' : 'cansado'} luz={acento} id="res" {...p} /></div>
    </Fondo>
  );
};
