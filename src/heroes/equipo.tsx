import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, entre, pop} from '../lib/anim';
import {theme} from '../theme';
import {Robot} from '../fx/Robot';
import {Comerciante} from '../fx/Comerciante';
import {Explosion, Onda} from '../fx/Particulas';
import type {Base} from '../scenes/basicas';

// "¿Te parece caro pagar Claude?": cada herramienta del Kit es un empleado robot en su escritorio (estructura @ericgorriz_).

const mono: React.CSSProperties = {fontFamily: theme.fuenteMono};
const LINEA = '#1a1020';

export const EMPLEADOS = [
  {rol: 'ANALISTA', color: '#5B8CFF', icono: '📈', accesorio: 'lentes'},
  {rol: 'VENDEDOR', color: '#FFC857', icono: '🏷️', accesorio: 'corbata'},
  {rol: 'COMMUNITY', color: '#C86BFA', icono: '📱', accesorio: 'gorra'},
  {rol: 'CAMPAÑAS', color: '#2ED47A', icono: '📣', accesorio: 'megafono'},
  {rol: 'ADMINISTRATIVO', color: '#FF7A3D', icono: '🧾', accesorio: 'visera'},
];
// posiciones en la oficina (centro del escritorio) y escala por profundidad
const PUESTOS = [
  {x: 230, y: 560, s: 0.78},
  {x: 540, y: 540, s: 0.74},
  {x: 850, y: 560, s: 0.78},
  {x: 330, y: 870, s: 1},
  {x: 750, y: 870, s: 1},
];

// ---------- Escritorio dibujado ----------
const Escritorio: React.FC<{color: string; f: number; pantalla: string; vacio?: boolean}> = ({color, f, pantalla, vacio}) => (
  <svg viewBox="0 0 320 230" width={320} height={230} style={{overflow: 'visible', display: 'block'}}>
    <defs>
      <linearGradient id={`tabla${color}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#c58a52" />
        <stop offset="1" stopColor="#9a6534" />
      </linearGradient>
    </defs>
    {/* sombra */}
    <ellipse cx="160" cy="222" rx="150" ry="10" fill="#000" opacity={0.35} />
    {/* patas */}
    <rect x="28" y="120" width="18" height="100" fill="#6b4320" stroke={LINEA} strokeWidth={4} />
    <rect x="274" y="120" width="18" height="100" fill="#6b4320" stroke={LINEA} strokeWidth={4} />
    {/* cajonera */}
    <rect x="200" y="120" width="80" height="96" rx="6" fill="#8a5a2c" stroke={LINEA} strokeWidth={4} />
    {[0, 1, 2].map((k) => <g key={k}><rect x="208" y={128 + k * 30} width="64" height="24" rx="4" fill="#a8743f" stroke={LINEA} strokeWidth={3} /><rect x="232" y={137 + k * 30} width="16" height="5" rx="2" fill={LINEA} /></g>)}
    {/* tabla */}
    <path d="M 10 112 L 40 84 L 280 84 L 310 112 L 310 126 L 10 126 Z" fill={`url(#tabla${color})`} stroke={LINEA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 40 90 L 280 90" stroke="#e0a870" strokeWidth={3} opacity={0.6} />
    {!vacio && (
      <>
        {/* monitor */}
        <rect x="144" y="66" width="32" height="22" fill="#2a2d3a" stroke={LINEA} strokeWidth={4} />
        <rect x="80" y="-30" width="160" height="100" rx="10" fill="#15131b" stroke={LINEA} strokeWidth={5} />
        <rect x="90" y="-20" width="140" height="80" rx="4" fill={color} opacity={0.22} />
        <text x="160" y="28" textAnchor="middle" fontSize="38">{pantalla}</text>
        {[0, 1, 2].map((k) => <rect key={k} x={100} y={40 + k * 6} width={30 + ((f + k * 9) % 40) * 2} height={3} fill={color} opacity={0.8} />)}
        {/* teclado y taza */}
        <path d="M 110 100 L 210 100 L 216 110 L 104 110 Z" fill="#3a3e52" stroke={LINEA} strokeWidth={3} />
        <path d="M 248 80 L 248 104 Q 248 110 256 110 L 272 110 Q 280 110 280 104 L 280 80 Z" fill="white" stroke={LINEA} strokeWidth={3.5} />
        <path d="M 280 86 Q 292 92 280 100" stroke={LINEA} strokeWidth={3.5} fill="none" />
        {[0, 1].map((k) => {
          const t = ((f + k * 20) % 40) / 40;
          return <path key={k} d={`M ${258 + k * 10} ${74 - t * 30} q 5 -8 0 -14`} stroke="white" strokeWidth={3} fill="none" opacity={(1 - t) * 0.6} />;
        })}
        {/* planta */}
        <path d="M 30 84 L 34 104 L 58 104 L 62 84 Z" fill="#c0392b" stroke={LINEA} strokeWidth={3} />
        {[-30, -10, 10, 30].map((a, k) => <ellipse key={k} cx={46 + a * 0.4} cy={66} rx={7} ry={20} fill="#2f9a46" stroke={LINEA} strokeWidth={2.5} transform={`rotate(${a + Math.sin(f / 15 + k) * 4} 46 84)`} />)}
      </>
    )}
  </svg>
);

export const Accesorio: React.FC<{tipo: string; color: string}> = ({tipo, color}) => {
  if (tipo === 'lentes') return <svg width="90" height="30" viewBox="0 0 90 30" style={{position: 'absolute', left: 37, top: 52}}><circle cx="22" cy="15" r="13" fill="none" stroke={LINEA} strokeWidth={4} /><circle cx="68" cy="15" r="13" fill="none" stroke={LINEA} strokeWidth={4} /><line x1="35" y1="15" x2="55" y2="15" stroke={LINEA} strokeWidth={4} /></svg>;
  if (tipo === 'corbata') return <svg width="30" height="50" viewBox="0 0 30 50" style={{position: 'absolute', left: 65, top: 112}}><path d="M 8 0 L 22 0 L 18 8 L 26 40 L 15 50 L 4 40 L 12 8 Z" fill="#c0392b" stroke={LINEA} strokeWidth={3} /></svg>;
  if (tipo === 'gorra') return <svg width="110" height="50" viewBox="0 0 110 50" style={{position: 'absolute', left: 22, top: 2}}><path d="M 14 40 Q 14 4 55 4 Q 96 4 96 40 Z" fill={color} stroke={LINEA} strokeWidth={4} /><path d="M 70 38 L 108 42 L 96 48 L 60 46 Z" fill={color} stroke={LINEA} strokeWidth={4} /></svg>;
  if (tipo === 'visera') return <svg width="110" height="40" viewBox="0 0 110 40" style={{position: 'absolute', left: 22, top: 12}}><path d="M 12 28 L 98 28 L 108 38 L 2 38 Z" fill="#2ED47A" opacity={0.85} stroke={LINEA} strokeWidth={3} /><rect x="12" y="20" width="86" height="10" fill="#2ED47A" stroke={LINEA} strokeWidth={3} /></svg>;
  return null;
};

// Empleado robot sentado tras su escritorio.
const Puesto: React.FC<{i: number; f: number; parado?: number; vacio?: boolean; sueldo?: number}> = ({i, f, parado = 0, vacio, sueldo = 0}) => {
  const e = EMPLEADOS[i];
  const p = PUESTOS[i];
  const salto = parado * 90;
  return (
    <div style={{position: 'absolute', left: p.x - 160 * p.s, top: p.y - 200 * p.s, width: 320, transform: `scale(${p.s})`, transformOrigin: '0 0'}}>
      {!vacio && (
        <div style={{position: 'absolute', left: 84, top: -40 - salto, zIndex: 0}}>
          <div style={{position: 'relative'}}>
            <Robot size={150} color={e.color} pose={parado > 0.5 ? 'festeja' : 'trabaja'} emocion={parado > 0.5 ? 'feliz' : 'enfocado'} desfase={i * 17} propulsor={parado > 0.1} />
            <Accesorio tipo={e.accesorio} color={e.color} />
            {e.accesorio === 'megafono' && <div style={{position: 'absolute', left: 120, top: 70, fontSize: 46, transform: `rotate(${-20 + Math.sin(f / 4) * 8}deg)`}}>📣</div>}
          </div>
        </div>
      )}
      <div style={{position: 'relative', top: 70, zIndex: 1}}><Escritorio color={e.color} f={f + i * 13} pantalla={e.icono} vacio={vacio} /></div>
      {!vacio && (
        <div style={{position: 'absolute', left: 60, top: 300, width: 200, textAlign: 'center', ...mono, fontSize: 22, fontWeight: 900, color: '#140d08', background: e.color, border: `3px solid ${LINEA}`, borderRadius: 10, padding: '2px 0', zIndex: 2}}>{e.rol}</div>
      )}
      {sueldo > 0 && (
        <div style={{position: 'absolute', left: 70, top: -150 - salto, transform: `scale(${sueldo}) rotate(-6deg)`, background: '#f4efe2', color: '#1a1020', border: `4px solid ${LINEA}`, borderRadius: 14, padding: '6px 14px', fontWeight: 900, fontSize: 30, zIndex: 3, whiteSpace: 'nowrap'}}>💼 1 SUELDO</div>
      )}
    </div>
  );
};

// La oficina: pared con ventana, reloj y póster del Kit; piso en perspectiva.
const Oficina: React.FC<{f: number; children: React.ReactNode; zoom?: number; cx?: number; cy?: number}> = ({f, children, zoom = 1, cx = 540, cy = 700}) => (
  <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px`}}>
    {/* pared */}
    <div style={{position: 'absolute', left: 40, right: 40, top: 230, height: 360, borderRadius: '30px 30px 0 0', background: 'linear-gradient(180deg, #2b2238, #3a2a3a)', border: `5px solid ${LINEA}`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 60, top: 40, width: 280, height: 170, borderRadius: 10, background: 'linear-gradient(180deg, #ff9a5a, #FFC857)', border: `6px solid ${LINEA}`}}>
        {Array.from({length: 7}, (_, k) => <div key={k} style={{position: 'absolute', left: k * 40, bottom: 0, width: 32, height: 40 + random(`of${k}`) * 70, background: '#5a2a3a'}} />)}
        <div style={{position: 'absolute', left: 134, top: 0, bottom: 0, width: 6, background: LINEA}} />
      </div>
      <div style={{position: 'absolute', right: 70, top: 30, width: 110, height: 110, borderRadius: 55, background: '#f4efe2', border: `6px solid ${LINEA}`}}>
        <div style={{position: 'absolute', left: 51, top: 16, width: 5, height: 40, background: LINEA, transformOrigin: '50% 100%', transform: `rotate(${f * 6}deg)`}} />
        <div style={{position: 'absolute', left: 51, top: 28, width: 6, height: 28, background: '#c0392b', transformOrigin: '50% 100%', transform: `rotate(${f * 0.5}deg)`}} />
      </div>
      <div style={{position: 'absolute', left: 420, top: 40, width: 200, height: 150, borderRadius: 10, background: 'linear-gradient(150deg, #FF7A3D, #8a3410)', border: `5px solid ${LINEA}`, display: 'grid', placeItems: 'center', textAlign: 'center', transform: 'rotate(3deg)'}}>
        <div style={{fontWeight: 900, fontSize: 28, lineHeight: 1, color: 'white'}}>KIT<br />NEGOCIO<br />EN MARCHA</div>
      </div>
    </div>
    {/* piso */}
    <div style={{position: 'absolute', left: 40, right: 40, top: 585, height: 660, overflow: 'hidden', borderRadius: '0 0 30px 30px', border: `5px solid ${LINEA}`, borderTop: 'none', background: '#3a3048'}}>
      <div style={{position: 'absolute', left: -400, right: -400, top: 0, height: 1200, transform: 'perspective(500px) rotateX(55deg)', transformOrigin: '50% 0', backgroundImage: 'linear-gradient(90deg, #4a3c5a 2px, transparent 2px), linear-gradient(0deg, #4a3c5a 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
    </div>
    {children}
  </AbsoluteFill>
);

// ---------- 1. GOLPE: Claudio cae sobre un escritorio vacío con su etiqueta de precio ----------
export const CaeClaudio: React.FC<Base & {precio: string}> = ({precio, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cae = 10;
  const y = interpolate(f, [0, cae], [-700, 0], {...clamp, easing: (t) => t * t});
  const aplasta = f >= cae && f < cae + 6 ? 1 - Math.sin(((f - cae) / 6) * Math.PI) * 0.25 : 1;
  const tag = pop(f, fps, cae + 4, 120);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Oficina f={f}>
        <div style={{position: 'absolute', left: 380, top: 640}}><Escritorio color={acento} f={f} pantalla="" vacio /></div>
        <div style={{position: 'absolute', left: 430, top: 460 + y, transform: `scale(${1 / aplasta}, ${aplasta})`, transformOrigin: '50% 100%'}}><Robot size={220} pose={f > cae + 8 ? 'saluda' : 'flota'} emocion={f > cae + 8 ? 'feliz' : 'sorpresa'} /></div>
        {/* etiqueta de precio colgando */}
        <div style={{position: 'absolute', left: 660, top: 470, transform: `rotate(${Math.sin(f / 5) * 14 * (1 - entre(f, cae, cae + 40))}deg) scale(${tag})`, transformOrigin: '0 0'}}>
          <svg width="260" height="160" viewBox="0 0 260 160" style={{overflow: 'visible'}}>
            <line x1="0" y1="0" x2="40" y2="50" stroke={LINEA} strokeWidth={4} />
            <path d="M 30 60 L 70 30 L 250 30 L 250 130 L 70 130 Z" fill="#FFC857" stroke={LINEA} strokeWidth={6} strokeLinejoin="round" />
            <circle cx="62" cy="80" r={9} fill={LINEA} />
            <text x="160" y="94" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="44" fill="#140d08">{precio}</text>
          </svg>
        </div>
      </Oficina>
      <Explosion x={540} y={720} alFrame={cae} color="#c9b8a0" cantidad={40} radio={400} semilla="polvo" />
      <Onda x={540} y={720} alFrame={cae} color={acento} max={700} />
    </AbsoluteFill>
  );
};

// ---------- 2. GIRO: aplaude y aparece el equipo ----------
export const ArmaEquipo: React.FC<Base> = ({acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Oficina f={f}>
        {EMPLEADOS.map((_, i) => {
          const d = 8 + i * 5;
          const s = pop(f, fps, d, 200);
          return f >= d ? <div key={i} style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - s) * -600}px)`}}><Puesto i={i} f={f} /></div> : null;
        })}
      </Oficina>
      {EMPLEADOS.map((_, i) => <Onda key={i} x={PUESTOS[i].x} y={PUESTOS[i].y} alFrame={8 + i * 5} color={EMPLEADOS[i].color} max={300} />)}
      <div style={{position: 'absolute', left: 30, top: 250, transform: `rotate(-6deg) scale(${pop(f, fps, 2)})`}}>
        <Robot size={170} pose="brazos-abiertos" emocion="feliz" />
        {f % 8 < 4 && f < 16 && <div style={{position: 'absolute', left: 60, top: -20, fontSize: 50}}>👏</div>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3. RÁFAGA: zoom al puesto, el robot salta y muestra su resultado ----------
export const EmpleadoMuestra: React.FC<Base & {i: number; resultado: string; detalle: string}> = ({i, resultado, detalle, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = PUESTOS[i];
  const e = EMPLEADOS[i];
  const zoom = interpolate(f, [0, 10], [1, 1.3], {...clamp, easing: (t) => 1 - (1 - t) * (1 - t)});
  const parado = entre(f, 6, 14);
  const card = pop(f, fps, 12, 180);
  const sueldo = pop(f, fps, Math.round(duracion * 0.55), 220);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <Oficina f={f} zoom={zoom} cx={p.x} cy={p.y + 120}>
        {EMPLEADOS.map((_, k) => <Puesto key={k} i={k} f={f} parado={k === i ? parado : 0} sueldo={k === i ? sueldo : 0} />)}
      </Oficina>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${p.x}px ${p.y - 100}px, transparent 260px, #0a0a0fcc 520px)`}} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 930, transform: `scale(${card}) rotate(${(1 - card) * 12}deg)`, borderRadius: 28, background: '#15131b', border: `5px solid ${e.color}`, boxShadow: `0 0 50px ${e.color}66`, overflow: 'hidden'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', background: e.color, color: '#140d08', ...mono, fontWeight: 900, fontSize: 26, padding: '8px 20px'}}><span>KIT · {e.rol}</span><span>{e.icono}</span></div>
        <div style={{padding: '14px 22px'}}>
          <div style={{fontWeight: 900, fontSize: 46, lineHeight: 1.05}}>{resultado}</div>
          <div style={{fontSize: 30, color: theme.color.textoSuave, marginTop: 6}}>{detalle}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4. LO MÁS LOCO: el ticket de sueldos que no termina y el sello de Claude Pro ----------
export const TicketSueldos: React.FC<Base & {lineas: string[]; sello: string}> = ({lineas, sello, acento, duracion}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const largo = interpolate(f, [4, duracion * 0.5], [0, 1], clamp);
  const selloEn = Math.round(duracion * 0.55);
  const s = pop(f, fps, selloEn, 260);
  const playa = f > duracion * 0.75;
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      {/* impresora */}
      <div style={{position: 'absolute', left: 240, top: 240, width: 600, height: 90, borderRadius: 20, background: '#3a3e52', border: `6px solid ${LINEA}`}}>
        <div style={{position: 'absolute', left: 60, right: 60, bottom: 14, height: 14, borderRadius: 7, background: LINEA}} />
        <div style={{position: 'absolute', right: 24, top: 18, width: 20, height: 20, borderRadius: 10, background: f % 6 < 3 && largo < 1 ? '#2ED47A' : '#1b3326'}} />
      </div>
      <div style={{position: 'absolute', left: 300, top: 315, width: 480, height: 40 + largo * 820, overflow: 'hidden', background: '#f7f4ea', border: `5px solid ${LINEA}`, borderTop: 'none', boxShadow: '10px 10px 0 #00000055', transform: `rotate(${Math.sin(f / 9) * 1.2}deg)`, transformOrigin: '50% 0'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 26px', ...mono, color: '#1a1020'}}>
          {lineas.map((l, k) => <div key={k} style={{fontSize: 26, fontWeight: 700, padding: '6px 0', borderBottom: '2px dashed #c9c2b0'}}>{l}</div>)}
          <div style={{fontSize: 40, fontWeight: 900, padding: '12px 0', color: '#c0392b'}}>TOTAL: UNA FORTUNA</div>
        </div>
      </div>
      {f >= selloEn - 1 && (
        <div style={{position: 'absolute', left: 150, right: 150, top: 640, transform: `scale(${3 - s * 2}) rotate(-12deg)`, opacity: Math.min(1, s * 2), border: `10px solid ${theme.color.ok}`, color: theme.color.ok, background: '#0a0a0fee', borderRadius: 22, padding: '18px 10px', textAlign: 'center', fontWeight: 900, fontSize: 60, lineHeight: 1.05}}>{sello}</div>
      )}
      <Explosion x={540} y={760} alFrame={selloEn} color={theme.color.ok} cantidad={80} radio={800} semilla="ticket" />
      {playa && (
        <div style={{position: 'absolute', left: 60, top: 1000, display: 'flex', alignItems: 'flex-end', gap: 10, transform: `scale(${pop(f, fps, Math.round(duracion * 0.75), 200)})`}}>
          <div style={{fontSize: 90}}>🏖️</div>
          <div style={{fontWeight: 900, fontSize: 40, background: '#c0392b', color: 'white', border: `4px solid ${LINEA}`, borderRadius: 12, padding: '4px 14px', transform: 'rotate(-4deg)'}}>VACACIONES EN ENERO: ✕</div>
          <Robot size={130} pose="trabaja" emocion="enfocado" color="#5B8CFF" />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. HONESTIDAD: los robots le pasan la carpeta al dueño ----------
export const Carpeta: React.FC<Base & {texto: string}> = ({texto, acento, duracion}) => {
  const f = useCurrentFrame();
  const t = entre(f, 6, duracion * 0.6);
  return (
    <AbsoluteFill style={{fontFamily: theme.fuente, color: theme.color.texto}}>
      <div style={{position: 'absolute', left: 620, top: 420}}><Comerciante tipo="pro" pose={t >= 1 ? 'festeja' : 'quieto'} cara="feliz" size={440} /></div>
      {EMPLEADOS.map((e, k) => (
        <div key={k} style={{position: 'absolute', left: 40 + k * 95, top: 640 + (k % 2) * 40 + Math.sin(f / 6 + k) * 6}}><Robot size={120} color={e.color} pose="trabaja" emocion="feliz" desfase={k * 9} /></div>
      ))}
      {/* carpeta pasando de mano en mano */}
      <div style={{position: 'absolute', left: 80 + t * 560, top: 600 - Math.sin(t * Math.PI) * 180, transform: `rotate(${t * 360}deg)`}}>
        <svg width="120" height="96" viewBox="0 0 120 96"><path d="M 4 14 L 44 14 L 52 4 L 116 4 L 116 92 L 4 92 Z" fill="#FFC857" stroke={LINEA} strokeWidth={5} /><rect x="16" y="26" width="88" height="10" rx="4" fill="#f4efe2" /><text x="60" y="72" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="20" fill={LINEA}>EL PESADO</text></svg>
      </div>
      <div style={{position: 'absolute', top: 1080, left: 60, right: 60, textAlign: 'center', fontWeight: 900, fontSize: 60, WebkitTextStroke: `3px ${LINEA}`}}>{texto}</div>
    </AbsoluteFill>
  );
};
