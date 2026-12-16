import React from 'react';
import {Composition, Folder} from 'remotion';
import {Video, calcularMetadata, type VideoProps} from './Video';
import {videos, catalogoEstilos} from './videos';
import {theme} from './theme';

const comp = (data: VideoProps['data']) => (
  <Composition
    key={data.id}
    id={data.id}
    component={Video}
    width={theme.ancho}
    height={theme.alto}
    fps={theme.fps}
    durationInFrames={300}
    defaultProps={{data, timeline: null} as VideoProps}
    calculateMetadata={calcularMetadata}
  />
);

export const Root: React.FC = () => (
  <>
    <Folder name="campania">{videos.map(comp)}</Folder>
    <Folder name="herramientas">{comp(catalogoEstilos)}</Folder>
  </>
);
