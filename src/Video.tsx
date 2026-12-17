import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import type {Caption} from '@remotion/captions';
import {videoSchema, type Timeline, type VideoData} from './schema';
import {theme} from './theme';
import {Fondo} from './components/Fondo';
import {Subtitulos, captionsAproximadas} from './components/Subtitulos';
import {Shell} from './scenes/Shell';
import {RenderEscena} from './scenes/registry';
import {BarraProgreso} from './components/BarraProgreso';
import {FondoFuturo} from './fx/FondoFuturo';
import {HUD} from './fx/HUD';
import {Destello} from './fx/Destello';

export type VideoProps = {data: VideoData; timeline?: Timeline | null};

const COLA_MS = 600; // aire al final

// Tiempos de cada tramo: los de la voz generada si existe, si no los "segundos" estimados del guion.
export const tiemposTramos = (data: VideoData, timeline?: Timeline | null) => {
  let cursor = 0;
  return data.tramos.map((t) => {
    const real = timeline?.tramos.find((x) => x.id === t.id);
    const inicioMs = real ? real.inicioMs : cursor;
    const finMs = real ? real.finMs : cursor + t.segundos * 1000;
    cursor = finMs;
    return {...t, inicioMs, finMs};
  });
};

export const calcularMetadata: CalculateMetadataFunction<VideoProps> = async ({props}) => {
  const data = videoSchema.parse(props.data);
  let timeline: Timeline | null = null;
  try {
    const res = await fetch(staticFile(`voz/${data.id}/timeline.json`));
    if (res.ok) timeline = (await res.json()) as Timeline;
  } catch {
    timeline = null;
  }
  const tramos = tiemposTramos(data, timeline);
  const finMs = tramos[tramos.length - 1].finMs + COLA_MS;
  return {durationInFrames: Math.ceil((finMs / 1000) * theme.fps), props: {data, timeline}};
};

export const Video: React.FC<VideoProps> = ({data, timeline}) => {
  const {fps} = useVideoConfig();
  const acento = data.acento ?? theme.color.acento;
  const tramos = useMemo(() => tiemposTramos(data, timeline), [data, timeline]);
  const captions: Caption[] = useMemo(
    () => (timeline?.palabras.length ? timeline.palabras.map((p, i) => ({text: (i ? ' ' : '') + p.text.trim(), startMs: p.startMs, endMs: p.endMs, timestampMs: (p.startMs + p.endMs) / 2, confidence: null})) : captionsAproximadas(tramos)),
    [timeline, tramos],
  );

  return (
    <AbsoluteFill style={{background: theme.color.fondo}}>
      {data.estilo === 'futurista' ? <FondoFuturo acento={acento} /> : <Fondo acento={acento} />}
      {data.estilo === 'futurista' && <HUD color={acento} />}
      {tramos.map((t, i) => {
        const from = Math.round((t.inicioMs / 1000) * fps);
        const hasta = i === tramos.length - 1 ? Math.round(((t.finMs + COLA_MS) / 1000) * fps) : Math.round((tramos[i + 1].inicioMs / 1000) * fps);
        const dur = Math.max(1, hasta - from);
        return (
          <Sequence key={t.id} from={from} durationInFrames={dur} name={`${t.beat ?? ''} ${t.id}`}>
            <Shell entrada={t.escena.entrada ?? (i % 2 ? 'deslizar' : 'zoom')} enTelefono={t.escena.enTelefono} duracion={dur}>
              <RenderEscena escena={t.escena} duracion={dur} acento={acento} />
            </Shell>
            {data.estilo === 'futurista' && i > 0 && <Destello />}
            {data.estilo === 'pro' && i > 0 && <Destello frames={4} color="#ffd9c4" />}
          </Sequence>
        );
      })}
      {data.subtitulos && <Subtitulos captions={captions} resaltar={[data.palabraClave, ...data.resaltar]} acento={acento} abajo={data.subtitulosAbajo} />}
      <BarraProgreso acento={acento} />
      {timeline?.audio && <Audio src={staticFile(timeline.audio)} />}
    </AbsoluteFill>
  );
};
