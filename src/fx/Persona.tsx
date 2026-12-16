import React from 'react';

// Persona con iluminación de cine: volumen por degradés, luz de contorno (rim) de color,
// brillo de pantalla en la cara, respiración, parpadeo y boca que habla. Medio cuerpo, viewBox 600x800.
export type Expresion = 'neutral' | 'cansado' | 'sorpresa' | 'feliz' | 'enojado' | 'concentrado';
export type Peinado = 'corto' | 'largo' | 'rulos' | 'rodete' | 'pelado';

export const Persona: React.FC<{
  f: number;
  size?: number;
  piel?: string;
  pelo?: string;
  peinado?: Peinado;
  ropa?: string;
  expresion?: Expresion;
  luz?: string; // rim light
  pantalla?: string | null; // color de la pantalla que le ilumina la cara
  mirarX?: number; // -1..1
  habla?: boolean;
  anteojos?: boolean;
  barba?: boolean;
  delantal?: string | null;
  inclina?: number;
  desfase?: number;
  id?: string;
}> = ({f: f0, size = 600, piel = '#c98a64', pelo = '#2a1a12', peinado = 'corto', ropa = '#2b2f45', expresion = 'neutral', luz = '#ff7a3d', pantalla = null, mirarX = 0, habla = false, anteojos = false, barba = false, delantal = null, inclina = 0, desfase = 0, id = 'p'}) => {
  const f = f0 + desfase;
  const resp = Math.sin(f / 22) * 0.012;
  const parp = (f % 110) < 4;
  const boca = habla ? Math.abs(Math.sin(f / 2.6)) * 0.8 + Math.abs(Math.sin(f / 4.1)) * 0.4 : 0;
  const mx = mirarX * 10;
  const tilt = inclina + Math.sin(f / 40) * 1.5;
  const oscuro = (c: string, k: number) => `color-mix(in srgb, ${c} ${100 - k}%, black)`;
  const claro = (c: string, k: number) => `color-mix(in srgb, ${c} ${100 - k}%, white)`;
  const ojoAlto = expresion === 'sorpresa' ? 22 : expresion === 'cansado' ? 9 : expresion === 'feliz' ? 12 : expresion === 'concentrado' ? 12 : 16;
  const ceja = expresion === 'sorpresa' ? -16 : expresion === 'enojado' ? 6 : expresion === 'cansado' ? 2 : 0;
  const cejaRot = expresion === 'enojado' ? 14 : expresion === 'cansado' ? -10 : 0;
  return (
    <svg width={size} height={(size * 800) / 600} viewBox="0 0 600 800" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`${id}piel`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor={claro(piel, 18)} />
          <stop offset="0.55" stopColor={piel} />
          <stop offset="1" stopColor={oscuro(piel, 45)} />
        </radialGradient>
        <linearGradient id={`${id}ropa`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={claro(ropa, 15)} />
          <stop offset="0.6" stopColor={ropa} />
          <stop offset="1" stopColor={oscuro(ropa, 55)} />
        </linearGradient>
        <linearGradient id={`${id}pelo`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={claro(pelo, 22)} />
          <stop offset="0.5" stopColor={pelo} />
          <stop offset="1" stopColor={oscuro(pelo, 50)} />
        </linearGradient>
        <filter id={`${id}rim`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id={`${id}suave`}><feGaussianBlur stdDeviation="3" /></filter>
        <radialGradient id={`${id}pant`} cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor={pantalla ?? 'transparent'} stopOpacity="0.28" />
          <stop offset="1" stopColor={pantalla ?? 'transparent'} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}cara`}><ellipse cx={300} cy={290} rx={118} ry={148} /></clipPath>
      </defs>
      <g transform={`translate(0 ${-resp * 400}) scale(1 ${1 + resp}) `} style={{transformOrigin: '300px 800px'}}>
        {/* torso */}
        <path d="M60 800 C 70 650 140 575 230 560 L 370 560 C 460 575 530 650 540 800 Z" fill={`url(#${id}ropa)`} />
        <path d="M60 800 C 70 650 140 575 230 560" stroke={luz} strokeWidth={10} fill="none" filter={`url(#${id}rim)`} opacity={0.9} />
        {delantal && <path d="M190 800 L 205 610 Q 300 640 395 610 L 410 800 Z" fill={delantal} opacity={0.95} />}
        {delantal && <path d="M205 610 L 230 565 M395 610 L 370 565" stroke={oscuro(delantal, 30)} strokeWidth={8} />}
        {/* capucha / cuello */}
        {!delantal && <path d="M215 565 Q 300 640 385 565 Q 380 600 300 620 Q 220 600 215 565Z" fill={oscuro(ropa, 30)} />}
        {!delantal && <path d="M265 610 L 258 700 M335 610 L 342 700" stroke={claro(ropa, 40)} strokeWidth={5} strokeLinecap="round" />}
        {/* cuello */}
        <path d="M255 470 L 255 570 Q 300 600 345 570 L 345 470 Z" fill={oscuro(piel, 25)} />
        <path d="M255 545 Q 300 575 345 545 L 345 570 Q 300 600 255 570Z" fill={oscuro(piel, 45)} opacity={0.6} />
      </g>
      <g transform={`rotate(${tilt} 300 470) translate(0 ${45 - resp * 300})`}>
        {/* pelo de atrás */}
        {peinado === 'largo' && <path d="M172 250 Q 150 470 205 575 L 262 560 Q 232 430 236 300 Z M428 250 Q 450 470 395 575 L 338 560 Q 368 430 364 300 Z" fill={`url(#${id}pelo)`} />}
        {peinado === 'rulos' && Array.from({length: 16}, (_, k) => <circle key={k} cx={300 + Math.cos((k / 16) * Math.PI * 2) * 140} cy={250 + Math.sin((k / 16) * Math.PI * 2) * 150 - 20} r={52} fill={`url(#${id}pelo)`} />)}
        {/* orejas */}
        <ellipse cx={183} cy={300} rx={22} ry={34} fill={oscuro(piel, 15)} />
        <ellipse cx={417} cy={300} rx={22} ry={34} fill={oscuro(piel, 25)} />
        {/* cabeza */}
        <ellipse cx={300} cy={290} rx={118} ry={148} fill={`url(#${id}piel)`} />
        <g clipPath={`url(#${id}cara)`}>
          {/* sombra lateral y mandíbula */}
          <ellipse cx={390} cy={320} rx={70} ry={170} fill={oscuro(piel, 60)} opacity={0.35} filter={`url(#${id}suave)`} />
          <ellipse cx={300} cy={455} rx={120} ry={30} fill={oscuro(piel, 60)} opacity={0.3} filter={`url(#${id}suave)`} />
          {pantalla && <rect x={150} y={140} width={300} height={320} fill={`url(#${id}pant)`} />}
          {barba && <path d="M182 330 Q 200 450 300 445 Q 400 450 418 330 Q 400 420 300 420 Q 200 420 182 330Z" fill={pelo} opacity={0.85} />}
          {/* rim de la cara */}
          <ellipse cx={300} cy={290} rx={118} ry={148} fill="none" stroke={luz} strokeWidth={14} filter={`url(#${id}rim)`} opacity={0.8} transform="translate(-10 0)" />
        </g>
        {/* cejas */}
        <g transform={`translate(0 ${ceja})`}>
          <rect x={222} y={238} width={52} height={11} rx={5} fill={oscuro(pelo, 10)} transform={`rotate(${cejaRot} 248 243)`} />
          <rect x={326} y={238} width={52} height={11} rx={5} fill={oscuro(pelo, 10)} transform={`rotate(${-cejaRot} 352 243)`} />
        </g>
        {/* ojos */}
        {[248, 352].map((x, k) => (
          <g key={k}>
            <ellipse cx={x} cy={285} rx={22} ry={parp ? 1.5 : ojoAlto} fill="#f6f1ec" />
            {!parp && <circle cx={x + mx} cy={287} r={Math.min(12, ojoAlto - 2)} fill="#2a1a10" />}
            {!parp && <circle cx={x + mx} cy={287} r={Math.min(6, ojoAlto - 6)} fill="#000" />}
            {!parp && <circle cx={x + mx + 4} cy={282} r={3.5} fill="white" />}
            {pantalla && !parp && <rect x={x + mx - 5} y={286} width={6} height={4} fill={pantalla} opacity={0.9} />}
            {expresion === 'cansado' && <path d={`M${x - 22} ${285 - ojoAlto + 4} Q ${x} ${285 - ojoAlto - 2} ${x + 22} ${285 - ojoAlto + 4} L ${x + 22} ${280 - ojoAlto - 6} L ${x - 22} ${280 - ojoAlto - 6}Z`} fill={oscuro(piel, 10)} />}
            {expresion === 'cansado' && <path d={`M${x - 18} 306 Q ${x} 314 ${x + 18} 306`} stroke={oscuro(piel, 45)} strokeWidth={3} fill="none" opacity={0.7} />}
          </g>
        ))}
        {anteojos && (
          <g fill="none" stroke="#111" strokeWidth={7}>
            <rect x={212} y={258} width={74} height={58} rx={16} />
            <rect x={314} y={258} width={74} height={58} rx={16} />
            <path d="M286 282 Q 300 274 314 282" />
            <rect x={218} y={264} width={30} height={10} rx={5} fill="white" stroke="none" opacity={0.25} />
          </g>
        )}
        {/* nariz */}
        <path d="M300 300 Q 292 345 286 352 Q 300 362 314 352" stroke={oscuro(piel, 40)} strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={306} cy={330} rx={6} ry={16} fill="white" opacity={0.18} />
        {/* boca */}
        {expresion === 'feliz' && !habla ? (
          <path d="M255 392 Q 300 440 345 392 Q 300 415 255 392Z" fill="#5a1d1d" stroke="#5a1d1d" strokeWidth={4} strokeLinejoin="round" />
        ) : expresion === 'sorpresa' && !habla ? (
          <ellipse cx={300} cy={405} rx={20} ry={26} fill="#3a1010" />
        ) : (
          <g>
            <ellipse cx={300} cy={400} rx={expresion === 'enojado' ? 26 : 30} ry={2 + boca * 16} fill="#3a1010" />
            {boca > 0.3 && <rect x={284} y={398 - boca * 14} width={32} height={6} rx={3} fill="#f3ece6" />}
            <path d={expresion === 'cansado' || expresion === 'enojado' ? 'M266 404 Q 300 392 334 404' : 'M266 398 Q 300 408 334 398'} stroke={oscuro(piel, 50)} strokeWidth={4} fill="none" strokeLinecap="round" opacity={boca > 0.2 ? 0 : 1} />
          </g>
        )}
        {/* mejillas */}
        {expresion === 'feliz' && [230, 370].map((x) => <ellipse key={x} cx={x} cy={355} rx={22} ry={12} fill="#ff6a6a" opacity={0.25} />)}
        {/* pelo de arriba */}
        {peinado === 'corto' && <path d="M178 280 Q 170 150 300 135 Q 435 140 425 285 Q 410 200 330 190 Q 250 220 190 200 Q 182 240 178 280Z" fill={`url(#${id}pelo)`} />}
        {peinado === 'largo' && <path d="M175 300 Q 160 140 300 132 Q 445 140 428 300 Q 420 200 360 175 Q 300 230 205 200 Q 185 240 175 300Z" fill={`url(#${id}pelo)`} />}
        {peinado === 'rodete' && (
          <>
            <circle cx={300} cy={130} r={58} fill={`url(#${id}pelo)`} />
            <path d="M180 270 Q 170 160 300 150 Q 430 160 420 270 Q 400 200 300 195 Q 200 200 180 270Z" fill={`url(#${id}pelo)`} />
          </>
        )}
        {peinado === 'rulos' && <path d="M180 260 Q 200 160 300 150 Q 400 160 420 260 Q 380 200 300 205 Q 220 200 180 260Z" fill={`url(#${id}pelo)`} />}
        {peinado === 'pelado' && <ellipse cx={330} cy={190} rx={50} ry={22} fill="white" opacity={0.15} />}
        {peinado !== 'pelado' && <path d="M215 175 Q 300 140 385 170" stroke={claro(pelo, 55)} strokeWidth={6} fill="none" opacity={0.5} filter={`url(#${id}suave)`} />}
        {/* rim del pelo */}
        {peinado !== 'pelado' && <path d="M178 280 Q 170 150 300 135" stroke={luz} strokeWidth={8} fill="none" filter={`url(#${id}rim)`} opacity={0.9} />}
      </g>
    </svg>
  );
};
