import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {C, F, conTramos, FiltroMovimiento, Grano, PistaSfx, Subs, inOut, lerp, resorte, t01, temblor, type Palabra, type Sfx} from './base';

// MOTOR CINE "LISTA DE CÓDIGOS" (formato outlier 343x / 28.500x).
// Un solo mundo: una libreta con 10 renglones numerados. La cámara baja renglón por renglón;
// cada renglón se ABRE (morph) en una tarjeta donde se tipea el código y aparece literal lo que devuelve,
// y se vuelve a cerrar tildado. Al final los 10 renglones se meten en la caja del Kit.
// Sirve para cualquier JSON de content/videos con tramos gancho, c1..c10, kit y cierre (escena cod-gancho / cod-item).

type Timeline = {audio: string; tramos: {id: string; inicioMs: number; finMs: number}[]; palabras: Palabra[]};
type Item = {n: number; codigo: string; titulo: string; resultado: string[]};
export type CodProps = {vozId: string; titulo: string; palabra: string; items: Item[]; timeline: Timeline | null};

export const metadataCodigos: CalculateMetadataFunction<CodProps> = async ({props}) => {
  const res = await fetch(staticFile(`voz/${props.vozId}/timeline.json`));
  const timeline = conTramos((await res.json()) as Timeline);
  const fin = timeline.tramos[timeline.tramos.length - 1].finMs + 400;
  return {durationInFrames: Math.ceil((fin / 1000) * 30), props: {...props, timeline}};
};

// Arma las props del motor desde el JSON del video (el mismo guion que usa la voz).
export const propsDesdeGuion = (d: {id: string; palabraClave: string; tramos: {id: string; escena: Record<string, unknown>}[]}): CodProps => {
  const g = d.tramos.find((t) => t.id === 'gancho')!.escena as {titulo: string};
  const items = d.tramos.filter((t) => /^c\d+$/.test(t.id)).map((t) => {
    const e = t.escena as {n: number; codigo: string; titulo: string; resultado: string[]};
    return {n: e.n, codigo: e.codigo, titulo: e.titulo, resultado: e.resultado};
  });
  return {vozId: d.id, titulo: g.titulo, palabra: d.palabraClave, items, timeline: null};
};

const PASO = 150;
const ALTO = 124;
const ANCHO = 960;
const Y = (n: number) => (n - 1) * PASO;
const TARJ = {top: 250, h: 990};

const Renglon: React.FC<{it: Item; f: number; hecho: number; foco: boolean; atenuar: boolean}> = ({it, f, hecho, foco, atenuar}) => (
  <div style={{position: 'absolute', left: 0, top: Y(it.n), width: ANCHO, height: ALTO, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', boxSizing: 'border-box', borderRadius: 26, background: hecho > 0 ? C.superficie : 'transparent', border: hecho > 0 ? `1px solid ${foco ? 'rgba(255,122,61,0.55)' : C.borde}` : '2px dashed rgba(244,239,230,0.16)', opacity: atenuar ? 0.3 : 1}}>
    <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 104, width: 110, lineHeight: 1, marginTop: -6, color: it.n === 10 ? C.naranja : C.tinta}}>{it.n}</div>
    <div style={{fontFamily: "'JetBrains Mono', monospace", fontSize: 40, fontWeight: 700, color: hecho > 0 ? C.naranja : C.suave, flex: 1}}>{hecho > 0 ? it.codigo : '/ ? ? ?'}</div>
    {hecho > 0 && <div style={{fontFamily: F.pesada, fontSize: 40, color: C.verde, transform: `scale(${hecho})`}}>✓</div>}
    <div style={{position: 'absolute', left: 34, right: 34, bottom: -14, height: 1, background: C.borde}} />
    {f < 0 && null}
  </div>
);

// Dentro de la tarjeta (960 x 990): número enorme, barra de chat con el código tipeado y el resultado literal.
const Tarjeta: React.FC<{it: Item; f: number; fps: number; tipeo: number; envio: number; lineas: number[]}> = ({it, f, fps, tipeo, envio, lineas}) => {
  const letras = Math.max(0, Math.min(it.codigo.length, Math.floor((f - tipeo) / 1.6)));
  const enviado = f >= envio;
  const vuela = resorte(f, fps, envio, 220, 20);
  const titK = resorte(f, fps, envio + 4, 260, 20);
  return (
    <AbsoluteFill style={{padding: 50}}>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 26}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 250, lineHeight: 0.8, color: C.naranja}}>{it.n}</div>
        <div style={{fontFamily: F.ui, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: C.suave, paddingBottom: 18}}>DE 10</div>
      </div>
      {/* barra de chat: el código se escribe y "sube" como mensaje enviado */}
      <div style={{marginTop: 40, display: 'flex', alignItems: 'center', gap: 18, padding: '24px 30px', borderRadius: 999, background: C.superficie2, border: `2px solid ${f >= tipeo && !enviado ? C.naranja : C.borde}`}}>
        <div style={{fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 50, color: enviado ? C.suave : C.tinta, flex: 1}}>
          {enviado ? 'Escribile a Claude…' : it.codigo.slice(0, letras)}
          {!enviado && f >= tipeo && Math.floor(f / 5) % 2 ? '|' : ''}
        </div>
        <div style={{width: 70, height: 70, borderRadius: '50%', background: C.naranja, display: 'grid', placeItems: 'center', fontFamily: F.pesada, fontSize: 38, color: '#111', transform: `scale(${f >= envio - 2 && f < envio + 4 ? 0.85 : 1})`}}>↑</div>
      </div>
      {enviado && (
        <div style={{alignSelf: 'flex-end', marginTop: 30, marginLeft: 'auto', width: 'fit-content', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 44, color: '#111', background: C.naranja, padding: '14px 30px', borderRadius: 30, borderBottomRightRadius: 8, opacity: vuela, transform: `translateY(${(1 - vuela) * 120}px)`}}>{it.codigo}</div>
      )}
      {/* respuesta */}
      <div style={{marginTop: 34, padding: '34px 38px', borderRadius: 30, borderBottomLeftRadius: 8, background: C.superficie2, border: `1px solid ${C.borde}`, opacity: titK, transform: `translateY(${(1 - titK) * 40}px)`}}>
        <div style={{fontFamily: F.pesada, fontSize: 52, color: C.tinta, letterSpacing: -1, marginBottom: 18}}>{it.titulo}</div>
        {it.resultado.map((l, i) => {
          const k = resorte(f, fps, lineas[i], 300, 20);
          const ok = i === it.resultado.length - 1;
          return (
            <div key={i} style={{fontFamily: ok ? F.serif : F.ui, fontStyle: ok ? 'italic' : 'normal', fontWeight: ok ? 400 : 600, fontSize: ok ? 60 : 44, lineHeight: 1.3, color: ok ? C.verde : C.tinta, padding: '16px 0', borderTop: i ? `1px solid ${C.borde}` : 'none', opacity: k, transform: `translateX(${(1 - k) * 80}px)`, whiteSpace: 'pre-wrap'}}>{l}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const CodigosCine: React.FC<CodProps> = ({titulo, palabra, items, timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tl = timeline!;
  const fr = (ms: number) => (ms / 1000) * fps;
  const T = (id: string) => {
    const t = tl.tramos.find((x) => x.id === id)!;
    return {a: fr(t.inicioMs), b: fr(t.finMs)};
  };
  const limpio = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  const W = (texto: string, tramo: string, n = 0) => {
    const ps = tl.palabras.filter((p) => p.tramo === tramo && limpio(p.text) === limpio(texto));
    const p = ps[Math.min(n, ps.length - 1)];
    return p ? fr(p.startMs) : T(tramo).a;
  };
  // Palabra n-ésima de un tramo (para sincronizar sin conocer el texto).
  const WN = (tramo: string, n: number) => {
    const ps = tl.palabras.filter((p) => p.tramo === tramo);
    const p = ps[Math.max(0, Math.min(n, ps.length - 1))];
    return p ? fr(p.startMs) : T(tramo).a;
  };
  const nPal = (tramo: string) => tl.palabras.filter((p) => p.tramo === tramo).length;

  // Por ítem: cuándo abre, cuándo se tipea/envía el código y cuándo cae cada línea.
  const plan = items.map((it) => {
    const id = `c${it.n}`;
    const {a, b} = T(id);
    const barra = W('barra', id);
    const tipeo = barra;
    const envio = Math.min(b - 40, tipeo + it.codigo.length * 1.6 + 6);
    const resto = nPal(id);
    const desde = Math.max(envio + 8, WN(id, 4));
    const lineas = it.resultado.map((_, i) => lerp(desde, Math.max(desde + 10, b - 22), i / Math.max(1, it.resultado.length - 1)));
    return {it, id, a, b, tipeo, envio, lineas, abre: a + 10, cierra: b - 8, hecho: b - 2, resto};
  });

  // Cámara sobre la libreta
  type K = {f: number; y: number; s: number};
  const keys: K[] = useMemo(() => {
    const k: K[] = [{f: 0, y: 330, s: 0.72}, {f: T('gancho').b - 2, y: 330, s: 0.72}];
    plan.forEach((p) => {
      const y = 330 - Y(p.it.n) * 1;
      k.push({f: p.a, y: k[k.length - 1].y, s: k[k.length - 1].s}, {f: p.a + 12, y: Math.max(y, 330 - Y(10) + 0), s: 1});
    });
    const kit = T('kit').a;
    k.push({f: kit, y: k[k.length - 1].y, s: 1}, {f: kit + 16, y: 300, s: 0.62});
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);
  const cam = (x: number) => {
    const i = keys.findIndex((k) => k.f > x);
    if (i === -1) return keys[keys.length - 1];
    if (i === 0) return keys[0];
    const A = keys[i - 1], B = keys[i];
    const k = inOut(Math.min(1, Math.max(0, (x - A.f) / Math.max(1, B.f - A.f))));
    return {f: x, y: lerp(A.y, B.y, k), s: lerp(A.s, B.s, k)};
  };
  const c0 = cam(f), c1 = cam(f - 1);
  const vel = Math.abs(c0.y - c1.y);
  const sh = temblor(f, plan.map((p) => p.hecho), 14);
  const filaTop = (n: number) => c0.y + Y(n) * c0.s;
  const left = 540 - (ANCHO * c0.s) / 2;

  const actual = plan.find((p) => f >= p.a && f < p.b);
  let abierto = 0;
  if (actual) abierto = Math.max(0, resorte(f, fps, actual.abre, 170, 20) - t01(f, actual.cierra, actual.cierra + 8, inOut));

  // Gancho: "10" serif gigante + palabras que suben desde una máscara.
  const g = T('gancho');
  const palabrasTit = titulo.split(' ');
  const num = palabrasTit[0];
  const fila2 = palabrasTit[1];
  const resto = palabrasTit.slice(2).join(' ');
  const gW = [0, 1, 2].map((i) => WN('gancho', i));
  const sale = t01(f, g.b - 10, g.b + 4, inOut);
  const libreta = t01(f, g.b - 8, g.b + 10, inOut);

  // Kit: los renglones se encogen y caen dentro de la caja.
  const kitT = T('kit');
  const enKit = f >= kitT.a && f < kitT.b + 6;
  const caja = resorte(f, fps, kitT.a + 4, 200, 20);
  const meter = t01(f, W('vienen', 'kit') - 4, W('Kit', 'kit') + 6, inOut);
  const tapa = resorte(f, fps, W('Kit', 'kit') + 8, 400, 16);

  // Cierre
  const cie = T('cierre');
  const enCierre = f >= cie.a - 2;
  const tipeoC = W('Comentá', 'cierre') + 4;
  const letrasC = Math.max(0, Math.min(palabra.length, Math.floor((f - tipeoC) / 2.4)));
  const enviarC = W(palabra, 'cierre') + 10;
  const publicado = resorte(f, fps, enviarC + 2, 240, 18);
  const comu = W('sumo', 'cierre');
  const lugares = W('primeros', 'cierre');
  const desc = resorte(f, fps, W('descuento', 'cierre'), 420, 13);

  const sfx: Sfx[] = useMemo(() => {
    const L: Sfx[] = [];
    gW.forEach((w, i) => L.push({f: w - 1, s: i === 0 ? 'golpe' : 'pop', v: i === 0 ? 0.6 : 0.35}));
    L.push({f: g.b - 10, s: 'whoosh', v: 0.4});
    plan.forEach((p) => {
      L.push({f: p.a - 2, s: 'whoosh', v: 0.4}, {f: p.abre, s: 'pop', v: 0.3});
      for (let i = 0; i < p.it.codigo.length; i += 2) L.push({f: p.tipeo + i * 1.6, s: 'tecla', v: 0.25});
      L.push({f: p.envio, s: 'pop', v: 0.4});
      p.lineas.forEach((l, i) => L.push({f: l, s: i === p.lineas.length - 1 ? 'ding' : 'tic', v: i === p.lineas.length - 1 ? 0.3 : 0.3}));
      L.push({f: p.hecho, s: 'golpe', v: 0.35});
    });
    L.push({f: kitT.a - 2, s: 'whoosh', v: 0.45}, {f: kitT.a + 4, s: 'riser', v: 0.3}, {f: W('Kit', 'kit') + 8, s: 'golpe', v: 0.6}, {f: W('Kit', 'kit') + 8, s: 'sub', v: 0.5});
    L.push({f: cie.a - 2, s: 'whoosh', v: 0.45});
    for (let i = 0; i < palabra.length; i++) L.push({f: tipeoC + i * 2.4, s: 'tecla', v: 0.35});
    L.push({f: enviarC, s: 'pop', v: 0.45}, {f: comu, s: 'whoosh', v: 0.3}, {f: W('descuento', 'cierre'), s: 'golpe', v: 0.6});
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tl]);

  const rect = actual ? (() => {
    const rf = {top: filaTop(actual.it.n), left, w: ANCHO * c0.s, h: ALTO * c0.s};
    return {top: lerp(rf.top, TARJ.top, abierto), left: lerp(rf.left, 60, abierto), w: lerp(rf.w, ANCHO, abierto), h: lerp(rf.h, TARJ.h, abierto)};
  })() : null;

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 30%, #1a1612 0%, ${C.fondo} 70%)`, overflow: 'hidden'}}>
      <FiltroMovimiento id="mbc" y={Math.min(26, vel * 0.35)} />
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
        {/* encabezado */}
        <div style={{position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 50, color: C.tinta, opacity: libreta * (actual ? 0 : 1) * (enKit || enCierre ? 0 : 1)}}>
          <span style={{color: C.naranja}}>{num}</span> códigos · guardalo
        </div>

        {/* libreta */}
        <div style={{position: 'absolute', left, top: c0.y, width: ANCHO, transform: `scale(${c0.s})`, transformOrigin: '0 0', filter: vel > 1 ? 'url(#mbc)' : undefined, opacity: libreta * (enCierre ? 1 - t01(f, cie.a, cie.a + 10) : 1)}}>
          {plan.map((p, i) => {
            const hecho = resorte(f, fps, p.hecho, 400, 16);
            const foco = actual?.it.n === p.it.n;
            const top = filaTop(p.it.n);
            const atenuar = (!!actual && !foco) || top < 220;
            // en el Kit los renglones caen escalonados dentro de la caja
            const m = enKit ? t01(meter, i * 0.05, 0.5 + i * 0.05) : 0;
            const destinoY = (1150 - c0.y) / c0.s - Y(p.it.n);
            return (
              <div key={p.it.n} style={{transform: `translateY(${m * destinoY}px) scale(${1 - m * 0.6})`, transformOrigin: '50% 50%', opacity: (enKit ? 1 - t01(m, 0.8, 1) : 1) * (actual && !foco && top > TARJ.top - 40 ? 1 - abierto : 1)}}>
                <Renglon it={p.it} f={f} hecho={hecho} foco={foco} atenuar={atenuar && !enKit} />
              </div>
            );
          })}
        </div>

        {/* tarjeta que nace del renglón */}
        {actual && rect && abierto > 0.001 && (
          <div style={{position: 'absolute', top: rect.top, left: rect.left, width: rect.w, height: rect.h, borderRadius: 34, background: C.superficie, border: `1px solid ${C.borde}`, boxShadow: '0 40px 120px rgba(0,0,0,0.6)', overflow: 'hidden', zIndex: 10, opacity: t01(abierto, 0.02, 0.22, (x) => x)}}>
            <div style={{width: ANCHO, height: TARJ.h, transform: `scale(${rect.w / ANCHO})`, transformOrigin: '0 0', opacity: t01(abierto, 0.55, 0.95, (x) => x), position: 'relative'}}>
              <Tarjeta it={actual.it} f={f} fps={fps} tipeo={actual.tipeo} envio={actual.envio} lineas={actual.lineas} />
            </div>
          </div>
        )}

        {/* gancho tipográfico */}
        {f < g.b + 4 && (
          <AbsoluteFill style={{opacity: 1 - sale, transform: `translateY(${-sale * 160}px) scale(${1 + 0.05 * t01(f, 0, g.b, (x) => x)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 260}}>
            {[{t: num, size: 460, serif: true, w: gW[0]}, {t: fila2, size: 170, w: gW[1]}, {t: resto, size: 74, w: gW[2]}].map((x, i) => {
              const k = t01(f, x.w - 1, x.w + 8);
              return (
                <div key={i} style={{overflow: 'hidden', padding: '0 30px', marginTop: i === 1 ? -50 : 0, maxWidth: 1000, textAlign: 'center'}}>
                  <div style={{fontFamily: x.serif ? F.serif : F.pesada, fontStyle: x.serif ? 'italic' : 'normal', fontSize: x.size, lineHeight: 1.02, color: x.serif ? C.naranja : C.tinta, transform: `translateY(${(1 - k) * 120}%) rotate(${(1 - k) * 5}deg)`, letterSpacing: x.serif ? 0 : -2}}>{x.t}</div>
                </div>
              );
            })}
          </AbsoluteFill>
        )}

        {/* caja del Kit */}
        {enKit && (
          <div style={{position: 'absolute', left: 540 - 260, top: lerp(1950, 1010, caja), width: 520, zIndex: 12}}>
            <div style={{height: 80, background: '#d8602b', transform: `perspective(600px) rotateX(${lerp(-70, 55, tapa)}deg)`, transformOrigin: '50% 100%', borderRadius: '10px 10px 0 0'}} />
            <div style={{height: 230, background: C.naranja, borderRadius: '0 0 18px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#111', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
              <div style={{fontFamily: F.pesada, fontSize: 70, lineHeight: 1}}>KIT</div>
              <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 32, letterSpacing: 2}}>NEGOCIO EN MARCHA</div>
              <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, marginTop: 6, opacity: tapa}}>los {num} adentro</div>
            </div>
          </div>
        )}

        {/* cierre: comentar la palabra */}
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
                      <div style={{fontFamily: F.pesada, fontSize: 64, color: C.naranja, flex: 1}}>{palabra}</div>
                      <div style={{fontSize: 44, color: C.rojo}}>♥</div>
                    </div>
                  )}
                  <div style={{display: 'flex', alignItems: 'center', gap: 18, background: C.superficie, border: `2px solid ${f >= tipeoC ? C.naranja : C.borde}`, borderRadius: 999, padding: '22px 30px'}}>
                    <div style={{fontFamily: F.ui, fontSize: 40, fontWeight: 700, color: letrasC ? C.tinta : C.suave, flex: 1}}>{letrasC && f < enviarC ? palabra.slice(0, letrasC) : 'Agregá un comentario…'}</div>
                    <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 34, color: '#111', background: C.naranja, borderRadius: 999, padding: '12px 26px'}}>Publicar</div>
                  </div>
                </div>
              );
            })()}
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

      <Subs palabras={tl.palabras} ocultarHasta={(T('gancho').b / fps) * 1000} resaltar={['Claude', 'Kit', palabra, 'diez', 'barra']} top={1290} />
      <Grano />
      <PistaSfx lista={sfx} />
      <Audio src={staticFile(tl.audio.replace('mezcla.wav', 'voz.wav'))} />
    </AbsoluteFill>
  );
};
