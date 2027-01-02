import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {PistaSfx, type Sfx} from '../cine/base';
import type {TL} from '../cine/kit2';
import {Subs, type Ono, type Titulo} from './capa';

// Serie Instagram (i01–i10), a 60 cuadros por segundo. Títulos, golpes, onomatopeyas y sonidos salen del archivo de escenas
// (estilos/historieta/iNN.js), que render.cjs deja en public/historieta/iNN.json.
loadFont({family: 'Bangers', url: staticFile('fuentes/Bangers.woff2'), weight: '400'});
// letra del título según el estilo del plano (serie J, j02): familia, ancho medio de una letra (para que entre) y borde
const LETRAS: Record<string, {fam: string; ancho: number; borde: number}> = {pixel: {fam: 'Press Start 2P', ancho: 1, borde: 26}, maquina: {fam: 'Special Elite', ancho: 0.62, borde: 26}, marcador: {fam: 'Permanent Marker', ancho: 0.68, borde: 24}, neon: {fam: 'Tilt Neon', ancho: 0.66, borde: 0}, mono: {fam: 'JetBrains Mono', ancho: 0.6, borde: 24}};
([['Press Start 2P', 'press-start-2p-latin-400-normal'], ['Special Elite', 'special-elite-latin-400-normal'], ['Permanent Marker', 'permanent-marker-latin-400-normal'], ['Tilt Neon', 'tilt-neon-latin-400-normal'], ['JetBrains Mono', 'JetBrainsMono']] as const).forEach(([family, a]) => loadFont({family, url: staticFile(`fuentes/${a}.woff2`)}));
type Meta = {cortes: number[]; fin: number; clave: string[]; golpes: number[]; limpio?: boolean; latigos?: number[]; titulos: Titulo[]; onos: Ono[]; sfx: {t: number; s: string; v?: number}[]};
export type PropsI = {v: string; id: string; cine: boolean; timeline: TL | null; meta: Meta | null};
export const metaI: CalculateMetadataFunction<PropsI> = async ({props}) => {
  const [timeline, meta] = await Promise.all([fetch(staticFile(`voz/${props.id}/timeline.json`)).then((r) => r.json()), fetch(staticFile(`historieta/${props.v}.json`)).then((r) => r.json())]);
  return {durationInFrames: Math.round(meta.fin * 60), props: {...props, timeline, meta}};
};
const TINTA = '#120d1a', cl = (x: number) => Math.min(1, Math.max(0, x)), borde = (w: number): React.CSSProperties => ({paintOrder: 'stroke', WebkitTextStroke: `${w}px ${TINTA}`});
const auto = (x: string) => Math.min(165, Math.floor(1350 / x.length)); // Archivo Black: entra en 1000 px
const COLORES = ['#F2672A', '#38B6C9', '#FFC83D', '#7C5CE0', '#FF5A3C'];
const RUIDO = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="300" height="300" filter="url(#n)"/></svg>')}")`;
// el título entra estampado: gigante → tamaño real, y tiembla al clavarse
const estampa = (t: number, a: number) => { const k = cl((t - a) / 0.13), u = t - a - 0.13; return {k, s: k <= 0 ? 0 : 1 + 1.5 * (1 - k) ** 2 - (u > 0 ? 0.07 * Math.exp(-u * 16) * Math.cos(u * 50) : 0), x: u > 0 ? Math.sin(u * 95) * 13 * Math.exp(-u * 13) : 0}; };

export const SerieI: React.FC<PropsI> = ({v, cine, timeline: tl, meta}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps; if (!tl || !meta) return null;
  const {cortes, titulos, onos, golpes, sfx, clave, limpio} = meta;
  const barridos = limpio ? meta.latigos ?? [] : cortes.slice(1); // serie J: corte seco, la cámara ya se mueve sola
  // latigazo de cámara en cada corte: sale barrida y entra barrida, con desenfoque en la dirección del movimiento
  let dx = 0, dy = 0; barridos.forEach((c, i) => { const u = t - c; if (u < -0.1 || u > 0.16) return; const m = u < 0 ? ((u + 0.1) / 0.1) ** 2 : -((1 - u / 0.16) ** 3), d = i % 3; if (d === 2) dy = m; else dx = d ? -m : m; });
  const mov = Math.max(Math.abs(dx), Math.abs(dy)), bx = Math.abs(dx) * 95, by = Math.abs(dy) * 95;
  const flash = Math.max(0, ...golpes.map((g) => (t >= g ? (cine ? 0.3 : 0.42) * Math.exp(-(t - g) * 26) : 0)), (limpio ? 0 : 0.75) * Math.exp(-t * 14));
  const L: Sfx[] = [{f: 0, s: 'flash', v: 0.6}, {f: 0, s: 'sub', v: 0.9}, ...cortes.slice(1).map((c) => ({f: (c - 0.13) * fps, s: 'whoosh', v: limpio ? 0.3 : 0.45})), ...golpes.map((g) => ({f: g * fps, s: 'sub', v: 0.45})), ...sfx.map((x) => ({f: x.t * fps, s: x.s, v: x.v ?? 0.5}))];
  return (
    <AbsoluteFill style={{background: cine ? '#07060B' : TINTA, overflow: 'hidden'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}><filter id="mb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${bx} ${by}`} edgeMode="duplicate" /></filter></svg>
      <OffthreadVideo src={staticFile(`historieta/${v}.mp4`)} muted style={{width: 1080, height: 1920, transform: mov ? `translate(${dx * 210}px,${dy * 300}px) scale(${1 + mov * 0.42})` : undefined, filter: mov > 0.02 ? 'url(#mb)' : undefined}} />
      {cine && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(4,3,8,.6) 100%)'}} />}
      {cine && <AbsoluteFill style={{backgroundImage: RUIDO, backgroundPosition: `${(Math.floor(f / 2) * 97) % 300}px ${(Math.floor(f / 2) * 61) % 300}px`, opacity: 0.07, mixBlendMode: 'overlay'}} />}
      {!cine && !limpio && cortes.slice(1).map((c, i) => { const u = (t - c) / 0.15; if (i % 3 !== 0 || u < -1 || u > 1) return null; return <div key={c} style={{position: 'absolute', left: -340, width: 1760, top: -200, height: 2320, transform: `translateX(${-u * 1900}px) skewX(-14deg)`, background: COLORES[i % 5], borderLeft: `34px solid ${TINTA}`, borderRight: `34px solid ${TINTA}`, boxSizing: 'border-box'}} />; })}
      <AbsoluteFill style={{background: cine ? '#FFD9B0' : '#fff', opacity: flash}} />
      {onos.map((o) => { const u = t - o.t; if (u < 0 || u > 0.7) return null; const e = estampa(t, o.t - 0.03), an = (o.size ?? 190) * o.txt.length * (cine ? 0.37 : 0.27) + 45, ox = Math.min(1080 - an, Math.max(an, o.x)); return <div key={`${o.t}${o.txt}`} style={{position: 'absolute', left: ox + e.x, top: o.y, transform: `translate(-50%,-50%) rotate(${o.giro ?? -12}deg) scale(${e.s * (1 + u * 0.14) * (u > 0.58 ? Math.max(0, 1 - (u - 0.58) / 0.12) : 1)})`, fontFamily: cine ? 'Archivo Black' : 'Bangers', fontSize: o.size ?? 190, lineHeight: 1, whiteSpace: 'nowrap', color: o.color ?? (cine ? '#FF7A3D' : '#FFE14A'), ...(cine ? {textShadow: '0 12px 40px rgba(0,0,0,.8)'} : borde(30))}}>{o.txt}</div>; })}
      {titulos.map((q) => { if (t < q.t0 || t >= q.t1) return null; const a = q.t0 === 0 ? {k: 1, s: 1 + 0.1 * Math.exp(-t * 14), x: 0} : estampa(t, q.t0), b = q.b0 ? estampa(t, q.b0) : a, sal = cl((q.t1 - t) / 0.08), le = q.f ? LETRAS[q.f] : null;
        const mide = (x: string, z: number) => (le ? Math.min(z, 980 / (le.ancho * x.length)) : cine ? Math.min(z, auto(x)) : z);
        const fila = (e: typeof a, txt: string, size: number, color: string) => <div style={{fontSize: size, color, transform: `translateX(${e.x}px) scale(${e.s})`, opacity: e.k > 0 ? Math.min(1, e.k * 1.6) : 0}}>{txt}</div>;
        return <div key={q.t0} style={{position: 'absolute', left: 0, right: 0, top: q.y ?? (cine ? 150 : 110), textAlign: 'center', whiteSpace: 'nowrap', fontFamily: le ? `'${le.fam}'` : cine ? 'Archivo Black' : 'Bangers', lineHeight: cine ? 1.08 : 0.98, letterSpacing: cine ? -3 : 0, transform: `translateY(${(1 - sal) * -420}px) rotate(${q.giro ?? (cine ? 0 : -4)}deg) scale(${1 + (t - q.t0) * 0.008})`, ...(cine ? {textShadow: '0 8px 34px rgba(0,0,0,.75)'} : q.f === 'neon' ? {textShadow: '0 0 12px #FF4FD8, 0 0 40px #FF4FD8, 0 0 90px #FF2FC0'} : borde(le ? le.borde : 28))}}>
          {fila(a, q.a, mide(q.a, q.sa ?? 165), cine ? '#FFF4E6' : '#fff')}{q.b && fila(b, q.b, mide(q.b, q.sb ?? 165), q.color ?? (cine ? '#FF7A3D' : '#FFC83D'))}
        </div>; })}
      <Subs palabras={tl.palabras} clave={clave} t={t} />
      <PistaSfx lista={L} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};
export const SERIE_I = [['i01', 'chatgpt-para-todo'], ['i02', 'wifi'], ['i03', 'te-miente'], ['i04', 'conectores'], ['i05', 'mato-a-excel'], ['i06', 'foto-familia'], ['i07', 'instagram-sabe'], ['i08', 'letra-chica'], ['i09', 'cinco-empleados'], ['i10', 'arrancaste-mal'], ['i11', 'nunca-le-confies'], ['i12', 'perfil-que-no-vende'], ['i13', 'se-nota-que-es-ia'], ['i14', 'donde-estas'], ['i15', 'llamadas-spam'], ['i16', 'foto-al-libro'], ['i17', 'voz-sin-nadie'], ['i18', 'armate-el-finde'], ['i19', 'descuento-trucho'], ['i20', 'se-te-acaba-claude'], ['i21', 'pdf-tragon'], ['i40', 'cuatro-millones'], ['j01', 'claude-gigante'], ['j02', 'tu-cara'], ['j03', 'tu-pin-no-sirve'], ['j04', 'te-rechazo-un-robot'], ['j05', 'perdon-arquitectos'], ['j06', 'fotos-que-no-subiste'], ['j07', 'control-de-mi-cuerpo']].map(([v, n]) => ({v, id: `${v}-${n}`, cine: ['i02', 'i06', 'i07', 'i08', 'i09', 'i13', 'i15', 'i17', 'i19', 'i21', 'i40'].includes(v)}));
