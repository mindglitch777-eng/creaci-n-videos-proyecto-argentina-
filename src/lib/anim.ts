import {interpolate, spring, Easing} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Rebote corto y firme: el "pop" de las interfaces simuladas.
export const pop = (frame: number, fps: number, delay = 0, rigidez = 180) =>
  spring({frame: frame - delay, fps, config: {damping: 14, stiffness: rigidez, mass: 0.6}});

// Entrada suave sin rebote.
export const suave = (frame: number, fps: number, delay = 0) =>
  spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 18});

export const entre = (frame: number, desde: number, hasta: number, a = 0, b = 1, easing = Easing.out(Easing.cubic)) =>
  interpolate(frame, [desde, hasta], [a, b], {...clamp, easing});

// Reparte n elementos a lo largo de la escena para que entren uno tras otro.
export const escalonar = (i: number, n: number, duracion: number, margenIni = 8, margenFin = 20) => {
  const util = Math.max(1, duracion - margenIni - margenFin);
  return margenIni + (util / Math.max(1, n)) * i;
};
