import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Grano, PistaSfx, Subs, lerp, t01, temblor, type Sfx} from './base';
import {Abs, Comentario, Kit, Mundo, Sello, Tipo, Zona, buscador, camara, pop, type Llave, type TL} from './kit2';
import {Logo} from '../fx/Logo';

// Piezas comunes de la tanda "o" (ganchos outlier 18/12): esqueleto del video + cierre de comunidad.
export type Ctx = {t: number; f: number; fps: number; W: ReturnType<typeof buscador>; fin: number};

export const useCtx = (tl: TL): Ctx => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {t: f / fps, f, fps, W: buscador(tl), fin: tl.tramos[tl.tramos.length - 1].finMs / 1000};
};

export const Esqueleto: React.FC<{tl: TL; K: Llave[]; golpes: number[]; sfx: Sfx[]; resaltar: string[]; children: React.ReactNode; subsTop?: number}> = ({tl, K, golpes, sfx, resaltar, children, subsTop = 1420}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const cam = camara(t, K);
  const g = golpes.map((x) => Math.round(x * fps));
  const sh = temblor(f, g, 20);
  const todos: Sfx[] = [...sfx, ...K.slice(1).map((k) => ({f: k[0] * fps - 3, s: 'whoosh', v: 0.3})), ...g.map((x) => ({f: x, s: 'golpe', v: 0.5}))];
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mundo cam={cam} sh={sh}>{children}</Mundo>
      <Subs palabras={tl.palabras} resaltar={resaltar} top={subsTop} />
      <Grano />
      <PistaSfx lista={todos} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};

// Cierre: COMUNIDAD (grupo que se llena) → Kit (si se nombra) → COMENTÁ PALABRA tipeado.
export type CtaW = {comu: number; kit?: number; comenta: number; palabra: number; sumo: number};
export const ctaW = (W: Ctx['W'], palabra: string, conKit: boolean): CtaW => ({
  comu: W('comunidad', 'cta'), kit: conKit ? W('Kit', 'cta') : undefined, comenta: W('Comentá', 'cta'), palabra: W(palabra, 'cta'), sumo: W('sumo.', 'cta'),
});
export const ctaLlaves = (o: readonly [number, number], w: CtaW): Llave[] => [
  [w.comu - 0.15, o[0] + 540, o[1] + 820, 0.95],
  ...(w.kit ? ([[w.kit - 0.1, o[0] + 540, o[1] + 880, 1.02, 2]] as Llave[]) : []),
  [w.comenta - 0.05, o[0] + 540, o[1] + 1000, 1.15, -2],
  [w.sumo, o[0] + 540, o[1] + 900, 0.92],
];
export const ctaSfx = (w: CtaW, fps: number, palabra: string): Sfx[] => {
  const L: Sfx[] = [{f: (w.comu - 0.9) * fps, s: 'riser', v: 0.35}];
  for (let i = 0; i < 8; i++) L.push({f: (w.comu + 0.25 + i * 0.12) * fps, s: 'pop', v: 0.25});
  if (w.kit) L.push({f: w.kit * fps, s: 'golpe', v: 0.5});
  for (let i = 0; i < palabra.length; i++) L.push({f: (w.palabra + i * 0.08) * fps, s: 'tecla', v: 0.4});
  L.push({f: (w.palabra + 0.75) * fps, s: 'pop', v: 0.5}, {f: w.sumo * fps, s: 'ding', v: 0.45});
  return L;
};

const NOMBRES = ['Lu', 'Fede', 'Caro', 'Nico', 'Sofi', 'Juan', 'Meli', 'Tomi', 'Ana', 'Leo', 'Vale', 'Gus'];
export const Cta: React.FC<{c: Ctx; o: readonly [number, number]; w: CtaW; palabra: string}> = ({c, o, w, palabra}) => {
  const {t, f, fps} = c;
  const enviar = w.palabra + 0.75;
  const finGrupo = w.kit ?? w.comenta;
  return (
    <Zona x={o[0]} y={o[1]} t={t} desde={w.comu - 0.4} hasta={c.fin + 2}>
      {t < finGrupo + 0.05 && (
        <>
          <Abs x={540} y={330}><Tipo t={t} t0={w.comu} texto="COMUNIDAD" size={150} color={C.naranja} /></Abs>
          <Abs x={540} y={900} style={{transform: `translate(-50%,-50%) scale(${pop(t, w.comu - 0.05, 0.3)})`}}>
            <div style={{width: 860, borderRadius: 40, background: C.superficie, border: `1px solid ${C.borde}`, padding: 40, boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,0.55)'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 24, paddingBottom: 26, borderBottom: `1px solid ${C.borde}`}}>
                <div style={{width: 96, height: 96, borderRadius: 48, background: C.naranja, display: 'grid', placeItems: 'center'}}><Logo marca="claude" size={58} ficha={false} color="#fff" /></div>
                <div>
                  <div style={{fontFamily: F.pesada, fontSize: 46, color: C.tinta}}>Comunidad IA</div>
                  <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 30, color: C.suave}}>Claude en Acción · grupo</div>
                </div>
              </div>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 30}}>
                {NOMBRES.map((n, i) => {
                  const k = pop(t, w.comu + 0.25 + i * 0.1, 0.25);
                  return <div key={n} style={{transform: `scale(${k})`, padding: '14px 26px', borderRadius: 40, background: C.superficie2, fontFamily: F.ui, fontWeight: 700, fontSize: 32, color: C.tinta}}>+ {n}</div>;
                })}
              </div>
            </div>
          </Abs>
        </>
      )}
      {w.kit && t >= w.kit - 0.05 && t < w.comenta + 0.1 && <Abs x={540} y={lerp(-300, 880, t01(f, (w.kit - 0.05) * fps, w.kit * fps + 3))}><Kit t={t} t0={w.kit} w={780} /></Abs>}
      {t >= w.comenta - 0.1 && (
        <>
          <Abs x={540} y={720}><div style={{fontFamily: F.pesada, fontSize: 64, color: C.suave, opacity: t01(f, w.comenta * fps - 3, w.comenta * fps + 4)}}>COMENTÁ</div></Abs>
          <Abs x={540} y={880}><Tipo t={t} t0={w.palabra - 0.05} texto={palabra} size={palabra.length > 7 ? 150 : 180} color={C.naranja} /></Abs>
          <Abs x={540} y={1110}><Comentario t={t} t0={w.palabra} palabra={palabra} enviar={enviar} /></Abs>
          <Abs x={540} y={1290}><Sello t={t} t0={w.sumo} texto="TE SUMO" color={C.verde} size={80} giro={-5} /></Abs>
        </>
      )}
    </Zona>
  );
};

// Notificación de celular (Claude te escribe)
export const Notif: React.FC<{t: number; t0: number; titulo: string; texto: string; w?: number; marca?: string}> = ({t, t0, titulo, texto, w = 900, marca = 'claude'}) => {
  if (t < t0 - 0.05) return null;
  const k = t01(t * 30, t0 * 30, t0 * 30 + 8);
  return (
    <div style={{width: w, transform: `translateY(${(1 - k) * -80}px)`, opacity: k, display: 'flex', gap: 24, alignItems: 'center', padding: '26px 30px', borderRadius: 34, background: 'rgba(40,37,33,0.96)', border: `1px solid ${C.borde}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box'}}>
      <Logo marca={marca} size={86} />
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 32, color: C.tinta}}>{titulo}</div>
        <div style={{fontFamily: F.ui, fontWeight: 500, fontSize: 30, color: C.suave, lineHeight: 1.3}}>{texto}</div>
      </div>
    </div>
  );
};

// Texto que se tipea
export const Tipeo: React.FC<{t: number; t0: number; texto: string; vel?: number; style?: React.CSSProperties}> = ({t, t0, texto, vel = 0.045, style}) => {
  const n = Math.max(0, Math.min(texto.length, Math.floor((t - t0) / vel)));
  return <span style={style}>{texto.slice(0, n)}<span style={{opacity: t >= t0 && n < texto.length && Math.floor(t * 4) % 2 === 0 ? 1 : 0, color: C.naranja}}>|</span></span>;
};
